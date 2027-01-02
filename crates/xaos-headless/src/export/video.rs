// SPDX-License-Identifier: GPL-2.0-or-later
//
// xaos-rs — real-time interactive fractal zoomer
// Copyright (C) 2026 J.B. Langston
//
// This program is free software; you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation; either version 2 of the License, or
// (at your option) any later version.
//
// This program is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with this program; if not, see <https://www.gnu.org/licenses/>.

//! Optional external ffmpeg encoder. Arguments never pass through a shell.
use std::io::Write;
use std::path::{Path, PathBuf};
use std::process::{Child, ChildStdin, Command, Stdio};

/// The ffmpeg beside this program, or else the first one on the PATH.
pub fn find_ffmpeg() -> Option<PathBuf> {
    let program = std::env::current_exe().ok();
    let beside = program.as_deref().and_then(Path::parent);
    let path = std::env::var_os("PATH").unwrap_or_default();
    find_in(
        beside
            .map(Path::to_path_buf)
            .into_iter()
            .chain(std::env::split_paths(&path)),
    )
}

fn find_in(folders: impl IntoIterator<Item = PathBuf>) -> Option<PathBuf> {
    let name = format!("ffmpeg{}", std::env::consts::EXE_SUFFIX);
    let mut files = folders.into_iter().map(|folder| folder.join(&name));
    files.find(|file| is_program(file))
}

fn is_program(file: &Path) -> bool {
    let Ok(metadata) = file.metadata() else {
        return false;
    };
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        metadata.is_file() && metadata.permissions().mode() & 0o111 != 0
    }
    #[cfg(not(unix))]
    metadata.is_file()
}

pub struct VideoPipe {
    child: Child,
    stdin: Option<ChildStdin>,
    frame_bytes: usize,
}
impl VideoPipe {
    pub fn new(path: &Path, width: usize, height: usize, fps: f64) -> Result<Self, String> {
        if !width.is_multiple_of(2) || !height.is_multiple_of(2) {
            return Err("H.264 video requires even width and height".into());
        }
        // Without one, starting it explains what is missing.
        let program = find_ffmpeg().unwrap_or_else(|| "ffmpeg".into());
        Self::spawn(program.as_os_str(), path, width, height, fps)
    }
    fn spawn(
        program: &std::ffi::OsStr,
        path: &Path,
        width: usize,
        height: usize,
        fps: f64,
    ) -> Result<Self, String> {
        let mut child = Command::new(program)
            .args([
                "-hide_banner",
                "-loglevel",
                "error",
                "-nostdin",
                "-y",
                "-f",
                "rawvideo",
                "-pix_fmt",
                "rgba",
                "-s",
                &format!("{width}x{height}"),
                "-r",
                &fps.to_string(),
                "-i",
                "pipe:0",
                "-an",
                "-c:v",
                "libx264",
                "-pix_fmt",
                "yuv420p",
                "-movflags",
                "+faststart",
            ])
            .arg(path)
            .stdin(Stdio::piped())
            .stdout(Stdio::null())
            .stderr(Stdio::inherit())
            .spawn()
            .map_err(|e| format!("cannot start ffmpeg (install it to export video): {e}"))?;
        let stdin = child.stdin.take();
        Ok(Self {
            child,
            stdin,
            frame_bytes: width * height * 4,
        })
    }
    pub fn write_frame(&mut self, pixels: &[u32]) -> Result<(), String> {
        if pixels.len() * 4 != self.frame_bytes {
            return Err("invalid video frame size".into());
        }
        self.stdin
            .as_mut()
            .ok_or("video pipe closed")?
            .write_all(&super::png_io::rgba_bytes(pixels))
            .map_err(|e| format!("ffmpeg pipe failed: {e}"))
    }
    pub fn finish(mut self) -> Result<(), String> {
        self.stdin.take();
        let status = self.child.wait().map_err(|e| e.to_string())?;
        if status.success() {
            Ok(())
        } else {
            Err(format!("ffmpeg exited with {status}"))
        }
    }
}
impl Drop for VideoPipe {
    fn drop(&mut self) {
        self.stdin.take();
        if self.child.try_wait().ok().flatten().is_none() {
            let _ = self.child.kill();
        }
        let _ = self.child.wait();
    }
}

#[cfg(all(test, unix))]
mod tests {
    use super::*;
    use std::os::unix::fs::PermissionsExt;
    #[test]
    fn ffmpeg_is_the_first_program_of_that_name() {
        let dir = tempfile::tempdir().unwrap();
        let folders = ["missing", "folder", "text", "first", "second"].map(|f| dir.path().join(f));
        let [_, folder, text, first, second] = &folders;
        std::fs::create_dir_all(folder.join("ffmpeg")).unwrap();
        for (folder, mode) in [(text, 0o644), (first, 0o755), (second, 0o755)] {
            std::fs::create_dir(folder).unwrap();
            let file = folder.join("ffmpeg");
            std::fs::write(&file, "").unwrap();
            std::fs::set_permissions(&file, std::fs::Permissions::from_mode(mode)).unwrap();
        }
        assert_eq!(find_in(folders.clone()), Some(first.join("ffmpeg")));
        assert_eq!(find_in(folders[..3].to_vec()), None);
    }

    #[test]
    fn video_pipe_streams_rgba_and_reports_encoder_errors() {
        let dir = tempfile::tempdir().unwrap();
        let program = dir.path().join("encoder");
        let output = dir.path().join("raw");
        std::fs::write(
            &program,
            "#!/bin/sh\nfor output do :; done\ncat > \"$output\"\n",
        )
        .unwrap();
        std::fs::set_permissions(&program, std::fs::Permissions::from_mode(0o755)).unwrap();
        let mut pipe = VideoPipe::spawn(program.as_os_str(), &output, 2, 2, 24.0).unwrap();
        pipe.write_frame(&[0x112233; 4]).unwrap();
        pipe.finish().unwrap();
        assert_eq!(
            std::fs::read(&output).unwrap(),
            [0x11, 0x22, 0x33, 0xff].repeat(4)
        );
        std::fs::write(&program, "#!/bin/sh\nexit 42\n").unwrap();
        assert!(VideoPipe::spawn(program.as_os_str(), &output, 2, 2, 24.0)
            .unwrap()
            .finish()
            .unwrap_err()
            .contains("42"));
        assert!(
            VideoPipe::spawn(dir.path().join("missing").as_os_str(), &output, 2, 2, 24.0)
                .err()
                .unwrap()
                .contains("cannot start ffmpeg")
        );
    }
}

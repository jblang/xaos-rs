// SPDX-License-Identifier: GPL-2.0-or-later
//! Optional external ffmpeg encoder. Arguments never pass through a shell.
use std::io::Write;
use std::path::Path;
use std::process::{Child, ChildStdin, Command, Stdio};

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
        Self::spawn(std::ffi::OsStr::new("ffmpeg"), path, width, height, fps)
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

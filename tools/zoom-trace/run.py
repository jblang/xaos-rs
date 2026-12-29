#!/usr/bin/env python3
"""Lets the real app zoom by itself and reports how steady the pictures were.

Usage (macOS, Linux):  python3 tools/zoom-trace/run.py [easy|item19|item17|clean ...]
Usage (Windows):       py -3 tools/zoom-trace/run.py [easy|item19|item17|clean ...]

Without a name, it makes eight runs of 26 s: each place with a render thread that sleeps between
frames and with one that stays awake, and the hard place, item17, twice. Leave the computer alone
while the windows are open. They close by themselves.

It builds commit COMMIT with trace.patch in a separate worktree, target/zoom-trace, so the working
files and target/release stay as they are. The first build compiles everything. "clean" removes
the worktree. Python's standard library is enough.

This belongs to item 21 of docs/plans/zoom-refinements.md. Delete the folder when that is closed.
"""

import collections
import os
import shutil
import statistics
import subprocess
import sys
from pathlib import Path

COMMIT = "315919c"
HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
TREE = ROOT / "target" / "zoom-trace"
LOGS = ROOT / "target" / "zoom-trace-logs"
MODES = {0: "Sleeps", 1: "Stays awake"}
# The place, and which modes to run in which order.
PLACES = {
    "easy": (("-0.7436438870371587", "0.13182590420531197", "2.5"), (0, 1)),
    "item19": (("-0.7362420518579317", "-0.1672820629293146", "0.05"), (1, 0)),
    "item17": (("-0.302798506076897", "0.6220923188388028", "0.05"), (0, 1, 1, 0)),
}


def build():
    if not TREE.exists():
        subprocess.run(["git", "worktree", "add", "--detach", str(TREE), COMMIT], cwd=ROOT, check=True)
        try:
            subprocess.run(["git", "apply", str(HERE / "trace.patch")], cwd=TREE, check=True)
        except subprocess.CalledProcessError:
            clean()
            raise
    cargo = ["rustup", "run", "stable", "cargo"] if shutil.which("rustup") else ["cargo"]
    env = dict(os.environ, CARGO_TARGET_DIR=str(TREE / "target"))
    subprocess.run([*cargo, "build", "--release", "--locked", "-p", "xaos-gui"],
                   cwd=TREE, env=env, check=True)
    return TREE / "target" / "release" / ("xaos-rs.exe" if os.name == "nt" else "xaos-rs")


def clean():
    if TREE.exists():
        subprocess.run(["git", "worktree", "remove", "--force", str(TREE)], cwd=ROOT, check=True)


def run_app(app, place, log, awake):
    """Runs the app until it closes itself. Returns the processor time that it used."""
    env = dict(os.environ, AUTO_LOG=str(log), AUTO_AWAKE=str(awake))
    process = subprocess.Popen([str(app), "--goto", *place], env=env)
    if os.name != "nt":
        _, status, usage = os.wait4(process.pid, 0)
        process.returncode = os.waitstatus_to_exitcode(status)
        seconds = usage.ru_utime + usage.ru_stime
    else:
        import ctypes
        from ctypes import wintypes
        process.wait()
        times = [wintypes.FILETIME() for _ in range(4)]
        get_times = ctypes.WinDLL("kernel32", use_last_error=True).GetProcessTimes
        get_times.argtypes = [wintypes.HANDLE] + [ctypes.POINTER(wintypes.FILETIME)] * 4
        get_times.restype = wintypes.BOOL
        if not get_times(int(process._handle), *(ctypes.byref(time) for time in times)):
            raise ctypes.WinError(ctypes.get_last_error())
        seconds = sum((time.dwHighDateTime << 32) + time.dwLowDateTime for time in times[2:]) * 1e-7
    if process.returncode or not log.exists():
        sys.exit(f"The app ended early, with exit code {process.returncode}.")
    return seconds


def report(log):
    """Prints what one run did. Returns the late pictures, all pictures, frame times and clock."""
    lines = [line.split() for line in log.read_text().splitlines()]
    draws = [line for line in lines if line[2] == "ui"]
    pictures = [line for line in lines if line[2] == "pic" and line[8] == "false"]
    gaps = [float(b[1]) - float(a[1]) for a, b in zip(draws, draws[1:]) if b[0] in "13"]
    # The same limit as in StepClock, so that a slow interface doesn't look like a slow display.
    refresh = min(statistics.median(gaps), 1 / 60)
    clock = statistics.median(float(line[3]) for line in lines if line[2] == "clock")
    focus = sum(line[4] == "true" for line in draws) / len(draws)
    print(f"  {pictures[-1][5]}x{pictures[-1][6]} pixels, refresh {refresh * 1e3:.1f} ms, "
          f"clock {clock:.1f} GHz, in the foreground {focus:.0%} of the time")
    late = total = 0
    medians = []
    for phase, name in (("1", "in "), ("3", "out")):
        shown = [line for line in pictures if line[0] == phase]
        times = [float(line[1]) for line in shown]
        targets = [int(line[3]) for line in shown]
        stays = [round((b - a) / refresh) for a, b in zip(times, times[1:])]
        frames = sorted(float(line[4]) for line in shown)
        interface = sorted(float(line[3]) for line in draws if line[0] == phase)
        changes = [f"{targets[i]} at {times[i] - times[0]:.1f} s" for i in range(len(targets))
                   if i == 0 or targets[i] != targets[i - 1]]
        late += sum(stay > target for stay, target in zip(stays, targets[1:]))
        total += len(stays)
        medians.append(statistics.median(frames))
        print(f"  {name} {len(stays) / (times[-1] - times[0]):.1f} pictures per second, "
              f"median frame {medians[-1]:.1f} ms, 95% under {frames[len(frames) * 95 // 100]:.1f} ms, "
              f"median interface {interface[len(interface) // 2]:.1f} ms")
        print(f"      refreshes per picture: {dict(sorted(collections.Counter(stays).items()))}, "
              f"target: {', '.join(changes)}")
    return late, total, medians, clock


def main(names):
    if names == ["clean"]:
        clean()
        return
    if unknown := [name for name in names if name not in PLACES]:
        sys.exit(f"Unknown: {', '.join(unknown)}\n\n{__doc__}")
    app = build()
    LOGS.mkdir(parents=True, exist_ok=True)
    rows = []
    for name in names or PLACES:
        place, modes = PLACES[name]
        for number, awake in enumerate(modes, 1):
            print(f"\n{name}, run {number}: {MODES[awake].lower()}", flush=True)
            log = LOGS / f"{name}-{number}-{'awake' if awake else 'sleeps'}.log"
            log.unlink(missing_ok=True)
            seconds = run_app(app, place, log, awake)
            late, total, (zoom_in, zoom_out), clock = report(log)
            rows.append(f"| {name}, run {number} | {MODES[awake]} | {late} of {total:,} "
                        f"| {zoom_in:.1f} / {zoom_out:.1f} ms | {clock:.1f} GHz | {seconds:.1f} s |")
    print(f"\nFor the plan. The logs are in {LOGS}\n")
    print("| Place | | Late pictures | Time per frame (median), in / out | Clock (median) "
          "| Processor time of the app |\n| --- | --- | --- | --- | --- | --- |")
    print("\n".join(rows))


if __name__ == "__main__":
    main(sys.argv[1:])

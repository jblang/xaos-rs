# Performance telemetry

- **Status:** Planned (nothing is built)
- **XaoS references:** None
- **Dependencies:** None. Phases 1 and 2 help with [jerky zooms on an older Linux computer](complete/zoom-refinements.md#20-zooms-are-jerky-on-an-older-linux-computer)
- **Target modules:** `crates/xaos-core/src/{zoom,filters}/`, new `crates/xaos-headless/src/telemetry/`, `crates/xaos-gui/src/gui/`, new `tools/metrics/`

## Goal

Record what the renderer and interface do in each frame, once, and offer it in two forms:

- **A trace** of a few seconds or minutes, which shows on a timeline why one picture was late.
- **Prometheus metrics** and a Grafana dashboard, which show how the internals behave over a whole session.

The maintainer had the idea of the dashboard on 2026-12-29. The trace was added because it has work waiting. The names of options, metrics and modules below are suggestions.

## Contents

- [Why two forms](#why-two-forms)
- [What is measured now](#what-is-measured-now)
- [Design](#design)
- [Metrics](#metrics)
- [Dashboard](#dashboard)
- [Implementation phases](#implementation-phases)
- [To decide](#to-decide)
- [Testing and verification](#testing-and-verification)
- [Outside this plan](#outside-this-plan)

## Why two forms

Prometheus asks for the current numbers at an interval, usually of seconds. A zoom at 60 pictures per second makes about 60 frames in one of them. A histogram can show that 2% of the frames were late, but not which ones, or what else happened at that moment.

| Question | Trace | Metrics |
| --- | --- | --- |
| Why did this picture come late? | Yes | No |
| Was the render thread, the interface or neither to blame? | Yes | Partly |
| How often do pictures come late in an hour of zooming? | No | Yes |
| How does the reuse of samples change with depth? | Partly | Yes |
| Which of two computers or versions is slower, and in which stage? | Yes, for the same zoom | Yes |

**Against the [complexity rule](../development.md#complexity-must-earn-its-place):** the recorder and trace serve speed. They replace temporary prints that were written, used and removed for each investigation. The metrics serve none of the three goals directly. They are worth having only because they reuse the same records, stay in one module, need no dependency and are fun. If they need changes elsewhere, leave them out.

## What is measured now

Read in code on 2026-12-29:

| Measured | Location | What happens to it |
| --- | --- | --- |
| Rows and columns reused, calculated and mirrored, points evaluated and guessed, orbit length, iteration limit | `FrameStats` in [zoom/mod.rs](../../crates/xaos-core/src/zoom/mod.rs) | The status display shows a few, and only for the last frame |
| Time for the whole frame | `CompletedFrame::frame_ms` in [render_thread.rs](../../crates/xaos-gui/src/gui/render_thread.rs) | Shown for the last frame. It leaves out packing |
| Points that antialiasing calculated again | `AntialiasStats` in [antialias.rs](../../crates/xaos-core/src/filters/antialias.rs) | The render thread ignores it |
| Target rate, load, overhead and room | `FramePace` in [frame_pace.rs](../../crates/xaos-gui/src/gui/frame_pace.rs) | Only the target rate leaves the render thread |
| Smoothness of simulated zooms | `./dev bench zoom` | Printed. It leaves out the graphics card and most of the interface |

**Missing:** the time of each stage in a frame, everything about the interface thread, pictures that were replaced before the interface took them, and background orbits.

Export has its own evaluation path and doesn't use `ZoomEngine`, so none of this covers `xaos-cli render-image` or `render-anim`.

## Design

```mermaid
flowchart LR
    Engine["Engine: counts and stage times in FrameStats"] --> Render["Render thread"]
    Render --> Recorder["Recorder"]
    Interface["Interface thread"] --> Recorder
    Recorder --> Ring["Ring of recent events"] --> Trace["Trace file"]
    Recorder --> Totals["Counters and histograms"] --> Endpoint["/metrics on localhost"]
```

- **Engine:** it only fills in more numbers in `FrameStats`, with the portable clock. It knows nothing about recorders, traces or Prometheus. The clock is read a few times per frame, never per line or per point.
- **Recorder:** a module of `xaos-headless`, which already holds what needs no window. It takes typed events with a start and a duration. All times count from one common start, so that threads line up.
- **Storage:** a ring allocated in advance, so that recording doesn't allocate and memory stays bounded. Old events are overwritten. Start with an ordinary mutex, because two threads record a few events per frame. Hold it only to copy an event in, or to copy the ring out. Writing files and answering requests happen after it is released.
- **Off by default:** without an option, there is no recorder, ring, thread or open port.
- **Not session state:** the options belong to the running program. They don't go into scenes, URLs, undo or preferences.
- **Desktop only at first:** a browser page can't listen on a port. The recorder and trace could work there later.

### Events

| Event | From | Holds |
| --- | --- | --- |
| Frame | Render thread | `FrameStats`, stage times, budget, kind (zoom step, continued, at rest), whether it was interrupted |
| Pace | Render thread | Refresh time, target refreshes per picture, load, overhead |
| Interface frame | Interface thread | Time since the last one, `cpu_usage` from `eframe`, whether a picture arrived |
| Zoom step | Interface thread | How much time the step covers |
| Picture taken | Interface thread | Its frame, and how long it waited |
| Picture replaced | Render thread | A finished picture that the interface never took |
| Orbit | Engine, through `FrameStats` | Submitted, finished or dropped, and its length |

Each frame gets a number, so that its picture can be followed from the render thread to the interface.

**Stages to time:** reference orbit, planning which lines to reuse, copying, calculating lines, filling gaps, coloring, keyframe copy, filters and antialiasing, and packing. Check these against `render_frame_cancellable` first. Stages that run together get one time.

**What it can't see:** when the display shows a picture. "Taken" means that the interface got it and gave it to `egui`. The graphics card and the desktop come after that. If pictures are taken on time and the zoom is still jerky, the cause is there.

### Trace file

Write the JSON trace event format, which [Perfetto](https://ui.perfetto.dev) opens. It is a list of names, threads, starts and durations, so it needs no library. Give the render thread, interface and orbit worker a track each, and draw the target rate and the size of steps as curves. Mark late pictures so that they are easy to find.

Suggested option: `--trace FILE`, which writes the ring when the window closes. The file starts with the version, processor count, window size and refresh time, which item 20 asks for. It includes the place, because a trace is hard to use without it. Say so in the user guide, since people may share these files.

### Endpoint

- `--metrics-port PORT` starts one thread with a `TcpListener` from the standard library.
- It listens on `127.0.0.1` only. There is no option for other addresses.
- It answers `GET /metrics` in the Prometheus text format and refuses everything else. It handles one connection at a time, with a limit on the size of a request and on the time to read and write.
- If the port is taken, say so on the terminal and open the window anyway.
- It never waits for a frame, and a slow client never holds up the recorder.

## Metrics

Names follow the Prometheus conventions: base units, and `_total` for counters.

| Metric | Type | Labels |
| --- | --- | --- |
| `xaos_frame_seconds` | Histogram | `kind` |
| `xaos_stage_seconds_total` | Counter | `stage` |
| `xaos_frames_total` | Counter | `kind`, `result` (finished, incomplete, interrupted) |
| `xaos_pictures_total` | Counter | `result` (on time, late, replaced) |
| `xaos_picture_wait_seconds` | Histogram | None |
| `xaos_interface_interval_seconds` | Histogram | None |
| `xaos_interface_cpu_seconds` | Histogram | None |
| `xaos_target_refreshes`, `xaos_refresh_seconds` | Gauge | None |
| `xaos_rate_changes_total` | Counter | `direction` |
| `xaos_lines_total` | Counter | `axis`, `source` (reused, calculated, mirrored) |
| `xaos_points_total` | Counter | `source` (calculated, guessed, antialiasing) |
| `xaos_engine_frames_total` | Counter | `path` (direct, perturbation), `traced` |
| `xaos_orbits_total` | Counter | `result` |
| `xaos_orbit_length`, `xaos_iteration_limit`, `xaos_zoom_depth_log10` | Gauge | None |
| `xaos_build_info` | Gauge, always 1 | `version`, `arch`, `os` |

- **Labels have few values.** Each combination is stored as its own series. Coordinates and the names of user formulas are never labels, so metrics don't reveal the place either.
- **Counters and histograms before gauges:** a gauge shows only the moment of the request. Use one only for what changes slowly.
- **Histogram buckets** must separate one refresh from two at common rates, so put limits around 8.3, 16.7 and 33.3 ms, and a few far above for deep pictures.
- **Late** means that a picture was taken after more refreshes than the target. Only pictures of a zoom count.

## Dashboard

Put a Prometheus configuration, a Grafana dashboard as JSON and short instructions into `tools/metrics/`. Suggested rows:

1. **Smoothness:** heatmap of the time between pictures, share of late pictures, target rate.
2. **Where the time goes:** stages stacked, and the interface next to the render thread.
3. **Reuse:** reused, calculated and mirrored lines, and guessed points.
4. **Depth:** zoom depth above the orbit length, iteration limit and use of perturbation.

The dashboard needs Prometheus and Grafana on the same computer. XaoS needs neither to build or run. If they run in containers, `127.0.0.1` means the container, so test and describe that setup on each platform.

## Implementation phases

1. **Recorder and stage times:** extend `FrameStats`, add the recorder and record both threads. Keep the ignored antialiasing numbers. Measure the cost before going on.
2. **Trace:** `--trace`, the file format and a section in the development guide. Then use it for step 4 of [item 20](complete/zoom-refinements.md#20-zooms-are-jerky-on-an-older-linux-computer) instead of temporary prints.
3. **Endpoint:** totals, text format and `--metrics-port`.
4. **Dashboard:** the files in `tools/metrics/`, tried on a real deep zoom.

Each phase is useful without the next. Item 20 doesn't have to wait: its first three steps need no trace and may already find the cause.

## To decide

By the maintainer, with a recommendation for each:

- **A trace of the last seconds on demand?** A command that saves the ring right after a hitch would be handier than closing the window. Recommended after phase 2 works.
- **A held zoom from the command line?** Item 20 needs the app to zoom by itself, so that runs can be compared. Try an existing script with `--script` first, and check whether it goes through the same frame pacing as a held button.
- **Export metrics?** Hours of rendering suit Prometheus well, but export needs its own measurements. Recommended only if the dashboard gets used.

## Testing and verification

- **Unit tests:** the ring overwrites the oldest events, times from both threads share one start, histogram buckets add up, and labels are escaped. Compare the text and the trace with small expected files.
- **Endpoint tests:** a valid request, a wrong path, an oversized request, and a client that sends nothing. Use port 0, so that tests don't collide.
- **Same pictures:** a frame with recording has the same pixels as one without.
- **Cost:** run `./dev bench zoom` before the change, after it with recording off, and with recording on. Record all three here. Recording off should make no measurable difference. If recording on changes how smooth a zoom is, the trace can't be trusted.
- **Format:** open a trace in Perfetto, and check `/metrics` with `promtool check metrics`.
- **By the maintainer:** zoom with `--trace`, find a late picture and say whether the trace explains it. Later, zoom deep with the dashboard open.

## Outside this plan

- **Sending anything anywhere.** XaoS never reports usage. Files stay on the computer, and the port answers only programs on it.
- **Time per worker thread.** It would show uneven work, but needs clock readings inside the [worker pool](../../crates/xaos-core/src/zoom/worker_pool.rs). Use a system profiler until a trace points there.
- **Time on the graphics card.**
- **Showing graphs inside XaoS.**

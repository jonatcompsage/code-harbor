# Verification and packaging

The server, CLI and packaging tools use Go 1.24 or newer. The browser uses the scripts in `web/index.html` directly. Node.js 18.17 or newer runs the test harness and frontend benchmarks. No npm install step is needed.

## Checks

Run these from the repository root with Git available. Integration tests start the Go executable on loopback and use temporary projects.

| Command | What it checks |
| --- | --- |
| `go test ./...` | Reader, Git history, HTTP routes, frozen snapshots, changes before subscription and watcher shutdown |
| `go test -race ./...` | The same tests with Go's race detector on a supported host with a C compiler |
| `npm test` | Browser logic, all five cities, native drawing harness, CLI and live events. Compares Go results with an offline JavaScript reader on shared fixtures |
| `npm run test:browser` | Chrome loads the embedded page, renders every city with WebGL2, checks for GL errors, opens a cutaway and follows a save through the timeline |
| `make benchmark` | Go scan and heap benchmarks, then JavaScript analysis, layout, mesh building, incremental edits and history retention |

Set `CHROME_BIN` to the Chrome or Chromium executable if needed. The browser test defaults to Google Chrome in Applications on macOS and `google-chrome` on PATH elsewhere. It uses a temporary profile and SwiftShader. Pixel variation catches blank output, but visual accuracy and frame rate on a physical GPU still need human review.

## Benchmark reference

One local run on an Apple M1 Pro with synthetic JavaScript projects produced these times in milliseconds. Use the same machine and repeat runs before drawing performance conclusions.

| Files | Go save and scan | Analysis | Layout | Initial mesh | Frontend edit | Pieces rebuilt |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 500 | 8.9 | 26 | 89 | 968 | 36 | 1 |
| 1,500 | 26.5 | 52 | 209 | 2,676 | 110 | 1 |
| 3,000 | 54.5 | 96 | 457 | 6,093 | 230 | 1 |

Each Go time averages three writes and scans. The separate frontend fixture uses 25 groups with imports inside each group. A single edit recomputes the graph, weights and lots and updates the affected geometry. These timings exclude watcher delay, network transfer, browser drawing and GPU upload. The initial mesh accounts for most of the measured frontend time.

### Memory over repeated saves

The memory workloads rotate roughly 64 KiB edits through 100 paths and sample live heap after forced garbage collection. Each row is a separate workload. The JavaScript samples exercise the feed and timeline in Node and exclude browser and GPU allocations.

| Workload | 400 saves | 800 saves | 1,200 saves | Frames at end |
| --- | ---: | ---: | ---: | ---: |
| Go reader, 500 files | 8.65 MiB | 8.66 MiB | 8.66 MiB | — |
| JS, 500 files | 38.6 MiB | 44.8 MiB | 44.8 MiB | 400 |
| JS, 1,500 files | 55.6 MiB | 61.8 MiB | 61.8 MiB | 400 |
| JS, 3,000 files | 69.1 MiB | 68.9 MiB | 68.9 MiB | 312 |

The timeline estimates the cost of old file text, map entries and manifests. It evicts old frames at 96 MiB or the source's frame count limit, whichever comes first. The current project always remains available. This estimate does not bound total process memory.

## Packaging

Run `make release` on macOS with the Swift toolchain installed for the native window. Check the archive manifest with `(cd bin/release && shasum -a 256 -c SHA256SUMS)`. The archives target macOS, Linux, Windows and Raspberry Pi.

[GitHub Actions](../.github/workflows/verify.yml) runs the checks and a Docker build and version smoke test on pull requests, pushes to main, version tags and manual runs. Manual runs and version tags also build and verify release archives. A pushed `v*` tag must match the executable version, such as `v2.0.0` for version `2.0.0`. Only a matching tag push creates a draft release. Publication remains manual.

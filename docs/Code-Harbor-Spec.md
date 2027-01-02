# Code Harbor 2.0
## Product and implementation specification

Code Harbor maps a source tree to an interactive, Manhattan-inspired island. A developer can follow a saved change from a skyline marker to a source line, then rewind to the previous version without switching branches. The application is read-only. A local session requires the executable, Docker, or Go 1.24 or later to run it from source, with a modern browser, and Git for Git working trees.

### 1. Launch modes

| Mode | Input | Refresh | History |
| --- | --- | --- | --- |
| Local reader | `code-harbor "/path/to/project" [--history 5] [--activity counts.json]` | Pushed by the loopback reader | Optional commits and in-memory edits |
| GitHub repository | `?repo=owner/name`, the Project window, or `code-harbor https://github.com/owner/name` | Look for commits every two minutes | The last five commits, and each new one |
| Browser watch | A permitted directory handle | File change events where the browser has them, and a look every five seconds | In-memory edits |
| Browser snapshot | A directory of files selected in the browser | Reselect a folder with the same name | Compare manual snapshots |

The CLI accepts one directory or one GitHub address. Paths with spaces must be quoted. The optional Git count is an integer from 0 to 10 and defaults to 0. The optional activity path is resolved relative to the terminal's current directory. The reader prints a fresh address on every launch and listens on an operating-system-assigned IPv4 loopback port. Ctrl+C ends the process.

### 2. City grammar

| What you see | What it means | Interpretation |
| --- | --- | --- |
| Island | Selected project or subdirectory | Each session has one map |
| Neighborhood | Files grouped by immediate containing folder | Nearby available lots are preferred |
| Selectable building | One relative source path | Search and source inspection use the same path |
| Building body | Nonblank lines of source, including comments | Roof features are additional height |
| Fire escape | Approximate number of decisions | One flight per match, up to 11 |
| Connected wings | Strategy hint | A whole-word Strategy match in the text |
| Radio mast | Observer hint | Observer or subscription hints in the text. In New New York, the towers with a red light on a roof |
| Sawtooth workshop | Factory hint | Factory in the filename |
| Boarded building | Explicit retirement flag | Shown in supplied activity data |
| Cleared lot | Path removed since a retained snapshot | Last known source is still readable |
| Green change marker | Appeared or rebuilt | Rebuilt requires the same path to have disappeared |
| Amber change marker | Changed or newly retired | Compare with the previous available source |
| Orange dotted outline | Earlier body height | Enable Old outlines to compare sizes |
| Gold windows | Fraction of measured lines covered by tests | Dark windows show uncovered portions. Muted blue indicates no report |
| Suspension bridge on each shore | Conceptual API entrance | Illustrative gateways shared by traffic |
| Pedestrian | A request or a share of aggregate traffic | Gold badge after crossing, parcel upon returning |
| Park, brownstone rows, far shore, boats and harbor monument | Scenery | These do not open source files |

The unit of analysis is the file. Cutaway displays a furnished office as a visual aid. It does not identify particular functions or variables. Source and line comparisons remain available alongside it. Hovering highlights selectable lots. Interpret architectural patterns as prompts for inspection. Names can occur in comments, examples and literals.

### 3. Geography and rendering

The long axis of the island is X. Y points upward. Streets run along the island and across it. The plan varies the lengths of blocks, the number of parcels on each side and the shoreline. A long park interrupts the grid. The harbor end narrows into a waterfront promenade with a diagonal drive. Two initial development centers favor a stepped Midtown silhouette and faceted downtown towers. The actual skyline depends on file sizes and folders.

For `n` distinct paths at load time, the starting number of strips is `max(12, ceil(sqrt(3.5 n)))`. Depth starts at `max(5, ceil((1.2 n + 4) / (0.84 strips)))`. A seeded path hash controls architectural details. Groups are ranked by the size of their largest member. Files within each group are placed in descending size order near an anchor. Relative paths retain addresses through changes in a session. New paths occupy free parcels. When none are left the planner extends the island upstream. Reopening the project can produce a different layout if the file set, file sizes or selected history changed.

For imported files, body height in world units is `3.6 + min(44, 1.35 × sqrt(nonblank lines))`, and more for a file that other code depends on. The rooftop, spire and branch details contribute separately. The decision estimate counts selected control-flow keywords, logical operators and question marks after removing some comments. It is a lexical heuristic. It does not parse an abstract syntax tree or calculate a formal complexity score.

The renderer generates colored triangles procedurally, projects them through a perspective camera and performs depth testing. WebGL is the primary path. A Canvas 2D CPU rasterizer handles browsers without a WebGL context. The city mesh is rebuilt on relevant state changes. The pedestrian mesh moves independently. Above 96 visible lots the renderer simplifies regular facades and retains detail for the selected file. A ray against each scaled building box picks the closest file. Roof and spire silhouettes can have a larger click target than their visible geometry.

### 4. Source acquisition

The local reader detects an enclosing Git working tree. It uses `git ls-files --cached --others --exclude-standard` scoped to the chosen directory for tracked files and nonignored untracked files. Deleted paths are omitted. If a working tree is detected and Git fails, the reader reports the failure. Plain directories use a recursive directory walk. Paths use forward slashes relative to the selected directory. The reader skips symlinked entries and nonregular files. The explicitly selected root is resolved to its real path.

The shared filename filter accepts common JS/TS, Python, Go, Rust, C-family, Java, Kotlin, Swift, Ruby, PHP, web, stylesheet, SQL and shell extensions, among others. The authoritative list is `allowedSource` in `web/project.js`. Hidden files and hidden directories, names with `.min.`, common dependencies and build directories are excluded. Examples include `node_modules`, `vendor`, `web`, `build`, `target`, `venv`, `bin` and `obj`. Selecting one of those directories as the root scans its children. Browser selection has no Git metadata integration.

| Bound | Behavior |
| --- | --- |
| 500 files per snapshot, or any number up to 3,000 | Read eligible files in path order and report skipped candidates. When there are more, source comes before tests, and tests before pages, docs and examples |
| 650,000 bytes per source file | Skip files above the boundary |
| 18,750,000 source bytes per snapshot, in step with the number of files | Skip a file if it would exceed the remaining budget |
| 4,000,000 bytes per LCOV report | Ignore an oversized report |
| 200 dependency files of 200,000 bytes each | Keep the ones closest to the top folder |
| 1,000,000 bytes per activity file | Reject an oversized file |
| Up to 400 local frames, 60 GitHub frames or 24 frames for files chosen once | Drop oldest frames when the count or estimated 96 MiB history budget is exceeded. Keep the latest frame |
| 10 requested commits | Walk first-parent history affecting the chosen path |
| 41,666,667 historical source bytes or 750 distinct historical paths, in step with the number of files | Stop adding older revisions before crossing a limit |

Source is decoded as UTF-8. Content containing a NUL byte is skipped. Filtering, renaming or crossing a size limit can look like deletion. A file moved to another path occupies a different address. Use a smaller package as the root if the skipped count is nonzero.

### 5. Timeline and changes

1. At startup the optional history reader asks Git for commit hashes and dates. It reads regular blobs using `ls-tree` and `cat-file --batch` without checking out earlier versions. History uses committed text. Coverage and activity describe the working tree only.
2. The client orders the retained commits oldest first and appends Working tree. The union of paths establishes the initial address book.
3. Each successful poll compares file membership, text, retirement state and line coverage. A source, retirement or coverage change appends a frame. Traffic-only changes refresh the latest frame in place. The Activity count tracks file changes. A coverage-only update can have a count of zero.
4. A user viewing the latest frame follows new edits. Scrubbing backward keeps the chosen frame visible until it ages out. Live or Latest returns to the current frame.
5. Changes compares source with the last available earlier text for that path using a bounded line alignment with a 48-line lookahead. It produces a readable local comparison. Use Git for canonical patches, rename detection and merge history.

**Live updates.** The first event subscriber triggers a scan to catch edits made since the initial snapshot. While pages are connected, Go polls file and directory timestamps at adaptive intervals starting at 100 ms. It waits for a burst of writes to settle and also schedules a full scan every 5 seconds (1.5 seconds in a container). Each server-sent event on `events` holds the previous revision, the new revision, the changed files and the deleted paths. A page that has missed one gets `stale` and reads the whole `snapshot` once. Up to 24 pages can listen. `--snapshot` has no events and never rescans the folder.

**One feed.** Every source gives the page a frame, which holds all files, and then changes, which hold the changed files and the deleted paths. `web/feed.js` describes both and applies them. `web/sources.js` has the local reader and folders opened in the browser, `web/github.js` has repositories, and `web/session.js` opens any of them in the same way. The rest of the page can't tell them apart. To add a source, write an object with `open`, `watch` and, for the timelapse, `order`.

**GitHub.** The page asks `api.github.com` for the branch, its commits and the file list of a commit, and reads files from `raw.githubusercontent.com` at that commit, 24 at a time. There is no sign-in, and nothing is cloned. Files are known by the hash of their content, so a file that hasn't changed is not read again. Answers for a fixed commit or file are kept in the browser's cache storage for the last three repositories. New commits are shown one at a time, up to the last six. After a rewritten history only the newest counts. Requests are spread over what GitHub allows in an hour, and a hidden tab looks every ten minutes. Links and submodules are left out.

**Timelapse.** `web/player.js` runs in the page and works with every source. It orders the files by the first commit that has them, then code, tests and pages, and gives each up to four steps: the first 35% of the lines, then more. The files at any moment follow from the number of steps done, so it can stop, turn round and change its length. The order comes from `git log` in the local reader, and from about ten commits spread over the history on GitHub. It writes nothing. On the command line, `--timelapse` and `--reverse` only tell the page how to start.

**Drawing.** With WebGL the city is drawn in pieces, one for each lot, bridge, terminal and so on. A piece is drawn again only when the values that shape it change. One that only moves keeps its shape. Work is spread over several pictures, so the city keeps moving while it changes. Rising, shaking, falling and moving are worked out on the graphics card. The plan is made again when the files outgrow it by 1.7 times or a new island is needed.

Background tabs can throttle scans. Multiple saves between two scans can collapse into one change, including a delete-and-recreate cycle. Folder reads reuse unchanged source based on timestamps and byte size. A reload clears in-memory edits. Restart the launcher to refresh its initial Git history. No database or background daemon is required.

### 6. Test coverage

Supply a standard LCOV text file named `lcov.info`. In Git mode the reader also checks `lcov.info` and `coverage/lcov.info` at the selected root even when Git ignores them. For each `SF` record the parser normalizes separators, tests the relative path and removes leading path segments until an exact mapped file is found. Avoid ambiguous suffixes across packages.

```text
SF:src/orders/checkout.ts
DA:7,12
DA:8,0
end_of_record
```

This example yields 50% line coverage. A positive hit count marks a line covered. Each distinct reported line is counted once. When a record repeats, the last value for that line wins. The percentage is rounded to the nearest integer. Gold window rows approximate this percentage. In Source, reported lines receive individual hit or miss styling when coverage is on. A missing report means unknown. The visualization does not run tests, establish assertion quality or measure branch coverage.

### 7. Activity input

An optional UTF-8 JSON file lets an application supply aggregate counts and explicitly retired paths.

```json
{
  "requests": {
    "src/orders/checkout.ts": 38,
    "src/payments/authorize.ts": 12
  },
  "retired": ["src/payments/legacy.ts"]
}
```

- Use case-sensitive, forward-slash paths relative to the monitored directory. Unmatched paths are ignored.
- `requests` maps each path to an integer from 0 to 1,000,000,000. Use a consistent reporting window. An empty object means zero traffic. An absent or null field enables simulated traffic.
- `retired` is an optional array of paths. Zero traffic alone never marks a building abandoned. Explicitly retired files stay inspectable and receive no pedestrians.
- With counts, the city distributes up to 72 walkers across live destinations in proportion to volume. Selecting a live building isolates that route. Without counts, 48 simulated walkers visit up to six mapped files. Reduced-motion preferences hold the walkers still.
- Routes use the bridge, avenue and cross streets. People gain a badge, disappear briefly at the entrance and return carrying a parcel. The animation illustrates aggregate input and output. It cannot recover call stacks, payload transformations, latency or security properties.
- Produce a complete replacement file, preferably by renaming a finished temporary file. Do not include request bodies, tokens, IP addresses or user identifiers.

The optional `examples/reporter.cjs` helper is intended for one development process. It writes an empty report at startup and replaces the chosen output on every interval. Use a dedicated output path. Call `hit` inside the application where a request actually occurs. Start the reporter before launching the reader with `--activity`.

```js
const createReporter = require('/tools/code-harbor/examples/reporter.cjs');
const reporter = createReporter('/work/store-counts.json', ['src/legacy.js'], 15000);

function handleOrder(req, res) {
  reporter.hit('src/orders.js');
  // Continue with your own handler logic.
}
```

The helper clears counts after each flush. `flush()` writes the current interval immediately. `stop()` cancels the timer. For multiple processes, aggregate outside Code Harbor and give the reader a single JSON file.

### 8. Local protocol and privacy

The local reader binds only to `127.0.0.1` and creates a random, 24-byte URL token. It requires the expected Host and an allowed GET route, rejects cross-origin requests when Origin or Fetch Metadata indicates another site, sends no CORS permission and marks responses `no-store`. The token is a local capability. Anyone with access to the machine and full address may read the mapped source. Keep the URL private. Never expose the server through a public tunnel. Use trusted, stable working directories.

| Relative GET route | Result |
| --- | --- |
| `./` | Local version of the client with a reader marker |
| Named front-end assets | Only the files of `web/` that the executable carries |
| `snapshot` | Project name, revision, current frame and optional history |
| `snapshot?since=N` | HTTP 204 when unchanged, otherwise the current frame and an empty history list |
| `snapshot?most=N` | Set the live reader’s file limit (1–3,000) and return a full snapshot. HTTP 409 if a frozen snapshot would change |
| `events?since=N` | Server-sent events, one for each change |
| `order` | For each file, the number of the commit that brought it in |

Each frame carries `title`, `skipped` and `files`. Each file is a tuple of path, full source and optional line/hit pairs. Current frames may include `requests` pairs and `retired` paths. The client escapes text before displaying it and does not evaluate the scanned project. A failed scan returns HTTP 503 and pauses monitoring. The viewer does not require an external network service, and the local reader's content policy lets its page reach nothing but itself. Started with a GitHub address, the command reads no folder and serves only the page, which may then reach `api.github.com` and `raw.githubusercontent.com`. The same policy is in `web/index.html` for web hosts. The local reader does not serve arbitrary paths, edit the project or install dependencies.

The source may contain sensitive literals or previously committed secrets. Git filtering is not secret detection. Do not share the displayed address. Names and text from a repository are shown as text and never run. The test data is made up. The optional reporter is separate from the reader and writes only the file you configure and its temporary replacement.

### 9. Source map and verification

| File | Responsibility |
| --- | --- |
| `web/index.html`, `web/style.css`, `web/mark.svg` | Controls, responsive panels and original mark |
| `web/cornice.svg`, `web/arches.svg` | The carved band under each panel title in New York and Gotham. The other cities draw theirs in `style.css` |
| `web/project.js` | Filters, reading, coverage, analysis, change states and diff |
| `web/plan.js`, `web/district.js`, `web/lots.js` | Stable parcels, skyline scale, neighborhoods, coastline and building placement |
| `web/links.js`, `web/go-imports.js` | Dependency graph, route reachability, duplicate groups and local Go package resolution |
| `web/city.js` | Mesh primitives, buildings, bridges and cutaways |
| `web/renderer.js`, `web/shaders.js` | WebGL buffers, shader programs and software fallback |
| `web/island.js` | Park, waterfront, monument, boroughs, world assembly and traffic |
| `web/app.js`, `web/controls.js`, `web/camera.js`, `web/panels.js` | Scene coordination, input, camera, inspector and search |
| `web/updates.js`, `web/timeline.js` | Apply live batches, update the layout and manage retained history |
| `web/sound.js` | Sounds for changes, made in the browser, and the switch that mutes them |
| `web/flight.js` | The helicopter tour: its loop around and over the city, and how the camera joins it. Also the ride behind the car of the city |
| `web/deck.js` | The ride on the deck of the ferry, in the realistic city |
| `web/realistic.js`, `web/towers.js`, `web/masonry.js`, `web/streetlife.js` | New New York: its districts, the bodies and materials of its buildings, its vehicles, boats, trees and landmark |
| `web/antennas.js` | The masts, cell towers and small antennas of that city |
| `web/lighting.js`, `web/daylight.js`, `web/facades.js`, `web/water.js`, `web/atmosphere.js` | How that city is drawn: its passes, surfaces, windows, water and sky. Other cities don't use them |
| `web/photo.js` | A photo of the view, with or without names and single islands, to save or copy |
| `web/feed.js` | Frames and changes: what every source sends |
| `web/sources.js` | The local reader and folders opened in the browser |
| `web/github.js` | Public GitHub repositories and their new commits |
| `web/player.js` | The order, the steps and the clock of a timelapse, in both directions |
| `web/session.js` | Opening a project, following it, and the timelapse controls |
| `native/window.swift` | That window on macOS, with the system's web engine |
| `native/direct.swift`, `native/stage.js` | A trial on macOS: the page's scripts on a stand-in page, drawn with OpenGL |
| `server/main.go`, `server/serve.go` | The executable and the Docker image: options, the page, and live changes |
| `server/project.go`, `server/git.go`, `server/setup.go` | Its reader for files, commits, compose files and Xcode projects. It follows the shared files in `web/` |
| `server/js.go` | Text, numbers and the order of names as JavaScript has them |
| `server/window.go` | Opens the map in a window of its own, and ends with it |
| `embed.go`, `native/*.go`, `go.mod` | What the executable carries inside it. Go can only embed files below the folder of the Go file, so `embed.go` stays at the top |
| `tools/harbor.sh`, `tools/bundle.sh` | Open a project with Docker in one command, and pack the image for another computer |
| `tools/main.go`, `Makefile` | Make one executable for each system, and the release archives |
| `web/families.js` | More building shapes for each kind of code, and for tests, routes, commands and setup files |
| `web/steampunk.js`, `web/steam-parts.js`, `web/steam-roofs.js`, `web/steam-buildings.js`, `web/cyberpunk.js` | Steampunk and Cyberpunk shapes, roofs and scenery |
| `web/xcode.js` | The targets of an Xcode project and the files in each |
| `web/motion.js` | Turning wheels and flying craft |
| `web/live.js` | The city in pieces, movements, cranes and dust |
| `web/wreck.js` | Demolition, rubble and the bulldozer |
| `web/land.js` | Land bridges to islands that no API bridge reaches: their place, shape, road and list of shared code |
| `web/patrol.js` | Police cars for code that guards something, and the streets and bridges that they and the car of the city take |
| `web/logos.js` | The logo of each language as triangles, for the banners at the doors. From Simple Icons and Devicon |
| `web/address.js` | The name of its file at the foot of every building, hung on the wall that is there and drawn from close by only |
| `web/cars.js` | The car each city is known for: a cab, the Batmobile, a steam carriage and a hover car |
| `web/roads.js` | The ways from each bridge into the streets, for the paving and the cars |
| `web/traffic.js` | Courses of the boats, vehicles and lanes on the bridges |
| `web/rails.js` | Elevated lines, stations and trains for live updates |
| `web/calls.js` | How big and how slow each endpoint is, from the code |
| `examples/activity.json` and `examples/reporter.cjs` | Example activity input and optional Node counter |
| `tests/test-project.cjs` | A small generated project for the tests |
| `tests/test-reader.cjs` | Offline fixture reader for comparison with Go. It never opens a port |
| `server/*_test.go` | Go reader, HTTP, Git, watcher, concurrency and benchmark cases |
| `tests/run.cjs` | Runs the main suites in parallel. The server suite runs local and live cases against the Go executable |
| `tests/monitor-test.cjs` | Source model, filtering, lifecycle, coverage and diff tests |
| `tests/local-test.cjs` | Temporary Git checkout, reader, reporter and loopback protocol tests |
| `tests/source-test.cjs` | GitHub against a stand-in, the same project from a folder and a repository, the timelapse |
| `tests/live-test.cjs` | Live updates over HTTP, what the page is told about a timelapse, and snapshot mode |
| `tests/server-test.cjs` | The Go server against `tests/test-reader.cjs`, on awkward, random and changing projects, and its command line, browser launch and windows. Needs Go |
| `tests/build-test.cjs` | What goes into the executable and the image, and direct drawing without a graphics card |
| `tests/scene-test.cjs` | Headless rendering, ray picking, UI state, lot stability and a 480-file fixture |
| `tests/test-scene.cjs`, `tests/regression-test.cjs`, `tests/links-test.cjs` | Shared scene harness, Go import resolution, graph behavior, history limits and playback races |
| `tests/realistic-test.cjs` | New New York: every building inside its lot, 3,000 buildings without copies, antennas, vehicles, boats, landmarks and each step of its pictures |
| `tests/browser-test.cjs`, `tests/benchmark.cjs` | Chrome WebGL checks and synthetic frontend workloads |

The browser and native viewer load classic scripts in order. Some names are still shared across files. Go imports are matched by full path using the nearest mapped `go.mod`, including nested modules. The analyzer reads import aliases and declared package names. It skips ambiguous paths and does not infer a local package from a directory suffix alone. This is a text-based approximation that can miss build constraints, replacements and generated code.

See [verification and packaging](verification.md) for automated checks. For manual acceptance, open the app in the target browser, orbit and zoom, select a source file, toggle Cutaway, edit and save it, scrub to the earlier frame, then verify that coverage and Data match your own input files.

# Code Harbor instructions

The [README](../README.md) has the quick start. This page has the rest.

- **Running it:** [live, timelapse or snapshot](#live-timelapse-or-snapshot) · [in the browser only](#in-the-browser-only) · [with Go](#run-it-with-go) · [with Docker](#run-it-with-docker) · [all options](#more-ways-to-run-it) · [troubleshooting](#troubleshooting)
- **Reading the city:** [controls](#explore) · [boroughs and buildings](#boroughs-and-buildings) · [what the code is built from](#what-the-code-is-built-from) · [library](#the-public-library) · [languages](#languages) · [services and the port](#services-and-the-port) · [islands, bridges and models](#islands-bridges-and-models) · [traffic](#traffic) · [the two cities](#the-cities)
- **Going further:** [coverage and activity](#bring-coverage-and-activity) · [changing the code](#verify-or-modify)

## Live, timelapse or snapshot

| You want to | Add | What happens |
| --- | --- | --- |
| Watch the project as you work | nothing | The city follows the folder and changes as files are saved |
| See how it was built | `--timelapse 5` | The city goes up from an empty island in 5 minutes, then follows your edits |
| See it taken down | `--timelapse 5 --reverse` | The finished city comes down, building by building, to an empty island |
| Look at it as it is now | `--snapshot` | The city is drawn once. Later edits are not shown |

```sh
go run ./server "/path/to/your/project" --timelapse 5
```

With Docker, put the option after the folder:

```sh
docker run --rm -it --init -p 127.0.0.1:7070:7070 -v "/path/to/your/project:/project:ro" code-harbor /project --timelapse 5
```

**What moves when a file is saved:**

| Change | In the city |
| --- | --- |
| New file | A crane and scaffolding appear, and a building goes up |
| Edited file | The building shakes and takes its new size |
| Deleted file | The building is demolished. Tall ones are blown up and fall into their own dust, low ones meet a wrecking ball. A bulldozer clears the rubble |
| Much bigger project | The streets are laid out again, and the buildings move to their new lots |

You can start with an empty folder. The first building goes up when you save the first file.

The timeline keeps up to 400 local frames, 60 GitHub frames or 24 frames for files chosen once. Older frames drop off sooner if the estimated cost of the history exceeds 96 MiB. Your newest frame stays available.

**The timelapse:**

- It takes up to 10 minutes. Parts of a minute work too, such as `--timelapse 0.5`. Without a number it takes 45 seconds to 4 minutes, depending on the size of the project.
- It starts when you open the page. You can also start one at any time with **Timelapse**, at the bottom of the page.
- The three buttons at the top work like a tape: take it down, pause, build it. Change direction whenever you like. The list next to them sets the length, and the cross goes back to the finished city.
- Files appear in the order Git first saw them, and go in the opposite order. Files of the same commit go up folder by folder, code first, then tests, then pages.
- Changes make a sound: a rumble when the ground shifts or a building comes down, hammers when one goes up, two knocks when one changes, a swell of water for a new island and plucked cables for a new bridge. Sound starts muted: turn it on, or off again, with the speaker at the right, or M. Your browser remembers that for the same address, and allows sound only after you have clicked on the page or pressed a key. When on, changes also sound while the tab is in the background.
- A building under a crane is a file that is still being written. Longer files go up in up to four steps.
- It uses your real files and writes nothing. At the end the city is the same as the normal one. Edits you make on the way show up too.

## In the browser only

The whole app is the `web` folder: plain files that any web host can serve, and that also work when you open `web/index.html` from your disk. There is no server part.

**Open a GitHub repository.** Choose **Open project** and paste its address. These all work:

| Address | What opens |
| --- | --- |
| `github.com/owner/name` | The main branch |
| `github.com/owner/name/tree/some-branch` | Another branch |
| `github.com/owner/name/tree/main/src` | One folder, good for a large repository |

- The page looks for new commits every 2 minutes while it is open. Each one is shown by itself, with its title on the timeline, and a link to GitHub under Activity.
- The last five commits are on the timeline from the start.
- What has been read is kept in the browser, so opening a repository again is quick.
- It maps up to 500 files. To change that, type another number in the same window, up to 3,000. See [how many files to map](#how-many-files-to-map).

**Put it on GitHub Pages.** Fork this repository, then choose **Settings → Pages → Deploy from a branch**, `main` and `/ (root)`. The page opens on the repository it was published from, so your fork shows itself.

**Share a link.** On a web host, the address of the page opens the same city for anyone: `?repo=owner/name`. Add `&timelapse=2` to build it in 2 minutes, `&reverse` to take it down, `&city=new-york`, `&city=gotham`, `&city=steampunk` or `&city=cyberpunk` for another city, or `&max=3000` for more files.

**Open a folder on your computer.** Chrome and Edge can watch a folder: choose **Watch folder**, and saved files show at once. Other browsers can load it once. This doesn't read Git's history or ignore rules. Use Go or Docker for those.

A page from a web host can only talk to itself and GitHub. Your folder stays in your browser.

## Run it with Go

Check your version with `go version`. It has to be 1.24 or newer. There is nothing to install or download. Run this in the folder with the code. The first start takes a little longer.

```sh
go run ./server "/path/to/your/project"
```

The map opens in your browser. Drag to turn the city, scroll to zoom, and click a building to see its code. The address is new each time you start it, so an old tab stops working.

No project at hand? Map Code Harbor itself with `go run ./server web`.

## Build an executable

One file with everything in it, for computers without Go or Docker. Building needs [Go](https://go.dev/dl/) 1.24 or newer, and no internet connection. On Windows, or without `make`, use `go run ./tools` with `mac`, `linux`, `windows`, `pi` or `release` instead.

```sh
make          # all four systems, in bin/
make mac      # or one of them: mac, linux, windows, pi
make setup    # this computer's version, as .local/bin/code-harbor
make release  # all four, packed with checksums in bin/release/. Mac only
make clean    # remove everything that was built
```

| File | For |
| --- | --- |
| `bin/mac/code-harbor` | Macs with Apple silicon or Intel, macOS 13 or newer. Can only be built on a Mac with Apple's command line tools (`xcode-select --install`) |
| `bin/linux/code-harbor` | 64-bit Intel and AMD Linux |
| `bin/windows/code-harbor.exe` | 64-bit Windows 10 or newer |
| `bin/pi/code-harbor` | 64-bit Raspberry Pi OS, and other ARM Linux |

```sh
.local/bin/code-harbor                     # the folder you are in
.local/bin/code-harbor /path/to/project    # another folder
.local/bin/code-harbor --window            # in a window of its own
```

- It takes the same options as `go run ./server`, and `--version` and `--licenses`.
- The Mac file is about 15 MB, and the others about 7 MB. Nothing else has to be installed to run them.
- Go's own files stay in `.local/`, inside this folder. Nothing is written to your home folder.
- From your home folder or the top of the disk, it asks for a path instead of reading everything.
- Commit history needs Git on the computer. Without it, the map shows the files only.
- To use a downloaded archive, unpack it and start the file inside: `tar -xzf code-harbor-*-mac.tar.gz`, then `./code-harbor /path/to/project`.
- The files are not signed by a known developer. If macOS refuses one that you downloaded, allow it under **System Settings → Privacy & Security**. On Windows, choose **More info → Run anyway**.

## Open it in its own window

| Command | What opens | Where |
| --- | --- | --- |
| No option | The page in your browser | Everywhere |
| `--window` | A window without a browser on a Mac, drawn by the web engine in macOS. Elsewhere the same as `--window app` | Everywhere |
| `--window app` | Chrome, Edge or Chromium without tabs or an address bar | Where one is installed |
| `--window direct` | A trial: the city straight on the graphics card, with no web page | Mac |

- Closing the window stops the map, and Ctrl+C closes the window.
- These windows keep nothing between runs, so sound is muted each time.
- For another browser of the Chrome family, set `CODE_HARBOR_BROWSER` to its program.
- `--window direct` shows the city, its names and live changes. Drag, scroll, the arrow keys, + and - move the view, and H goes back. It has no panels, search, code, timelapse, photos or sound, and doesn't open GitHub repositories.
- On a Mac, the window without a browser is only in the executable. `go run ./server --window` uses Chrome, Edge or Chromium.

## Run it with Docker

Start [Docker](https://docs.docker.com/get-docker/) first. The image holds only Code Harbor and Git, and is about 30 MB.

**Build the image once,** in the folder with the code. Do it again after you update the code.

```sh
docker build -t code-harbor .
```

**Run it on any project,** and open the address it prints:

```sh
docker run --rm -it --init -p 127.0.0.1:7070:7070 -v "/path/to/your/project:/project:ro" code-harbor
```

- **On Windows,** write the path like `C:\Users\Alex\store`.
- **To add options,** put them after the folder: `code-harbor /project --history 5`.
- **If port 7070 is taken,** change all three numbers: `-p 127.0.0.1:8000:8000` and `code-harbor /project --port 8000`.
- The map calls the project "project" when it is started this way.

**On a Mac or Linux, one command does both,** keeps the project's name and opens the browser:

```sh
tools/harbor.sh "/path/to/your/project"
```

Options go at the end, such as `--history 5`. If port 7070 is taken, choose another: `PORT=8000 tools/harbor.sh "/path/to/your/project"`.

Press Ctrl+C to stop. Your project is mounted read-only, so Code Harbor can't change it, and `127.0.0.1` means that only your computer can open the map. Keep that part of the command.

### Take it to a computer without the code

Pack everything into one file:

```sh
tools/bundle.sh
```

This writes two files of about 13 MB to `bundles/`: `code-harbor-amd64.tar.gz` for Windows, Linux and Intel Macs, and `code-harbor-arm64.tar.gz` for Apple silicon Macs. Copy the right one over. That computer needs only Docker:

```sh
docker load -i code-harbor-amd64.tar.gz
docker run --rm -it --init -p 127.0.0.1:7070:7070 -v "/path/to/your/project:/project:ro" code-harbor
```

## More ways to run it

These use Go. With the executable, write `code-harbor` in place of `go run ./server`. `--history`, `--max-files`, `--timelapse` and `--snapshot` work with Docker too.

If the project uses Git, add up to ten recent commits to the timeline.

```sh
go run ./server "/absolute/path/to/your/project" --history 5
```

On Windows, a PowerShell command can look like this.

```powershell
go run .\server "C:\Users\Alex\Projects\store" --history 5
```

To run it from anywhere, [build the executable](#build-an-executable) and copy it to a folder on your `PATH`. Then use `code-harbor "/absolute/path/to/your/project"`.

| Option | Effect |
| --- | --- |
| `--history 5` | Put up to 10 recent commits on the timeline |
| `--max-files 3000` | Map more or fewer than the default 500 files, up to 3000 |
| `--activity counts.json` | Show reported traffic and retired files |
| `--timelapse 5` | Build the city from nothing in up to 10 minutes, then follow your edits |
| `--reverse` | Play the timelapse backward: take the city down to nothing |
| `--snapshot` | Draw the city as it is now, and don't follow edits |
| `--port 7070` | Use the same port every time, instead of a free one |
| `--no-open` | Print the address without opening a browser |

Keep the printed address private. A saved file shows on the map in well under a second, or within two seconds with Docker. The Activity panel lists the changes. A timelapse leaves out `--history`.

### How many files to map

The map holds up to 500 supported files, and you can choose any number up to 3,000:

- **On the page:** choose **Project**, type a number under **Files to map at most**, then **Update this map**. It works for a GitHub repository, a folder opened in the browser, and a folder you started with Go or Docker. A live Go reader shares its file limit with all pages connected to it. For a frozen `--snapshot`, restart the command with `--max-files` to change the limit.
- **When you start it:** add `--max-files 3000`.

More files take longer to load and need a faster computer. When a project has more than the limit, code comes before tests, and tests before pages and examples. Project shows how many were left out. You can also open one folder of it, such as `/work/store/packages/payments/src`.

A file can be up to 650,000 bytes. All files together can be about 19 MB with the default, and up to 112 MB with 3,000 files. The reader only reads files and Git objects. It never runs the target application, builds or tests.

## Try the sample activity

```sh
go run ./server web --activity examples/activity.json
```

This maps Code Harbor's own front-end source. The supplied example marks `plan.js` as retired and gives four files illustrative traffic counts. In the browser, switch on Data and select `island.js`.

## Explore

| Action | Control |
| --- | --- |
| Orbit and zoom | Drag, scroll or pinch |
| Pan left and right | ← and →, or the arrows at the right. Hold to keep going. A sideways swipe on a trackpad works too |
| Pan any way | The arrow keys, W A S D, Shift-drag, right-drag, or two fingers on a touch screen |
| Move the map | W A S D |
| Return to the skyline | H |
| Fly around and over the city, round after round | The helicopter at the right, or F. Drag, zoom or press Esc to take over |
| Cross the harbor on the deck of the ferry, in New New York | The ship at the right, or B. Use it again, or Esc, to zoom back out |
| Ride right behind the car of the city | The gold button at the right, or C. Use it again, or Esc, to zoom back out |
| Take a photo of the view, to save or copy | The camera at the right, or P |
| Turn sounds on, or mute them | The speaker at the right, or M |
| Leave an island out of the photo | Its switch under **Islands in the photo**. The map itself stays as it is |
| Find a source file | Ctrl+K or ⌘K |
| Read or compare code | Click a building and choose Source, Changes or History |
| See the office interior | Cutaway, then Restore roof |
| Follow requests | Enable Data, then select a building |
| Inspect line coverage | Supply `lcov.info` and enable Test coverage |
| See the previous shape | Enable Old outlines and move the time slider |
| Pause live updates | Project → Pause monitoring |
| Play, stop or reverse a timelapse | Timelapse at the bottom, then the buttons at the top |
| See a borough, a language, a service, a construct or a stack of pages | Click its name on the map or in the lists on the left |
| Turn on the night lights | Layers → Night |
| Switch between New New York, New York, Gotham, Steampunk and Cyberpunk | City, at the top of the page |
| Close the panel and zoom back out | ×, Esc, or a click on the water |

## Boroughs and buildings

| What you see | What it means |
| --- | --- |
| Borough | A folder. It is one connected area with its own colors. Large folders open into their subfolders |
| Name with a ~ | Files loose in one large folder, grouped by name and use. It is a guess and not a folder |
| Height | Two things added together: nonblank lines, and how much depends on the file |
| Width | How much depends on the file. A long file nothing needs is slim |
| Columns at the door | Much of the code depends on this file |
| Name on the roof | The biggest few in each borough. Turn off Roof titles to hide them |
| Sign by the door | The name of the file, on every building. It shows when you are close: on a ride, or zoomed in. Turn off Address signs to hide them |
| Fire escapes | Decision points, up to 11 flights and the height of the front |
| Boards over the windows | Retired |
| Walkway between two buildings | The two files use each other a lot |
| White building with panes | HTML pages. Each pane is one file, because HTML is about how things look |

What depends on a file is counted from the files that import it, leaving out tests, docs and examples, plus the endpoints it serves, the connections it opens and whether it is a way in, such as `main.py`. The count is damped, so one popular file does not flatten the rest.

Swift files share names without importing each other. So for Swift the map counts the files that mention a type, a global function or variable, or a member added by an extension. In a Swift package, a name from another target counts only when that target is imported. A name is left out when it could mean more than one file, when Swift or SwiftUI uses it widely itself (`.title`, `.onAppear`), or when the extension adds a protocol. `x.name` counts for an extension of one of your own types only if the file also mentions that type.

Code is always the tallest. Pages, style sheets, generated files, terminals, model landmarks and scenery stay under the typical code building.

Docs, tests, tools and examples in their own top-level folders get an island of their own when the running code never imports them. A land bridge joins it to the main island.

## What the code is built from

The construct a file has most of gives its building a shape, from a small family of related ones. Up to four others add a part to it. The language still sets the material, and every city uses the same shapes in its own style.

| Construct | Mostly this | Some of it |
| --- | --- | --- |
| Threads | Shafts side by side that meet: three to five of them, two towers with bridges, or a bundle of nine | A bundle of pipes up the wall |
| Waiting on others (async) | No shape of its own | A lift on the outside wall |
| Classes and objects | Houses that belong together, one for each class, up to four: a cluster, a row, or a main house with wings | Oriel windows |
| Data models | Records in order: a filing cabinet, a bookcase, or cards in a file | Three drawers at the foot of the wall |
| Queries | Something that lets only some things through: a gate with bars, a funnel, or sluice gates | A small gate on the roof |
| Databases | Round, with dark bands: silos, thick platters, or a round hall | A small silo behind the building |
| Caches | A great tank on the roof: a drum, a bulb on a stem, or two globes | A small tank on the roof |
| Trees and graphs | A trunk with branches: it parts in two and in two again, holds out rooms, or carries the top floors | A branching mast on the roof |
| Maps and sets | Equal places, some of them taken: pigeonholes, glass rooms, or a honeycomb | A small rack on the wall |
| Lists and queues | Equal parts in a pile, one pushed out: boxes, open floors, or crates | A small pile on the roof |
| Functional code | A tower that changes on the way up: it curves, twists, slopes, sways, climbs in steps, or turns block by block | A small twisted column on the roof |
| Screens | A front to look at: laid out like a page, a picture house, or windows over each other | A screen on the wall |
| Plain code | The usual shape for the age of its language | |

Some buildings show what a file is for. Tests always do, whatever they are built from. The others do when no construct stands out.

| Kind of file | Building | Found by |
| --- | --- | --- |
| Tests | A school with a bell tower, a tower in a test rig, or a laboratory | Its name or folder |
| Web routes | A railway station, or a tower where four ways meet | Its name or folder, or a route in the code |
| Commands and scripts | A fire station, or a windmill | Its name or folder, a shell script, or reading its arguments |
| Setup and settings | A works with a crane, or a depot | Its name or folder |

Each city has more than 50 types of building. Two buildings of one type still differ in windows, shade, spacing, doors and roofs, and in Gotham in their gargoyles too: horned beasts, hounds, raptors, imps, serpents and hooded watchers. These details only add variety. They follow from the building's place on the map, so a building keeps its look.

Design patterns add signs:

| Pattern | Sign |
| --- | --- |
| Observer, Factory, Strategy | A radio mast, a workshop with a sawtooth roof, three wings on one base |
| Singleton, Builder, Decorator | A pole with a gold tip, scaffolding, gold bands |
| Adapter, Repository, State machine, Iterator | A plug on the wall, a vault door, a clock, a ladder |

- **Built from**, on the left, lists only what the code uses. The large number counts buildings with that shape, and the small one counts buildings that only have the part. Click one to fade everything else.
- **Walkways** join two buildings whose files use each other at least 6 times, when they stand close and nothing is in the way. They get a second floor at 16 uses and a third at 40. Connections in the layers hides them.
- **All of this is a guess.** It counts words in the code and never runs it. Click a building to see what it was taken for. The words are in `web/constructs.js` and the shapes are in `web/forms.js` and `web/families.js`.

## The public library

One building holds every outside library the code uses. It stands in the park of the main island: white marble with two stone lions in most cities, dark stone with winged beasts in Gotham.

- **Each book is one library,** in the color of its language. It is thicker when more files import it.
- **The building grows with the number of libraries,** on a scale from 0 to 100: one point for each library, and 100 from there on.

| Size | The building |
| --- | --- |
| 0 to 19 | The main building |
| 20 to 39 | and a wing on the right |
| 40 to 59 | and a wing on the left |
| 60 to 79 | and a reading hall at the back |
| 80 to 100 | and a hall on top: a copper dome in most cities, a spired tower in Gotham |

- **Click the building,** or Libraries in the list on the left, to see them all. Click a name to light up every file that imports it, with the line.
- **Only what is used counts.** A library gets a book when a file imports it. One that a manifest only lists gets none. Modules that come with the language, such as `json` or `fs`, are left out, and so is the project's own code.
- **Manifests add the version** and tell an outside name from a folder of your own: `package.json`, `pyproject.toml`, `requirements.txt`, `setup.cfg`, `Pipfile`, `go.mod`, `Cargo.toml`, `Gemfile`, `composer.json`, `pom.xml`, `build.gradle` and `.csproj` files. Lock files are not read.

The code for this is in `web/library.js`.

## Languages

The older a language is, the older its buildings look. A banner by the door has the logo of the language. The list at the left has the year it was first released, which says nothing about the age of the file.

| First released | New York | Gotham | Steampunk | Cyberpunk | Languages |
| --- | --- | --- | --- | --- | --- |
| Up to 1979 | Carved stone, arches, deep cornices | Dark carved stone | Stone guildhalls, clock towers | Old stone with lights bolted on | C, SQL, Shell |
| 1980 to 1989 | Art Deco | Black stone with bronze edges | Brass Deco, globes and rings | Chrome Deco, blades of light | Objective-C, C++, Perl |
| 1990 to 1994 | Brick and masonry towers, lofts, walk-ups | Sooty brick with pale stone edges | Brick mills, furnace towers, red tiles | Stacked homes | Python, R, Lua |
| 1995 to 2003 | Plain mid-century slabs | Raw concrete ribs and fortresses | Riveted iron boilers | Concrete megablocks | Java, JavaScript, PHP, Ruby, CSS, C# |
| 2004 to 2013 | Glass | Iron arches and black glass | Glasshouses on iron ribs | Black glass split by light | Scala, F#, Sass, Clojure, Go, Kotlin, Dart, TypeScript, Elixir |
| 2014 and later | Pale and faceted glass | Thorns of glass and twisted iron | Clockwork in brass frames | Glass between rings of light | Swift, Vue, GDScript, Rust, Zig, Svelte, Astro |

The Languages list on the left counts nonblank lines. Click a language to fade every other building. The borough still sets the colors. Some languages have more than one possible year: Shell is dated by the Bourne shell, and Rust by version 1.0. The years are in `web/languages.js` and the styles are in one file for each city, such as `web/newyork.js`.

## Services and the port

| What you see | What it means |
| --- | --- |
| Colored roof with an emblem | The file opens the connection to that service |
| Colored edge | The file works through a connection opened elsewhere |
| Container ship | One container from a compose file. A longer ship has more lines of configuration, and carries four crates for each. The six longest lie along the quay and the rest wait at anchor |
| Quay with its own ships | Amazon services other than Bedrock |
| Warehouse | A store the code keeps data in. Databases and Amazon stores are on the water. Browser storage and local files stand on the island whose code uses them |
| Tractor trailer, with Data on | Data on its way between a warehouse and a file that opens it, in the color of the store, or an answer coming back over a bridge |
| Bookstore, post office, restaurant | A guess at what a building works with: documents, messages, or requests that a model answers |

Cranes, trailers at the loading doors and containers in the yard are scenery. Turn the shops off with Shops in the layers. To change what a shop stands for, edit the table at the top of `web/shops.js`.

PostgreSQL, MySQL, SQLite, Amazon S3, SQS, DynamoDB, Docker, Redis, MongoDB, Elasticsearch, Kafka, RabbitMQ, LiteLLM, Stripe, email and Slack are recognized from imports and calls. Tests, docs and examples are left out. From a compose file the map keeps only each container's name, image and number of configuration lines. Settings and passwords are dropped.

In Swift, they are recognized by the package a file imports and the code that opens the connection, for example GRDB, SQLite.swift, Fluent, PostgresNIO, RealmSwift, Soto, the AWS SDK, RediStack, MongoKitten and Stripe. Firebase and Supabase are recognized in Swift only. The list is the `swift` entries in `web/services.js`. Code Harbor does not open the downloaded packages, so a service hidden inside a private package does not show.

## Islands, bridges and models

When a project has a server with recognizable API routes, or an Xcode project with an app clip or a widget, the map splits into islands.

| What you see | What it means |
| --- | --- |
| Separate island | A user interface kept apart from the server. Two interfaces make two islands |
| Island with the name of a target | An app clip or a widget of an Xcode project. See [Xcode targets](#xcode-targets) |
| Land bridge | Joins an island that no API call reaches to the main one, so no island stands alone. Docs and tools are where the avenue runs on, upstream. The cars are for the code both sides share. With nothing shared, the road is empty. Click it for the list |
| Bridge | One API, such as everything under `/api/v1/graph`, between the server and an interface that calls it |
| Bridge width | Number of endpoints |
| Bridge height | Layers of code behind the endpoints, counted in files |
| Bridge type | Arch or truss: read only. Towers with hanging cables: reads and writes. Masts with straight cables: streaming |
| Bridge design, paint and night lights | Only there to tell bridges apart |
| Lamps on a bridge | The code behind it can reach a language model |
| Landing on the shore | An API of a project where no call to any API was found. Otherwise, an API that nothing calls is left out |
| Bridge to the mainland | An API of a project with no interface of its own. These bridges are shared evenly between the two shores |
| Thick bridge | Calls to a model provider. Each one has its own island: Bedrock, OpenAI ("Sam Altman Island"), Grok, Anthropic and others. A provider that nothing calls is not on the map. The bridge widens with the number of files that use the model client |
| Organ, columned hall, pagoda, field of bars | Opus, Sonnet, Haiku and embedding models. Other models are crystals |
| Flags and plinth steps | Jobs the code gives a model, and its major version |
| Purple ring | Reused code. Copies share one design, and code imported from another island is modeled again where it is used |

Click a bridge to list its endpoints, callers and server files. Click a landmark to see where the model is set and used. Find file also finds APIs and models. Turn Connections off to hide the names and purple rings.

A call is an import of the provider's library that the code uses, or a request to its address. That includes an OpenAI client pointed at another provider, and names such as `xai/grok-4` in LiteLLM. Comments, tests, price lists and borrowed type names don't count. Neither does a call that only a setting turns on: click the island to see where that switch is. An address that is put together while the program runs can be missed.

Connections are read from the text of the code. FastAPI, Flask, Express and similar routers, Next.js, NestJS, Spring, common Go routers, Vapor and Hummingbird are recognized. A Swift app gets its own island when the project also has a server, and its bridges come from the API paths in its strings. It stays on the main island if one of its files without interface code calls a model provider directly. Model providers are found in Swift from packages such as SwiftAnthropic, OpenAI, GoogleGenerativeAI, AWSBedrockRuntime and OllamaKit, or from a request to the provider's web address. Model names must be written out: `"gpt-4o"` is found, `.gpt4_o` is not. URLs built at run time, calls made through a queue and routes in other frameworks can be missed. A project with no recognized routes keeps the single island, with one bridge on each shore.

## Traffic

Cars stay on the streets, the waterfront and the bridges. Those that cross a bridge come out of the streets on one side and go into them on the other. They and the boats always move, unless your computer is set to reduce motion. Boats and parked cars are scenery.

**What drives over a bridge** shows what its calls are like:

| On the bridge | The call |
| --- | --- |
| Cars, scooters | Small reads |
| Vans, pickups | Small changes |
| Buses | Small, but slow: it waits for a model or another program |
| Trucks | Big: a file, or up to thousands of records |
| Tractor trailers | Big and slow. They hold up the traffic behind them |
| Elevated train | Live updates: server-sent events, WebSockets, webhooks or a streamed answer |

- More vehicles mean more places in the code that make the call. Calls repeated on a timer count three times.
- These are estimates, read from the code. Nothing is measured. Click a bridge to see the reason for each endpoint.

### Police cars, and the car of the city

Two police cars with flashing lights go round the streets when the code guards something. They pass close to the buildings that do it:

| What counts | Examples |
| --- | --- |
| Passwords | bcrypt, argon2, a function that checks or hashes a password |
| SSH | paramiko, ssh2, an `ssh` command, key files |
| Signing in | jsonwebtoken, passport, OAuth, NextAuth |
| Secrets | encryption, signatures, random keys |
| Safe requests | CSRF checks, a content security policy |

A word in a comment doesn't count, and neither do tests and docs.

One more car is out at all hours, whatever the code does: a yellow cab in New York, the Batmobile in Gotham, a steam carriage in Steampunk and a hover car in Cyberpunk. Click the gold button at the right to ride behind it. It goes round the streets of the main island, and from time to time over a bridge, around the other side and back. Which bridges it takes changes with every visit. When you choose another city on the way, its car takes over. A running timelapse keeps changing the streets, so pause it first.

## Xcode targets

App clips and widgets with Swift files get an island of their own. All other targets stay with the app: unit and UI tests, frameworks, watch apps and other extensions.

- **The app keeps the main island,** together with files that are in no target. When the project also has a server in another place, the server has the main island, and the app gets an island with its tests and frameworks.
- **A widget is known by its name or its code.** Xcode lists every extension as the same kind, so the map looks for "widget" in the target's name or a `Widget` or `WidgetBundle` in its files.
- **A file in several targets** stands on the main island if the app has it, or else with the first target. The other islands show it again, with a purple ring. So does code that one island uses from another.
- **Targets are read from `project.pbxproj`,** both the folders of Xcode 16 and the file lists of older versions. The map keeps only names, kinds and source paths from it. A project file that Git ignores, as with XcodeGen or Tuist, is not seen.
- Targets of a Swift package don't get islands.

The code for this is in `web/xcode.js`.

## The cities

Pick New New York, New York, Gotham, Steampunk or Cyberpunk at the top of the page. New New York opens first, or New York where the browser or graphics card can't draw it. Your pick lasts until you close the tab.

All five cities share one plan and one set of rules. Switching moves nothing, so a building keeps its place, its size and its meaning. Only the style and the light change.

**New York** has stepped stone towers, dark slabs, glass towers, brick blocks, lofts and walk-ups side by side, in low evening sun. None of them copies a real building.

**Gotham** is Gothic all over: cathedrals, buttressed towers, chapels and manors, with pointed windows, wheel windows, spires, and winged gargoyles on the ledges. The age of the language picks the material, so old code is carved stone and new code is thorns of glass. Rusty bridges, low cloud, fog and wet streets go with it. Gargoyles and wheel windows are decoration. Its signal on the cloud follows your changes:

| Signal | What it means |
| --- | --- |
| Bright | The snapshot on screen has changed files. The beam rises from the borough with the most of them, and the label counts them |
| Dim | Nothing changed in this snapshot |

**Steampunk** has burgundy brick, plaster, brass, boilers and glasshouses in low sun through coal smoke. Pipes climb the outside walls, and some buildings are odd shapes stacked off center, held up by great turning gears. The tall ones are rookeries: timber houses piled up around a shaft, on struts and under roofs of their own, with turrets, hoists, pennants and a balloon on a line. Lower buildings add domed observatories, conservatories, water wheels, engine works, gatehouses between copper tanks, minsters, clock houses, vats, alehouses, forge tents, chimney works, stair towers, villas and shops with a great cog on the roof. The shaft keeps the material of the language, and a file with a shape from [What the code is built from](#what-the-code-is-built-from) keeps that shape. Airships cross the water.

**Cyberpunk** has wet streets, neon and black glass after dark. Among the glass stand stained concrete high-rises: piled slabs, towers caged in great crosses, a slab split by an open lift shaft and eight-sided towers with heavy collars, with lattice masts, dishes and slack cables on top. Lower down are plant rooms and cooling works. Their ochre panels are paint, and never lit like the gold windows of tested code. Flying cars cross the water. One building in the whole city carries a great animated display. It goes where the opening view sees it best, and leaves stairs, banners and service colors clear.

In both, decoration keeps away from the colors that carry meaning. Gold windows are still tested code, so rooms are lit in pale green in Steampunk, and in cyan and pink in Cyberpunk. The airships, balloons, gears, water wheels, furnaces, aerodrome, neon, great display, flying cars, relay tower and light shafts are scenery. What moves stands still when your system is set to reduce motion, or when the browser has no WebGL.

**New New York** is drawn like a photograph: low golden sun, long shadows, rooms behind the windows, glass that mirrors its neighbors, and a calm harbor with an orange ferry. Districts are mixed from five kinds of building, after Manhattan, Brooklyn, Queens, the Bronx and Staten Island, and no two buildings are alike. Hold the view still and the picture gets finer. It needs WebGL2 and a graphics card that draws in high dynamic range. Without one, the page opens in New York, and draws this city in the simpler light of the others if you pick it.

There, the mast of an Observer is a tall tower with a red light on top: a lattice, a cell tower, a pole with platforms, a mast on cables, a broadcast tower, a needle or a cell tower dressed up as a pine, each in its own colors. Other roofs carry smaller antennas and short cell towers without a red light, and cell towers stand in the parks. Those are scenery.

The brick works in Gotham's harbor, the smoke and the steam are scenery. So is the statue in New York's harbor.

The islands bend, blocks vary in size, and larger ones have a diagonal avenue. All of this follows from file paths, so a city looks the same each time you open the same files. Material and shape are only style, unless the tables above give them a meaning.

`web/newyork.js` holds what makes it New York: street and block sizes, the bend, the shoreline, the mix of building types, colors, roofs, trees and light. `web/gotham.js`, `web/steampunk.js` and `web/cyberpunk.js` start from that table and replace the look. To add a city, add another entry to `cities` in the same way, and it appears in the list. `web/buildings.js`, `web/forms.js` and `web/families.js` hold the building shapes that any city can use. `npm test` checks that every city follows the same rules, has at least 25 types of building, and that each type fits its lot.

## Bring coverage and activity

Generate LCOV using your project's test tooling. Put `lcov.info` in the project root or `coverage/lcov.info`. If you mapped a subfolder, put the report under that folder. Matching instrumented lines light up in the building and source viewer.

For reported traffic, supply an aggregate activity file in the format shown in `examples/activity.json`. Paths must match the paths shown on the map. You can use the included `examples/reporter.cjs` in a Node development app or write the same JSON from any language.

```sh
go run ./server "/work/store" --history 5 --activity "/work/store-counts.json"
```

The reader polls this file. The city animates people and trucks based on the counts. Without counts the routes use simulated requests. Test coverage, explicit retirements and traffic do not change a building's size. Gold windows are tested code. Night alone uses cool white.

## Verify or modify

Run `go test ./...` and `npm test` from the top folder with Go, Git and Node.js 18.17 or newer. No package installation is required. The integration tests create temporary projects and run the Go executable on loopback. The separate browser check needs Chrome or Chromium. See [verification and packaging](verification.md) for commands and [the specification](Code-Harbor-Spec.md) for interfaces, algorithms, visual mappings and limits.

## Troubleshooting

- **GitHub's hourly limit is used up** — GitHub answers 60 requests an hour from one address without signing in. Opening a repository takes about 8, a timelapse up to 20 more, and looking for commits 30 an hour. The page says when it goes on by itself. Opening the same repository again costs less.
- **A repository can't be opened** — It has to be public. For a private one, clone it and use the folder.
- **The city is empty** — The folder has no supported source files yet. Save one, or choose a source folder directly. Common build and dependency directories are skipped when nested.
- **Docker can't read the Git project** — Mount the top folder of the checkout. A linked Git worktree keeps its history in another folder, so use Go or the executable for it.
- **No commits yet** — Omit `--history` until the checkout has a commit. Restart the command to load newer commits.
- **Page shows Monitoring paused** — Confirm that the folder and optional JSON file are readable and your command is still running. Choose Resume monitoring. Restarting the launcher creates a new URL.
- **Missing coverage** — Check the `SF:` entries against selected relative paths. Historical commits do not load past reports.
- **Sluggish navigation** — Use a smaller package, turn Data off, or use a browser with WebGL acceleration.
- **Sensitive project** — Work with trusted local directories and keep the printed URL, browser profile and machine private. The source viewer can display literals and old secrets in eligible files and commits.

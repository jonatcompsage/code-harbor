# Code Harbor

Code Harbor draws source code as a 3D city, in the style of New York, a dark Gotham, a steampunk city or a cyberpunk one, so you can see how a project is put together. Folders are boroughs, files are buildings, and the city changes as the code does.

**[See it live](https://jonatcompsage.github.io/code-harbor/)**, drawing its own source code.

![Code Harbor's own source code in New York](docs/new-york.jpg)

*Code Harbor drawing itself. There is also a [dark Gotham](docs/gotham.jpg).*

## What it's good for

- **Getting to know a project.** See its main parts, its largest files and what everything depends on, before you read any code.
- **Seeing how it connects.** Bridges are its APIs, app clips and widgets of an Xcode project are islands, and ships, warehouses and islands are the containers, databases and AI models it uses.
- **Watching work happen.** Save a file or push a commit, and its building changes. This also works while an AI agent writes the code. Each kind of change has its own sound, once you turn sound on.
- **Telling its story.** Play the project as a timelapse, from the first file to today, or take it down again.
- **Reading and comparing code.** Click a building for its source, its changes and its Git history.

It only reads your files. It never runs or changes them, and source from your computer never leaves it. You need no account or API key.

## Install

There is nothing to build or install for the browser or Node.js. Get the code:

```sh
git clone https://github.com/jonatcompsage/code-harbor.git
cd code-harbor
```

| To run it | You need |
| --- | --- |
| In the browser | A current browser. For a public GitHub repository, you don't even need the code: use the [live page](https://jonatcompsage.github.io/code-harbor/) |
| With Node.js | Node.js 18.17 or newer, and Git |
| With Docker | Docker. Build the image once: `docker build -t code-harbor .` |

## Run it

**In the browser.** Open the [live page](https://jonatcompsage.github.io/code-harbor/), or `web/index.html` from your copy. Choose **Project** and paste the address of a public GitHub repository.

**With Node.js,** on a folder:

```sh
node start.cjs "/path/to/your/project"
```

**With Docker,** on a folder:

```sh
docker run --rm -it --init -p 127.0.0.1:7070:7070 -v "/path/to/your/project:/project:ro" code-harbor
```

Open the `http://127.0.0.1:…` address it prints. Node.js opens it for you. Press Ctrl+C to stop.

**Both take a GitHub address too:**

```sh
node start.cjs https://github.com/owner/name
```

```sh
docker run --rm -it --init -p 127.0.0.1:7070:7070 code-harbor https://github.com/owner/name
```

## Run modes

| Mode | Add | What you see |
| --- | --- | --- |
| Live | nothing | The city as it is now. It changes as files are saved or commits are pushed |
| Timelapse | `--timelapse 5` | The city goes up from an empty island in 5 minutes, then follows your edits. Up to 10 minutes |
| Reverse | `--timelapse 5 --reverse` | The finished city comes down, building by building |
| Snapshot | `--snapshot` | The city as it is now. Later edits are not shown |

With Node.js, put the option at the end:

```sh
node start.cjs "/path/to/your/project" --timelapse 5
```

With Docker, put it after the folder inside the container, `/project`:

```sh
docker run --rm -it --init -p 127.0.0.1:7070:7070 -v "/path/to/your/project:/project:ro" code-harbor /project --timelapse 5
```

To run it without Node.js or Docker, build one file of 7 to 15 MB with `make setup`, and add `--window` to open it in a window of its own. See [Build an executable](INSTRUCTIONS.md#build-an-executable).

On the page, **Timelapse** plays one at any time, and **City** switches between New York, Gotham, Steampunk and Cyberpunk, the helicopter flies you around and over the city, the gold button puts you behind its cab, Batmobile, steam carriage or hover car, and the camera saves a photo of the view.

## More

- **[INSTRUCTIONS.md](INSTRUCTIONS.md)** has everything else: what each building, bridge and vehicle means, all options, sharing links, GitHub Pages, large projects and troubleshooting.
- **[Code-Harbor-Spec.md](Code-Harbor-Spec.md)** describes how it is built.
- **To contribute,** fork the repository, run `npm test`, and open a pull request against `main`.

## License

[MIT](LICENSE)

The language logos are trademarks of their owners. Their outlines come from [Simple Icons](https://simpleicons.org) and [Devicon](https://devicon.dev).

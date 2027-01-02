//go:build native

// Package native carries the window programs for macOS inside the Mac build.
package native

import "embed"

// `make mac` builds the two programs first.
//
//go:embed built/code-harbor-view built/code-harbor-direct built/stage.js
var Files embed.FS

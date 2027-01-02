//go:build !native

// Package native carries the window programs for macOS inside the Mac build.
package native

import "embed"

// Only the Mac build carries windows of its own.
var Files embed.FS

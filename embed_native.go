//go:build native

package harbor

import "embed"

// The two window programs for macOS. `make mac` builds them first.
//
//go:embed .local/native/code-harbor-view .local/native/code-harbor-direct .local/native/stage.js
var Native embed.FS

const NativeFolder = ".local/native/"

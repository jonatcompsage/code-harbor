//go:build !native

package harbor

import "embed"

// Only the Mac build carries windows of its own.
var Native embed.FS

const NativeFolder = ""

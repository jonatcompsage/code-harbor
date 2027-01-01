// Package harbor holds what the executable carries inside it. The server is in server/.
package harbor

import "embed"

// The page, as it is served.
//
//go:embed web/*.html web/*.css web/*.svg web/*.js
var Web embed.FS

// Package is read for the version number.
//
//go:embed package.json
var Package []byte

//go:embed LICENSE
var License string

package main

// Where Go and JavaScript treat text differently, this follows JavaScript, so that
// the page gets the same from this server as it makes of a folder by itself.

import (
	"bytes"
	"encoding/json"
	"math"
	"strconv"
	"strings"
	"unicode"
	"unicode/utf8"
)

// What \s means there, for use inside [ ].
const jsSpace = `\t\n\v\f\r \x{a0}\x{1680}\x{2000}-\x{200a}\x{2028}\x{2029}\x{202f}\x{205f}\x{3000}\x{feff}`

// What . means there: anything but the end of a line.
const jsAny = `[^\n\r\x{2028}\x{2029}]`

func isSpace(r rune) bool {
	return r >= 9 && r <= 13 || r == ' ' || r == 0xa0 || r == 0x1680 || r >= 0x2000 && r <= 0x200a || r == 0x2028 || r == 0x2029 || r == 0x202f || r == 0x205f || r == 0x3000 || r == 0xfeff
}

func trim(s string) string { return strings.TrimFunc(s, isSpace) }

// Bytes as text. Each broken sequence becomes one mark, however much of it there is.
func decode(b []byte) string {
	if utf8.Valid(b) {
		return string(b)
	}
	var out strings.Builder
	out.Grow(len(b) + 16)
	for i := 0; i < len(b); {
		r, n := utf8.DecodeRune(b[i:])
		if r != utf8.RuneError || n > 1 {
			out.Write(b[i : i+n])
			i += n
			continue
		}
		out.WriteString("\uFFFD")
		c, low, high, more := b[i], byte(0x80), byte(0xBF), 0
		switch {
		case c >= 0xC2 && c <= 0xDF:
			more = 1
		case c >= 0xE0 && c <= 0xEF:
			more = 2
			if c == 0xE0 {
				low = 0xA0
			} else if c == 0xED {
				high = 0x9F
			}
		case c >= 0xF0 && c <= 0xF4:
			more = 3
			if c == 0xF0 {
				low = 0x90
			} else if c == 0xF4 {
				high = 0x8F
			}
		}
		i++
		for ; more > 0 && i < len(b) && b[i] >= low && b[i] <= high; more-- {
			i++
			low, high = 0x80, 0xBF
		}
	}
	return out.String()
}

func toJSON(v any) []byte {
	var out bytes.Buffer
	e := json.NewEncoder(&out)
	e.SetEscapeHTML(false)
	if err := e.Encode(v); err != nil {
		panic(err)
	}
	return bytes.TrimSuffix(out.Bytes(), []byte("\n"))
}

func toNumber(s string) float64 {
	if s = trim(s); s == "" {
		return 0
	}
	n, err := strconv.ParseFloat(s, 64)
	if err != nil {
		return math.NaN()
	}
	return n
}

// The order of names for a reader, as localeCompare gives it: signs, digits, then
// letters, where accents and then capitals only decide between equal names.
const signOrder = "_-‐‒–—―⁓,;⁏:!¡?¿‽.·⁕⁖⁘⁙⁚⁛⁜⁝⁞'‹›\"«»()[]{}⁅⁆‖§¶⁋@*⁎⁑/\\&⁊#%‰‱†‡•‣‧⁃⁌⁍′‵‸※‿⁔⁀⁐⁁⁂`^°©®←→↑↓↔∑+±÷×<=>¬|¦~−⁒⁄√∞≤≥¤¢$£¥₠₡₢₣₤₥₦₩₪₫€₭₮₯₰₱₲₳₴₵₶₷₸₹₺₻₼₽₾₿"

var accented = func() map[rune][2]rune {
	out := map[rune][2]rune{}
	// Each letter with its plain one. The marks are numbered in the order they sort in.
	for mark, pairs := range []string{"", "éeáaíióoúuýyćcńnśsźzĺlŕr", "èeàaìiòoùuǹn", "ĕeăağgĭiŏoŭu", "êeâaîiôoûuĉcĝgĥhĵjŝsŵwŷy", "ěeǎačcďdňnřršsťtžz", "åaůu", "ëeäaïiöoüuÿy", "őoűu", "ñnãaõoĩiũu", "ėeżzċcġg", "øołlđdðdħh", "ęeąaįiųu", "çcşsţtķkļlņnŗrģg", "ēeāaīiōoūu"} {
		letters := []rune(pairs)
		for i := 0; i+1 < len(letters); i += 2 {
			out[letters[i]] = [2]rune{letters[i+1], rune(mark)}
		}
	}
	return out
}()

// How a letter with a separate accent is written counts the same.
var combining = map[rune]rune{0x301: 1, 0x300: 2, 0x306: 3, 0x302: 4, 0x30c: 5, 0x30a: 6, 0x308: 7, 0x30b: 8, 0x303: 9, 0x307: 10, 0x338: 11, 0x328: 12, 0x327: 13, 0x304: 14}

// Two letters written as one.
var joined = map[rune]string{'ß': "ss", 'æ': "ae", 'œ': "oe"}

func weights(s string) (first, second, third []rune) {
	for _, r := range s {
		if mark, ok := combining[r]; ok && len(second) > 0 {
			second[len(second)-1] = second[len(second)-1]*20 + mark
			continue
		}
		low, big := r, rune(0)
		if r >= 'A' && r <= 'Z' {
			low, big = r+32, 1
		} else if r > 127 {
			if l := []rune(strings.ToLower(string(r))); len(l) == 1 && l[0] != r {
				low, big = l[0], 1
			}
		}
		mark := rune(0)
		// Curly quotes are straight ones with a difference.
		if i := strings.IndexRune("‘’‚‛", r); i >= 0 {
			low, mark = '\'', rune(i+1)
		} else if i := strings.IndexRune("“”„‟", r); i >= 0 {
			low, mark = '"', rune(i+1)
		}
		if two := joined[low]; two != "" {
			first, second, third = append(first, rune(two[0])+3<<21), append(second, 15), append(third, big)
			low = rune(two[1])
		}
		if a, ok := accented[low]; ok {
			low, mark = a[0], a[1]
		}
		switch i := strings.IndexRune(signOrder, low); {
		case isSpace(low) || low < ' ':
			low = low%64 + 1
		case i >= strings.Index(signOrder, "¤"):
			// Money comes after every other sign.
			low = 7<<19 + rune(i)
		case i >= 0:
			low = 100 + rune(i)
		case low >= '0' && low <= '9':
			low += 2 << 21
		case low >= 'a' && low <= 'z':
			low += 3 << 21
		case low == utf8.RuneError:
			low += 5 << 21
		case unicode.IsLetter(low):
			low += 4 << 21
		default:
			// Emoji and other signs.
			low += 1 << 21
		}
		first, second, third = append(first, low), append(second, mark), append(third, big)
	}
	return
}

func compareNames(a, b string) int {
	a1, a2, a3 := weights(a)
	b1, b2, b3 := weights(b)
	for _, pair := range [][2][]rune{{a1, b1}, {a2, b2}, {a3, b3}} {
		for i, x := range pair[0] {
			if i >= len(pair[1]) {
				return 1
			}
			if y := pair[1][i]; x != y {
				if x < y {
					return -1
				}
				return 1
			}
		}
		if len(pair[0]) < len(pair[1]) {
			return -1
		}
	}
	return 0
}

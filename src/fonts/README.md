# Fonts

Loaded by `src/lib/fonts.ts`.

| File | Source (github.com/google/fonts, `ofl/`) | Notes |
| --- | --- | --- |
| `geist.woff2` | `geist/Geist[wght].ttf` | the whole site; wght 400-500; Latin, Latin-1 and Vietnamese |
| `wordmark.woff2` | `fraunces/Fraunces-Italic[SOFT,WONK,opsz,wght].ttf` | the written name only; wght 500, SOFT 100, WONK 1; opsz whole |

`geist.woff2` keeps Latin, Latin-1 and Vietnamese in one file, so the name's Đ never
pulls in a second one. It holds weights 400 to 500 and no more: a weight outside that
shows up as the browser's fake bold. To use one, cut again with a wider range and change
`src/lib/fonts.ts` to match.

`wordmark.woff2` holds only the letters of "Võ Đoàn Anh Phi" and of the same name
without its marks. Any other letter falls back to another serif, so the class
`.wordmark` is for the name and nothing else.

Both are under the SIL Open Font License 1.1, with no Reserved Font Name: the
`OFL-*.txt` files beside them.

To cut them again, with `pip install fonttools brotli`:

```sh
U="U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD,U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB"

# Geist. The range is Google's `latin` subset plus its `vietnamese` one; tnum and pnum
# on top of the default features, because years and counts set tabular figures.
python -m fontTools.varLib.instancer "Geist[wght].ttf" wght=400:500 -o Geist-cut.ttf
python -m fontTools.subset "Geist-cut.ttf" --unicodes="$U" \
  --layout-features+=tnum,pnum --flavor=woff2 --output-file=geist.woff2

# The wordmark: every axis pinned but opsz, then the name's own letters.
python -m fontTools.varLib.instancer "Fraunces-Italic[SOFT,WONK,opsz,wght].ttf" wght=500 SOFT=100 WONK=1 -o Wordmark-cut.ttf
python -m fontTools.subset "Wordmark-cut.ttf" --text="Võ Đoàn Anh Phi Vo Doan" \
  --flavor=woff2 --output-file=wordmark.woff2
```

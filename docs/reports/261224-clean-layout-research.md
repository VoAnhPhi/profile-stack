# Clean layout: research and direction

2026-12-24, branch `feat/clean-layout`. The brief: rebuild the whole portfolio in a clean
direction like quentinbrivet.fr, one that stays stable, keeps the most information about Phi,
and makes it easy to put photos of Phi in.

## What was read

The reference, quentinbrivet.fr: a white page and one sans; a narrow centred opening with a
portrait, two lines of statement and two buttons; a dock of three links; work as a two-column
grid of 16:10 covers with title and year under each; an About page of short labels at the left
and content at the right; case studies that open with title, one paragraph and a row of facts,
then a full-width cover. Its signature is a design tool come to life: selection frames,
other people's cursors, objects that float around the headline and can be dragged. The first
round left that out; Phi asked for the same kind of effect in the second (see "The second
round"), so it was built again with Phi's own objects, colours and text.

| Layout family | Seen on | Good for | Weak at |
| --- | --- | --- | --- |
| Narrow single column | paco.me, emilkowal.ski, jakub.kr, nelson.co | reading, speed | no room for photos or screens |
| Label rail + content | benji.org, rog.ie, quentinbrivet.fr/about | a lot of facts, scanned fast | plain without images |
| Sticky sidebar | brittanychiang.com | long single page | halves the width screens get |
| Grid of work cards | quentinbrivet.fr | comparing projects | says little about the person |
| Photo strip | linusrogge.com | the person, as the page's only colour | needs good photos |
| Portrait hero | adhamdannaway.com, clementgrellier.fr, sunhung.net | one strong image | one image only; hard to add more |
| Canvas of objects | rauno.me | showing craft | hard to scan, heavy to maintain |

Round-ups used to find them: muz.li (top 100 portfolios) and waidastudio.com.

## Direction

Label rail for the facts, a portrait for the person, card grid for the work. (There was a
photo strip at the foot of About until 2026-12-26, when Phi took it out.)

- **Page**: white, one sans (Geist, two weights), one red (`#b42318`) for the current page,
  focus and hover. The colour on the page is Phi's portraits and the project covers.
- **Name**: Fraunces italic, across the foot of every page, and nowhere else.
- **Opening**: every page starts the same way - one statement, a short text at the left, facts
  at the right. Then every section puts its title in the left column and its content in the right.
- **Covers are stacks**: behind each project's screen lie its API and its data, and a cover
  opens to show them. It is the point of the headline: "from the screen you see to the data
  behind it". On `/work` a switch opens all of them at once.
- **Motion**: listed under "The second round" and "The third round". Nothing moves in the text while a reader reads;
  the floating objects are the one thing that keeps moving, beside the headline, and stop when
  they leave the screen.

## The second round

Asked for on the same day: effects like the reference's, Phi's old text effect back, a page for
the work, and fewer photos of Phi in the opening.

| Effect | What it does | File |
| --- | --- | --- |
| The opening | The home page lies on a desk as an artboard; three cursors (Interface, API, Data) carry the objects in, the first then sweeps the headline, a fourth (Phi) draws the frame round the name, then it fills the window. About 4 seconds, once per tab; a click, key or scroll speeds it up | `src/components/artboard/Opening.tsx` |
| Floating objects | Three objects that bob, follow the pointer a little, show their frame and size on hover, and can be thrown around | `src/components/artboard/FloatingObjects.tsx` |
| Turning letters | The old effect: letters near the pointer turn into coloured symbols and settle. On page and section titles | `src/components/ui/ScrambleText.tsx` |
| Changing pages | One camera over two artboards: back, along, forward. A plain fade on phones | `src/components/ui/Page.tsx`, `globals.css` "Changing pages" |

Under reduced motion none of them runs, and without script every page is complete.

The objects stand for the headline, "from the screen you see to the data behind it": a browser
window, a pair of braces and a database. A phin and a keycap with a P were there too until Phi
asked for fewer; they are kept in `docs/concepts/objects/`.

This round also dealt the work cards out of a pile, as the reference does. Phi did not find
that effect pretty; the third round replaced it.

## The third round

Asked for on the same day: a work section unlike the reference's and more impressive than it, and
frames like a design tool's, as in the opening, when the pointer is in the space between things.

About thirty sites were filmed scrolling and hovering. What was taken from them, as an idea:

| Seen on | Idea |
| --- | --- |
| robin-noguier.com | the project's screen tilted in space, on the project's own colour |
| rauno.me | layers pulled apart to show how a thing is built |
| seanhalpin.xyz | a large card against a small one instead of an even grid; tried, then taken out on 2026-12-26: Phi found the uneven frames restless, and the home page now has two even rows of two |
| joffreyspitzer.com, cathydolle.com | the project looked at changes size or shape, the rest stay put |
| dennissnellenberg.com, zajno.com | a list of names with an image after the pointer; passed over, since at rest it shows no work |

None of them measures its own gaps.

| Effect | What it does | File |
| --- | --- | --- |
| Stacks | A cover is three layers, Interface, API and Data, in the three colours of the opening's cursors. Coming up the page they are apart, seen from above, and close as the reader scrolls. Under the pointer, or on keyboard focus, they open to the side with what each layer is made with | `src/components/work/Stacks.tsx`, `ProjectCover.tsx`, `globals.css` "Stacks" |
| Measured gaps | In the space between two things both are framed and named, and the space is hatched and carries its size in px. A gap the layout sets can be pulled, and springs back | `src/components/artboard/Measure.tsx`, `globals.css` "Measured gaps" |

- A cover on screen when the page opens is closed, so nothing jumps on load, on `/#work` or on Back.
- A cover that can be seen whole is closed, flat and level with the one beside it. Until 2026-12-26
  covers came up turned and closed later, which left a row lying crooked in full view.
- The words on the layers come from `layers` in `src/content/projects.ts`.
- Any area can measure its gaps: wrap it in `Measure` and give each thing in it a `data-box`
  name. For a gap to be pulled, lay it out from `--gap-x` or `--gap-y`.
- Gaps are for a mouse only. Under reduced motion covers open without the arrival, and a gap that
  was pulled goes straight back.

## Changing the portraits

There are two, both in `src/content/photos/`: `face.webp`, the round one on the home page (square,
the face in the middle, on a white ground), and `portrait.webp`, the large one on `/about` (four wide by
five tall). Replace the file, and for `portrait.webp` its `alt` in `index.ts`. Earlier portraits
are kept in `docs/concepts/photos/`.

## Adding or changing an object

1. Draw it in `docs/concepts/objects/objects.py` and render it with Blender (the command is at
   the head of the file), or use any picture with a transparent ground.
2. Save it as WebP, at most 420px on the long side, in `src/content/objects/`.
3. Add it to `OBJECTS` in `src/content/objects/index.ts`, with a place for wide screens (from
   1024px, measured from the middle of the page) and one for narrow ones.

## Where things are

| Page | File |
| --- | --- |
| Home | `src/app/page.tsx` |
| Work | `src/app/work/page.tsx` |
| About (how I work, experience in full, education, stack) | `src/app/about/page.tsx` |
| Case study | `src/app/work/[slug]/page.tsx` |
| Studio (header objects, replay the opening) | `src/app/studio/page.tsx` |
| Projects and their text | `src/content/projects.ts` |
| Shared parts | `src/components/ui/`, `src/components/work/`, `src/components/artboard/` |
| Tokens and layout | `src/app/globals.css` |

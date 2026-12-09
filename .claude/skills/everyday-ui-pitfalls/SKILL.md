---
name: everyday-ui-pitfalls
description: The problems that actually go wrong, day to day, when building or changing a user interface, each with its cause, what to do about it and how to check. Use this before writing or changing any component, page, layout, style, animation or piece of interface text, even for a small tweak, and when reviewing someone else's. Use it too whenever someone says the screen jumps, shifts, flickers, lags, overflows, wraps badly, looks wrong on a phone or in another language, or just "feels off": look the symptom up here before guessing.
---

# Everyday UI pitfalls

Most interface bugs are not exotic. They are the same dozen mistakes,
made because the screen was only ever looked at in one state, at one
width, in one language, with nothing changing. This skill is the list of
those mistakes, written from ones that really shipped and had to be
fixed.

Each entry says what the user sees, why it happens, what to do, and how
to check. The check matters most. Nearly every pitfall here was
invisible in the code and obvious the moment it was measured.

## How to use this

- **Before building:** read "The five questions" and answer them for the
  thing you are about to build. Write the answers into the spec or the
  pull request.
- **While reviewing:** walk the pitfalls against the diff. Report each
  finding as *what the user would see*, then the file and line, then the
  fix.
- **When something is reported** ("it jumps", "it lags", "it looks
  wrong in Hindi"): find the symptom below, then measure before you
  change anything. A guess fixes the wrong one of three causes.

If the project has its own design rules or specs, they win where they
are stricter. This list is the floor.

## The five questions

Ask these before the first line of markup. Most pitfalls below are one
of them, skipped.

1. **What are all the states?** Empty, loading, working, error,
   paused, denied, first use, and the extreme of each value. Draw or
   list every one. A state nobody designed still gets shown.
2. **What changes while it is on screen, and how often?** Once on a
   click is one design problem. Sixty times a second is another.
3. **What is the longest and the shortest thing that can go here?** In
   every language the product speaks.
4. **What is the smallest screen and the coarsest pointer?** A thumb on
   a narrow phone.
5. **How will I know it works?** Name the measurement or the test now,
   not after it looks right.

## The pitfalls

### 1. The layout jumps when something appears

**Seen as:** content moves down or up as a message, a reading or a
badge comes and goes. The eye loses its place; a tap lands on the wrong
thing.

**Why:** the element was put into the flow when it had content and
taken out when it did not, so everything after it reflows. It is easy
to miss, because in any single screenshot the layout is fine.

**Do:**
- Keep a place for anything that comes and goes: a slot of fixed size
  that is there when it is empty.
- Or lay it over the layout (a toast, a popover, an absolutely placed
  badge) so it never takes part in the flow.
- When two things share a place, stack them in one grid cell
  (`grid-area: 1 / 1` for both). The cell takes the size of the bigger
  one and showing either moves nothing.
- Size the slot for the longest content at the narrowest width,
  including its wrapped height.
- Give images, video, canvases and charts their size before they load
  or draw: width and height, or an aspect ratio.

**Check:** record the browser's `layout-shift` entries while the thing
runs through its states, and add them up. Under 0.1 is what Google
calls good; for an interface that is read while it changes, aim for
zero. Also record the position of the two or three things that must
not move and assert each has exactly one. A test like this once found
208 shifts in 19 seconds on a screen that looked fine in every
screenshot.

### 2. Something animated lags behind, or never settles

**Seen as:** a needle, a bar or a number trails the value it shows, or
wobbles.

**Why:** a CSS transition was put on a property that is updated many
times a second. Every update restarts the transition from where it had
got to, so it never arrives. The smoother the easing looks in a demo,
the further behind it runs in use.

**Do:**
- Decide by how often the value changes. For a value set once by a
  click, ease it. For a value that streams, set it directly with no
  transition. The stream is already the animation.
- Animate only `transform` and `opacity`. They are drawn without
  redoing layout. Never animate `width`, `height`, `margin`, `top` or
  `left`.
- Never write `transition: all`. It animates things you did not mean,
  including the ones above.
- On SVG, transform a `<g>` with `transform-box: fill-box` and
  `transform-origin: center`, or the rotation swings about the wrong
  point.

**Check:** compare what is drawn with what should be drawn, in the same
frame: read the computed style and the value it stands for and assert
they agree within a small tolerance.

### 3. Text does not fit

**Seen as:** a label is cut off, a button grows a second line, a card
overflows, the page scrolls sideways.

**Why:** the layout was built around the one string that was on screen
while building it. Real text is longer, shorter, in another language,
or typed by a user.

**Do:**
- Find the longest and shortest real string for every piece of text, in
  every language, before choosing a size.
- Decide what happens when it does not fit: wrap (and reserve the
  height), truncate with an ellipsis, or shrink. Choose; do not leave
  it to chance.
- A flex child will not shrink below its content unless it has
  `min-width: 0`. Truncation inside a flex row needs it.
- Never build a sentence by joining pieces in code. Word order differs
  between languages. One message with named places, per language.
- Numbers that change should not make their neighbours dance: tabular
  figures (`font-variant-numeric: tabular-nums`) in a box that does not
  grow.

**Check:** at the narrowest supported width, in each language, assert
the page's scroll width equals its client width, and that no control's
scroll width exceeds its client width.

### 4. The font is not the font

**Seen as:** some characters sit in a different typeface from their
neighbours; text reflows a moment after it appears; a script shows as
boxes, or only shows once the network is back.

**Why:** three different causes with the same look.
- The font has no glyph for a character (a flat sign, a combining
  mark, a letter of another script), so the browser quietly borrows one
  from another font.
- The font arrives after the text was first drawn, and its metrics
  differ from the fallback's.
- Fonts are split into subsets that a browser fetches only when a
  character from that subset first appears. Switching language can
  trigger a download at the worst moment, and fail offline.

**Do:**
- Check that the font covers every character you will show, marks and
  symbols included. If it does not, draw the mark yourself or choose
  another font; do not leave it to fallback.
- Load at the start every font file the product can need, for every
  script and weight, when it must work offline or switch language
  without a pause.
- Host fonts yourself when privacy or offline use matters.

**Check:** look at the rendered text enlarged, not at the CSS. In a
browser test, record network requests across a language switch and
assert there are none.

### 5. A state nobody designed

**Seen as:** a blank area, a spinner that never ends, "undefined", a
control that does nothing, an error in a developer's words.

**Why:** the happy path was built. Empty, loading, error, denied and
first-use are states too, and each one is somebody's whole experience
of the product.

**Do:**
- List every state before building and say what each shows.
- Give every state a visible difference that is not only colour, and a
  name a test can find (a state attribute, a role, a label).
- An error says what happened and what to do next, in the user's
  language.
- Asking permission (microphone, location) has four states: not asked,
  asking, granted, refused. Design the refused one.

**Check:** one test per state, found by its name, not by its pixels.

### 6. It works with a mouse on a desk

**Seen as:** targets too small to hit, content under the notch, things
that only appear on hover, a page that scrolls sideways on a phone.

**Do:**
- Touch targets at least 44 by 44 CSS pixels.
- Design the narrowest screen first; let wide screens be the
  enhancement.
- Nothing may depend on hover alone.
- Respect the safe areas (`env(safe-area-inset-*)`) for anything that
  touches the screen's edge.
- Size things by their container (container queries and units) when
  they live in different-sized places, not by the viewport.

**Check:** run the browser tests at the narrowest supported width as
well as a wide one. Assert key controls are in the viewport and the
page does not scroll sideways.

### 7. Only some people can use it

**Seen as:** a screen reader says "button" and nothing else, or reads
every tiny change aloud; the keyboard cannot reach a control; meaning
carried by red and green alone.

**Do:**
- Every control has a name, in the user's language. Icon-only buttons
  included.
- Use the element or role that says what the thing is: a choice of one
  is a radio group, a switch between views is tabs, an action is a
  button. The right role brings the right keyboard behaviour with it.
- Something that changes on its own is announced only if the user needs
  to hear it. A status region for what matters; never one on a value
  that changes many times a second.
- Never signal by colour alone. Add a word, an icon or a shape.
- Focus is always visible. Do not remove the outline without replacing
  it.
- Mark text in another language with `lang`, so it is pronounced
  correctly.
- Honour `prefers-reduced-motion`: decoration stops; movement that
  *is* the information may stay.

**Check:** find elements in tests the way assistive technology does,
by role and name. If the test cannot find it that way, neither can a
screen reader. Tab through the screen once without the mouse.

### 8. The CSS fights back

**Seen as:** a style that will not apply, a class that does nothing,
one element mysteriously above another, a value that is slightly
different in six places.

**Why and do:**
- **A rule you cannot override:** specificity or order. Put old and
  new styles in cascade layers (`@layer`) so the order is stated, not
  accidental.
- **A utility class that does nothing:** with a utility framework, a
  token only becomes a class if its name is in a namespace the
  framework knows. Check the generated CSS, not the source.
- **Stacking wars:** give `z-index` a small named scale. No bare
  numbers.
- **Magic numbers:** every colour, size, space, radius and duration is
  a named token, defined once. A raw value in a component is a bug to
  be, and a guard in CI can forbid it.
- **Measuring to lay out:** do not read an element's size in script to
  set another's. Flex and grid do it without a second pass.

**Check:** a script that fails the build on raw colours and pixel
values outside the token file; a test that every token is in a
namespace that produces a class.

### 9. Drawings that blur or go stale

**Seen as:** canvas lines that are soft on a phone; a chart in last
theme's colours; a drawing stretched after a resize.

**Do:**
- Size a canvas's bitmap by the device pixel ratio and scale the
  context, or it is blurred on every modern phone.
- Put one-pixel lines on the middle of a pixel row (`+ 0.5`), or they
  smear across two.
- Read colours and type from the same tokens as the rest of the
  interface (CSS variables through the computed style). A colour typed
  into drawing code will not follow the theme.
- Redraw when the size changes and when the theme changes, not only
  when the data does.
- Keep the arithmetic of *what* to draw apart from the drawing, as
  plain functions in fractions of the area. Then it can be tested
  without a canvas.

**Check:** unit-test the geometry; in a browser test, read back pixels
or the computed style to confirm the colours are the theme's.

### 10. It is slow, and nobody timed it

**Seen as:** jank while something streams, a long wait before first
paint, a battery that drains.

**Do:**
- Know what runs on every frame. Rendering a whole component tree, or
  copying an array, sixty times a second adds up.
- Look at what a dependency adds before adding it. A two-option switch
  does not need thirty kilobytes.
- Split what is on the hot path from what is not, and hold the hot
  path to stricter rules.

**Check:** record the bundle size in every pull request that adds a
dependency or a primitive; put a budget on the paths that grow with
their input.

## Before you say it is done

- Looked at in every state, not only the one you built it in.
- Looked at on the narrowest screen and a wide one.
- Looked at in every language, with the longest strings.
- Run while its values change, and measured: layout shift, and the
  position of what must not move.
- Reached and operated with the keyboard alone.
- Found by role and name in a test.
- No raw values; every number has a name.
- Each of these has a check that will fail if it regresses. If it was
  only checked by eye, it is not checked.

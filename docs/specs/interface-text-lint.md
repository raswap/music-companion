# Interface text lint

Status: agreed

## Purpose

The interface is in English and Hindi ([i18n.md](i18n.md)). Text written
straight into a component exists in one language only, and nothing
notices until a singer sees it. This check is AC14 of that spec: lint
fails on such text, so every piece goes through a message.

## Acceptance criteria

**Text** here is a piece of writing with at least one letter, in any
script. "·", "+", digits and spaces alone are not text.

A **spoken attribute** is one whose value is shown or read out:
`aria-label`, `aria-description`, `aria-placeholder`,
`aria-roledescription`, `aria-valuetext`, `alt`, `title`, `placeholder`
and `label`.

- AC1: Text written between tags is reported: `<Text>Paused</Text>`.
- AC2: A string or template literal in braces between tags is reported
  when it holds text, and so is one on either side of `? :`, `&&`, `||`
  or `??`: `{listening ? 'Stop' : 'Start'}` is reported twice.
- AC3: A string given to a spoken attribute is reported, written bare or
  in braces, with the same handling of `? :`.
- AC4: A message is not reported (`{say('paused')}`), nor any other
  expression that is not a literal (`{swara.label}`), nor a literal with
  no letter in it (`{' · '}`).
- AC5: A string given to any other attribute is not reported:
  `className`, `data-part`, `id`, `role`, `type`, `lang`, `key`.
- AC6: Each piece of text is reported once, on the line it is written.
- AC7: `pnpm lint` applies the check to every `.tsx` file. Test files
  are not checked. Components written before the rule are listed in
  `.oxlintrc.json` with the check off. A file comes off the list when
  its feature is converted, and none is ever added. The list emptied
  in December 2026, when the microphone moved: no file has the check
  off, and adding one fails the unit tests.
- AC8: A file on that list with no text left in it fails the unit
  tests, so the list cannot go stale.

## States and edge cases

- A unit that goes with a figure ("Hz") is text. It lives in a message
  with a place for the figure, the same in both languages.
- Text that is the same in both languages (the app's name, a language's
  own name) is still a message.

## Out of scope

- Strings in `.ts` files. A helper's lookup table of English wording
  looks the same to a tool as a table of class names. Those move to
  messages as each feature is converted, and review holds the line:
  helpers return a message's name, never words.
- A literal passed through a function call (`{format('Hello')}`) or held
  in a variable first.
- Props of our own components other than the spoken attributes above.
  Add the name to the list when a kit component gains such a prop.

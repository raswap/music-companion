// Lint rule: interface text is a message, never written into a component.
// Specified in docs/specs/interface-text-lint.md.

const LETTER = /\p{L}/u
/** Attributes whose value is shown to the singer or read out by a screen reader. */
const SPOKEN = ['aria-label', 'aria-description', 'aria-placeholder', 'aria-roledescription', 'aria-valuetext', 'alt', 'title', 'placeholder', 'label']
const NOT_CHECKED = /\.test\.[cm]?[jt]sx?$/
const MESSAGE = "Interface text must be a message, so it exists in every language: add it to src/assets/locales/en.json and hi.json and write say('name')."

/** The pieces of text each kind of node can put on screen, by node type. Any other node gives none. */
const TEXT_IN = {
  JSXText: (node) => (LETTER.test(node.value) ? [node] : []),
  Literal: (node) => (typeof node.value === 'string' && LETTER.test(node.value) ? [node] : []),
  TemplateLiteral: (node) => (node.quasis.some((quasi) => LETTER.test(quasi.value.raw)) ? [node] : []),
  ConditionalExpression: (node) => [...textIn(node.consequent), ...textIn(node.alternate)],
  LogicalExpression: (node) => [...textIn(node.left), ...textIn(node.right)],
  JSXExpressionContainer: (node) => textIn(node.expression),
}

/**
 * The literal text a node would show: the node itself, or the literals
 * its `? :`, `&&`, `||` or `??` chooses between.
 * Time: O(n) in the nodes of the expression. Space: O(n).
 */
const textIn = (node) => TEXT_IN[node?.type]?.(node) ?? []

/**
 * Reports text between tags and in spoken attributes.
 * Time: O(n) in the file's syntax nodes. Space: O(n).
 */
const noLiteralText = {
  create: (context) => {
    if (NOT_CHECKED.test(context.filename)) return {}
    const { sourceCode } = context
    // Text between tags starts at the tag, on the line above; point at the writing itself.
    const written = ({ range: [from, to] }) => {
      const source = sourceCode.text.slice(from, to)
      const start = from + source.length - source.trimStart().length
      return { start: sourceCode.getLocFromIndex(start), end: sourceCode.getLocFromIndex(start + source.trim().length) }
    }
    const report = (nodes) => nodes.forEach((node) => context.report({ loc: written(node), message: MESSAGE }))
    const children = (node) => report(node.children.flatMap(textIn))
    return {
      JSXElement: children,
      JSXFragment: children,
      JSXAttribute: (node) => report(SPOKEN.includes(node.name.name) ? textIn(node.value) : []),
    }
  },
}

export default {
  meta: { name: 'interface-text' },
  rules: { 'no-literal-text': noLiteralText },
}

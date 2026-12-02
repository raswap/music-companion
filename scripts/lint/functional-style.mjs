// Lint rules for the functional style in CONTRIBUTING.md (hard rules 8 and 9).
// Specified in docs/specs/functional-style-lint.md.
import path from 'node:path'

const LOOPS = ['ForStatement', 'ForInStatement', 'ForOfStatement', 'WhileStatement', 'DoWhileStatement']
const ENUM_KEY = /^[A-Z][A-Z0-9_]*$/

/** A rule that reports every node of the given types with one message. */
const forbid = (nodeTypes, message) => ({
  create: (context) => Object.fromEntries(nodeTypes.map((type) => [type, (node) => context.report({ node, message })])),
})

/** The object literal behind `{...}`, `{...} as const` or `{...} satisfies T`. */
const objectLiteral = (node) => (node?.type === 'ObjectExpression' ? node : node?.expression ? objectLiteral(node.expression) : null)

const isMember = (property) =>
  property.type === 'Property' &&
  !property.computed &&
  ENUM_KEY.test(property.key.name ?? '') &&
  property.value.type === 'Literal' &&
  typeof property.value.value === 'string'

/** The members of an enum object: UPPER_SNAKE_CASE keys with string values, spreads allowed. Null for any other node. */
function enumMembers(node) {
  const object = objectLiteral(node)
  const members = object?.properties.filter((property) => property.type !== 'SpreadElement') ?? []
  return members.length > 0 && members.every(isMember) ? members : null
}

/** A rule that calls `check` with the members of each enum object a variable is initialised to. */
const forEnumObjects = (check) => ({
  create: (context) => ({
    VariableDeclarator: (node) => {
      const members = enumMembers(node.init)
      if (members) check(context, node, members)
    },
  }),
})

export default {
  meta: { name: 'functional-style' },
  rules: {
    'no-loop': forbid(LOOPS, 'No loop statements. Use map, filter, reduce, flatMap, some, every or forEach.'),
    'no-switch': forbid(['SwitchStatement'], 'No switch. Use a lookup table keyed by an enum object.'),
    'enum-in-constants': forEnumObjects((context, node) => {
      if (path.dirname(context.filename).split(path.sep).includes('constants')) return
      context.report({ node, message: 'An enum object belongs in a constants folder: the feature\'s own, or src/constants when it is shared.' })
    }),
    'enum-value-is-key': forEnumObjects((context, _node, members) =>
      members
        .filter((member) => member.value.value !== member.key.name)
        .forEach((member) => context.report({ node: member, message: `An enum member's value is its key: ${member.key.name}: '${member.key.name}'.` })),
    ),
  },
}

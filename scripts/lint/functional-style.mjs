// Lint rules for the functional style in CONTRIBUTING.md (hard rules 8 and 9).
// Specified in docs/specs/functional-style-lint.md.
import path from 'node:path'

const LOOPS = ['ForStatement', 'ForInStatement', 'ForOfStatement', 'WhileStatement', 'DoWhileStatement']
const ENUM_KEY = /^[A-Z][A-Z0-9_]*$/

/**
 * A rule that reports every node of the given types with one message.
 * Time: O(k) in the node types given. Space: O(k).
 */
const forbid = (nodeTypes, message) => ({
  create: (context) => Object.fromEntries(nodeTypes.map((type) => [type, (node) => context.report({ node, message })])),
})

/**
 * The object literal behind `{...}`, `{...} as const` or `{...} satisfies T`.
 * Time: O(d) in the wrappers around the literal. Space: O(d) for the recursion.
 */
const objectLiteral = (node) => (node?.type === 'ObjectExpression' ? node : node?.expression ? objectLiteral(node.expression) : null)

const isMember = (property) =>
  property.type === 'Property' &&
  !property.computed &&
  ENUM_KEY.test(property.key.name ?? '') &&
  property.value.type === 'Literal' &&
  typeof property.value.value === 'string'

/**
 * The members of an enum object: UPPER_SNAKE_CASE keys with string values, spreads allowed. Null for any other node.
 * Time: O(p) in the object's properties. Space: O(p).
 */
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

// ---- The cost comment (hard rule 10). Specified in docs/specs/cost-comment-lint.md. ----

const ITERATING = ['map', 'filter', 'reduce', 'reduceRight', 'forEach', 'find', 'findIndex', 'findLast', 'some', 'every', 'flatMap', 'sort', 'toSorted', 'matchAll']
/** Functions from es-toolkit that do a fixed amount of work. */
const FIXED_COST = ['clamp']
const NOT_CHECKED = /\.tsx$|\.test\.[cm]?[jt]s$/
const COMMENT_ABOVE = /(?:\/\*(?:(?!\*\/)[\s\S])*\*\/|(?:[ \t]*\/\/[^\n]*\n)+)[ \t\n]*$/
const isFunction = (node) => node?.type === 'ArrowFunctionExpression' || node?.type === 'FunctionExpression'

/**
 * Whether `node` or anything inside it matches `test`.
 * Time: O(n) in the nodes under `node`. Space: O(d) for the recursion, d being the depth of the tree.
 */
const contains = (node, test) =>
  Boolean(node) &&
  typeof node === 'object' &&
  (test(node) ||
    Object.entries(node)
      .filter(([key]) => key !== 'parent')
      .some(([, child]) => (Array.isArray(child) ? child.some((item) => contains(item, test)) : contains(child, test))))

/** Whether a node, on its own, is work that grows with its input. `name` is the enclosing function's, to spot recursion. */
const isGrowingWork = (name, toolkit) => (node) =>
  LOOPS.includes(node.type) ||
  (node.type === 'CallExpression' &&
    ((node.callee.type === 'MemberExpression' && !node.callee.computed && ITERATING.includes(node.callee.property.name)) ||
      (node.callee.type === 'Identifier' && (node.callee.name === name || toolkit.includes(node.callee.name)))))

/**
 * The functions declared by one top-level statement, each with the node its comment sits above.
 * Time: O(n) in the statement's declarators or class members. Space: O(n).
 */
function declaredFunctions(statement) {
  const declaration = statement.declaration ?? statement
  if (declaration.type === 'FunctionDeclaration') return [{ fn: declaration, name: declaration.id?.name, anchor: statement }]
  if (declaration.type === 'VariableDeclaration') {
    return declaration.declarations.filter((item) => isFunction(item.init)).map((item) => ({ fn: item.init, name: item.id.name, anchor: statement }))
  }
  if (declaration.type === 'ClassDeclaration') {
    return declaration.body.body.filter((member) => member.type === 'MethodDefinition').map((member) => ({ fn: member.value, name: member.key.name, anchor: member }))
  }
  return []
}

/**
 * Reports each function that does growing work without a "Time: O(...)" and "Space: O(...)" comment above it.
 * Time: O(n) in the file's syntax nodes. Space: O(n).
 */
const costComment = {
  create: (context) => ({
    Program: (program) => {
      if (NOT_CHECKED.test(context.filename)) return
      const text = context.sourceCode.text
      const toolkit = program.body
        .filter((statement) => statement.type === 'ImportDeclaration' && statement.source.value === 'es-toolkit')
        .flatMap((statement) => statement.specifiers)
        .filter((specifier) => !FIXED_COST.includes(specifier.imported?.name))
        .map((specifier) => specifier.local.name)
      const stated = (anchor) => {
        const comment = text.slice(0, anchor.range[0]).match(COMMENT_ABOVE)?.[0] ?? ''
        return comment.includes('Time: O(') && comment.includes('Space: O(')
      }
      program.body
        .flatMap(declaredFunctions)
        .filter(({ fn, name, anchor }) => contains(fn.body, isGrowingWork(name, toolkit)) && !stated(anchor))
        .forEach(({ anchor }) => context.report({ node: anchor, message: 'State the cost: add "Time: O(...)" and "Space: O(...)" to the comment above this function.' }))
    },
  }),
}

export default {
  meta: { name: 'functional-style' },
  rules: {
    'no-loop': forbid(LOOPS, 'No loop statements. Use map, filter, reduce, flatMap, some, every or forEach.'),
    'no-switch': forbid(['SwitchStatement'], 'No switch. Use a lookup table keyed by an enum object.'),
    'cost-comment': costComment,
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

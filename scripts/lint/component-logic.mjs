// Lint rules for hard rule 11 in CONTRIBUTING.md: no logic in components.
// Specified in docs/specs/component-logic-lint.md.

const CHECKED = /\.tsx$/
const NOT_CHECKED = /\.test\.tsx$/
/** React's own hooks. `useId` is left out: it ties a label to its control and holds no state. */
const REACT_HOOKS = ['useState', 'useEffect', 'useLayoutEffect', 'useMemo', 'useCallback', 'useRef', 'useReducer', 'useSyncExternalStore', 'useImperativeHandle', 'useTransition', 'useDeferredValue', 'useContext']
const ARITHMETIC = ['+', '-', '*', '/', '%', '**']
const COLLECTION_WORK = ['filter', 'find', 'findIndex', 'findLast', 'findLastIndex', 'includes', 'indexOf', 'some', 'every', 'reduce', 'reduceRight', 'sort', 'toSorted', 'flatMap', 'forEach']
const FORMATTING = ['toFixed', 'toPrecision', 'toLocaleString', 'toUpperCase', 'toLowerCase', 'replace', 'replaceAll', 'slice', 'substring', 'split', 'join', 'trim', 'padStart', 'padEnd']
const COMPUTING_METHODS = [...COLLECTION_WORK, ...FORMATTING]

const isFunction = (node) => node?.type === 'ArrowFunctionExpression' || node?.type === 'FunctionExpression'
const isComponentName = (name) => /^[A-Z]/.test(name ?? '')

/** A rule whose visitors run only in component files: `.tsx`, tests left out. */
const inComponents = (visitors) => ({
  create: (context) => (CHECKED.test(context.filename) && !NOT_CHECKED.test(context.filename) ? visitors(context) : {}),
})

/**
 * The named functions a top-level statement declares, each with the node to report.
 * Time: O(n) in the statement's declarators. Space: O(n).
 */
function namedFunctions(statement) {
  const declaration = statement.declaration ?? statement
  if (declaration.type === 'FunctionDeclaration') return [{ name: declaration.id?.name, node: declaration }]
  if (declaration.type !== 'VariableDeclaration') return []
  return declaration.declarations.filter((item) => isFunction(item.init)).map((item) => ({ name: item.id.name, node: item }))
}

const noReactHook = inComponents((context) => ({
  ImportDeclaration: (node) =>
    node.source.value === 'react' &&
    node.specifiers
      .filter((specifier) => REACT_HOOKS.includes(specifier.imported?.name))
      .forEach((specifier) =>
        context.report({ node: specifier, message: `State and effects go in a hook: move ${specifier.imported.name} into a custom hook in hooks/ and call that here.` }),
      ),
}))

const componentsOnly = inComponents((context) => ({
  Program: (program) =>
    program.body
      .flatMap(namedFunctions)
      .filter(({ name }) => !isComponentName(name))
      .forEach(({ name, node }) => context.report({ node, message: `A component file holds components only: move ${name} into a helper.` })),
}))

const noComputation = inComponents((context) => {
  const report = (node, what) => context.report({ node, message: `No logic in components: ${what} belongs in a helper.` })
  return {
    BinaryExpression: (node) => ARITHMETIC.includes(node.operator) && report(node, 'arithmetic'),
    MemberExpression: (node) => node.object.type === 'Identifier' && node.object.name === 'Math' && report(node, 'a calculation'),
    CallExpression: (node) =>
      node.callee.type === 'MemberExpression' &&
      !node.callee.computed &&
      COMPUTING_METHODS.includes(node.callee.property.name) &&
      report(node.callee.property, `${node.callee.property.name}()`),
  }
})

export default {
  meta: { name: 'component-logic' },
  rules: { 'no-react-hook': noReactHook, 'components-only': componentsOnly, 'no-computation': noComputation },
}

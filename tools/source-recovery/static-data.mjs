import ts from 'typescript'

const unsupported = Symbol('unsupported expression')
const name = node => node && (ts.isIdentifier(node) || ts.isStringLiteralLike(node) || ts.isNumericLiteral(node)) ? node.text : undefined

// Parse literals only. No eval, VM, imports, function calls or downloaded code execution.
export function parseBundle(text, filename = 'bundle.js') {
  const source = ts.createSourceFile(filename, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS)
  if (source.parseDiagnostics.length) throw Error('JavaScript parse errors in ' + filename)
  const scopes = new Map()
  function enclosingScope(node, functionOnly = false) {
    while (node && !ts.isSourceFile(node) && !ts.isFunctionLike(node) &&
      (functionOnly || (!ts.isBlock(node) && !ts.isForStatement(node) && !ts.isForOfStatement(node)))) node = node.parent
    return node
  }
  function bind(scope, binding, initializer) {
    if (!scope || !binding) return
    if (!scopes.has(scope)) scopes.set(scope, new Map())
    if (ts.isIdentifier(binding)) scopes.get(scope).set(binding.text, initializer)
    else if (ts.isObjectBindingPattern(binding) || ts.isArrayBindingPattern(binding)) {
      for (const element of binding.elements) if (ts.isBindingElement(element)) bind(scope, element.name, undefined)
    }
  }
  function index(node) {
    if (ts.isVariableDeclaration(node)) bind(enclosingScope(node.parent,
      ts.isVariableDeclarationList(node.parent) && !(node.parent.flags & ts.NodeFlags.BlockScoped)),
    node.name, ts.isIdentifier(node.name) ? node.initializer : undefined)
    if (ts.isFunctionLike(node)) {
      for (const parameter of node.parameters) bind(node, parameter.name, undefined)
      if (node.name && ts.isIdentifier(node.name)) bind(enclosingScope(node.parent), node.name, undefined)
    }
    ts.forEachChild(node, index)
  }
  index(source)
  function resolveIdentifier(node) {
    for (let scope = node.parent; scope; scope = scope.parent) {
      const bindings = scopes.get(scope)
      if (bindings?.has(node.text)) return bindings.get(node.text)
    }
  }
  let omitted = 0
  function literal(node, trail = new Set()) {
    if (!node || trail.has(node) || trail.size > 100) return unsupported
    const next = new Set(trail).add(node)
    if (ts.isStringLiteralLike(node)) return node.text
    if (ts.isNumericLiteral(node)) return Number(node.text)
    if (node.kind === ts.SyntaxKind.TrueKeyword) return true
    if (node.kind === ts.SyntaxKind.FalseKeyword) return false
    if (node.kind === ts.SyntaxKind.NullKeyword) return null
    if (ts.isIdentifier(node)) return literal(resolveIdentifier(node), next)
    if (ts.isParenthesizedExpression(node)) return literal(node.expression, next)
    if (ts.isPrefixUnaryExpression(node)) {
      const value = literal(node.operand, next)
      if (value === unsupported || typeof value === 'object') return unsupported
      if (node.operator === ts.SyntaxKind.ExclamationToken) return !value
      if (typeof value === 'number' && node.operator === ts.SyntaxKind.MinusToken) return -value
      if (typeof value === 'number' && node.operator === ts.SyntaxKind.PlusToken) return value
    }
    if (ts.isTemplateExpression(node)) {
      let value = node.head.text
      for (const part of node.templateSpans) {
        const expression = literal(part.expression, next)
        if (expression === unsupported || (expression !== null && typeof expression === 'object')) return unsupported
        value += String(expression) + part.literal.text
      }
      return value
    }
    if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken) {
      const left = literal(node.left, next), right = literal(node.right, next)
      if (['string', 'number'].includes(typeof left) && ['string', 'number'].includes(typeof right)) return left + right
    }
    if (ts.isArrayLiteralExpression(node)) return node.elements.map(element => {
      const value = literal(element, next)
      if (value === unsupported) { omitted++; return null }
      return value
    })
    if (ts.isObjectLiteralExpression(node)) {
      const result = Object.create(null)
      for (const property of node.properties) {
        if (!ts.isPropertyAssignment(property) && !ts.isShorthandPropertyAssignment(property)) { omitted++; continue }
        const key = name(property.name)
        if (key === undefined || key === '__proto__') { omitted++; continue }
        const value = literal(ts.isShorthandPropertyAssignment(property) ? property.name : property.initializer, next)
        if (value === unsupported) { omitted++; continue }
        result[key] = value
      }
      return result
    }
    return unsupported
  }
  const records = []
  const seen = new Set()
  function visit(node) {
    if (ts.isObjectLiteralExpression(node)) {
      const properties = new Map(node.properties.filter(p => ts.isPropertyAssignment(p) || ts.isShorthandPropertyAssignment(p))
        .map(p => [name(p.name), ts.isShorthandPropertyAssignment(p) ? p.name : p.initializer]))
      if ((properties.has('title') || properties.has('name')) &&
        ['id', 'steps', 'summary', 'description', 'code', 'overview', 'sections'].some(key => properties.has(key))) {
        const before = omitted
        const data = literal(node)
        if (data !== unsupported && (typeof data.title === 'string' || typeof data.name === 'string')) {
          const serialized = JSON.stringify(data)
          if (!seen.has(serialized)) {
            seen.add(serialized)
            records.push({ data, omittedExpressions: omitted - before })
          }
        }
      }
    }
    ts.forEachChild(node, visit)
  }
  return {
    source,
    records() { visit(source); return records },
    selectedLessons(allowedIds) {
      const selected = new Map()
      function select(node) {
        if (ts.isPropertyAssignment(node) && allowedIds.has(name(node.name))) {
          const before = omitted
          const value = literal(node.initializer)
          if (value !== unsupported && typeof value === 'object' && value !== null &&
            value.id === name(node.name) && Array.isArray(value.steps)) {
            selected.set(value.id, { data: value, omittedExpressions: omitted - before })
          }
        }
        ts.forEachChild(node, select)
      }
      select(source)
      return [...selected.values()]
    },
    readable() { return ts.createPrinter({ newLine: ts.NewLineKind.LineFeed }).printFile(source) },
  }
}

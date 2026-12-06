'use strict'
function extrairBreezeFunctions(source, parser) {
  const classes = new Set();
  if (!/use breeze/.test(source) || source.startsWith("/*! Breeze bundle")) return [];
  let ast;
  try { ast = parser.parse(source, {ecmaVersion: 'latest', sourceType: 'module'}); }
  catch (_) { try { ast = parser.parse(source, {ecmaVersion: 'latest', sourceType: 'script'}); } catch (_) { return []; } }
  const marked = body => { for (const s of body || []) { if (!s.directive) break; if (s.directive === 'use breeze') return true; } return false; };
  const prop = n => n && n.type === 'MemberExpression' ? (n.computed ? n.property.value : n.property.name) : undefined;
  function values(n) {
    if (!n) return [];
    if (n.type === 'Literal' && typeof n.value === 'string') return [n.value];
    if (n.type === 'TemplateLiteral' && !n.expressions.length) return [n.quasis[0].value.cooked];
    if (n.type === 'ConditionalExpression') return [...values(n.consequent), ...values(n.alternate)];
    return [];
  }
  const add = n => { for (const v of values(n)) if (v) for (const c of v.split(/\s+/)) if (c) classes.add(c); };
  function walk(n, active) {
    if (!n || typeof n.type !== 'string') return;
    active = active || (n.type === 'Program' && marked(n.body)) || (/Function/.test(n.type) && marked(n.body && n.body.body));
    if (active && n.type === 'CallExpression') {
      const p = prop(n.callee), args = n.arguments;
      if (prop(n.callee.object) === 'classList' && ['add','remove','toggle','replace'].includes(p)) {
        (p === 'toggle' ? args.slice(0,1) : args).forEach(add);
      } else if (p === 'setAttribute' && args[0] && args[0].value === 'class') add(args[1]);
    }
    if (active && n.type === 'AssignmentExpression' && prop(n.left) === 'className') add(n.right);
    for (const v of Object.values(n)) { if (Array.isArray(v)) v.forEach(x => walk(x, active)); else if (v && typeof v === 'object') walk(v, active); }
  }
  walk(ast, false); return [...classes];
}
module.exports = source => extrairBreezeFunctions(source, require('../vendor/acorn'))

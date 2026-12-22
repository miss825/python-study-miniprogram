// utils/pyinterp.js
// 一个「迷你 Python 子集解释器」，纯 JS 实现，不依赖 eval / new Function。
// 覆盖「Python 入门小课堂」4 个课时的语法：变量、数字/字符串/布尔/None、
// 算术与比较、if/elif/else、for/while/break/continue、列表、字典、元组、
// def/return、print 及常用内置函数与列表/字符串/字典方法。

'use strict';

/* ====================== 运行时类型 ====================== */

function PyError(pyType, message) {
  this.pyType = pyType;
  this.message = message;
  this.isPyError = true;
}
PyError.prototype.toString = function () {
  return this.pyType + ': ' + this.message;
};

function PyTuple(items) {
  this.items = items || [];
}

function PyFunction(name, params, body, closure) {
  this.name = name;
  this.params = params;
  this.body = body;
  this.closure = closure;
}

function BoundMethod(obj, name) {
  this.obj = obj;
  this.name = name;
}

function Builtin(name, fn) {
  this.name = name;
  this.fn = fn;
}

function BreakSignal() {}
function ContinueSignal() {}
function ReturnSignal(value) {
  this.value = value;
}

/* ====================== 词法分析 ====================== */

var KEYWORDS = {
  'if': 1, 'elif': 1, 'else': 1, 'for': 1, 'while': 1, 'in': 1, 'not': 1,
  'and': 1, 'or': 1, 'True': 1, 'False': 1, 'None': 1, 'break': 1,
  'continue': 1, 'pass': 1, 'def': 1, 'return': 1
};

function isDigit(c) { return c >= '0' && c <= '9'; }
function isNameStart(c) { return (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || c === '_'; }
function isNameChar(c) { return isNameStart(c) || isDigit(c); }

function readString(s, start, lineNo) {
  // s[start] 是引号
  var quote = s[start];
  var i = start + 1;
  var out = '';
  while (i < s.length) {
    var c = s[i];
    if (c === '\\') {
      i++;
      var e = s[i];
      if (e === 'n') out += '\n';
      else if (e === 't') out += '\t';
      else if (e === 'r') out += '\r';
      else if (e === '\\') out += '\\';
      else if (e === "'") out += "'";
      else if (e === '"') out += '"';
      else if (e === '0') out += '\0';
      else out += e === undefined ? '' : e;
      i++;
      continue;
    }
    if (c === quote) {
      return { value: out, next: i + 1 };
    }
    out += c;
    i++;
  }
  throw new PyError('SyntaxError', '字符串没有闭合（第 ' + lineNo + ' 行）');
}

function tokenizeInto(s, lineNo, tokens) {
  var i = 0;
  var n = s.length;
  while (i < n) {
    var c = s[i];
    if (c === ' ' || c === '\t') { i++; continue; }
    if (c === '#') break; // 注释
    if (isDigit(c) || (c === '.' && isDigit(s[i + 1]) && i + 1 < n)) {
      var j = i;
      var hasDot = false;
      while (j < n && (isDigit(s[j]) || (s[j] === '.' && !hasDot))) {
        if (s[j] === '.') hasDot = true;
        j++;
      }
      tokens.push({ t: 'num', v: parseFloat(s.slice(i, j)) });
      i = j;
      continue;
    }
    if (c === '"' || c === "'") {
      var rs = readString(s, i, lineNo);
      tokens.push({ t: 'str', v: rs.value });
      i = rs.next;
      continue;
    }
    if (isNameStart(c)) {
      var k = i + 1;
      while (k < n && isNameChar(s[k])) k++;
      var word = s.slice(i, k);
      tokens.push({ t: 'name', v: word });
      i = k;
      continue;
    }
    var two = s.substr(i, 2);
    if (two === '**' || two === '//' || two === '==' || two === '!=' || two === '<=' || two === '>=' ||
        two === '+=' || two === '-=' || two === '*=' || two === '/=' || two === '%=') {
      tokens.push({ t: 'op', v: two });
      i += 2;
      continue;
    }
    if ('+-*/%()[]{}.,:=<>'.indexOf(c) >= 0) {
      tokens.push({ t: 'op', v: c });
      i++;
      continue;
    }
    throw new PyError('SyntaxError', "无法识别的字符 '" + c + "'（第 " + lineNo + ' 行）');
  }
}

function tokenize(src) {
  src = String(src).replace(/\r\n?/g, '\n');
  if (src.charCodeAt(0) === 0xFEFF) src = src.slice(1);
  var rawLines = src.split('\n');
  var tokens = [];
  var indents = [0];
  for (var li = 0; li < rawLines.length; li++) {
    var raw = rawLines[li].replace(/\t/g, '    ');
    var indent = 0;
    while (indent < raw.length && raw[indent] === ' ') indent++;
    var rest = raw.slice(indent);
    var trimmed = rest.replace(/\s+$/, '');
    if (trimmed === '' || trimmed.charAt(0) === '#') continue;
    if (indent > indents[indents.length - 1]) {
      indents.push(indent);
      tokens.push({ t: 'indent' });
    } else {
      while (indent < indents[indents.length - 1]) {
        indents.pop();
        tokens.push({ t: 'dedent' });
      }
      if (indent !== indents[indents.length - 1]) {
        throw new PyError('IndentationError', '缩进不一致（第 ' + (li + 1) + ' 行）');
      }
    }
    tokenizeInto(rest, li + 1, tokens);
    tokens.push({ t: 'nl' });
  }
  while (indents.length > 1) {
    indents.pop();
    tokens.push({ t: 'dedent' });
  }
  tokens.push({ t: 'eof' });
  return tokens;
}

/* ====================== 语法分析 ====================== */

function Parser(tokens) {
  this.tokens = tokens;
  this.pos = 0;
}

Parser.prototype.peek = function (k) {
  return this.tokens[this.pos + (k || 0)];
};

Parser.prototype.next = function () {
  return this.tokens[this.pos++];
};

Parser.prototype.at = function (t, v) {
  var tk = this.peek();
  return !!tk && tk.t === t && (v === undefined || tk.v === v);
};

Parser.prototype.expect = function (t, v) {
  var tk = this.next();
  if (!tk || tk.t !== t || (v !== undefined && tk.v !== v)) {
    var got = !tk ? '结尾' : (tk.v !== undefined ? "'" + tk.v + "'" : tk.t);
    throw new PyError('SyntaxError', '语法错误：期望 ' + (v !== undefined ? "'" + v + "'" : t) + '，但遇到 ' + got);
  }
  return tk;
};

Parser.prototype.parseProgram = function () {
  var body = this.parseStatements();
  if (!this.at('eof')) {
    var tk = this.peek();
    throw new PyError('SyntaxError', '语法错误：多余的 ' + (tk.v !== undefined ? "'" + tk.v + "'" : tk.t));
  }
  return { type: 'Program', body: body };
};

Parser.prototype.parseStatements = function () {
  var list = [];
  while (true) {
    var tk = this.peek();
    if (!tk || tk.t === 'eof' || tk.t === 'dedent') break;
    if (tk.t === 'nl') { this.next(); continue; }
    list.push(this.parseStatement());
  }
  return list;
};

Parser.prototype.parseStatement = function () {
  var tk = this.peek();
  if (tk.t === 'name') {
    if (tk.v === 'if') return this.parseIf();
    if (tk.v === 'for') return this.parseFor();
    if (tk.v === 'while') return this.parseWhile();
    if (tk.v === 'def') return this.parseDef();
  }
  return this.parseSimple();
};

Parser.prototype.parseBlock = function () {
  this.expect('op', ':');
  if (this.at('nl')) {
    this.next();
    this.expect('indent');
    var body = this.parseStatements();
    this.expect('dedent');
    return body;
  }
  // 单行写法：if x: print(1)
  return [this.parseSimple()];
};

Parser.prototype.parseIf = function () {
  this.next(); // if
  var cond = this.parseExpr();
  var body = this.parseBlock();
  var root = { type: 'If', cond: cond, body: body, orelse: [] };
  var cur = root;
  while (true) {
    if (this.at('name', 'elif')) {
      this.next();
      var c2 = this.parseExpr();
      var b2 = this.parseBlock();
      var n2 = { type: 'If', cond: c2, body: b2, orelse: [] };
      cur.orelse = [n2];
      cur = n2;
    } else if (this.at('name', 'else')) {
      this.next();
      cur.orelse = this.parseBlock();
      break;
    } else {
      break;
    }
  }
  return root;
};

Parser.prototype.parseTargetList = function () {
  var first = this.expect('name').v;
  if (!this.at('op', ',')) {
    return { type: 'NameTarget', name: first };
  }
  var names = [first];
  while (this.at('op', ',')) {
    this.next();
    names.push(this.expect('name').v);
  }
  return { type: 'TupleTarget', names: names };
};

Parser.prototype.parseFor = function () {
  this.next(); // for
  var target = this.parseTargetList();
  this.expect('name', 'in');
  var iter = this.parseExpr();
  var body = this.parseBlock();
  return { type: 'For', target: target, iter: iter, body: body };
};

Parser.prototype.parseWhile = function () {
  this.next(); // while
  var cond = this.parseExpr();
  var body = this.parseBlock();
  return { type: 'While', cond: cond, body: body };
};

Parser.prototype.parseDef = function () {
  this.next(); // def
  var name = this.expect('name').v;
  this.expect('op', '(');
  var params = [];
  if (!this.at('op', ')')) {
    params.push(this.expect('name').v);
    while (this.at('op', ',')) {
      this.next();
      if (this.at('op', ')')) break;
      params.push(this.expect('name').v);
    }
  }
  this.expect('op', ')');
  var body = this.parseBlock();
  return { type: 'Def', name: name, params: params, body: body };
};

Parser.prototype.parseSimple = function () {
  var tk = this.peek();
  if (tk.t === 'name' && tk.v === 'pass') {
    this.next(); this.expect('nl');
    return { type: 'Pass' };
  }
  if (tk.t === 'name' && tk.v === 'break') {
    this.next(); this.expect('nl');
    return { type: 'Break' };
  }
  if (tk.t === 'name' && tk.v === 'continue') {
    this.next(); this.expect('nl');
    return { type: 'Continue' };
  }
  if (tk.t === 'name' && tk.v === 'return') {
    this.next();
    var rv = null;
    if (!this.at('nl')) rv = this.parseExpr();
    this.expect('nl');
    return { type: 'Return', value: rv };
  }
  var expr = this.parseExpr();
  if (this.at('op', ',')) {
    var targetElts = [expr];
    while (this.at('op', ',')) {
      this.next();
      targetElts.push(this.parseExpr());
    }
    this.expect('op', '=');
    var tval = this.parseExpr();
    if (this.at('op', ',')) {
      var vElts = [tval];
      while (this.at('op', ',')) {
        this.next();
        vElts.push(this.parseExpr());
      }
      tval = { type: 'Tuple', elts: vElts };
    }
    this.expect('nl');
    return { type: 'Assign', target: { type: 'Tuple', elts: targetElts }, value: tval };
  }
  if (this.at('op', '=')) {
    this.next();
    var value = this.parseExpr();
    if (this.at('op', ',')) {
      var rhsElts = [value];
      while (this.at('op', ',')) {
        this.next();
        rhsElts.push(this.parseExpr());
      }
      value = { type: 'Tuple', elts: rhsElts };
    }
    this.expect('nl');
    return { type: 'Assign', target: expr, value: value };
  }
  if (this.at('op', '+=') || this.at('op', '-=') || this.at('op', '*=') ||
      this.at('op', '/=') || this.at('op', '%=')) {
    var op = this.next().v;
    var val2 = this.parseExpr();
    this.expect('nl');
    return { type: 'AugAssign', target: expr, op: op.charAt(0), value: val2 };
  }
  this.expect('nl');
  return { type: 'ExprStmt', expr: expr };
};

Parser.prototype.parseExpr = function () {
  return this.parseOr();
};

Parser.prototype.parseOr = function () {
  var left = this.parseAnd();
  if (!this.at('name', 'or')) return left;
  var values = [left];
  while (this.at('name', 'or')) {
    this.next();
    values.push(this.parseAnd());
  }
  return { type: 'BoolOp', op: 'or', values: values };
};

Parser.prototype.parseAnd = function () {
  var left = this.parseNot();
  if (!this.at('name', 'and')) return left;
  var values = [left];
  while (this.at('name', 'and')) {
    this.next();
    values.push(this.parseNot());
  }
  return { type: 'BoolOp', op: 'and', values: values };
};

Parser.prototype.parseNot = function () {
  if (this.at('name', 'not')) {
    this.next();
    return { type: 'UnaryOp', op: 'not', operand: this.parseNot() };
  }
  return this.parseComparison();
};

Parser.prototype.parseComparison = function () {
  var left = this.parseAdd();
  var ops = [];
  var comps = [];
  while (true) {
    var tk = this.peek();
    var op = null;
    if (tk.t === 'op' && (tk.v === '==' || tk.v === '!=' || tk.v === '<' || tk.v === '>' || tk.v === '<=' || tk.v === '>=')) {
      op = tk.v;
      this.next();
    } else if (tk.t === 'name' && tk.v === 'in') {
      op = 'in';
      this.next();
    } else if (tk.t === 'name' && tk.v === 'not' && this.peek(1) && this.peek(1).t === 'name' && this.peek(1).v === 'in') {
      op = 'not in';
      this.next(); this.next();
    } else {
      break;
    }
    ops.push(op);
    comps.push(this.parseAdd());
  }
  if (!ops.length) return left;
  return { type: 'Compare', left: left, ops: ops, comparators: comps };
};

Parser.prototype.parseAdd = function () {
  var left = this.parseMul();
  while (this.at('op', '+') || this.at('op', '-')) {
    var op = this.next().v;
    var right = this.parseMul();
    left = { type: 'BinOp', op: op, left: left, right: right };
  }
  return left;
};

Parser.prototype.parseMul = function () {
  var left = this.parseUnary();
  while (this.at('op', '*') || this.at('op', '/') || this.at('op', '//') || this.at('op', '%')) {
    var op = this.next().v;
    var right = this.parseUnary();
    left = { type: 'BinOp', op: op, left: left, right: right };
  }
  return left;
};

Parser.prototype.parseUnary = function () {
  if (this.at('op', '-') || this.at('op', '+')) {
    var op = this.next().v;
    return { type: 'UnaryOp', op: op, operand: this.parseUnary() };
  }
  return this.parsePower();
};

Parser.prototype.parsePower = function () {
  var base = this.parsePostfix();
  if (this.at('op', '**')) {
    this.next();
    var exp = this.parseUnary();
    return { type: 'BinOp', op: '**', left: base, right: exp };
  }
  return base;
};

Parser.prototype.parseArgs = function (close) {
  var args = [];
  if (this.at('op', close)) {
    this.next();
    return args;
  }
  while (true) {
    if (this.at('op', close)) break;
    args.push(this.parseExpr());
    if (this.at('op', ',')) {
      this.next();
      if (this.at('op', close)) break;
    } else {
      break;
    }
  }
  this.expect('op', close);
  return args;
};

Parser.prototype.parsePostfix = function () {
  var node = this.parseAtom();
  while (true) {
    if (this.at('op', '(')) {
      this.next();
      var args = this.parseArgs(')');
      node = { type: 'Call', func: node, args: args };
    } else if (this.at('op', '[')) {
      this.next();
      node = this.parseSubscript(node);
    } else if (this.at('op', '.')) {
      this.next();
      var name = this.expect('name').v;
      node = { type: 'Attr', obj: node, attr: name };
    } else {
      break;
    }
  }
  return node;
};

Parser.prototype.parseSubscript = function (obj) {
  var start = null;
  var end = null;
  var isSlice = false;
  if (this.at('op', ':')) {
    isSlice = true;
    this.next();
    if (!this.at('op', ']')) end = this.parseExpr();
    this.expect('op', ']');
    return { type: 'Subscript', obj: obj, slice: true, start: null, end: end };
  }
  start = this.parseExpr();
  if (this.at('op', ':')) {
    isSlice = true;
    this.next();
    if (!this.at('op', ']')) end = this.parseExpr();
    this.expect('op', ']');
    return { type: 'Subscript', obj: obj, slice: true, start: start, end: end };
  }
  this.expect('op', ']');
  return { type: 'Subscript', obj: obj, index: start };
};

Parser.prototype.parseAtom = function () {
  var tk = this.peek();
  if (tk.t === 'num') { this.next(); return { type: 'Num', v: tk.v }; }
  if (tk.t === 'str') { this.next(); return { type: 'Str', v: tk.v }; }
  if (tk.t === 'name') {
    if (tk.v === 'True') { this.next(); return { type: 'Bool', v: true }; }
    if (tk.v === 'False') { this.next(); return { type: 'Bool', v: false }; }
    if (tk.v === 'None') { this.next(); return { type: 'None' }; }
    if (KEYWORDS[tk.v]) {
      throw new PyError('SyntaxError', "语法错误：这里不应该出现 '" + tk.v + "'");
    }
    this.next();
    return { type: 'Name', id: tk.v };
  }
  if (tk.t === 'op' && tk.v === '(') {
    this.next();
    if (this.at('op', ')')) { this.next(); return { type: 'Tuple', elts: [] }; }
    var first = this.parseExpr();
    if (this.at('op', ',')) {
      var elts = [first];
      while (this.at('op', ',')) {
        this.next();
        if (this.at('op', ')')) break;
        elts.push(this.parseExpr());
      }
      this.expect('op', ')');
      return { type: 'Tuple', elts: elts };
    }
    this.expect('op', ')');
    return first;
  }
  if (tk.t === 'op' && tk.v === '[') {
    this.next();
    var items = this.parseArgs(']');
    return { type: 'List', elts: items };
  }
  if (tk.t === 'op' && tk.v === '{') {
    this.next();
    var pairs = [];
    if (!this.at('op', '}')) {
      while (true) {
        if (this.at('op', '}')) break;
        var key = this.parseExpr();
        this.expect('op', ':');
        var val = this.parseExpr();
        pairs.push([key, val]);
        if (this.at('op', ',')) {
          this.next();
          if (this.at('op', '}')) break;
        } else {
          break;
        }
      }
    }
    this.expect('op', '}');
    return { type: 'Dict', pairs: pairs };
  }
  var got = !tk ? '结尾' : (tk.v !== undefined ? "'" + tk.v + "'" : tk.t);
  throw new PyError('SyntaxError', '语法错误：意外的 ' + got);
};

/* ====================== 解释执行 ====================== */

function Env(parent) {
  this.vars = Object.create(null);
  this.parent = parent || null;
}

Env.prototype.get = function (name) {
  var e = this;
  while (e) {
    if (name in e.vars) return e.vars[name];
    e = e.parent;
  }
  throw new PyError('NameError', "name '" + name + "' is not defined");
};

Env.prototype.set = function (name, value) {
  this.vars[name] = value;
};

Env.prototype.hasLocal = function (name) {
  return name in this.vars;
};

function Interpreter(out) {
  this.out = out || '';
  this.steps = 0;
  this.maxSteps = 300000;
}

Interpreter.prototype.tick = function () {
  this.steps++;
  if (this.steps > this.maxSteps) {
    throw new PyError('RuntimeError', '运行超时：代码可能进入了死循环，或者循环次数太多');
  }
};

Interpreter.prototype.execBlock = function (stmts, env) {
  for (var i = 0; i < stmts.length; i++) {
    this.execStmt(stmts[i], env);
  }
};

Interpreter.prototype.execStmt = function (node, env) {
  this.tick();
  switch (node.type) {
    case 'Pass':
      return;
    case 'Break':
      throw new BreakSignal();
    case 'Continue':
      throw new ContinueSignal();
    case 'Return':
      throw new ReturnSignal(node.value ? this.evalExpr(node.value, env) : null);
    case 'ExprStmt':
      this.evalExpr(node.expr, env);
      return;
    case 'Assign':
      this.assign(node.target, this.evalExpr(node.value, env), env);
      return;
    case 'AugAssign': {
      var cur = this.evalExpr(node.target, env);
      var rhs = this.evalExpr(node.value, env);
      var nv = this.binop(node.op, cur, rhs);
      this.assign(node.target, nv, env);
      return;
    }
    case 'If': {
      if (pyTruthy(this.evalExpr(node.cond, env))) {
        this.execBlock(node.body, env);
      } else if (node.orelse && node.orelse.length) {
        this.execBlock(node.orelse, env);
      }
      return;
    }
    case 'For': {
      var iterable = this.evalExpr(node.iter, env);
      var items = this.toIterList(iterable);
      for (var k = 0; k < items.length; k++) {
        this.tick();
        this.assignTarget(node.target, items[k], env);
        try {
          this.execBlock(node.body, env);
        } catch (e) {
          if (e instanceof BreakSignal) break;
          if (e instanceof ContinueSignal) continue;
          throw e;
        }
      }
      return;
    }
    case 'While': {
      while (pyTruthy(this.evalExpr(node.cond, env))) {
        this.tick();
        try {
          this.execBlock(node.body, env);
        } catch (e) {
          if (e instanceof BreakSignal) break;
          if (e instanceof ContinueSignal) continue;
          throw e;
        }
      }
      return;
    }
    case 'Def': {
      var fn = new PyFunction(node.name, node.params, node.body, env);
      env.set(node.name, fn);
      return;
    }
    default:
      throw new PyError('RuntimeError', '不支持的语句：' + node.type);
  }
};

Interpreter.prototype.assign = function (target, value, env) {
  if (target.type === 'Name') {
    env.set(target.id, value);
    return;
  }
  if (target.type === 'Tuple' || target.type === 'List') {
    var items = this.toIterList(value);
    var elts = target.elts;
    if (items.length !== elts.length) {
      throw new PyError('ValueError', '解包元素数量不一致');
    }
    for (var i = 0; i < elts.length; i++) this.assign(elts[i], items[i], env);
    return;
  }
  if (target.type === 'Subscript') {
    var obj = this.evalExpr(target.obj, env);
    var idx = this.evalExpr(target.index, env);
    if (Array.isArray(obj)) {
      var ii = this.normIndex(obj.length, idx);
      obj[ii] = value;
      return;
    }
    if (obj instanceof Map) {
      obj.set(idx, value);
      return;
    }
    throw new PyError('TypeError', '该类型不支持下标赋值');
  }
  throw new PyError('SyntaxError', '不能给这个表达式赋值');
};

Interpreter.prototype.assignTarget = function (target, value, env) {
  if (target.type === 'NameTarget') {
    env.set(target.name, value);
    return;
  }
  if (target.type === 'TupleTarget') {
    var items = this.toIterList(value);
    if (items.length !== target.names.length) {
      throw new PyError('ValueError', '解包元素数量不一致：期望 ' + target.names.length + ' 个，得到 ' + items.length + ' 个');
    }
    for (var i = 0; i < target.names.length; i++) env.set(target.names[i], items[i]);
    return;
  }
  throw new PyError('SyntaxError', '不支持的循环目标');
};

Interpreter.prototype.toIterList = function (v) {
  if (Array.isArray(v)) return v;
  if (v instanceof PyTuple) return v.items;
  if (typeof v === 'string') return v.split('');
  if (v instanceof Map) return Array.from(v.keys());
  if (v && v.__pyRange) {
    var arr = [];
    for (var i = v.start; v.step > 0 ? i < v.stop : i > v.stop; i += v.step) arr.push(i);
    return arr;
  }
  throw new PyError('TypeError', "'" + pyTypeName(v) + "' object is not iterable");
};

Interpreter.prototype.evalExpr = function (node, env) {
  switch (node.type) {
    case 'Num': return node.v;
    case 'Str': return node.v;
    case 'Bool': return node.v;
    case 'None': return null;
    case 'Name': return env.get(node.id);
    case 'List': {
      var arr = [];
      for (var i = 0; i < node.elts.length; i++) arr.push(this.evalExpr(node.elts[i], env));
      return arr;
    }
    case 'Tuple': {
      var t = [];
      for (var j = 0; j < node.elts.length; j++) t.push(this.evalExpr(node.elts[j], env));
      return new PyTuple(t);
    }
    case 'Dict': {
      var m = new Map();
      for (var d = 0; d < node.pairs.length; d++) {
        var k = this.evalExpr(node.pairs[d][0], env);
        var v = this.evalExpr(node.pairs[d][1], env);
        m.set(k, v);
      }
      return m;
    }
    case 'UnaryOp': {
      if (node.op === 'not') return !pyTruthy(this.evalExpr(node.operand, env));
      var x = this.evalExpr(node.operand, env);
      if (typeof x !== 'number') throw new PyError('TypeError', "bad operand type for unary operand: '" + pyTypeName(x) + "'");
      return node.op === '-' ? -x : x;
    }
    case 'BoolOp': {
      var val;
      for (var b = 0; b < node.values.length; b++) {
        val = this.evalExpr(node.values[b], env);
        var tr = pyTruthy(val);
        if (node.op === 'and' && !tr) return val;
        if (node.op === 'or' && tr) return val;
      }
      return val;
    }
    case 'BinOp': {
      var l = this.evalExpr(node.left, env);
      var r = this.evalExpr(node.right, env);
      return this.binop(node.op, l, r);
    }
    case 'Compare': {
      var left = this.evalExpr(node.left, env);
      for (var c = 0; c < node.ops.length; c++) {
        var right = this.evalExpr(node.comparators[c], env);
        if (!this.compareValue(node.ops[c], left, right)) return false;
        left = right;
      }
      return true;
    }
    case 'Call': {
      var fn = this.evalExpr(node.func, env);
      var args = [];
      for (var a = 0; a < node.args.length; a++) args.push(this.evalExpr(node.args[a], env));
      return this.callValue(fn, args);
    }
    case 'Attr': {
      var obj = this.evalExpr(node.obj, env);
      return this.getAttr(obj, node.attr);
    }
    case 'Subscript': {
      var o = this.evalExpr(node.obj, env);
      return this.getSubscript(o, node, env);
    }
    default:
      throw new PyError('RuntimeError', '不支持的表达式：' + node.type);
  }
};

Interpreter.prototype.getSubscript = function (o, node, env) {
  if (node.slice) {
    var len = (typeof o === 'string') ? o.length : (Array.isArray(o) ? o.length : (o instanceof PyTuple ? o.items.length : -1));
    if (len < 0) throw new PyError('TypeError', '该类型不支持切片');
    var start = node.start === null || node.start === undefined ? 0 : this.evalExpr(node.start, env);
    var end = node.end === null || node.end === undefined ? len : this.evalExpr(node.end, env);
    if (start < 0) start = Math.max(0, len + start);
    if (end < 0) end = Math.max(0, len + end);
    if (start > len) start = len;
    if (end > len) end = len;
    if (typeof o === 'string') return o.slice(start, end);
    if (Array.isArray(o)) return o.slice(start, end);
    return new PyTuple(o.items.slice(start, end));
  }
  var idx = this.evalExpr(node.index, env);
  if (typeof o === 'string') {
    var i = this.normIndex(o.length, idx);
    return o.charAt(i);
  }
  if (Array.isArray(o)) {
    var j = this.normIndex(o.length, idx);
    return o[j];
  }
  if (o instanceof PyTuple) {
    var k = this.normIndex(o.items.length, idx);
    return o.items[k];
  }
  if (o instanceof Map) {
    if (!o.has(idx)) throw new PyError('KeyError', pyRepr(idx));
    return o.get(idx);
  }
  throw new PyError('TypeError', "'" + pyTypeName(o) + "' object is not subscriptable");
};

Interpreter.prototype.normIndex = function (len, idx) {
  if (typeof idx !== 'number' || Math.floor(idx) !== idx) {
    throw new PyError('TypeError', '下标必须是整数');
  }
  var i = idx < 0 ? len + idx : idx;
  if (i < 0 || i >= len) {
    throw new PyError('IndexError', 'list index out of range');
  }
  return i;
};

Interpreter.prototype.getAttr = function (obj, attr) {
  if (typeof obj === 'string' && STR_METHODS[attr]) return new BoundMethod(obj, attr);
  if (Array.isArray(obj) && LIST_METHODS[attr]) return new BoundMethod(obj, attr);
  if (obj instanceof Map && DICT_METHODS[attr]) return new BoundMethod(obj, attr);
  if (obj instanceof PyTuple && TUPLE_METHODS[attr]) return new BoundMethod(obj, attr);
  throw new PyError('AttributeError', "'" + pyTypeName(obj) + "' object has no attribute '" + attr + "'");
};

Interpreter.prototype.callValue = function (fn, args) {
  if (fn instanceof PyFunction) {
    var env = new Env(fn.closure);
    if (args.length !== fn.params.length) {
      throw new PyError('TypeError', fn.name + '() takes ' + fn.params.length + ' positional argument(s) but ' + args.length + ' were given');
    }
    for (var i = 0; i < fn.params.length; i++) env.set(fn.params[i], args[i]);
    this.tick();
    try {
      this.execBlock(fn.body, env);
    } catch (e) {
      if (e instanceof ReturnSignal) return e.value;
      throw e;
    }
    return null;
  }
  if (fn instanceof Builtin) {
    return fn.fn(this, args);
  }
  if (fn instanceof BoundMethod) {
    var obj = fn.obj;
    var table = null;
    if (typeof obj === 'string') table = STR_METHODS;
    else if (Array.isArray(obj)) table = LIST_METHODS;
    else if (obj instanceof Map) table = DICT_METHODS;
    else if (obj instanceof PyTuple) table = TUPLE_METHODS;
    if (table && table[fn.name]) return table[fn.name].apply(null, [obj].concat(args));
    throw new PyError('AttributeError', "'" + pyTypeName(obj) + "' object has no attribute '" + fn.name + "'");
  }
  throw new PyError('TypeError', "'" + pyTypeName(fn) + "' object is not callable");
};

Interpreter.prototype.binop = function (op, a, b) {
  if (op === '+') {
    if (typeof a === 'number' && typeof b === 'number') return a + b;
    if (typeof a === 'string' && typeof b === 'string') return a + b;
    if (Array.isArray(a) && Array.isArray(b)) return a.concat(b);
    if (a instanceof PyTuple && b instanceof PyTuple) return new PyTuple(a.items.concat(b.items));
    throw new PyError('TypeError', "unsupported operand type(s) for +: '" + pyTypeName(a) + "' and '" + pyTypeName(b) + "'");
  }
  if (op === '-') {
    if (typeof a === 'number' && typeof b === 'number') return a - b;
    throw new PyError('TypeError', "unsupported operand type(s) for -: '" + pyTypeName(a) + "' and '" + pyTypeName(b) + "'");
  }
  if (op === '*') {
    if (typeof a === 'number' && typeof b === 'number') return a * b;
    if (typeof a === 'string' && typeof b === 'number') return repeatStr(a, b);
    if (typeof a === 'number' && typeof b === 'string') return repeatStr(b, a);
    if (Array.isArray(a) && typeof b === 'number') {
      var out = [];
      for (var i = 0; i < b; i++) out = out.concat(a);
      return out;
    }
    if (typeof a === 'number' && Array.isArray(b)) {
      var out2 = [];
      for (var j = 0; j < a; j++) out2 = out2.concat(b);
      return out2;
    }
    throw new PyError('TypeError', "unsupported operand type(s) for *: '" + pyTypeName(a) + "' and '" + pyTypeName(b) + "'");
  }
  if (op === '/') {
    if (typeof a !== 'number' || typeof b !== 'number') throw new PyError('TypeError', '不支持的除法运算');
    if (b === 0) throw new PyError('ZeroDivisionError', 'division by zero');
    return a / b;
  }
  if (op === '//') {
    if (typeof a !== 'number' || typeof b !== 'number') throw new PyError('TypeError', '不支持的整除运算');
    if (b === 0) throw new PyError('ZeroDivisionError', 'integer division or modulo by zero');
    return Math.floor(a / b);
  }
  if (op === '%') {
    if (typeof a !== 'number' || typeof b !== 'number') throw new PyError('TypeError', '不支持的取模运算');
    if (b === 0) throw new PyError('ZeroDivisionError', 'integer division or modulo by zero');
    return ((a % b) + b) % b;
  }
  if (op === '**') {
    if (typeof a !== 'number' || typeof b !== 'number') throw new PyError('TypeError', '不支持的幂运算');
    return Math.pow(a, b);
  }
  throw new PyError('SyntaxError', '不支持的运算符 ' + op);
};

Interpreter.prototype.compareValue = function (op, a, b) {
  if (op === '==') return pyEq(a, b);
  if (op === '!=') return !pyEq(a, b);
  if (op === 'in') return pyIn(a, b);
  if (op === 'not in') return !pyIn(a, b);
  var c = pyCompare(a, b);
  if (c === null) {
    throw new PyError('TypeError', "'<' not supported between instances of '" + pyTypeName(a) + "' and '" + pyTypeName(b) + "'");
  }
  if (op === '<') return c < 0;
  if (op === '>') return c > 0;
  if (op === '<=') return c <= 0;
  if (op === '>=') return c >= 0;
  return false;
};

function repeatStr(s, n) {
  var out = '';
  for (var i = 0; i < n; i++) out += s;
  return out;
}

/* ====================== 值的操作 ====================== */

function pyTypeName(v) {
  if (v === null || v === undefined) return 'NoneType';
  if (typeof v === 'boolean') return 'bool';
  if (typeof v === 'number') return Number.isInteger(v) ? 'int' : 'float';
  if (typeof v === 'string') return 'str';
  if (Array.isArray(v)) return 'list';
  if (v instanceof PyTuple) return 'tuple';
  if (v instanceof Map) return 'dict';
  if (v instanceof PyFunction || v instanceof Builtin || v instanceof BoundMethod) return 'function';
  if (v && v.__pyRange) return 'range';
  return 'object';
}

function pyTruthy(v) {
  if (v === null || v === undefined) return false;
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number') return v !== 0 && !isNaN(v);
  if (typeof v === 'string') return v.length > 0;
  if (Array.isArray(v)) return v.length > 0;
  if (v instanceof PyTuple) return v.items.length > 0;
  if (v instanceof Map) return v.size > 0;
  if (v && v.__pyRange) return v.step > 0 ? v.start < v.stop : v.start > v.stop;
  return true;
}

function numStr(n) {
  if (isNaN(n)) return 'nan';
  if (n === Infinity) return 'inf';
  if (n === -Infinity) return '-inf';
  if (Number.isInteger(n)) return String(n);
  return String(n);
}

function pyStr(v) {
  if (v === null || v === undefined) return 'None';
  if (typeof v === 'boolean') return v ? 'True' : 'False';
  if (typeof v === 'number') return numStr(v);
  if (typeof v === 'string') return v;
  if (v instanceof PyTuple) {
    var its = v.items.map(pyRepr);
    if (its.length === 1) return '(' + its[0] + ',)';
    return '(' + its.join(', ') + ')';
  }
  if (Array.isArray(v)) return '[' + v.map(pyRepr).join(', ') + ']';
  if (v instanceof Map) {
    var parts = [];
    v.forEach(function (val, key) { parts.push(pyRepr(key) + ': ' + pyRepr(val)); });
    return '{' + parts.join(', ') + '}';
  }
  if (v && v.__pyRange) return 'range(' + v.start + ', ' + v.stop + ')';
  if (v instanceof PyFunction) return 'fn';
  if (v instanceof Builtin) return "<built-in function " + v.name + ">";
  return String(v);
}

function pyRepr(v) {
  if (typeof v === 'string') {
    var s = v.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n').replace(/\t/g, '\\t');
    return "'" + s + "'";
  }
  return pyStr(v);
}

function pyEq(a, b) {
  if (typeof a === 'number' && typeof b === 'number') return a === b;
  if (typeof a === 'boolean' && typeof b === 'boolean') return a === b;
  if (typeof a === 'boolean' && typeof b === 'number') return (a ? 1 : 0) === b;
  if (typeof a === 'number' && typeof b === 'boolean') return a === (b ? 1 : 0);
  if (a === null || b === null) return a === b;
  if (typeof a === 'string' && typeof b === 'string') return a === b;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) if (!pyEq(a[i], b[i])) return false;
    return true;
  }
  if (a instanceof PyTuple && b instanceof PyTuple) {
    if (a.items.length !== b.items.length) return false;
    for (var j = 0; j < a.items.length; j++) if (!pyEq(a.items[j], b.items[j])) return false;
    return true;
  }
  if (a instanceof Map && b instanceof Map) {
    if (a.size !== b.size) return false;
    var ok = true;
    a.forEach(function (v, k) { if (!b.has(k) || !pyEq(v, b.get(k))) ok = false; });
    return ok;
  }
  return a === b;
}

function pyCompare(a, b) {
  if (typeof a === 'number' && typeof b === 'number') return a < b ? -1 : (a > b ? 1 : 0);
  if (typeof a === 'boolean' && typeof b === 'number') return (a ? 1 : 0) === b ? 0 : ((a ? 1 : 0) < b ? -1 : 1);
  if (typeof a === 'number' && typeof b === 'boolean') return a === (b ? 1 : 0) ? 0 : (a < (b ? 1 : 0) ? -1 : 1);
  if (typeof a === 'string' && typeof b === 'string') return a < b ? -1 : (a > b ? 1 : 0);
  if (Array.isArray(a) && Array.isArray(b)) return cmpSeq(a, b);
  if (a instanceof PyTuple && b instanceof PyTuple) return cmpSeq(a.items, b.items);
  return null;
}

function cmpSeq(a, b) {
  var n = Math.min(a.length, b.length);
  for (var i = 0; i < n; i++) {
    var c = pyCompare(a[i], b[i]);
    if (c === null) return null;
    if (c !== 0) return c;
    if (!pyEq(a[i], b[i])) {
      var e = pyEq(a[i], b[i]);
      if (!e) {
        // 不可比较时按字符串比较兜底
        var sa = pyStr(a[i]), sb = pyStr(b[i]);
        return sa < sb ? -1 : (sa > sb ? 1 : 0);
      }
    }
  }
  return a.length < b.length ? -1 : (a.length > b.length ? 1 : 0);
}

function pyIn(a, b) {
  if (typeof b === 'string') return b.indexOf(typeof a === 'string' ? a : pyStr(a)) >= 0;
  if (Array.isArray(b)) {
    for (var i = 0; i < b.length; i++) if (pyEq(b[i], a)) return true;
    return false;
  }
  if (b instanceof PyTuple) {
    for (var j = 0; j < b.items.length; j++) if (pyEq(b.items[j], a)) return true;
    return false;
  }
  if (b instanceof Map) return b.has(a);
  if (b && b.__pyRange) {
    return typeof a === 'number' && a >= b.start && a < b.stop && b.step > 0 && (a - b.start) % b.step === 0;
  }
  throw new PyError('TypeError', "argument of type '" + pyTypeName(b) + "' is not iterable");
}

/* ====================== 内置函数 ====================== */

function makeRange(args) {
  var start = 0, stop = 0, step = 1;
  if (args.length === 1) stop = args[0];
  else if (args.length === 2) { start = args[0]; stop = args[1]; }
  else if (args.length === 3) { start = args[0]; stop = args[1]; step = args[2]; }
  else throw new PyError('TypeError', 'range expected 1 to 3 arguments, got ' + args.length);
  if (step === 0) throw new PyError('ValueError', 'range() arg 3 must not be zero');
  for (var i = 0; i < args.length; i++) {
    if (typeof args[i] !== 'number' || Math.floor(args[i]) !== args[i]) throw new PyError('TypeError', 'range() 的参数必须是整数');
  }
  return { __pyRange: true, start: start, stop: stop, step: step };
}

var BUILTINS = {
  print: new Builtin('print', function (interp, args) {
    var parts = [];
    for (var i = 0; i < args.length; i++) parts.push(pyStr(args[i]));
    interp.out += parts.join(' ') + '\n';
    return null;
  }),
  len: new Builtin('len', function (interp, args) {
    var x = args[0];
    if (typeof x === 'string') return x.length;
    if (Array.isArray(x)) return x.length;
    if (x instanceof PyTuple) return x.items.length;
    if (x instanceof Map) return x.size;
    if (x && x.__pyRange) return Math.max(0, Math.ceil((x.stop - x.start) / x.step));
    throw new PyError('TypeError', "object of type '" + pyTypeName(x) + "' has no len()");
  }),
  range: new Builtin('range', function (interp, args) { return makeRange(args); }),
  int: new Builtin('int', function (interp, args) {
    var x = args[0];
    if (typeof x === 'number') return Math.trunc(x);
    if (typeof x === 'boolean') return x ? 1 : 0;
    if (typeof x === 'string') {
      var s = x.trim();
      if (!/^[+-]?\d+$/.test(s)) throw new PyError('ValueError', "invalid literal for int() with base 10: '" + x + "'");
      return parseInt(s, 10);
    }
    throw new PyError('TypeError', "int() argument must be a string or a number, not '" + pyTypeName(x) + "'");
  }),
  float: new Builtin('float', function (interp, args) {
    var x = args[0];
    if (typeof x === 'number') return x;
    if (typeof x === 'string') {
      var v = parseFloat(x);
      if (isNaN(v)) throw new PyError('ValueError', "could not convert string to float: '" + x + "'");
      return v;
    }
    throw new PyError('TypeError', "float() argument must be a string or a number");
  }),
  str: new Builtin('str', function (interp, args) { return args.length ? pyStr(args[0]) : ''; }),
  bool: new Builtin('bool', function (interp, args) { return args.length ? pyTruthy(args[0]) : false; }),
  abs: new Builtin('abs', function (interp, args) { return Math.abs(args[0]); }),
  round: new Builtin('round', function (interp, args) {
    if (args.length > 1) {
      var p = Math.pow(10, args[1]);
      return Math.round(args[0] * p) / p;
    }
    return Math.round(args[0]);
  }),
  sum: new Builtin('sum', function (interp, args) {
    var items = interp.toIterList(args[0]);
    var total = args.length > 1 ? args[1] : 0;
    for (var i = 0; i < items.length; i++) total = interp.binop('+', total, items[i]);
    return total;
  }),
  min: new Builtin('min', function (interp, args) {
    var items = args.length === 1 ? interp.toIterList(args[0]) : args;
    var best = items[0];
    for (var i = 1; i < items.length; i++) if (pyCompare(items[i], best) < 0) best = items[i];
    return best;
  }),
  max: new Builtin('max', function (interp, args) {
    var items = args.length === 1 ? interp.toIterList(args[0]) : args;
    var best = items[0];
    for (var i = 1; i < items.length; i++) if (pyCompare(items[i], best) > 0) best = items[i];
    return best;
  }),
  sorted: new Builtin('sorted', function (interp, args) {
    var items = interp.toIterList(args[0]).slice();
    items.sort(function (a, b) {
      var c = pyCompare(a, b);
      return c === null ? 0 : c;
    });
    return items;
  }),
  list: new Builtin('list', function (interp, args) {
    if (!args.length) return [];
    return interp.toIterList(args[0]).slice();
  }),
  tuple: new Builtin('tuple', function (interp, args) {
    if (!args.length) return new PyTuple([]);
    return new PyTuple(interp.toIterList(args[0]).slice());
  }),
  dict: new Builtin('dict', function (interp, args) { return new Map(); }),
  type: new Builtin('type', function (interp, args) { return "<class '" + pyTypeName(args[0]) + "'>"; }),
  input: new Builtin('input', function (interp, args) {
    throw new PyError('RuntimeError', '本练习不支持 input()，请直接用 print 输出结果');
  })
};

/* ====================== 字符串 / 列表 / 字典 / 元组 方法 ====================== */

var STR_METHODS = {
  upper: function (s) { return s.toUpperCase(); },
  lower: function (s) { return s.toLowerCase(); },
  strip: function (s, chars) {
    if (chars === undefined || chars === null) return s.replace(/^\s+|\s+$/g, '');
    var re = new RegExp('^[' + escapeRe(String(chars)) + ']+|[' + escapeRe(String(chars)) + ']+$', 'g');
    return s.replace(re, '');
  },
  lstrip: function (s) { return s.replace(/^\s+/, ''); },
  rstrip: function (s) { return s.replace(/\s+$/, ''); },
  split: function (s, sep) {
    if (sep === undefined || sep === null) {
      var t = s.replace(/^\s+|\s+$/g, '');
      return t === '' ? [] : t.split(/\s+/);
    }
    return s.split(sep);
  },
  join: function (s, arr) {
    var items = Array.isArray(arr) ? arr : (arr instanceof PyTuple ? arr.items : null);
    if (!items) throw new PyError('TypeError', 'join() 需要一个列表或元组');
    return items.map(function (x) {
      if (typeof x !== 'string') throw new PyError('TypeError', 'sequence item: expected str instance, ' + pyTypeName(x) + ' found');
      return x;
    }).join(s);
  },
  replace: function (s, a, b) { return s.split(a).join(b); },
  startswith: function (s, p) { return s.indexOf(p) === 0; },
  endswith: function (s, p) { return s.length >= p.length && s.lastIndexOf(p) === s.length - p.length; },
  find: function (s, sub) { return s.indexOf(sub); },
  count: function (s, sub) { return s.split(sub).length - 1; },
  isdigit: function (s) { return s.length > 0 && /^\d+$/.test(s); },
  title: function (s) { return s.replace(/\w\S*/g, function (t) { return t.charAt(0).toUpperCase() + t.slice(1).toLowerCase(); }); },
  format: function (s) {
    var args = Array.prototype.slice.call(arguments, 1);
    var idx = 0;
    return s.replace(/\{(\d*)\}/g, function (m, p) {
      var i = p === '' ? idx++ : parseInt(p, 10);
      return i < args.length ? pyStr(args[i]) : m;
    });
  }
};

var LIST_METHODS = {
  append: function (arr, x) { arr.push(x); return null; },
  pop: function (arr, i) {
    if (!arr.length) throw new PyError('IndexError', 'pop from empty list');
    if (i === undefined) return arr.pop();
    var idx = i < 0 ? arr.length + i : i;
    if (idx < 0 || idx >= arr.length) throw new PyError('IndexError', 'pop index out of range');
    return arr.splice(idx, 1)[0];
  },
  extend: function (arr, other) {
    var items = Array.isArray(other) ? other : (other instanceof PyTuple ? other.items : null);
    if (!items) throw new PyError('TypeError', 'extend() 需要一个列表');
    for (var i = 0; i < items.length; i++) arr.push(items[i]);
    return null;
  },
  insert: function (arr, i, x) { arr.splice(i < 0 ? Math.max(0, arr.length + i) : i, 0, x); return null; },
  remove: function (arr, x) {
    for (var i = 0; i < arr.length; i++) if (pyEq(arr[i], x)) { arr.splice(i, 1); return null; }
    throw new PyError('ValueError', 'list.remove(x): x not in list');
  },
  sort: function (arr) {
    arr.sort(function (a, b) {
      var c = pyCompare(a, b);
      return c === null ? 0 : c;
    });
    return null;
  },
  reverse: function (arr) { arr.reverse(); return null; },
  index: function (arr, x) {
    for (var i = 0; i < arr.length; i++) if (pyEq(arr[i], x)) return i;
    throw new PyError('ValueError', 'x is not in list');
  },
  count: function (arr, x) {
    var n = 0;
    for (var i = 0; i < arr.length; i++) if (pyEq(arr[i], x)) n++;
    return n;
  },
  copy: function (arr) { return arr.slice(); },
  clear: function (arr) { arr.length = 0; return null; }
};

var DICT_METHODS = {
  get: function (m, k, d) { return m.has(k) ? m.get(k) : (d === undefined ? null : d); },
  keys: function (m) { return Array.from(m.keys()); },
  values: function (m) { return Array.from(m.values()); },
  items: function (m) {
    var out = [];
    m.forEach(function (v, k) { out.push(new PyTuple([k, v])); });
    return out;
  },
  pop: function (m, k, d) {
    if (m.has(k)) { var v = m.get(k); m.delete(k); return v; }
    if (d !== undefined) return d;
    throw new PyError('KeyError', pyRepr(k));
  },
  update: function (m, other) {
    if (other instanceof Map) { other.forEach(function (v, k) { m.set(k, v); }); }
    return null;
  },
  setdefault: function (m, k, d) {
    if (!m.has(k)) m.set(k, d === undefined ? null : d);
    return m.get(k);
  },
  clear: function (m) { m.clear(); return null; }
};

var TUPLE_METHODS = {
  count: function (t, x) {
    var n = 0;
    for (var i = 0; i < t.items.length; i++) if (pyEq(t.items[i], x)) n++;
    return n;
  },
  index: function (t, x) {
    for (var i = 0; i < t.items.length; i++) if (pyEq(t.items[i], x)) return i;
    throw new PyError('ValueError', 'tuple.index(x): x not in tuple');
  }
};

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\\-]/g, '\\$&');
}

/* ====================== 对外接口 ====================== */

function runSource(src) {
  var out = '';
  var interp = new Interpreter(out);
  // 用 Interpreter 自己的 out 属性
  try {
    var tokens = tokenize(src);
    var parser = new Parser(tokens);
    var program = parser.parseProgram();
    var env = new Env(null);
    for (var name in BUILTINS) env.vars[name] = BUILTINS[name];
    interp.execBlock(program.body, env);
    return { output: interp.out, error: null };
  } catch (e) {
    if (e && e.isPyError) return { output: interp.out, error: e };
    if (e instanceof BreakSignal) return { output: interp.out, error: new PyError('SyntaxError', "'break' outside loop") };
    if (e instanceof ContinueSignal) return { output: interp.out, error: new PyError('SyntaxError', "'continue' not properly in loop") };
    if (e instanceof ReturnSignal) return { output: interp.out, error: new PyError('SyntaxError', "'return' outside function") };
    if (e instanceof RangeError) return { output: interp.out, error: new PyError('RuntimeError', '递归太深或内存不足') };
    return { output: interp.out, error: new PyError('RuntimeError', String((e && e.message) || e)) };
  }
}

function runPython(code) {
  return new Promise(function (resolve) {
    var res;
    try {
      res = runSource(String(code === undefined || code === null ? '' : code));
    } catch (e) {
      res = { output: '', error: new PyError('RuntimeError', String((e && e.message) || e)) };
    }
    var text = res.output;
    if (res.error) {
      text += '\n[错误] ' + res.error.toString();
    }
    resolve({ output: text });
  });
}

module.exports = { runPython: runPython, runSource: runSource, PyError: PyError };
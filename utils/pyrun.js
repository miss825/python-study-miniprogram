// utils/pyrun.js
// 微信小程序的逻辑层禁止动态执行代码（eval 不可用，Function 构造器返回 undefined），
// 所以浏览器版用的 Skulpt 运行库没法在小程序里跑。
// 这里改用 utils/pyinterp.js —— 一个纯 JS 写的「迷你 Python 子集解释器」，
// 覆盖课程用到的全部语法（变量、条件、循环、列表、字典、函数、print 等）。
// 用法：pyrun.runPython(code).then(res => res.output)

const pyinterp = require('./pyinterp.js');

function runPython(code) {
  return pyinterp.runPython(code);
}

module.exports = { runPython: runPython };
// 在小程序里跑 Python：封装 Skulpt（浏览器版用的同一个运行库）
// 用法：pyrun.runPython(code).then(res => res.output)

let Sk = null;
let configured = false;
let output = '';

function ensureWindow() {
  // 小程序的 JS 环境里没有 window，Skulpt 初始化时要靠它找全局对象
  if (typeof globalThis !== 'undefined' && typeof globalThis.window === 'undefined') {
    try { globalThis.window = globalThis; } catch (e) { /* ignore */ }
  }
}

function getSk() {
  if (Sk) return Sk;
  ensureWindow();
  require('../vendor/skulpt.min.js');
  require('../vendor/skulpt-stdlib.js');
  Sk = (typeof globalThis !== 'undefined' && globalThis.Sk) || null;
  if (!Sk) throw new Error('Skulpt 初始化失败');
  return Sk;
}

function ensureConfigured() {
  if (configured) return;
  const sk = getSk();
  sk.configure({
    output: function (text) { output += text; },
    read: function (x) {
      if (sk.builtinFiles === undefined || sk.builtinFiles.files[x] === undefined) {
        throw "File not found: '" + x + "'";
      }
      return sk.builtinFiles.files[x];
    },
    inputfun: function () { throw '本练习不支持 input()，请直接用 print 输出结果'; },
    inputfunTakesPrompt: true
  });
  configured = true;
}

function runPython(code) {
  return new Promise(function (resolve) {
    let sk;
    try {
      sk = getSk();
      ensureConfigured();
    } catch (e) {
      resolve({ output: '运行库加载失败：' + String(e) });
      return;
    }
    output = '';
    let settled = false;
    function finish(text) {
      if (settled) return;
      settled = true;
      resolve({ output: text });
    }
    try {
      sk.execLimit = 4000;
      const p = sk.importMainWithBody('<stdin>', false, code, true);
      if (p && typeof p.then === 'function') {
        p.then(function () { finish(output); },
          function (err) { finish(output + '\n[错误] ' + String(err)); });
      } else {
        finish(output);
      }
    } catch (err) {
      finish(output + '\n[错误] ' + String(err));
    }
  });
}

module.exports = { runPython: runPython };
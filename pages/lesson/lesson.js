// pages/lesson/lesson.js
const DATA = require('../../data/lessons.js');
const pyrun = require('../../utils/pyrun.js');
const STORAGE_KEY = 'python-study-v1';

function normalize(s) {
  return String(s)
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map(function (line) { return line.replace(/[ \t]+$/g, ''); })
    .join('\n')
    .trim();
}

Page({
  data: {
    lessonId: '',
    title: '',
    desc: '',
    content: '',
    quiz: [],
    coding: [],
    done: false,
    nextLesson: null
  },

  onLoad(options) {
    const id = (options && options.id) || DATA.lessons[0].id;
    let idx = DATA.lessons.findIndex(function (l) { return l.id === id; });
    if (idx < 0) idx = 0;
    this.lesson = DATA.lessons[idx];
    this.lessonIndex = idx;

    let saved = {};
    try { saved = wx.getStorageSync(STORAGE_KEY) || {}; } catch (e) { saved = {}; }
    saved.done = saved.done || {};
    saved.quiz = saved.quiz || {};
    saved.code = saved.code || {};
    this.saved = saved;

    this.buildView();
    wx.setNavigationBarTitle({ title: this.lesson.id + ' · ' + this.lesson.title });
  },

  buildView() {
    const l = this.lesson;
    const saved = this.saved;
    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];

    const quiz = l.quiz.map(function (q, i) {
      const key = l.id + ':' + q.id;
      const solved = !!saved.quiz[key];
      const options = q.options.map(function (text, oi) {
        let state = '';
        if (solved && oi === q.answer) state = 'correct';
        return { text: text, oi: oi, letter: letters[oi] || '', state: state };
      });
      return {
        key: key,
        index: i,
        question: q.question,
        options: options,
        answer: q.answer,
        explain: q.explain,
        solved: solved
      };
    });

    const coding = l.coding.map(function (c, i) {
      const key = l.id + ':' + c.id;
      const solved = !!saved.code[key];
      return {
        key: key,
        index: i,
        title: c.title,
        desc: c.desc,
        hint: c.hint,
        answer: c.answer,
        expected: c.expected,
        code: c.starter,
        showHint: false,
        output: '',
        hasOutput: false,
        verdict: solved ? '✅ 已完成，输出正确。可以继续修改代码再运行。' : '',
        verdictType: solved ? 'pass' : '',
        solved: solved
      };
    });

    const next = DATA.lessons[this.lessonIndex + 1] || null;
    this.setData({
      lessonId: l.id,
      title: l.title,
      desc: l.desc,
      content: l.content,
      quiz: quiz,
      coding: coding,
      done: !!saved.done[l.id],
      nextLesson: next ? { id: next.id, title: next.title } : null
    });
  },

  // ---------- 选择题 ----------
  onOptionTap(e) {
    const qi = e.currentTarget.dataset.qi;
    const oi = e.currentTarget.dataset.oi;
    const q = this.data.quiz[qi];
    if (!q || q.solved) return;
    if (q.options[oi].state === 'wrong') return;
    const patch = {};
    if (oi === q.answer) {
      patch['quiz[' + qi + '].solved'] = true;
      patch['quiz[' + qi + '].options[' + oi + '].state'] = 'correct';
      this.setData(patch);
      this.markSolved('quiz', q.key);
    } else {
      patch['quiz[' + qi + '].options[' + oi + '].state'] = 'wrong';
      this.setData(patch);
    }
  },

  // ---------- 编程题 ----------
  onCodeInput(e) {
    const idx = e.currentTarget.dataset.idx;
    const patch = {};
    patch['coding[' + idx + '].code'] = e.detail.value;
    this.setData(patch);
  },

  onHintTap(e) {
    const idx = e.currentTarget.dataset.idx;
    const patch = {};
    patch['coding[' + idx + '].showHint'] = !this.data.coding[idx].showHint;
    this.setData(patch);
  },

  onFillAnswer(e) {
    const idx = e.currentTarget.dataset.idx;
    const patch = {};
    patch['coding[' + idx + '].code'] = this.data.coding[idx].answer;
    this.setData(patch);
  },

  onRunTap(e) {
    const idx = e.currentTarget.dataset.idx;
    const item = this.data.coding[idx];
    const that = this;
    const patch = {};
    patch['coding[' + idx + '].hasOutput'] = true;
    patch['coding[' + idx + '].output'] = '运行中…';
    this.setData(patch);
    pyrun.runPython(item.code).then(function (res) {
      const out = (res && res.output) || '';
      const p = {};
      p['coding[' + idx + '].output'] = out === '' ? '(没有输出)' : out;
      that.setData(p);
    });
  },

  onCheckTap(e) {
    const idx = e.currentTarget.dataset.idx;
    const item = this.data.coding[idx];
    const that = this;
    const patch = {};
    patch['coding[' + idx + '].hasOutput'] = true;
    patch['coding[' + idx + '].output'] = '运行中…';
    this.setData(patch);
    pyrun.runPython(item.code).then(function (res) {
      const out = (res && res.output) || '';
      const p = {};
      p['coding[' + idx + '].output'] = out === '' ? '(没有输出)' : out;
      if (normalize(out) === normalize(item.expected)) {
        p['coding[' + idx + '].verdict'] = '✅ 通过！输出和预期一致。';
        p['coding[' + idx + '].verdictType'] = 'pass';
        p['coding[' + idx + '].solved'] = true;
        that.setData(p);
        that.markSolved('code', item.key);
      } else {
        p['coding[' + idx + '].verdict'] = '❌ 还没通过。期望输出：\n' + item.expected;
        p['coding[' + idx + '].verdictType'] = 'fail';
        that.setData(p);
      }
    });
  },

  // ---------- 进度 ----------
  markSolved(type, key) {
    this.saved[type][key] = true;
    this.recomputeDone();
  },

  recomputeDone() {
    const l = this.lesson;
    const saved = this.saved;
    const allQuiz = l.quiz.every(function (q) { return !!saved.quiz[l.id + ':' + q.id]; });
    const allCode = l.coding.every(function (c) { return !!saved.code[l.id + ':' + c.id]; });
    if (allQuiz && allCode) saved.done[l.id] = true;
    try { wx.setStorageSync(STORAGE_KEY, saved); } catch (e) {}
    this.setData({ done: !!saved.done[l.id] });
  },

  goNext(e) {
    const id = e.currentTarget.dataset.id;
    wx.redirectTo({ url: '/pages/lesson/lesson?id=' + id });
  }
});
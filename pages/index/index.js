// pages/index/index.js
const DATA = require('../../data/lessons.js');
const STORAGE_KEY = 'python-study-v1';

Page({
  data: {
    title: '',
    lessons: [],
    doneCount: 0,
    total: 0,
    percent: 0
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    let saved = {};
    try { saved = wx.getStorageSync(STORAGE_KEY) || {}; } catch (e) { saved = {}; }
    const done = saved.done || {};
    const list = DATA.lessons.map(function (l) {
      return { id: l.id, title: l.title, desc: l.desc, done: !!done[l.id] };
    });
    const doneCount = list.filter(function (x) { return x.done; }).length;
    this.setData({
      title: DATA.title || 'Python 入门小课堂',
      lessons: list,
      total: list.length,
      doneCount: doneCount,
      percent: list.length ? Math.round(doneCount * 100 / list.length) : 0
    });
  },

  openLesson(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: '/pages/lesson/lesson?id=' + id });
  },

  resetProgress() {
    const that = this;
    wx.showModal({
      title: '重置学习进度',
      content: '确定要清空所有学习进度吗？',
      success(res) {
        if (res.confirm) {
          try { wx.removeStorageSync(STORAGE_KEY); } catch (e) {}
          that.refresh();
        }
      }
    });
  }
});
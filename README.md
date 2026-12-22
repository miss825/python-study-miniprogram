# python-study-miniprogram · Python 入门小课堂（微信小程序版）

这是网页版 [python-study](https://github.com/miss825/python-study) 的微信小程序版本：4 个课时，每课有讲义、选择题和在线编程题，做完自动判分并记录学习进度。

在线网页版：<https://miss825.github.io/python-study/>

## 功能

- 📖 4 个入门课时：变量与数据类型 / 条件判断与循环 / 列表与字典 / 函数（内容与网页版一致）
- ✅ 选择题自动判分：点选项立刻知道对错，并给出解析
- 💻 在线写代码自动判分：小程序内置迷你 Python 解释器，输出和预期一致即通过
- 📊 学习进度保存在本地 Storage，首页显示进度条
- 📱 原生小程序界面

## 目录结构

```
python-study-miniprogram/
├── app.js / app.json / app.wxss   # 小程序入口与全局配置
├── project.config.json            # 开发者工具项目配置
├── data/lessons.js                # 课程数据（讲义 HTML + 选择题 + 编程题）
├── utils/pyrun.js                 # Python 运行入口（对外统一 runPython）
├── utils/pyinterp.js              # 迷你 Python 子集解释器（纯 JS，不依赖 eval）
└── pages/
    ├── index/                     # 首页：课程目录 + 进度
    └── lesson/                    # 课时页：讲义 + 练习 + 判分
```

## 怎么在微信里打开 / 发布

1. 下载并安装 **微信开发者工具**：<https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html>
2. 注册微信小程序账号（个人主体免费）：<https://mp.weixin.qq.com/> ，在「开发管理 → 开发设置」拿到 **AppID**
3. 打开微信开发者工具 → 「导入项目」→ 目录选择本文件夹 → AppID 填你的 AppID（没有可以先选「测试号」）
4. 在模拟器里就能看到效果；点「预览」可用手机微信扫码体验
5. 体验没问题后点「上传」，再去 mp.weixin.qq.com 提交审核，通过后即可发布

## 说明

- 小程序的逻辑层禁用动态执行代码（没有可用的 `eval`，`Function` 构造器返回 `undefined`），浏览器版的 Skulpt 无法在小程序里运行，因此 `utils/pyinterp.js` 用纯 JS 写了一个迷你 Python 解释器，覆盖课程用到的语法：变量、数字/字符串/布尔/None、算术与比较、`if/elif/else`、`for/while/break/continue`、列表、字典、元组、`def/return`、`print` 以及 `len/range/int/str/sum/min/max/sorted` 等内置函数和常用方法
- 这是「Python 子集」，不是完整 Python：不支持 `import`、类、生成器、装饰器、`lambda` 等进阶语法
- 编程题不支持 `input()`，练习都是「print 输出结果」型
- 网页版和本小程序版共用同一份课程数据（`data/lessons.js` 由网页版 `js/lessons.js` 转换而来）

## License

[MIT](./LICENSE)
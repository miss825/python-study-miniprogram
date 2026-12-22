// 由网页版 lessons.js 自动生成，内容与网页版保持一致
module.exports = {
  "title": "Python 入门小课堂",
  "lessons": [
    {
      "id": "01",
      "title": "变量与数据类型",
      "desc": "认识 int、float、str、bool 四种基本类型，学会用 print 输出",
      "content": "\n        <h3 style=\"font-size:17px;font-weight:bold;color:#24526f;margin:20px 0 8px;\">🎯 本课目标</h3>\n        <ul style=\"padding-left:20px;margin:8px 0;\">\n          <li style=\"margin:4px 0;line-height:1.8;\">会创建变量并给它赋值</li>\n          <li style=\"margin:4px 0;line-height:1.8;\">认识 4 种基本数据类型：int、float、str、bool</li>\n          <li style=\"margin:4px 0;line-height:1.8;\">会用 print() 输出、type() 查看类型</li>\n          <li style=\"margin:4px 0;line-height:1.8;\">会做简单的类型转换</li>\n        </ul>\n\n        <h3 style=\"font-size:17px;font-weight:bold;color:#24526f;margin:20px 0 8px;\">1. 变量：给数据起个名字</h3>\n        <p style=\"margin:8px 0;line-height:1.8;\">变量就像贴了标签的盒子，把值存进去，之后通过名字来使用它。</p>\n        <pre style=\"background:#0d1117;color:#e6edf3;padding:12px 14px;border-radius:8px;font-size:12px;line-height:1.7;overflow-x:auto;white-space:pre;margin:10px 0;\"><code style=\"font-family:monospace;font-size:12px;color:#e6edf3;background:transparent;\">name = \"小明\"      # 字符串 str\nage = 18          # 整数 int\nheight = 1.75     # 小数 float\nis_student = True # 布尔 bool\n\nprint(name)       # 输出：小明\nprint(age)        # 输出：18</code></pre>\n        <div style=\"background:#fffbea;border-left:4px solid #ffd43b;padding:8px 12px;border-radius:6px;margin:12px 0;font-size:13px;line-height:1.7;\">💡 <code style=\"font-family:monospace;font-size:13px;background:#eef2f6;color:#1f2933;padding:1px 5px;border-radius:4px;\">=</code> 在 Python 里是“赋值”，不是数学里的“等于”。</div>\n\n        <h3 style=\"font-size:17px;font-weight:bold;color:#24526f;margin:20px 0 8px;\">2. 四种基本数据类型</h3>\n        <table style=\"border-collapse:collapse;width:100%;font-size:13px;margin:10px 0;\">\n          <thead><tr><th style=\"border:1px solid #dde3ea;padding:6px 8px;background:#f1f5f9;text-align:left;\">类型</th><th style=\"border:1px solid #dde3ea;padding:6px 8px;background:#f1f5f9;text-align:left;\">说明</th><th style=\"border:1px solid #dde3ea;padding:6px 8px;background:#f1f5f9;text-align:left;\">例子</th></tr></thead>\n          <tbody>\n            <tr><td style=\"border:1px solid #dde3ea;padding:6px 8px;text-align:left;\"><code style=\"font-family:monospace;font-size:13px;background:#eef2f6;color:#1f2933;padding:1px 5px;border-radius:4px;\">int</code></td><td style=\"border:1px solid #dde3ea;padding:6px 8px;text-align:left;\">整数</td><td style=\"border:1px solid #dde3ea;padding:6px 8px;text-align:left;\"><code style=\"font-family:monospace;font-size:13px;background:#eef2f6;color:#1f2933;padding:1px 5px;border-radius:4px;\">10</code></td></tr>\n            <tr><td style=\"border:1px solid #dde3ea;padding:6px 8px;text-align:left;\"><code style=\"font-family:monospace;font-size:13px;background:#eef2f6;color:#1f2933;padding:1px 5px;border-radius:4px;\">float</code></td><td style=\"border:1px solid #dde3ea;padding:6px 8px;text-align:left;\">小数</td><td style=\"border:1px solid #dde3ea;padding:6px 8px;text-align:left;\"><code style=\"font-family:monospace;font-size:13px;background:#eef2f6;color:#1f2933;padding:1px 5px;border-radius:4px;\">3.14</code></td></tr>\n            <tr><td style=\"border:1px solid #dde3ea;padding:6px 8px;text-align:left;\"><code style=\"font-family:monospace;font-size:13px;background:#eef2f6;color:#1f2933;padding:1px 5px;border-radius:4px;\">str</code></td><td style=\"border:1px solid #dde3ea;padding:6px 8px;text-align:left;\">字符串（文本）</td><td style=\"border:1px solid #dde3ea;padding:6px 8px;text-align:left;\"><code style=\"font-family:monospace;font-size:13px;background:#eef2f6;color:#1f2933;padding:1px 5px;border-radius:4px;\">\"hello\"</code></td></tr>\n            <tr><td style=\"border:1px solid #dde3ea;padding:6px 8px;text-align:left;\"><code style=\"font-family:monospace;font-size:13px;background:#eef2f6;color:#1f2933;padding:1px 5px;border-radius:4px;\">bool</code></td><td style=\"border:1px solid #dde3ea;padding:6px 8px;text-align:left;\">布尔值，只有 True / False</td><td style=\"border:1px solid #dde3ea;padding:6px 8px;text-align:left;\"><code style=\"font-family:monospace;font-size:13px;background:#eef2f6;color:#1f2933;padding:1px 5px;border-radius:4px;\">True</code></td></tr>\n          </tbody>\n        </table>\n        <p style=\"margin:8px 0;line-height:1.8;\">用 <code style=\"font-family:monospace;font-size:13px;background:#eef2f6;color:#1f2933;padding:1px 5px;border-radius:4px;\">type()</code> 可以查看一个值的类型：</p>\n        <pre style=\"background:#0d1117;color:#e6edf3;padding:12px 14px;border-radius:8px;font-size:12px;line-height:1.7;overflow-x:auto;white-space:pre;margin:10px 0;\"><code style=\"font-family:monospace;font-size:12px;color:#e6edf3;background:transparent;\">print(type(42))      # &lt;class 'int'&gt;\nprint(type(\"42\"))    # &lt;class 'str'&gt;</code></pre>\n\n        <h3 style=\"font-size:17px;font-weight:bold;color:#24526f;margin:20px 0 8px;\">3. 类型转换</h3>\n        <p style=\"margin:8px 0;line-height:1.8;\">字符串和数字不能直接相加，需要先转换：</p>\n        <pre style=\"background:#0d1117;color:#e6edf3;padding:12px 14px;border-radius:8px;font-size:12px;line-height:1.7;overflow-x:auto;white-space:pre;margin:10px 0;\"><code style=\"font-family:monospace;font-size:12px;color:#e6edf3;background:transparent;\">a = \"5\"\nb = 2\nprint(a + str(b))    # 52（字符串拼接）\nprint(int(a) + b)    # 7（先转成整数再相加）\nprint(float(a))      # 5.0</code></pre>\n\n        <h3 style=\"font-size:17px;font-weight:bold;color:#24526f;margin:20px 0 8px;\">4. 变量命名规则</h3>\n        <ul style=\"padding-left:20px;margin:8px 0;\">\n          <li style=\"margin:4px 0;line-height:1.8;\">只能包含字母、数字、下划线，不能以数字开头</li>\n          <li style=\"margin:4px 0;line-height:1.8;\">区分大小写：<code style=\"font-family:monospace;font-size:13px;background:#eef2f6;color:#1f2933;padding:1px 5px;border-radius:4px;\">Age</code> 和 <code style=\"font-family:monospace;font-size:13px;background:#eef2f6;color:#1f2933;padding:1px 5px;border-radius:4px;\">age</code> 是两个变量</li>\n          <li style=\"margin:4px 0;line-height:1.8;\">不能用关键字，比如 <code style=\"font-family:monospace;font-size:13px;background:#eef2f6;color:#1f2933;padding:1px 5px;border-radius:4px;\">class</code>、<code style=\"font-family:monospace;font-size:13px;background:#eef2f6;color:#1f2933;padding:1px 5px;border-radius:4px;\">if</code>、<code style=\"font-family:monospace;font-size:13px;background:#eef2f6;color:#1f2933;padding:1px 5px;border-radius:4px;\">for</code></li>\n          <li style=\"margin:4px 0;line-height:1.8;\">习惯用小写字母加下划线，如 <code style=\"font-family:monospace;font-size:13px;background:#eef2f6;color:#1f2933;padding:1px 5px;border-radius:4px;\">my_name</code></li>\n        </ul>\n\n        <h3 style=\"font-size:17px;font-weight:bold;color:#24526f;margin:20px 0 8px;\">📚 延伸资料</h3>\n        <ul style=\"padding-left:20px;margin:8px 0;\">\n          <li style=\"margin:4px 0;line-height:1.8;\">Python 官方教程 · 基础入门（中文）（https://docs.python.org/zh-cn/3/tutorial/introduction.html）</li>\n          <li style=\"margin:4px 0;line-height:1.8;\">菜鸟教程 · Python3 变量（https://www.runoob.com/python3/python3-variables.html）</li>\n        </ul>\n      ",
      "quiz": [
        {
          "id": "q1",
          "question": "执行 <code>x = 3.5</code> 后，<code>type(x)</code> 的结果是？",
          "options": [
            "<code>&lt;class 'int'&gt;</code>",
            "<code>&lt;class 'float'&gt;</code>",
            "<code>&lt;class 'str'&gt;</code>",
            "<code>&lt;class 'bool'&gt;</code>"
          ],
          "answer": 1,
          "explain": "3.5 带小数点，是浮点数 float。"
        },
        {
          "id": "q2",
          "question": "<code>print(\"5\" + str(2))</code> 的输出是？",
          "options": [
            "<code>7</code>",
            "<code>52</code>",
            "<code>5 2</code>",
            "报错"
          ],
          "answer": 1,
          "explain": "<code>str(2)</code> 把整数 2 变成字符串 \"2\"，两个字符串相加就是拼接：\"52\"。"
        },
        {
          "id": "q3",
          "question": "下面哪个是合法的变量名？",
          "options": [
            "<code>2num</code>",
            "<code>my-num</code>",
            "<code>my_num</code>",
            "<code>class</code>"
          ],
          "answer": 2,
          "explain": "变量名不能以数字开头、不能有减号、不能用关键字 class，所以只有 my_num 合法。"
        }
      ],
      "coding": [
        {
          "id": "c1",
          "title": "输出两行问候",
          "desc": "用 <code>print()</code> 分两行输出 <code>Hello</code> 和 <code>Python</code>。",
          "starter": "# 在这里写代码\n",
          "expected": "Hello\nPython",
          "hint": "写两个 print，各占一行。",
          "answer": "print(\"Hello\")\nprint(\"Python\")"
        },
        {
          "id": "c2",
          "title": "类型转换",
          "desc": "把字符串 <code>s = \"12\"</code> 转换成整数，加上 3，然后用 <code>print()</code> 输出结果。",
          "starter": "s = \"12\"\n# 把 s 转成整数，加 3，然后 print 出来\n",
          "expected": "15",
          "hint": "<code>int(s)</code> 可以把字符串转成整数。",
          "answer": "s = \"12\"\nprint(int(s) + 3)"
        }
      ]
    },
    {
      "id": "02",
      "title": "条件判断与循环",
      "desc": "用 if / elif / else 做判断，用 for、while 让代码重复执行",
      "content": "\n        <h3 style=\"font-size:17px;font-weight:bold;color:#24526f;margin:20px 0 8px;\">🎯 本课目标</h3>\n        <ul style=\"padding-left:20px;margin:8px 0;\">\n          <li style=\"margin:4px 0;line-height:1.8;\">会用 if / elif / else 做条件判断</li>\n          <li style=\"margin:4px 0;line-height:1.8;\">会用 for 循环和 range()</li>\n          <li style=\"margin:4px 0;line-height:1.8;\">会用 while 循环以及 break、continue</li>\n        </ul>\n\n        <h3 style=\"font-size:17px;font-weight:bold;color:#24526f;margin:20px 0 8px;\">1. 条件判断</h3>\n        <p style=\"margin:8px 0;line-height:1.8;\">比较运算符：<code style=\"font-family:monospace;font-size:13px;background:#eef2f6;color:#1f2933;padding:1px 5px;border-radius:4px;\">==</code>（等于）、<code style=\"font-family:monospace;font-size:13px;background:#eef2f6;color:#1f2933;padding:1px 5px;border-radius:4px;\">!=</code>（不等于）、<code style=\"font-family:monospace;font-size:13px;background:#eef2f6;color:#1f2933;padding:1px 5px;border-radius:4px;\">&gt;</code>、<code style=\"font-family:monospace;font-size:13px;background:#eef2f6;color:#1f2933;padding:1px 5px;border-radius:4px;\">&lt;</code>、<code style=\"font-family:monospace;font-size:13px;background:#eef2f6;color:#1f2933;padding:1px 5px;border-radius:4px;\">&gt;=</code>、<code style=\"font-family:monospace;font-size:13px;background:#eef2f6;color:#1f2933;padding:1px 5px;border-radius:4px;\">&lt;=</code>。</p>\n        <pre style=\"background:#0d1117;color:#e6edf3;padding:12px 14px;border-radius:8px;font-size:12px;line-height:1.7;overflow-x:auto;white-space:pre;margin:10px 0;\"><code style=\"font-family:monospace;font-size:12px;color:#e6edf3;background:transparent;\">score = 75\n\nif score &gt;= 90:\n    print(\"优秀\")\nelif score &gt;= 60:\n    print(\"及格\")\nelse:\n    print(\"不及格\")</code></pre>\n        <div style=\"background:#fffbea;border-left:4px solid #ffd43b;padding:8px 12px;border-radius:6px;margin:12px 0;font-size:13px;line-height:1.7;\">💡 Python 用<b>缩进</b>表示代码块，通常缩进 4 个空格，不要混用 Tab 和空格。</div>\n\n        <h3 style=\"font-size:17px;font-weight:bold;color:#24526f;margin:20px 0 8px;\">2. for 循环与 range()</h3>\n        <pre style=\"background:#0d1117;color:#e6edf3;padding:12px 14px;border-radius:8px;font-size:12px;line-height:1.7;overflow-x:auto;white-space:pre;margin:10px 0;\"><code style=\"font-family:monospace;font-size:12px;color:#e6edf3;background:transparent;\">for i in range(5):     # i 依次取 0, 1, 2, 3, 4\n    print(i)\n\nfor i in range(1, 6):  # 1 到 5（不包含 6）\n    print(i)</code></pre>\n\n        <h3 style=\"font-size:17px;font-weight:bold;color:#24526f;margin:20px 0 8px;\">3. while 循环</h3>\n        <pre style=\"background:#0d1117;color:#e6edf3;padding:12px 14px;border-radius:8px;font-size:12px;line-height:1.7;overflow-x:auto;white-space:pre;margin:10px 0;\"><code style=\"font-family:monospace;font-size:12px;color:#e6edf3;background:transparent;\">n = 1\nwhile n &lt;= 3:\n    print(n)\n    n = n + 1</code></pre>\n        <p style=\"margin:8px 0;line-height:1.8;\"><code style=\"font-family:monospace;font-size:13px;background:#eef2f6;color:#1f2933;padding:1px 5px;border-radius:4px;\">break</code> 立即结束整个循环；<code style=\"font-family:monospace;font-size:13px;background:#eef2f6;color:#1f2933;padding:1px 5px;border-radius:4px;\">continue</code> 跳过本次循环，直接进入下一次。</p>\n\n        <h3 style=\"font-size:17px;font-weight:bold;color:#24526f;margin:20px 0 8px;\">4. 综合示例：1 到 100 求和</h3>\n        <pre style=\"background:#0d1117;color:#e6edf3;padding:12px 14px;border-radius:8px;font-size:12px;line-height:1.7;overflow-x:auto;white-space:pre;margin:10px 0;\"><code style=\"font-family:monospace;font-size:12px;color:#e6edf3;background:transparent;\">total = 0\nfor i in range(1, 101):\n    total = total + i\nprint(total)   # 5050</code></pre>\n\n        <h3 style=\"font-size:17px;font-weight:bold;color:#24526f;margin:20px 0 8px;\">📚 延伸资料</h3>\n        <ul style=\"padding-left:20px;margin:8px 0;\">\n          <li style=\"margin:4px 0;line-height:1.8;\">Python 官方教程 · 流程控制（https://docs.python.org/zh-cn/3/tutorial/controlflow.html）</li>\n          <li style=\"margin:4px 0;line-height:1.8;\">菜鸟教程 · 条件语句（https://www.runoob.com/python3/python3-conditional-statements.html）</li>\n          <li style=\"margin:4px 0;line-height:1.8;\">菜鸟教程 · 循环语句（https://www.runoob.com/python3/python3-loop.html）</li>\n        </ul>\n      ",
      "quiz": [
        {
          "id": "q1",
          "question": "当 <code>score = 60</code> 时，下面代码会输出什么？<br><code>if score >= 60:<br>&nbsp;&nbsp;&nbsp;&nbsp;print(\"及格\")<br>else:<br>&nbsp;&nbsp;&nbsp;&nbsp;print(\"不及格\")</code>",
          "options": [
            "及格",
            "不及格",
            "两行都输出",
            "什么都不输出"
          ],
          "answer": 0,
          "explain": "60 >= 60 成立，进入 if 分支，输出“及格”。"
        },
        {
          "id": "q2",
          "question": "<code>for i in range(3): print(i)</code> 会输出什么？",
          "options": [
            "1 2 3",
            "0 1 2",
            "0 1 2 3",
            "3"
          ],
          "answer": 1,
          "explain": "range(3) 生成 0、1、2 三个数（不包含 3）。"
        },
        {
          "id": "q3",
          "question": "<code>10 % 3</code> 的结果是多少？（% 是取余数）",
          "options": [
            "0",
            "1",
            "3",
            "3.33"
          ],
          "answer": 1,
          "explain": "10 除以 3 商 3 余 1，所以 10 % 3 = 1。判断奇偶时常用 n % 2 == 0。"
        }
      ],
      "coding": [
        {
          "id": "c1",
          "title": "打印偶数",
          "desc": "用 for 循环打印 1 到 10 之间所有的偶数，每个数占一行。",
          "starter": "for i in range(1, 11):\n    # 判断 i 是不是偶数，是就 print\n    pass\n",
          "expected": "2\n4\n6\n8\n10",
          "hint": "偶数就是除以 2 余数为 0：<code>if i % 2 == 0:</code>",
          "answer": "for i in range(1, 11):\n    if i % 2 == 0:\n        print(i)"
        },
        {
          "id": "c2",
          "title": "1 到 100 求和",
          "desc": "用 for 循环计算 1 + 2 + … + 100，把结果 print 出来。",
          "starter": "total = 0\n# 用 for 循环把 1 到 100 加到 total 里\n\nprint(total)\n",
          "expected": "5050",
          "hint": "<code>for i in range(1, 101): total = total + i</code>",
          "answer": "total = 0\nfor i in range(1, 101):\n    total = total + i\nprint(total)"
        }
      ]
    },
    {
      "id": "03",
      "title": "列表与字典",
      "desc": "用 list 存一组数据，用 dict 存键值对",
      "content": "\n        <h3 style=\"font-size:17px;font-weight:bold;color:#24526f;margin:20px 0 8px;\">🎯 本课目标</h3>\n        <ul style=\"padding-left:20px;margin:8px 0;\">\n          <li style=\"margin:4px 0;line-height:1.8;\">会创建列表、按索引取值、增删元素、遍历列表</li>\n          <li style=\"margin:4px 0;line-height:1.8;\">会创建字典、按键取值、遍历字典</li>\n          <li style=\"margin:4px 0;line-height:1.8;\">能用字典做简单的统计</li>\n        </ul>\n\n        <h3 style=\"font-size:17px;font-weight:bold;color:#24526f;margin:20px 0 8px;\">1. 列表 list</h3>\n        <p style=\"margin:8px 0;line-height:1.8;\">列表是一串有顺序的数据，用方括号表示，索引从 <b>0</b> 开始。</p>\n        <pre style=\"background:#0d1117;color:#e6edf3;padding:12px 14px;border-radius:8px;font-size:12px;line-height:1.7;overflow-x:auto;white-space:pre;margin:10px 0;\"><code style=\"font-family:monospace;font-size:12px;color:#e6edf3;background:transparent;\">nums = [10, 20, 30, 40]\n\nprint(nums[0])      # 10（第一个）\nprint(nums[-1])     # 40（最后一个）\nprint(len(nums))    # 4（元素个数）\n\nnums.append(50)     # 末尾追加\nnums.remove(20)     # 删除值为 20 的元素\nprint(nums)         # [10, 30, 40, 50]\n\nfor n in nums:      # 遍历\n    print(n)</code></pre>\n\n        <h3 style=\"font-size:17px;font-weight:bold;color:#24526f;margin:20px 0 8px;\">2. 字典 dict</h3>\n        <p style=\"margin:8px 0;line-height:1.8;\">字典存的是“键 → 值”的对应关系，用大括号表示。</p>\n        <pre style=\"background:#0d1117;color:#e6edf3;padding:12px 14px;border-radius:8px;font-size:12px;line-height:1.7;overflow-x:auto;white-space:pre;margin:10px 0;\"><code style=\"font-family:monospace;font-size:12px;color:#e6edf3;background:transparent;\">student = {\"name\": \"小明\", \"age\": 18}\n\nprint(student[\"name\"])          # 小明\nprint(student.get(\"score\", 0))  # 键不存在时返回默认值 0\n\nstudent[\"score\"] = 95           # 新增键值对\nfor k, v in student.items():    # 遍历所有键值对\n    print(k, v)</code></pre>\n        <div style=\"background:#fffbea;border-left:4px solid #ffd43b;padding:8px 12px;border-radius:6px;margin:12px 0;font-size:13px;line-height:1.7;\">💡 用 <code style=\"font-family:monospace;font-size:13px;background:#eef2f6;color:#1f2933;padding:1px 5px;border-radius:4px;\">d[\"键\"]</code> 取值时，键不存在会报错；用 <code style=\"font-family:monospace;font-size:13px;background:#eef2f6;color:#1f2933;padding:1px 5px;border-radius:4px;\">d.get(\"键\", 默认值)</code> 更安全。</div>\n\n        <h3 style=\"font-size:17px;font-weight:bold;color:#24526f;margin:20px 0 8px;\">3. 常见用法：统计次数</h3>\n        <pre style=\"background:#0d1117;color:#e6edf3;padding:12px 14px;border-radius:8px;font-size:12px;line-height:1.7;overflow-x:auto;white-space:pre;margin:10px 0;\"><code style=\"font-family:monospace;font-size:12px;color:#e6edf3;background:transparent;\">words = [\"a\", \"b\", \"a\"]\ncounts = {}\nfor w in words:\n    counts[w] = counts.get(w, 0) + 1\nprint(counts)   # {'a': 2, 'b': 1}</code></pre>\n\n        <h3 style=\"font-size:17px;font-weight:bold;color:#24526f;margin:20px 0 8px;\">📚 延伸资料</h3>\n        <ul style=\"padding-left:20px;margin:8px 0;\">\n          <li style=\"margin:4px 0;line-height:1.8;\">Python 官方教程 · 数据结构（https://docs.python.org/zh-cn/3/tutorial/datastructures.html）</li>\n          <li style=\"margin:4px 0;line-height:1.8;\">菜鸟教程 · Python3 列表（https://www.runoob.com/python3/python3-list.html）</li>\n          <li style=\"margin:4px 0;line-height:1.8;\">菜鸟教程 · Python3 字典（https://www.runoob.com/python3/python3-dictionary.html）</li>\n        </ul>\n      ",
      "quiz": [
        {
          "id": "q1",
          "question": "<code>nums = [10, 20, 30, 40]</code>，那么 <code>nums[1]</code> 的值是？",
          "options": [
            "10",
            "20",
            "30",
            "40"
          ],
          "answer": 1,
          "explain": "索引从 0 开始：nums[0] 是 10，nums[1] 是 20。"
        },
        {
          "id": "q2",
          "question": "<code>len([1, 2, 3]) + len(\"ab\")</code> 的结果是？",
          "options": [
            "4",
            "5",
            "6",
            "报错"
          ],
          "answer": 1,
          "explain": "列表长度是 3，字符串长度是 2，3 + 2 = 5。len() 对列表和字符串都管用。"
        },
        {
          "id": "q3",
          "question": "<code>d = {\"a\": 1}</code>，那么 <code>d.get(\"b\", 0)</code> 的结果是？",
          "options": [
            "报错",
            "None",
            "0",
            "1"
          ],
          "answer": 2,
          "explain": "键 \"b\" 不存在，get() 返回你给的默认值 0，不会报错。"
        }
      ],
      "coding": [
        {
          "id": "c1",
          "title": "列表求和",
          "desc": "用 for 循环把 <code>nums = [3, 5, 7, 9]</code> 里的数全部加起来，并 print 结果。",
          "starter": "nums = [3, 5, 7, 9]\ntotal = 0\n# 用 for 循环累加\n\nprint(total)\n",
          "expected": "24",
          "hint": "<code>for n in nums: total = total + n</code>",
          "answer": "nums = [3, 5, 7, 9]\ntotal = 0\nfor n in nums:\n    total = total + n\nprint(total)"
        },
        {
          "id": "c2",
          "title": "统计单词出现次数",
          "desc": "用字典统计 <code>words</code> 里每个单词出现的次数，然后按“单词 次数”的格式每行输出一个。<br>期望输出：<code>apple 3</code> 和 <code>banana 2</code>（顺序不强制）。",
          "starter": "words = [\"apple\", \"banana\", \"apple\", \"apple\", \"banana\"]\ncounts = {}\n# 1. 用字典统计每个单词的次数\n# 2. 遍历字典，按 “单词 次数” 每行输出\n\n",
          "expected": "apple 3\nbanana 2",
          "hint": "统计：<code>counts[w] = counts.get(w, 0) + 1</code>；输出：<code>print(k, v)</code>",
          "answer": "words = [\"apple\", \"banana\", \"apple\", \"apple\", \"banana\"]\ncounts = {}\nfor w in words:\n    counts[w] = counts.get(w, 0) + 1\nfor k, v in counts.items():\n    print(k, v)"
        }
      ]
    },
    {
      "id": "04",
      "title": "函数",
      "desc": "把重复的代码封装成函数：def、参数、return",
      "content": "\n        <h3 style=\"font-size:17px;font-weight:bold;color:#24526f;margin:20px 0 8px;\">🎯 本课目标</h3>\n        <ul style=\"padding-left:20px;margin:8px 0;\">\n          <li style=\"margin:4px 0;line-height:1.8;\">会用 def 定义函数并调用</li>\n          <li style=\"margin:4px 0;line-height:1.8;\">会给函数传参数，用 return 返回结果</li>\n          <li style=\"margin:4px 0;line-height:1.8;\">理解没有 return 的函数返回 None</li>\n        </ul>\n\n        <h3 style=\"font-size:17px;font-weight:bold;color:#24526f;margin:20px 0 8px;\">1. 定义和调用函数</h3>\n        <pre style=\"background:#0d1117;color:#e6edf3;padding:12px 14px;border-radius:8px;font-size:12px;line-height:1.7;overflow-x:auto;white-space:pre;margin:10px 0;\"><code style=\"font-family:monospace;font-size:12px;color:#e6edf3;background:transparent;\">def greet(name):\n    print(\"你好，\" + name)\n\ngreet(\"小明\")   # 你好，小明</code></pre>\n\n        <h3 style=\"font-size:17px;font-weight:bold;color:#24526f;margin:20px 0 8px;\">2. 参数与返回值</h3>\n        <p style=\"margin:8px 0;line-height:1.8;\"><code style=\"font-family:monospace;font-size:13px;background:#eef2f6;color:#1f2933;padding:1px 5px;border-radius:4px;\">return</code> 把结果交回给调用者，函数执行到 return 就结束。</p>\n        <pre style=\"background:#0d1117;color:#e6edf3;padding:12px 14px;border-radius:8px;font-size:12px;line-height:1.7;overflow-x:auto;white-space:pre;margin:10px 0;\"><code style=\"font-family:monospace;font-size:12px;color:#e6edf3;background:transparent;\">def add(a, b):\n    return a + b\n\nresult = add(2, 3)\nprint(result)   # 5\n\ndef square(x):\n    return x * x\n\nprint(square(4))   # 16</code></pre>\n\n        <h3 style=\"font-size:17px;font-weight:bold;color:#24526f;margin:20px 0 8px;\">3. 默认参数</h3>\n        <pre style=\"background:#0d1117;color:#e6edf3;padding:12px 14px;border-radius:8px;font-size:12px;line-height:1.7;overflow-x:auto;white-space:pre;margin:10px 0;\"><code style=\"font-family:monospace;font-size:12px;color:#e6edf3;background:transparent;\">def say(name, times=1):\n    print((\"你好，\" + name + \"！\") * times)\n\nsay(\"小红\")       # 你好，小红！\nsay(\"小红\", 2)    # 你好，小红！你好，小红！</code></pre>\n\n        <h3 style=\"font-size:17px;font-weight:bold;color:#24526f;margin:20px 0 8px;\">4. 没有 return 会怎样</h3>\n        <pre style=\"background:#0d1117;color:#e6edf3;padding:12px 14px;border-radius:8px;font-size:12px;line-height:1.7;overflow-x:auto;white-space:pre;margin:10px 0;\"><code style=\"font-family:monospace;font-size:12px;color:#e6edf3;background:transparent;\">def hello():\n    print(\"hi\")\n\nx = hello()     # 先输出 hi\nprint(x)        # 输出 None</code></pre>\n        <div style=\"background:#fffbea;border-left:4px solid #ffd43b;padding:8px 12px;border-radius:6px;margin:12px 0;font-size:13px;line-height:1.7;\">💡 函数就像“菜谱”：写好一次，以后喊它的名字就能反复用，代码更整洁、更好改。</div>\n\n        <h3 style=\"font-size:17px;font-weight:bold;color:#24526f;margin:20px 0 8px;\">📚 延伸资料</h3>\n        <ul style=\"padding-left:20px;margin:8px 0;\">\n          <li style=\"margin:4px 0;line-height:1.8;\">Python 官方教程 · 定义函数（https://docs.python.org/zh-cn/3/tutorial/controlflow.html#defining-functions）</li>\n          <li style=\"margin:4px 0;line-height:1.8;\">菜鸟教程 · Python3 函数（https://www.runoob.com/python3/python3-function.html）</li>\n        </ul>\n      ",
      "quiz": [
        {
          "id": "q1",
          "question": "<code>def add(a, b): return a + b</code>，那么 <code>print(add(2, 3))</code> 输出？",
          "options": [
            "5",
            "23",
            "a + b",
            "报错"
          ],
          "answer": 0,
          "explain": "调用 add(2, 3) 时 a=2、b=3，返回 2+3=5。"
        },
        {
          "id": "q2",
          "question": "一个函数里没有写 return，调用它会得到什么？",
          "options": [
            "0",
            "None",
            "空字符串",
            "报错"
          ],
          "answer": 1,
          "explain": "Python 中函数没有 return 时，默认返回 None。"
        },
        {
          "id": "q3",
          "question": "下面哪个函数定义是正确的？",
          "options": [
            "<code>def greet():</code>",
            "<code>function greet():</code>",
            "<code>def greet()</code>",
            "<code>def greet:</code>"
          ],
          "answer": 0,
          "explain": "Python 用 def 定义函数，括号和冒号都不能少。"
        }
      ],
      "coding": [
        {
          "id": "c1",
          "title": "写一个求平方的函数",
          "desc": "定义函数 <code>square(x)</code>，返回 x 的平方；然后输出 <code>square(5)</code>。",
          "starter": "def square(x):\n    # 返回 x 的平方\n    pass\n\nprint(square(5))\n",
          "expected": "25",
          "hint": "把 pass 换成 <code>return x * x</code>。",
          "answer": "def square(x):\n    return x * x\n\nprint(square(5))"
        },
        {
          "id": "c2",
          "title": "判断偶数函数",
          "desc": "定义函数 <code>is_even(n)</code>：n 是偶数返回 True，奇数返回 False。下面的循环会依次输出 1、2、3、4 的结果。",
          "starter": "def is_even(n):\n    # 写你的代码\n    pass\n\nfor n in [1, 2, 3, 4]:\n    print(is_even(n))\n",
          "expected": "False\nTrue\nFalse\nTrue",
          "hint": "<code>return n % 2 == 0</code> 一行就能搞定。",
          "answer": "def is_even(n):\n    return n % 2 == 0\n\nfor n in [1, 2, 3, 4]:\n    print(is_even(n))"
        }
      ]
    }
  ]
};

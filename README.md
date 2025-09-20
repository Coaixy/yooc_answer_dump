# 易班优课题库导出工具

## 简介
本项目包含两个组件：
- **Tampermonkey 用户脚本** (`script.js`)：在 [优课考试平台](https://exam.yooc.me) 翻题时，自动抓取题目、选项和正确答案，并提供导出按钮。
- **Python 转换脚本** (`json_to_word.py`)：把抓取得到的 `quiz_data.json` 转成排版规范的 Word 文档，方便线下查阅或打印。

> 题库原始数据 (`quiz_data.json`) 和导出文档不在仓库内，需要你在浏览器运行脚本后自行生成。

## 浏览器脚本使用
1. 安装 [Tampermonkey](https://www.tampermonkey.net/) 或兼容的用户脚本管理器。
2. 新建脚本，将仓库中的 `script.js` 全部内容复制进去并保存。
3. 登录 `https://exam.yooc.me`，进入试卷查看界面。
4. 每次点击“下一题”前，脚本会自动抓取当前题目；当需要导出时，点击页面右上角出现的“`导出JSON`”按钮，浏览器会下载 `quiz_data.json`。

脚本特点：
- 观察 DOM 变化后自动绑定“下一题”按钮；
- 防止重复题目被多次写入；
- 导出按钮固定在页面右上角，方便随时生成 JSON。

如页面结构发生变动，可参考 `template.html` 或浏览器开发者工具调整脚本中的查询选择器。

## JSON 转 Word
1. 确保本地安装 Python 3，并执行 `pip install python-docx`。
2. 将浏览器导出的 `quiz_data.json` 与 `json_to_word.py` 放在同一目录。
3. 在该目录运行：
   ```bash
   python json_to_word.py
   ```
4. 程序会生成 `题库.docx`，包含题号、题干、选项和正确答案。

若需自定义文件名，可在脚本底部修改 `json_filename` 与 `word_filename`。

## 可能的扩展
- 在浏览器脚本中添加导出 CSV、统计题量等功能；
- 在 Python 工具中扩充为多格式导出（CSV/Excel/PDF）；
- 把题库数据存入版本库，便于后续审校或分享。

## 开源许可
如需公开发布，请在共享前补充合适的许可证信息（示例：MIT License）。

import json
from docx import Document
from docx.shared import Pt

def json_to_word(json_file_path, word_file_path):
    """
    读取JSON格式的题库文件，并将其内容写入Word文档。

    :param json_file_path: 输入的JSON文件名 (e.g., 'quiz_data.json')
    :param word_file_path: 输出的Word文件名 (e.g., '题库.docx')
    """
    try:
        # 1. 读取并解析JSON文件
        with open(json_file_path, 'r', encoding='utf-8') as f:
            quiz_data = json.load(f)
    except FileNotFoundError:
        print(f"错误: 文件 '{json_file_path}' 未找到。")
        return
    except json.JSONDecodeError:
        print(f"错误: 文件 '{json_file_path}' 不是有效的JSON格式。")
        return

    # 2. 创建一个新的Word文档
    doc = Document()
    doc.add_heading('题库', level=0)

    # 3. 遍历题库数据并写入文档
    for i, item in enumerate(quiz_data, 1):
        question = item.get('question', '未知题目')
        options = item.get('options', [])
        answer = item.get('answer', '未知答案')

        # 添加题号和题目，并设置加粗
        p_question = doc.add_paragraph()
        p_question.add_run(f"{i}、{question}").bold = True

        # 添加选项
        for opt in options:
            doc.add_paragraph(f"  {opt}", style='List Bullet')

        # 添加答案
        p_answer = doc.add_paragraph()
        p_answer.add_run(f"正确答案：{answer}")
        
        # 添加一个空行作为分隔
        doc.add_paragraph()

    # 4. 保存Word文档
    try:
        doc.save(word_file_path)
        print(f"成功将 {len(quiz_data)} 道题目导出到 '{word_file_path}'！")
    except Exception as e:
        print(f"保存Word文件时出错: {e}")

if __name__ == '__main__':
    # 定义输入和输出文件名
    json_filename = 'quiz_data.json'
    word_filename = '题库.docx'
    
    # 调用函数执行转换
    json_to_word(json_filename, word_filename)

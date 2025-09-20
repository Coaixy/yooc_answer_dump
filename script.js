// ==UserScript==
// @name         yooc_answer_dump|易班优课题库导出工具
// @namespace    http://tampermonkey.net/
// @version      1.0.0
// @description  每次点击“下一题”时，自动抓取当前页面的题目、选项和答案，并提供一个导出按钮。
// @author       Coaixy
// @match        https://exam.yooc.me/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    // 用来存储所有题目数据的数组
    let quizData = [];

    // 函数：提取当前页面的题目信息
    function extractCurrentQuestion() {
        // 通过题目类型标题 (如 "单选题") 来定位问题区域，这样更稳定
        const questionHeading = Array.from(document.querySelectorAll('h2')).find(h2 => h2.innerText.includes('题'));
        if (!questionHeading) {
            console.error('无法找到题目类型标题 (如 "单选题"), 提取失败。');
            return;
        }

        // 问题容器通常是标题后面第一个兄弟元素的第一个子 div
        const questionContainer = questionHeading.nextElementSibling.querySelector('div[class^="jsx-"]');

        if (!questionContainer) {
            console.error('无法找到题目容器，脚本可能需要更新。');
            return;
        }

        const questionEl = questionContainer.querySelector('h3[class^="jsx-"] > div[class^="jsx-"]');
        const optionsEls = questionContainer.querySelectorAll('ul[class^="jsx-"] li .flex-auto');
        const answerEl = questionContainer.querySelector('div[class*=" rs "] > div');

        // 确保所有元素都找到了
        if (!questionEl || optionsEls.length === 0 || !answerEl) {
            console.warn('无法完整提取题目信息，请检查页面结构或更新脚本选择器。');
            return;
        }

        const questionText = questionEl.innerText.trim();

        // 检查题目是否已经存在，防止重复添加
        if (quizData.some(item => item.question === questionText)) {
            console.log('题目已存在，跳过:', questionText);
            return;
        }

        const options = Array.from(optionsEls).map(el => el.innerText.trim());
        const answer = answerEl.innerText.replace('正确答案：', '').trim();

        quizData.push({
            question: questionText,
            options,
            answer,
        });

        console.log(`已保存第 ${quizData.length} 题:`, questionText);
    }

    // 函数：通过文本查找按钮
    function findButtonByText(text) {
        const buttons = document.querySelectorAll('button');
        for (const button of buttons) {
            if (button.innerText.trim() === text) {
                return button;
            }
        }
        return null;
    }

    // 函数：下载数据为 JSON 文件
    function downloadJson() {
        // 在下载前，再保存一下当前页面的题目，以防是最后一题
        extractCurrentQuestion();
        
        if (quizData.length === 0) {
            alert('没有题目数据可导出！');
            return;
        }

        const jsonString = JSON.stringify(quizData, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8,' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'quiz_data.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
    
    // 函数：在页面上创建导出按钮
    function createExportButton() {
        const exportButton = document.createElement('button');
        exportButton.innerText = '导出JSON';
        exportButton.style.position = 'fixed';
        exportButton.style.top = '100px';
        exportButton.style.right = '20px';
        exportButton.style.zIndex = '9999';
        exportButton.style.padding = '10px 20px';
        exportButton.style.backgroundColor = '#007bff';
        exportButton.style.color = 'white';
        exportButton.style.border = 'none';
        exportButton.style.borderRadius = '5px';
        exportButton.style.cursor = 'pointer';

        exportButton.addEventListener('click', downloadJson);

        document.body.appendChild(exportButton);
    }

    // 使用 MutationObserver 来监听页面的动态变化，确保能捕捉到 "下一题" 按钮
    const observer = new MutationObserver(() => {
        const nextButton = findButtonByText('下一题');
        if (nextButton && !nextButton.dataset.listenerAttached) {
            nextButton.addEventListener('click', () => {
                 // 在页面跳转到下一题之前，保存当前页面的题目信息
                extractCurrentQuestion();
            });
            nextButton.dataset.listenerAttached = 'true';
            console.log('已成功绑定 "下一题" 按钮点击事件。');
        }
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });

    // 页面加载完成后执行
    window.addEventListener('load', () => {
        createExportButton();
        console.log('题目提取脚本已加载。请将脚本 @match 地址修改为目标网站。');
    });

})();

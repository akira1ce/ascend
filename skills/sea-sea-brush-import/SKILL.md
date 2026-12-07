---
name: sea-sea-brush-import
description: Import and verify 海海刷 practice papers from PDF into this repository, including 资料考点刷题 and paired 套题训练 files. Use when adding another paper to the 海海刷题库.
---

# 海海刷套卷导入

按用户指定顺序一次完成一卷。先对照 PDF 封面确认系列、卷号、题数和参考时间；「考点刷题」和「套题训练」各自编号，不能混用。同一 PDF 含两卷时按标题位置拆分，注意两卷可能共享一页，保留 PDF 实际页码。原 PDF 留在 `temp/`，不要提交或上传原卷。

## 逐卷处理

1. 以 `src/app/sea-sea-brush/types.ts` 和 `src/app/sea-sea-brush/papers/data-analysis/01.json` 为结构参考。提取带页码和位置的文本，需要裁图时在本地渲染 PDF。留意跨页题、合并到同一行的选项、分栏顺序，以及两种答案标签 `【答案】` / `【参考答案】`。不要只凭 TXT 断题。资料分析的套题训练统一设为 `referenceMinutes: 30`，JSON 和入口都填；其他卷参考时间未印出时不填。
2. 每份材料对应一个 `groups` 项，组内 `questions` 含使用该材料的全部题目；单题材料也是一组。每题自己的 `answer` 保存正确选项和解析，不用平行答案数组。材料、题干、A–D、解析都支持文字和图片。普通文字保留文本，表格、图表、公式或手写解析易损坏时裁原图，保留图例、单位、注释和续页。题面裁图不能泄露答案。答案按原卷录入，发现疑似错印时报告，不自行改答案。
3. JSON 放在 `src/app/sea-sea-brush/papers/<科目>/<卷号>.json`，图片放在 `public/sea-sea-brush/<科目>/<卷号>/`，JSON 中的 `src` 不带 `public`。裁图采用 WebP、按材料或题号和用途命名，写明 `alt` 和实际宽高。`sourcePages` 用从 1 开始的 PDF 物理页码，组记录材料页，题记录题面和解析页，分别排序去重。沿用现有试卷 ID 规则，不覆盖已有卷或作答存档；套题训练使用 `training-01` 等独立卷号。
4. 导入后默认发布裁图并挂入口供用户核验：在 `src/app/sea-sea-brush/constant.ts` 的 `subjects` 追加本卷，登记与 JSON 一致的元数据和独立动态导入。只有用户明确要求不挂入口时才跳过。不要改题库结构或把整套 JSON 加进目录载荷。

## 挂入口后交给用户核验

- 确认目录、卷路由和裁图引用有效。题目、答案和裁图由用户在卷页核验；按反馈只查看涉及的个别裁图，不回传整页或整批预览。报告已知疑点的页码与题号。
- 用户要求额外核验时，可独立从 PDF 提取答案序列，再在仓库根目录运行 `node skills/sea-sea-brush-import/check-paper.mjs <科目> <卷号> <PDF总页数> <原卷答案序列>`。答案序列不能从待验收 JSON 生成。
- 交付时列出每卷题数、路径、核对结果及尚未导入的系列。

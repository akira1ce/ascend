---
name: sea-sea-brush-import
description: Import and verify 海海刷 practice papers from PDF into this repository, including 资料考点刷题 and paired 套题训练 files. Use when adding another paper to the 海海刷题库.
---

# 海海刷套卷导入

按用户指定顺序一次完成一卷。先对照 PDF 封面确认系列、卷号、题数和参考时间；「考点刷题」和「套题训练」各自编号，不能混用。同一 PDF 含两卷时按标题位置拆分，注意两卷可能共享一页，保留 PDF 实际页码。原 PDF 留在 `temp/`，不要提交或上传原卷。

## 逐卷处理

1. 以 `src/app/sea-sea-brush/types.ts` 和 `src/app/sea-sea-brush/papers/data-analysis/01.json` 为结构参考。提取带页码和位置的文本，同时渲染 PDF 对照。留意跨页题、合并到同一行的选项、分栏顺序，以及两种答案标签 `【答案】` / `【参考答案】`。不要只凭 TXT 断题。资料分析的套题训练统一设为 `referenceMinutes: 30`，JSON 和入口都填；其他卷参考时间未印出时不填。
2. 每份材料对应一个 `groups` 项，组内 `questions` 含使用该材料的全部题目；单题材料也是一组。每题自己的 `answer` 保存正确选项和解析，不用平行答案数组。材料、题干、A–D、解析都支持文字和图片。普通文字保留文本，表格、图表、公式或手写解析易损坏时裁原图，保留图例、单位、注释和续页。题面裁图不能泄露答案。答案按原卷录入，发现疑似错印时报告，不自行改答案。
3. JSON 放在 `src/app/sea-sea-brush/papers/<科目>/<卷号>.json`，图片放在 `public/sea-sea-brush/<科目>/<卷号>/`，JSON 中的 `src` 不带 `public`。裁图采用 WebP、按材料或题号和用途命名，写明 `alt` 和实际宽高。`sourcePages` 用从 1 开始的 PDF 物理页码，组记录材料页，题记录题面和解析页，分别排序去重。沿用现有试卷 ID 规则，不覆盖已有卷或作答存档；套题训练使用 `training-01` 等独立卷号。
4. 需要上线时，在 `src/app/sea-sea-brush/util.ts` 的 `subjects` 追加本卷，登记与 JSON 一致的元数据和独立动态导入。仅提取数据时不改入口。不要改题库结构或把整套 JSON 加进目录载荷。

## 本卷验收后再开始下一卷

- 对照原卷逐题核对题号、材料与续页、题干、四个选项、答案和解析。独立从 PDF 提取答案序列后，在仓库根目录运行 `node skills/sea-sea-brush-import/check-paper.mjs <科目> <卷号> <PDF总页数> <原卷答案序列>`。脚本检查题号、源页、内容块、答案、裁图引用和实际宽高。答案序列不能从待验收 JSON 生成。
- 打开裁图核对表头、数字和解题过程未被裁断；报告无法判读的页码与题号。批次完成后跑 `yarn build --webpack`，检查目录和卷路由；有可用浏览器时检查图文题作答、交卷和解析显示。
- 交付时列出每卷题数、路径、核对结果及尚未导入的系列。

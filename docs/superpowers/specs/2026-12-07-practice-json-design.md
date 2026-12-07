# 资料分析刷题 · 题库 JSON 结构

每套卷一份 JSON。原 PDF 留作校对，不随网站部署。网站读取 JSON 判分，按内容块顺序展示文字和图片；复杂表格、图表和手写解析保留为裁图，不需要重绘或转成 Markdown。

新增套卷时，将 JSON 按科目放到 `src/app/sea-sea-brush/papers/`，例如 `papers/data-analysis/01.json`。在 `src/app/sea-sea-brush/data.ts` 静态导入并注册科目与该科目下的卷号，作答 URL 为 `/sea-sea-brush/<科目>/<卷号>`。作答页只接收题目，无需请求公开 JSON；交卷时由服务端返回成绩和解析。

## 第 1 题示例

这是单题结构示例，不是整套题库。正式题库保留完整题目和解析。

```json
{
  "id": "sea-sea-brush-01",
  "title": "海海刷 · 资料考点刷题 1",
  "referenceMinutes": 50,
  "questions": [
    {
      "number": 1,
      "sourcePages": [1, 2],
      "material": [
        { "type": "image", "src": "/practice/sea-sea-brush/data-analysis/01/q01-table.webp", "alt": "社会消费品零售额统计表" }
      ],
      "prompt": [
        { "type": "text", "text": "2018 年 8 月，通讯器材类消费品零售额比日用品类约多多少亿元？" }
      ],
      "options": {
        "A": [{ "type": "text", "text": "2.6" }],
        "B": [{ "type": "text", "text": "2.4" }],
        "C": [{ "type": "text", "text": "2.2" }],
        "D": [{ "type": "text", "text": "2.0" }]
      },
      "answer": {
        "correctOption": "C",
        "content": [
          { "type": "text", "text": "分别求出基期零售额，再相减：9.17 − 6.95 = 2.22 亿元。" },
          { "type": "image", "src": "/practice/sea-sea-brush/data-analysis/01/q01-solution.webp", "alt": "假设分配法的手写计算过程" }
        ]
      }
    }
  ]
}
```

## 字段约定

- `id` 是全模块唯一且稳定的内部卷 ID，用于判分和续做，不随 URL 变更。资料分析和数量关系可以各自有「套卷 1」，但内部 ID 不得重复。`title` 是展示名称。原卷未标参考时间时省略 `referenceMinutes`。题目按 `questions` 数组顺序展示，题数从数组长度计算。
- `number` 沿用原卷题号，在卷内唯一。`sourcePages` 记录该题涉及的 PDF 文件页码，从 1 开始，跨页则记录多个页码。
- `material` 没有独立材料时可省略；`prompt` 和 A–D 四个选项各至少有一个内容块。选项按 A–D 展示，不依赖 JSON 对象键的顺序。
- 内容块只有两种：`text` 块提供文字，`image` 块提供站内图片路径 `src` 与替代说明 `alt`。所有内容数组都可混排，也可全是图片。
- `answer.correctOption` 是正确选项的键，即使选项或答案原文是图片也照此判分。`answer.content` 放答案原文或解析，没有则用空数组；作答页不展示 `answer`，交卷后再展示。

## 入库校验

- 检查卷号和题号唯一、页码有效、题问非空、A–D 齐全、正确选项存在、图片有替代说明且路径对应 `public/practice/` 下的文件。题数和图表数字对照原卷核对。
- 材料图保留必要的单位、图例和注释；题问图和选项图不得包含原卷标蓝的正确选项或解析痕迹。
- 完整 JSON 不放进 `public/`。裁图随站部署，链接可以直接访问；交卷后展示不是访问控制。确认材料允许转载后再公开部署。

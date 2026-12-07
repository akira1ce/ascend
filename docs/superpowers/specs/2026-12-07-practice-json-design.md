# 资料分析刷题 · 题库 JSON 结构

每套卷一份 JSON。原 PDF 留作校对，不随网站部署。网站读取 JSON 判分，按内容块顺序展示文字和图片；复杂表格、图表和手写解析保留为裁图，不需要重绘或转成 Markdown。

新增套卷时，将 JSON 按科目放到 `src/app/sea-sea-brush/papers/`，例如 `papers/data-analysis/01.json`。在 `src/app/sea-sea-brush/util.ts` 注册科目、卷号、卷 ID、标题、题数、参考时长，以及使用固定路径的 `load: () => import(...)`。入口和静态路由参数只读目录，生成 `/sea-sea-brush/<科目>/<卷号>` 页面时才加载对应 JSON，并检查目录字段是否一致。路由只把当前套卷交给客户端，整卷在一页展示，浏览器本地判分，不请求公开 JSON 或交卷接口。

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
        { "type": "image", "src": "/sea-sea-brush/data-analysis/01/q01-table.webp", "width": 1287, "height": 481, "alt": "社会消费品零售额统计表" }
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
          { "type": "image", "src": "/sea-sea-brush/data-analysis/01/q01-solution.webp", "width": 810, "height": 797, "alt": "假设分配法的手写计算过程" }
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
- 内容块只有两种：`text` 块提供文字，`image` 块提供站内图片路径 `src`、原图像素尺寸 `width` 和 `height`、替代说明 `alt`。尺寸用来在图片懒加载时保留空间，避免跳题后位置变化。所有内容数组都可混排，也可全是图片。
- `answer.correctOption` 是正确选项的键，即使选项或答案原文是图片也照此判分。`answer.content` 放答案原文或解析，没有则用空数组；作答页不展示 `answer`，交卷后再展示。
- 本地草稿按 `ascend:practice:<卷 ID>` 保存 `choices`（题号到选项的映射）和 `marked`（标为「有疑问」的题号数组）。旧草稿缺少 `marked` 时按空数组读取，仍恢复 `choices`。重做会清空答案和标记；交卷状态和得分不持久化。

## 入库校验

- 注册时确保科目标识、同科目下的卷号和全局卷 ID 唯一。单卷加载时检查题号唯一、页码有效、题问非空、A–D 齐全、正确选项存在。图片有替代说明，路径和尺寸须与 `public/sea-sea-brush/` 下的文件一致。题数和图表数字对照原卷核对。
- 材料图保留必要的单位、图例和注释；题问图和选项图不得包含原卷标蓝的正确选项或解析痕迹。
- 完整 JSON 不放进 `public/`。当前卷答案会随页面送到浏览器，裁图链接也可直接访问；交卷后展示不是访问控制。确认材料允许转载后再公开部署。

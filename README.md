<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/logo-dark.svg" />
    <img src="./docs/logo-light.svg" alt="XML For You" height="128" />
  </picture>
</p>

<h1 align="center">XML For You</h1>

<p align="center">
  在线 XML 可视化与处理工具：格式化、压缩、排序、对比，支持图视图和表格视图。
  <br />
  基于 <a href="https://github.com/boommanpro/json4u">json4u</a>（<a href="https://github.com/loggerhead/json4u">loggerhead/json4u</a> 的个人自用版）改造的 XML 版本，静态部署在 GitHub Pages。
</p>

<p align="center">
  <a href="https://boommanpro.github.io/xml4u/editor"><b>立即使用</b></a>
  ·
  <a href="https://boommanpro.github.io/xml4u/tutorial">使用教程</a>
  ·
  <a href="https://github.com/boommanpro/xml4u/issues">问题反馈</a>
</p>

<p align="center">
  <a href="./LICENSE"><img alt="License: Apache-2.0" src="https://img.shields.io/badge/license-Apache--2.0-d22128.svg" /></a>
  <a href="https://github.com/boommanpro/xml4u/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/boommanpro/xml4u/actions/workflows/ci.yml/badge.svg" /></a>
  <a href="https://boommanpro.github.io/xml4u/"><img alt="Demo: GitHub Pages" src="https://img.shields.io/badge/demo-GitHub%20Pages-2ea44f?logo=github" /></a>
  <img alt="GitHub stars" src="https://img.shields.io/github/stars/boommanpro/xml4u?logo=github" />
  <img alt="Based on loggerhead/json4u" src="https://img.shields.io/badge/based%20on-loggerhead%2Fjson4u-4c8bf5?logo=github" />
</p>

## 截图

图视图：

![图视图](./docs/screenshots/graph.png)

表格视图：

![表格视图](./docs/screenshots/table.png)

## 功能

- **图视图 / 表格视图**：把 XML 解析成可折叠的节点图，或展开成表格。
- **格式化与压缩**：格式化、最小化、转义 / 反转义。
- **排序**：按元素名升序 / 降序排序。
- **对比**：结构化对比和文本对比，可交换左右两侧，属性和文本的差异都会高亮。
- **导入 / 导出**：XML、CSV。CSV 会转换成 `<rows><row>…</row></rows>`（有表头时用表头作元素名，否则用 `<col>`）；导出 CSV 时取根元素下同名的子元素作为数据行。
- **保留原始文本**：`1.10`、`02134`、`true` 这类看起来像数字 / 布尔值的内容一律按字符串处理，不会被改写。
- **光标与节点联动**：编辑器里的光标位置会在状态栏显示 XML 路径，并高亮图视图中对应的节点；点击图中的节点会在编辑器中选中它。
- **自动格式化 / 自动排序**：粘贴或拖入文件时自动处理。
- **URL 直传数据**：通过 URL 参数直接打开指定内容（见下文），可配合 Raycast 等启动器使用。

## 解析约定

- 属性名以 `@` 开头，例如 `<book id="1">` 里的 `id` 显示为 `@id`。
- 同名的同级元素会合并成数组，例如多个 `<book>` 显示为 `book [2]`。

## 使用方式

在线地址：<https://boommanpro.github.io/xml4u/editor>

### 通过 URL 直接打开数据

| 写法                       | 说明                                           |
| -------------------------- | ---------------------------------------------- |
| `?data=<URL 编码后的 XML>` | 打开编辑器并载入这段 XML，载入后参数会自动清除 |
| `?data=copyFromClipboard`  | 打开编辑器并读取剪贴板里的内容                 |

示例：

- [打开一段示例数据](https://boommanpro.github.io/xml4u/editor?data=%3Croot%3E%3Cchild%3Etext%3C%2Fchild%3E%3C%2Froot%3E)
- [读取剪贴板内容](https://boommanpro.github.io/xml4u/editor?data=copyFromClipboard)：先复制内容再打开链接，首次使用需要允许浏览器读取剪贴板。

上游自带的 `xml` 参数同样可用（参数会保留在地址栏）：`/editor?xml=<root><child>text</child></root>`。

> URL 长度有限，数据较大时请直接粘贴到编辑器。

## 与上游的差异

本项目由 [boommanpro/json4u](https://github.com/boommanpro/json4u) 改造而来，会同步上游的更新，并保留以下改动：

- 增加 URL `data` 参数（见上文）。
- 使用 Next.js 静态导出，直接部署在 GitHub Pages，不需要服务器。
- 去掉 Google 统计等第三方脚本。
- 关闭解析器的类型推断：所有文本按原样保留（见上文「保留原始文本」）。

## 已知限制

- 不支持 jq 和 XPath：XML 的路径过滤还没有实现，相应的输入框也没有接入。
- 校验比较宽松：大部分不合法的 XML（标签未闭合、闭合标签不匹配等）会被解析器自动修正而不是报错；只有少数错误（如属性引号没有闭合）会在状态栏提示，而且提示的位置固定是第 1 行第 1 列。
- 注释和 CDATA 不会原样保留：`<!-- 注释 -->` 会被改写成 `<#comment> 注释 </#comment>`，CDATA 会被改写成普通文本；含 CDATA 的文档在图视图中不显示。

## 本地开发

环境要求：Node.js（建议 22）、pnpm 10.14.0（写在 `package.json` 的 `packageManager` 字段，corepack 会自动使用）。

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm dev # 启动开发服务器
pnpm test # 单元测试（vitest）
pnpm run lint # tsc + eslint + prettier
pnpm build # 静态导出到 dist/
```

## License

[Apache-2.0](./LICENSE) © 2022-Present [loggerhead](https://github.com/loggerhead)

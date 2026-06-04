# Agent Context Compressor

> 将冗长的日志、终端输出、错误堆栈和源码片段压缩成适合 AI 编程 Agent 阅读的高信号上下文。

[![Node.js](https://img.shields.io/badge/node-%3E%3D18-339933)](https://nodejs.org/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![CLI](https://img.shields.io/badge/tool-CLI-black)](./bin/acc.js)
[![No dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)](./package.json)

语言版本：[English](./README.en.md) | [简体中文](./README.zh-CN.md)

## 项目简介

Agent Context Compressor，简称 `acc`，是一个无依赖的命令行工具。它可以把大段、嘈杂、难以直接喂给 AI 的开发日志，压缩成一份简洁的 Markdown 或 JSON 报告。

它适合配合以下工具使用：

- Codex
- Claude Code
- Cursor
- Gemini CLI
- OpenCode
- 自建 MCP Agent
- 其他 AI 编程助手

你不需要把 20000 行构建日志全部粘贴给 AI，只需要运行：

```bash
acc ./build.log
```

它会提取：

- 可能的错误
- 文件路径和行号
- stack trace
- 命令行
- warning
- 错误附近的上下文
- 可直接粘贴给 Agent 的提示词

## 这个项目解决什么问题

AI 编程 Agent 通常不需要完整日志。它真正需要的是：

- 执行了什么命令
- 哪里失败了
- 哪个文件报错
- 哪个函数或属性相关
- 下一步应该检查什么

但是实际开发中，日志往往很长，尤其是：

- 前端构建日志
- Vite、Webpack、Rollup、Next.js、Nuxt、Vue、React、UniApp 报错
- 测试输出
- 服务端日志
- CI 日志
- 错误堆栈
- 混合终端会话
- AI Agent 工具调用输出

这些内容直接塞给 AI，会浪费上下文窗口，也容易让真正重要的错误被淹没。

Agent Context Compressor 的目标是：保留关键信息，去掉噪声。

## 特性

- 无依赖 Node.js CLI
- 支持读取文件
- 支持标准输入管道
- 默认输出 Markdown
- 支持 JSON 输出，方便接入其他工具
- 使用确定性的规则提取高信号行
- 自动识别错误、警告、堆栈、路径、URL、命令
- 保留命中行附近上下文
- 可生成 Agent 提示词
- 完全离线，不上传任何日志
- 后续可以扩展成 MCP server

## 安装

### 不安装直接运行

```bash
npx agent-context-compressor ./error.log
```

### 全局安装

```bash
npm install -g agent-context-compressor
acc ./error.log
```

### 从源码运行

```bash
git clone <repo-url>
cd agent-context-compressor
node ./bin/acc.js ./examples/error.log
```

如果你使用 Bun：

```bash
bun ./bin/acc.js ./examples/error.log
```

## 快速开始

压缩文件：

```bash
acc ./build.log
```

压缩终端输出：

```bash
bun run build 2>&1 | acc
```

限制保留行数：

```bash
acc ./build.log --max-lines 25
```

限制输出字符数：

```bash
acc ./build.log --max-chars 8000
```

输出 JSON：

```bash
acc ./build.log --format json
```

不生成 Agent 提示词：

```bash
acc ./build.log --no-prompt
```

## 示例

输入：

```text
$ bun run build

vite v6.0.0 building for production...
src/pages/message/index.vue:540:6
SyntaxError: Unexpected token, expected "," (540:6)

538 | const nextContact =
539 |   Object.assign({}, this.contact, {
540 |     displayName
    |     ^
541 |   });

TypeError: Cannot read properties of undefined (reading '$t')
    at safeToast (/Users/apple/project/src/pages/message/index.vue:88:12)
    at onBack (/Users/apple/project/src/pages/message/group/info.vue:213:9)

error Command failed with exit code 1.
```

命令：

```bash
acc ./examples/error.log --max-lines 24
```

输出：

```markdown
# Compressed Context

## Summary

- Input: 18 lines, 510 characters
- Kept: 7 high-signal lines
- Estimated compression ratio: 0.943

## Likely Errors

- L5: SyntaxError: Unexpected token, expected "," (540:6)
- L13: TypeError: Cannot read properties of undefined (reading '$t')
- L17: error Command failed with exit code 1.

## Files Mentioned

- `src/pages/message/index.vue:540:6`
- `/Users/apple/project/src/pages/message/index.vue:88:12`
- `/Users/apple/project/src/pages/message/group/info.vue:213:9`

## High-Signal Lines

...
```

## CLI 参数

| 参数 | 默认值 | 说明 |
| --- | --- | --- |
| `--max-lines <n>` | `40` | 最多保留多少行高信号内容 |
| `--max-chars <n>` | `12000` | 输出最多多少字符 |
| `--format <name>` | `markdown` | 输出格式：`markdown` 或 `json` |
| `--no-prompt` | 关闭 | 不生成 Agent 提示词 |
| `-h`, `--help` | 关闭 | 显示帮助 |

## 输出结构

### Summary

展示输入行数、字符数、保留行数和压缩比例。

### Likely Errors

展示最可能需要优先处理的错误行，例如 `TypeError`、`SyntaxError`、`failed`、`Cannot read`、`not found`。

### Files Mentioned

展示日志中出现的文件路径和行号。对 AI 编程 Agent 来说，这通常是最有价值的信息。

### Symbols Mentioned

展示类似 `this.$t`、`appContext.config`、`msgStore.updateContacts` 这样的符号。

### High-Signal Lines

展示保留下来的高信号行，并带上原始行号。

### Agent Prompt

给 AI Agent 的简短提示，告诉它如何使用这份压缩后的上下文。

## 使用场景

### 排查构建失败

```bash
npm run build 2>&1 | acc
```

### 压缩 CI 日志

```bash
acc ./ci-output.log --max-lines 80 --max-chars 16000
```

### 给 AI 编程 Agent 准备上下文

```bash
acc ./terminal.log > compressed-context.md
```

然后把 `compressed-context.md` 里的内容粘贴给 Agent。

### 输出结构化数据给其他工具

```bash
acc ./error.log --format json > context.json
```

## 设计原则

- 先做小，再做复杂
- 输出必须稳定、可预测
- 不联网
- MVP 阶段不引入外部依赖
- 服务真实调试，不做花哨摘要
- 后续可以扩展项目级规则

## 工作原理

当前版本使用确定性的规则匹配：

1. 将输入拆成多行。
2. 用正则识别高信号行。
3. 每个命中行前后各保留一行上下文。
4. 提取文件路径和符号。
5. 渲染成 Markdown 或 JSON。
6. 如果超过 `--max-chars`，自动截断。

这种方式的优点是可预测、安全、适合本地使用。

## 当前识别规则

当前会优先保留：

- `error`、`exception`、`failed`、`fatal`、`panic`
- `TypeError`、`ReferenceError`、`SyntaxError`、`RangeError`
- `undefined`、`null`、`unhandled`
- `timeout`、`denied`、`forbidden`、`unauthorized`
- `cannot`、`could not`、`unable to`、`not found`、`missing`
- `warn`、`warning`、`deprecated`
- JavaScript 风格 stack trace
- 带行号的文件路径
- URL
- 常见命令，例如 `npm`、`bun`、`node`、`python`、`git`、`docker`
- diff 标记

## 路线图

- 增加 `--profile`，支持 frontend、backend、CI、mobile 等预设
- 增加更多语言的 stack trace 支持
- 增加 MCP server 模式
- 增加 GitHub Action 集成
- 增加 VS Code 插件
- 增加 token 预算估算
- 增加项目级 ignore 和 boost 规则
- 增加 HTML 报告
- 增加主流框架日志 benchmark fixtures

## 项目结构

```text
agent-context-compressor/
├── bin/
│   └── acc.js
├── src/
│   ├── cli.js
│   └── compress.js
├── tests/
│   └── compress.test.js
├── examples/
│   └── error.log
├── README.md
├── README.en.md
├── README.zh-CN.md
├── CONTRIBUTING.md
├── LICENSE
└── package.json
```

## 本地开发

运行测试：

```bash
npm test
```

运行 demo：

```bash
npm run demo
```

直接运行：

```bash
node ./bin/acc.js ./examples/error.log
```

## 贡献

欢迎贡献。当前最有价值的贡献方向：

- 真实日志 fixture
- 更准确的高信号规则
- 框架专属 profile
- 更清晰的输出格式
- MCP 集成
- 文档优化

提交 PR 前请运行：

```bash
npm test
```

更多说明见 [CONTRIBUTING.md](./CONTRIBUTING.md)。

## 隐私

Agent Context Compressor 不会上传任何输入内容，所有处理都在本地完成。

这很重要，因为日志中可能包含：

- 本地文件路径
- token
- API URL
- 错误堆栈
- 用户数据
- 内部服务名

后续如果增加 API 或云端能力，也应该默认关闭，只允许用户显式开启。

## License

MIT. See [LICENSE](./LICENSE).

## README 参考来源

这份 README 的结构参考了常见开源项目文档模式，并结合了以下资料：

- [GitHub Docs: About READMEs](https://docs.github.com/github/creating-cloning-and-archiving-repositories/creating-a-repository-on-github/about-readmes)
- [Best README Template](https://github.com/othneildrew/Best-README-Template)
- [readme-best-practices](https://github.com/jehna/readme-best-practices)

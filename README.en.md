# Agent Context Compressor

> Compress noisy logs, terminal output, stack traces, and source snippets into compact context for AI coding agents.

[![Node.js](https://img.shields.io/badge/node-%3E%3D18-339933)](https://nodejs.org/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![CLI](https://img.shields.io/badge/tool-CLI-black)](./bin/acc.js)
[![No dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)](./package.json)

Language: [English](./README.en.md) | [简体中文](./README.zh-CN.md)

## Overview

Agent Context Compressor, also available as `acc`, is a dependency-free command-line tool that turns large, noisy developer output into a compact report for AI coding agents.

It is designed for workflows where you need to send context to tools such as Codex, Claude Code, Cursor, Gemini CLI, OpenCode, or a custom MCP agent, but the raw log is too long.

Instead of pasting a 20,000-line build log, you can run:

```bash
acc ./build.log
```

and get a focused Markdown summary containing:

- likely errors
- file paths and line numbers
- stack frames
- command lines
- warnings
- high-signal nearby context
- an agent-ready prompt

## Problem

AI coding agents usually do not need the entire terminal output. They need the few lines that explain:

- what command ran
- what failed
- where it failed
- which file or symbol is involved
- what the next useful debugging step should be

Raw logs waste context budget and often push important source code or instructions out of the model window. This is especially painful when working with:

- frontend build logs
- Vite, Webpack, Rollup, Next.js, Nuxt, Vue, React, or UniApp errors
- long test output
- server logs
- CI logs
- stack traces
- mixed terminal sessions
- agent tool output

Agent Context Compressor keeps the useful parts and strips the noise.

## Features

- Dependency-free Node.js CLI
- Reads from a file or standard input
- Outputs Markdown by default
- Supports JSON output for integrations
- Extracts high-signal lines using deterministic rules
- Detects common errors, warnings, stack traces, paths, URLs, and commands
- Preserves nearby context around matched lines
- Adds an optional agent-ready prompt
- Works offline and does not send data to external services
- Suitable as a future MCP server foundation

## Installation

### Run without installation

```bash
npx agent-context-compressor ./error.log
```

### Install globally

```bash
npm install -g agent-context-compressor
acc ./error.log
```

### Use from source

```bash
git clone <repo-url>
cd agent-context-compressor
node ./bin/acc.js ./examples/error.log
```

If you use Bun:

```bash
bun ./bin/acc.js ./examples/error.log
```

## Quick Start

Compress a file:

```bash
acc ./build.log
```

Pipe terminal output:

```bash
bun run build 2>&1 | acc
```

Keep fewer lines:

```bash
acc ./build.log --max-lines 25
```

Limit output size:

```bash
acc ./build.log --max-chars 8000
```

Generate JSON:

```bash
acc ./build.log --format json
```

Remove the generated agent prompt:

```bash
acc ./build.log --no-prompt
```

## Example

Input:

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

Command:

```bash
acc ./examples/error.log --max-lines 24
```

Output:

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

## CLI Options

| Option | Default | Description |
| --- | --- | --- |
| `--max-lines <n>` | `40` | Maximum number of high-signal lines to keep |
| `--max-chars <n>` | `12000` | Maximum number of output characters |
| `--format <name>` | `markdown` | Output format: `markdown` or `json` |
| `--no-prompt` | off | Disable the generated agent prompt |
| `-h`, `--help` | off | Show help |

## Output Sections

### Summary

Basic input and compression stats.

### Likely Errors

The most important error-like lines, such as `TypeError`, `SyntaxError`, `failed`, `Cannot read`, or `not found`.

### Files Mentioned

Paths and path-like references. These are usually the best starting points for a coding agent.

### Symbols Mentioned

Qualified names such as `this.$t`, `appContext.config`, or `msgStore.updateContacts`.

### High-Signal Lines

The selected lines with original line numbers. The compressor keeps nearby context around each matched line.

### Agent Prompt

A short prompt telling an AI agent how to use the compressed context.

## Use Cases

### Debugging build failures

```bash
npm run build 2>&1 | acc
```

### Compressing CI logs

```bash
acc ./ci-output.log --max-lines 80 --max-chars 16000
```

### Preparing context for a coding agent

```bash
acc ./terminal.log > compressed-context.md
```

Then paste `compressed-context.md` into your agent conversation.

### Creating structured output for another tool

```bash
acc ./error.log --format json > context.json
```

## Design Principles

- Small before clever
- Deterministic output
- No network calls
- No external dependencies in the MVP
- Useful for real debugging, not just pretty summaries
- Easy to extend with project-specific rules

## How It Works

The current version uses deterministic pattern matching:

1. Split input into lines.
2. Detect high-signal lines using regex patterns.
3. Keep one nearby line before and after each signal line.
4. Extract file paths and symbols.
5. Render Markdown or JSON.
6. Truncate output if `--max-chars` is exceeded.

This makes the tool predictable and safe for local use.

## Current Signal Patterns

The compressor currently prioritizes:

- `error`, `exception`, `failed`, `fatal`, `panic`
- `TypeError`, `ReferenceError`, `SyntaxError`, `RangeError`
- `undefined`, `null`, `unhandled`
- `timeout`, `denied`, `forbidden`, `unauthorized`
- `cannot`, `could not`, `unable to`, `not found`, `missing`
- `warn`, `warning`, `deprecated`
- JavaScript-style stack frames
- file paths with line numbers
- URLs
- common commands like `npm`, `bun`, `node`, `python`, `git`, and `docker`
- diff markers

## Roadmap

- Add `--profile` presets for frontend, backend, CI, and mobile logs
- Add more language-aware stack trace support
- Add MCP server mode
- Add GitHub Action integration
- Add VS Code extension
- Add token budget estimation
- Add project-specific ignore and boost rules
- Add HTML report output
- Add benchmark fixtures for popular frameworks

## Project Structure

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

## Development

Run tests:

```bash
npm test
```

Run the demo:

```bash
npm run demo
```

Run directly:

```bash
node ./bin/acc.js ./examples/error.log
```

## Contributing

Contributions are welcome. The most useful contributions are:

- real log fixtures
- better signal patterns
- framework-specific presets
- cleaner output rendering
- MCP integration
- documentation improvements

Before opening a pull request, please run:

```bash
npm test
```

See [CONTRIBUTING.md](./CONTRIBUTING.md).

## Privacy

Agent Context Compressor does not send input anywhere. All processing happens locally.

This matters because logs can contain:

- file paths
- tokens
- API URLs
- stack traces
- user data
- internal service names

Future hosted or API-based features should be opt-in only.

## License

MIT. See [LICENSE](./LICENSE).

## README references

This README follows common open-source documentation conventions and was drafted with reference to:

- [GitHub Docs: About READMEs](https://docs.github.com/github/creating-cloning-and-archiving-repositories/creating-a-repository-on-github/about-readmes)
- [Best README Template](https://github.com/othneildrew/Best-README-Template)
- [readme-best-practices](https://github.com/jehna/readme-best-practices)

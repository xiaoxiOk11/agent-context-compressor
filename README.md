# Agent Context Compressor

[English](./README.en.md) | [简体中文](./README.zh-CN.md)

Compress noisy logs, terminal output, stack traces, and source snippets into compact, high-signal context for AI coding agents.

Agent Context Compressor is a small dependency-free CLI for developers who use Codex, Claude Code, Cursor, Gemini CLI, OpenCode, or any other AI coding workflow. It extracts errors, file paths, stack traces, command lines, and nearby context, then produces a concise Markdown or JSON report that is easier to paste into an agent prompt.

```bash
npx agent-context-compressor ./error.log
cat build.log | npx agent-context-compressor --max-lines 30
```

## Why this exists

AI coding agents are useful, but they often waste context on noisy terminal output. Long logs usually contain only a few important lines: the real error, the file path, a stack frame, a command, and maybe a warning. This project keeps those lines and removes the rest.

## Quick Demo

```bash
cd /Users/apple/Desktop/study/githubProject/agent-context-compressor
node ./bin/acc.js ./examples/error.log
```

## Documentation

- [English README](./README.en.md)
- [中文 README](./README.zh-CN.md)
- [Contributing](./CONTRIBUTING.md)
- [License](./LICENSE)

## README structure references

The README structure follows common open-source documentation patterns: short value proposition, install, quick start, examples, options, roadmap, and contribution guide. References used while drafting:

- [GitHub Docs: About READMEs](https://docs.github.com/github/creating-cloning-and-archiving-repositories/creating-a-repository-on-github/about-readmes)
- [Best README Template](https://github.com/othneildrew/Best-README-Template)
- [readme-best-practices](https://github.com/jehna/readme-best-practices)


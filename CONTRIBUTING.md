# Contributing

Thanks for considering a contribution.

## Good first issues

- Add more signal patterns for common build tools.
- Add fixtures for real logs from Vite, Webpack, Rollup, Next.js, Rust, Go, Python, and Java.
- Improve Markdown output for agent prompts.
- Add MCP server mode.

## Development

```bash
git clone <repo-url>
cd agent-context-compressor
npm test
node ./bin/acc.js ./examples/error.log
```

## Pull request checklist

- Keep the CLI dependency-free unless there is a strong reason.
- Add or update tests for parsing behavior.
- Avoid sending user input to any external service.
- Keep output deterministic so agents can diff results reliably.

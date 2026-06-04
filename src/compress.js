const SIGNAL_PATTERNS = [
  /\b(error|exception|failed|failure|fatal|panic|traceback|stack trace)\b/i,
  /\b(typeerror|referenceerror|syntaxerror|rangeerror|unhandled|undefined|null)\b/i,
  /\b(timeout|timed out|denied|forbidden|unauthorized|permission)\b/i,
  /\b(cannot|can't|could not|unable to|not found|missing|invalid)\b/i,
  /\b(warn|warning|deprecated|deprecation)\b/i,
  /^\s*at\s+.+\(.+:\d+:\d+\)/,
  /(?:[A-Za-z]:)?[./~\w-]+(?:\/[\w.-]+)+:\d+(?::\d+)?/,
  /https?:\/\/\S+/,
  /^\s*(npm|pnpm|yarn|bun|node|python|go|cargo|git|docker)\s+/,
  /^[+-]{3}\s|^@@\s|^\+\s|^-\s/
];

const FILE_PATTERN = /(?:[A-Za-z]:)?(?:[./~\w-]+\/)+[\w.-]+\b(?::\d+(?::\d+)?)?/g;
const SYMBOL_PATTERN = /\b[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)+\b/g;

export function compressContext(input, options = {}) {
  const maxLines = options.maxLines || 40;
  const maxChars = options.maxChars || 12000;
  const includePrompt = options.includePrompt !== false;
  const text = String(input || '').replace(/\r\n/g, '\n');
  const lines = text.split('\n');
  const highSignalLines = pickHighSignalLines(lines, maxLines);
  const files = collectMatches(text, FILE_PATTERN, 24);
  const symbols = collectMatches(text, SYMBOL_PATTERN, 24)
    .filter(isMeaningfulSymbol);
  const errors = highSignalLines
    .filter((item) => /error|exception|failed|fatal|panic|traceback|cannot|undefined|not found|syntaxerror|typeerror/i.test(item.text))
    .slice(0, 12);

  const stats = {
    inputLines: lines.length,
    inputChars: text.length,
    keptLines: highSignalLines.length,
    compressionRatio: text.length ? Number((Math.min(maxChars, buildBodyLength(highSignalLines)) / text.length).toFixed(3)) : 0
  };

  let markdown = renderMarkdown({
    stats,
    highSignalLines,
    files,
    symbols,
    errors,
    includePrompt
  });

  if (markdown.length > maxChars) {
    markdown = markdown.slice(0, Math.max(0, maxChars - 80)).trimEnd() + '\n\n...output truncated by --max-chars\n';
  }

  return {
    stats,
    errors,
    files,
    symbols,
    highSignalLines,
    markdown
  };
}

function pickHighSignalLines(lines, maxLines) {
  const selected = new Map();
  const radius = 1;

  lines.forEach((line, index) => {
    if (!isSignalLine(line)) {
      return;
    }
    for (let offset = -radius; offset <= radius; offset += 1) {
      const lineIndex = index + offset;
      if (lineIndex >= 0 && lineIndex < lines.length) {
        selected.set(lineIndex, normalizeLine(lines[lineIndex]));
      }
    }
  });

  if (!selected.size) {
    lines.slice(0, maxLines).forEach((line, index) => {
      selected.set(index, normalizeLine(line));
    });
  }

  return [...selected.entries()]
    .filter(([, line]) => line)
    .slice(0, maxLines)
    .map(([index, line]) => ({
      line: index + 1,
      text: line
    }));
}

function isSignalLine(line) {
  return SIGNAL_PATTERNS.some((pattern) => pattern.test(line));
}

function normalizeLine(line) {
  return String(line || '')
    .replace(/\t/g, '  ')
    .replace(/\s+$/g, '')
    .slice(0, 500);
}

function collectMatches(text, pattern, limit) {
  const matches = new Set();
  for (const match of text.matchAll(pattern)) {
    const value = match[0].replace(/[),;]+$/g, '');
    if (value.length > 2) {
      matches.add(value);
    }
    if (matches.size >= limit) {
      break;
    }
  }
  return [...matches];
}

function isMeaningfulSymbol(value) {
  if (value.startsWith('http.')) {
    return false;
  }
  if (/^[\w-]+\.(vue|js|jsx|ts|tsx|json|css|scss|md|log)$/i.test(value)) {
    return false;
  }
  return true;
}

function buildBodyLength(lines) {
  return lines.reduce((total, item) => total + item.text.length + 16, 0);
}

function renderMarkdown({ stats, highSignalLines, files, symbols, errors, includePrompt }) {
  const parts = [];

  parts.push('# Compressed Context');
  parts.push('');
  parts.push('## Summary');
  parts.push('');
  parts.push(`- Input: ${stats.inputLines} lines, ${stats.inputChars} characters`);
  parts.push(`- Kept: ${stats.keptLines} high-signal lines`);
  parts.push(`- Estimated compression ratio: ${stats.compressionRatio}`);

  if (errors.length) {
    parts.push('');
    parts.push('## Likely Errors');
    parts.push('');
    errors.forEach((item) => {
      parts.push(`- L${item.line}: ${item.text}`);
    });
  }

  if (files.length) {
    parts.push('');
    parts.push('## Files Mentioned');
    parts.push('');
    files.forEach((file) => {
      parts.push(`- \`${file}\``);
    });
  }

  if (symbols.length) {
    parts.push('');
    parts.push('## Symbols Mentioned');
    parts.push('');
    symbols.forEach((symbol) => {
      parts.push(`- \`${symbol}\``);
    });
  }

  parts.push('');
  parts.push('## High-Signal Lines');
  parts.push('');
  parts.push('```text');
  highSignalLines.forEach((item) => {
    parts.push(`${String(item.line).padStart(5, ' ')} | ${item.text}`);
  });
  parts.push('```');

  if (includePrompt) {
    parts.push('');
    parts.push('## Agent Prompt');
    parts.push('');
    parts.push('Use the compressed context above to identify the smallest likely fix. Prioritize concrete file paths, error lines, and commands. If information is missing, ask for the next most useful log or file.');
  }

  return parts.join('\n');
}

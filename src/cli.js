import { readFileSync } from 'node:fs';
import { stdin } from 'node:process';
import { compressContext } from './compress.js';

const HELP = `
Agent Context Compressor

Usage:
  acc <file> [options]
  cat error.log | acc [options]

Options:
  --max-lines <n>     Maximum high-signal lines to keep. Default: 40
  --max-chars <n>     Maximum output characters. Default: 12000
  --format <name>     Output format: markdown | json. Default: markdown
  --no-prompt         Do not append the agent-ready prompt section
  -h, --help          Show help

Examples:
  acc ./error.log
  acc ./terminal.txt --max-lines 30
  cat build.log | acc --format json
`;

export async function runCli(args) {
  const options = parseArgs(args);

  if (options.help) {
    console.log(HELP.trim());
    return;
  }

  const input = await readInput(options.file);
  const result = compressContext(input, options);

  if (options.format === 'json') {
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  console.log(result.markdown);
}

function parseArgs(args) {
  const options = {
    file: '',
    maxLines: 40,
    maxChars: 12000,
    format: 'markdown',
    includePrompt: true,
    help: false
  };

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];

    if (arg === '-h' || arg === '--help') {
      options.help = true;
    } else if (arg === '--max-lines') {
      options.maxLines = toPositiveInt(args[++index], '--max-lines');
    } else if (arg === '--max-chars') {
      options.maxChars = toPositiveInt(args[++index], '--max-chars');
    } else if (arg === '--format') {
      options.format = args[++index] || 'markdown';
      if (!['markdown', 'json'].includes(options.format)) {
        throw new Error('--format must be markdown or json');
      }
    } else if (arg === '--no-prompt') {
      options.includePrompt = false;
    } else if (!arg.startsWith('-') && !options.file) {
      options.file = arg;
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }

  return options;
}

function toPositiveInt(value, name) {
  const number = Number.parseInt(value, 10);
  if (!Number.isFinite(number) || number <= 0) {
    throw new Error(`${name} must be a positive integer`);
  }
  return number;
}

async function readInput(file) {
  if (file) {
    return readFileSync(file, 'utf8');
  }

  if (stdin.isTTY) {
    throw new Error('No input provided. Pass a file path or pipe text into acc.');
  }

  return new Promise((resolve, reject) => {
    let data = '';
    stdin.setEncoding('utf8');
    stdin.on('data', (chunk) => {
      data += chunk;
    });
    stdin.on('end', () => resolve(data));
    stdin.on('error', reject);
  });
}

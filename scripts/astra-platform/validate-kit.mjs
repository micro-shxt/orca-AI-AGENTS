import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(SCRIPT_DIR, '../..');

const requiredFiles = [
  'skills/astra-platform/SKILL.md',
  'skills/astra-platform/references/architecture.md',
  'skills/astra-platform/references/stage-roadmap.md',
  'skills/astra-platform/references/data-and-mcp.md',
  'skills/astra-platform/references/security.md',
  'skills/astra-platform/references/cloudflare.md',
  'skills/astra-platform/references/verification.md',
  'skills/astra-platform/templates/AGENTS.md',
  'skills/astra-platform/templates/mcp.astra.example.json',
];

const requiredConcepts = [
  ['skills/astra-platform/references/security.md', ['verified', 'fail closed', 'tenant', 'instance']],
  ['skills/astra-platform/references/verification.md', ['idempotency', 'synthetic']],
];

// Keep the project-local skill synchronized with the reference pack used for reviews.\nexport async function validateKit(root = ROOT) {
  const errors = [];

  for (const file of requiredFiles) {
    try {
      await access(path.join(root, file));
    } catch {
      errors.push('Missing required ASTRA engineering file: ' + file);
    }
  }

  const mirroredPaths = [
    'SKILL.md',
    'references/architecture.md',
    'references/stage-roadmap.md',
    'references/data-and-mcp.md',
    'references/security.md',
    'references/cloudflare.md',
    'references/verification.md',
    'templates/AGENTS.md',
    'templates/mcp.astra.example.json',
  ];
  for (const relative of mirroredPaths) {
    const bundledPath = path.join(root, 'skills/astra-platform', relative);
    const workspacePath = path.join(root, '.agents/skills/astra-platform-engineering', relative);
    try {
      const bundled = await readFile(bundledPath, 'utf8');
      const workspace = await readFile(workspacePath, 'utf8');
      if (bundled !== workspace) {
        errors.push('Orca workspace skill copy differs from bundled reference: ' + relative);
      }
    } catch {
      errors.push('Missing or unreadable Orca workspace skill copy: ' + relative);
    }
  }

  const skillPath = path.join(root, 'skills/astra-platform/SKILL.md');
  try {
    const skill = await readFile(skillPath, 'utf8');
    for (const reference of [
      'references/architecture.md',
      'references/stage-roadmap.md',
      'references/data-and-mcp.md',
      'references/security.md',
      'references/cloudflare.md',
      'references/verification.md',
      'templates/AGENTS.md',
    ]) {
      if (!skill.includes(reference)) {
        errors.push('SKILL.md does not reference ' + reference);
      }
    }
  } catch {
    // The missing-file error above is the useful diagnosis.
  }

  for (const [file, phrases] of requiredConcepts) {
    try {
      const content = (await readFile(path.join(root, file), 'utf8')).toLowerCase();
      for (const phrase of phrases) {
        if (!content.includes(phrase)) {
          errors.push(file + ' is missing required concept: ' + phrase);
        }
      }
    } catch {
      // The missing-file error above is the useful diagnosis.
    }
  }

  const examplePath = path.join(root, 'skills/astra-platform/templates/mcp.astra.example.json');
  try {
    const example = JSON.parse(await readFile(examplePath, 'utf8'));
    const encoded = JSON.stringify(example);
    if (encoded.includes('Bearer ')) errors.push('MCP example must not contain bearer credentials.');
    if (!encoded.includes('https://mcp.cloudflare.com/mcp')) {
      errors.push('MCP example must include the official Cloudflare API MCP endpoint.');
    }
    if (!encoded.includes('REPLACE-WITH-ASTRA-WORKER')) {
      errors.push('ASTRA MCP URL must remain an explicit placeholder.');
    }
  } catch (error) {
    if (error && error.code !== 'ENOENT') {
      errors.push('MCP example is not valid JSON: ' + error.message);
    }
  }

  return errors;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const errors = await validateKit();
  if (errors.length) {
    process.stderr.write(errors.map((error) => '- ' + error).join('\n') + '\n');
    process.exitCode = 1;
  } else {
    process.stdout.write('ASTRA engineering kit validation passed.\n');
  }
}

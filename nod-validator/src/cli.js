#!/usr/bin/env node

import { validateSource } from "./index.js";

const args = process.argv.slice(2);

if (args.length === 0 || args.includes("--help") || args.includes("-h")) {
  console.log(`
nod-validate — Validate NOD Protocol manifests

Usage:
  nod-validate <file-or-url>          Validate a local file or remote URL
  nod-validate https://example.com    Auto-checks /.well-known/nod.json

Examples:
  nod-validate ./nod.json
  nod-validate https://acmerunning.com
  npx nod-validate https://example.com

Options:
  --help, -h    Show this help message
  --json        Output results as JSON
`);
  process.exit(0);
}

const source = args.find((a) => !a.startsWith("--"));
const jsonOutput = args.includes("--json");

if (!source) {
  console.error("Error: No file path or URL provided.");
  process.exit(1);
}

try {
  const result = await validateSource(source);

  if (jsonOutput) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log("");
    console.log(`  Source: ${result.source}`);
    console.log("");

    if (result.valid) {
      console.log("  PASS  Manifest is valid NOD Protocol v1.0");
      console.log("");
    } else {
      console.log(`  FAIL  ${result.errors.length} validation error(s):`);
      console.log("");
      for (const err of result.errors) {
        console.log(`    ${err.path}: ${err.message}`);
      }
      console.log("");
    }
  }

  process.exit(result.valid ? 0 : 1);
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}

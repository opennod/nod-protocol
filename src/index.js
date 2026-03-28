import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const schemaPath = join(__dirname, "..", "schema", "nod-v1.json");

/**
 * Validate a NOD manifest object against the v1.0 JSON Schema.
 * Returns { valid: boolean, errors: array }
 */
export function validate(manifest) {
  const schema = JSON.parse(readFileSync(schemaPath, "utf-8"));
  const ajv = new Ajv2020({ allErrors: true, strict: false });
  addFormats(ajv);
  const check = ajv.compile(schema);
  const valid = check(manifest);
  return {
    valid,
    errors: valid ? [] : check.errors.map(formatError),
  };
}

function formatError(err) {
  const path = err.instancePath || "(root)";
  return {
    path,
    message: err.message,
    keyword: err.keyword,
    params: err.params,
  };
}

/**
 * Validate a nod.json from a file path or URL.
 * Returns { valid, errors, source }
 */
export async function validateSource(source) {
  let manifest;
  let resolvedSource = source;

  if (source.startsWith("http://") || source.startsWith("https://")) {
    // URL: fetch the manifest
    let url = source;
    // If it's a bare domain, try /.well-known/nod.json
    if (!url.includes("/nod.json") && !url.includes("/nod.")) {
      url = url.replace(/\/$/, "") + "/.well-known/nod.json";
    }
    resolvedSource = url;
    const res = await fetch(url);
    if (!res.ok) {
      return {
        valid: false,
        errors: [{ path: "(fetch)", message: `HTTP ${res.status} from ${url}` }],
        source: resolvedSource,
      };
    }
    manifest = await res.json();
  } else {
    // File path
    const content = readFileSync(source, "utf-8");
    manifest = JSON.parse(content);
  }

  const result = validate(manifest);
  return { ...result, source: resolvedSource };
}

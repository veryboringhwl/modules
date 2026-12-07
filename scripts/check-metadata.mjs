/* oxlint-disable no-console */

import Ajv2020 from "ajv/dist/2020.js";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const HERE = dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
const MODULES_ROOT = resolve(HERE, "..", "modules");
const SCHEMA_PATH = resolve(HERE, "..", "metadata.schema.json");

const schema = JSON.parse(readFileSync(SCHEMA_PATH, "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: false });
const validate = ajv.compile(schema);

function exactFile(base, relative) {
  const parts = relative.split(/[\\/]/).filter((part) => part.length > 0 && part !== ".");
  if (
    parts.some((part) => part === "..") ||
    relative.startsWith("/") ||
    /^[A-Za-z]:/.test(relative)
  ) {
    return false;
  }

  let current = base;
  for (const part of parts) {
    if (
      !existsSync(current) ||
      !readdirSync(current, { withFileTypes: true }).some((entry) => entry.name === part)
    ) {
      return false;
    }
    current = join(current, part);
  }
  return existsSync(current);
}

const errors = [];
const names = new Map();

for (const entry of readdirSync(MODULES_ROOT, { withFileTypes: true })) {
  if (!entry.isDirectory()) {
    continue;
  }
  const dir = join(MODULES_ROOT, entry.name);
  const metadataPath = join(dir, "metadata.json");
  if (!existsSync(metadataPath)) {
    continue;
  }

  const metadata = JSON.parse(readFileSync(metadataPath, "utf8"));
  if (!validate(metadata)) {
    for (const error of validate.errors ?? []) {
      errors.push(`${metadataPath}: ${error.instancePath || "/"} ${error.message ?? "is invalid"}`);
    }
    continue;
  }

  if (metadata.name !== entry.name) {
    errors.push(`${metadataPath}: name '${metadata.name}' must match directory '${entry.name}'`);
  }
  if (names.has(metadata.name)) {
    errors.push(
      `${metadataPath}: duplicate name '${metadata.name}' (also ${names.get(metadata.name)})`
    );
  }
  names.set(metadata.name, metadataPath);

  for (const [field, value] of [
    ["preview", metadata.preview],
    ["readme", metadata.readme]
  ]) {
    if (typeof value === "string" && !exactFile(dir, value)) {
      errors.push(`${metadataPath}: ${field} '${value}' does not exist with the exact case`);
    }
  }
}

if (errors.length > 0) {
  for (const error of errors) {
    console.error(error);
  }
  process.exit(1);
}

console.log(`[metadata] ok: ${names.size} modules`);

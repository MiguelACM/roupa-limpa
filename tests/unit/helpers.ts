import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loadContent, type Content } from '../../src/lib/content/load';

export const FIXTURES = path.resolve(import.meta.dirname, '../fixtures/content');

/** Fresh, mutable copy of the valid fixture content. */
export function fixture(): Content {
  const { content, errors } = loadContent(FIXTURES);
  if (errors.length) throw new Error(`fixture invalid: ${JSON.stringify(errors)}`);
  return structuredClone(content);
}

/** Copy the fixture folder to a temp dir so a test can break files on disk. */
export function tempFixtureDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'roupa-limpa-'));
  fs.cpSync(FIXTURES, dir, { recursive: true });
  return dir;
}

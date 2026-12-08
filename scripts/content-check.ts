/**
 * npm run content:check — validate all content (contracts/content-format.md).
 * Exits with code 1 if any error is found. Content folder: CONTENT_DIR or site/content.
 */
import { loadContent } from '../src/lib/content/load';
import { validate } from '../src/lib/content/validate';

const { content, errors: loadErrors } = loadContent();
const errors = [...loadErrors, ...validate(content)];

const counts = Object.entries(content.entries)
  .map(([section, list]) => `${section}: ${list.length}`)
  .join(', ');
console.log(`Content folder: ${content.dir}`);
console.log(
  `Entries — ${counts}; pages: ${content.pages.length}; sources: ${content.sources.length}; symbols: ${content.symbols.symbols.length}`,
);

if (errors.length === 0) {
  console.log('✔ content:check passed');
} else {
  for (const e of errors) console.error(`✖ ${e.code}  ${e.location}  ${e.message}`);
  console.error(`\n${errors.length} error(s). See contracts/content-format.md for each code.`);
  process.exit(1);
}

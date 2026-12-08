# Writing and approving content

Everything a visitor reads comes from the files in `content/`. Nothing is published until you
approve it in **both** languages.

## Where things are

```text
content/
├── sources.yaml                      all sources
├── symbols.yaml                      care-label symbols (both languages)
├── guides/<id>/      meta.yaml  pt.md  en.md
├── fabrics/<id>/     meta.yaml  pt.md  en.md
├── products/<id>/    meta.yaml  pt.md  en.md
├── ingredients/<id>/ meta.yaml  pt.md  en.md
└── pages/<id>/       meta.yaml  pt.md  en.md     home, alergias, sobre
```

- `meta.yaml`: things that are the same in both languages (addresses, temperatures, links to
  other entries, status).
- `pt.md` / `en.md`: the text, in Portuguese and English. The part between the `---` lines
  holds named fields; anything below is free text.

## Approving an entry

1. Read the Portuguese and English pages (screenshots, or `npm run dev`).
2. In the entry's `meta.yaml`, change `draft` to `approved` for each language you approve:

   ```yaml
   status:
     pt: approved
     en: approved
   ```

3. Commit the change. The entry appears on the site only when **both** are `approved`.
   Links to it from other pages appear at the same time.

To take an entry down, set either language back to `draft`.

The symbols guide is approved the same way, with the `status` at the top of `symbols.yaml`.

## Changing approved text

When you change the **meaning** of the Portuguese text of an approved entry:

1. Add 1 to `version` in `meta.yaml`.
2. Update `en.md` to say the same, and set its `translationOf` to the new version.

Until both are done, the build stops with `E-OUT-OF-STEP`, so the two languages never
disagree. Typo fixes do not need a new version.

## Sources

Any statement about health, allergies, the environment, chemical safety or damage to fabric is
written as an item with sources:

```yaml
badFor:
  - text: Danifica a lã e a seda.
    sources: [echa-sodium-hypochlorite]
```

In free text, cite with `[@source-id]`. Every source id must exist in `sources.yaml`.
The English item must have the same sources as the Portuguese one.

## Checking

`npm run content:check` runs before every build. It stops on any of these:

| Code | Meaning | What to do |
|---|---|---|
| `E-SCHEMA` | A required field is missing or has the wrong form | Add or fix the field named in the message |
| `E-NO-SOURCE` | An approved entry has a sensitive statement without a source | Add a source, or rewrite/remove the statement |
| `E-UNKNOWN-SOURCE` | A source id is not in `sources.yaml` | Fix the id or add the source |
| `E-UNKNOWN-REF` | A link points to an entry that does not exist | Fix the id (folder name) |
| `E-LANG-MISMATCH` | Portuguese and English lists differ in number of items or sources | Make the two match |
| `E-OUT-OF-STEP` | English is behind the Portuguese version | Update `en.md` and its `translationOf` |
| `E-SLUG` | An address is repeated, reserved or has invalid characters | Use lowercase letters, digits and hyphens only |

`npm run content:report` does not stop anything. It lists what is still in draft, English
texts behind their Portuguese version, statements still missing sources, entries not reviewed
for two years, and links hidden because they point to drafts.

## Style

- Portuguese from Portugal (not Brazil); British English.
- Metric units and °C.
- Explain technical words the first time they appear.
- No brand names as recommendations, no rankings (editorial independence).

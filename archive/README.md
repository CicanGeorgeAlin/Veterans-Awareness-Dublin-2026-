# Global Veterans Archive — Research Foundation

Part of **Veteran Awareness Dublin 2026**.

## Purpose
Build an evidence-first, internationally scoped discovery index for people who served in the armed forces during the First World War (1914–1918) and Second World War (1939–1945). The archive is not limited to casualties, famous figures, one nationality, or one service branch.

## Current stage
This directory contains a growing, evidence-led public index. The current record count and surname-shard counts are maintained in `records.json` and `surname-index.json`; do not hard-code historical totals in documentation. The archive does **not** claim to be a complete global personnel database. Public entries may include clearly labelled `source_index` summaries where an institution's published index supports the stated details, even when the original personnel file has not been independently inspected.

## Files
- `sources.json`: curated research-source register, including coverage and known limitations.
- `records.json`: legacy catalogue manifest retained for compatibility. The individual source records are held in `surname-data/*.json`.
- `surname-index.json`: lightweight A–Z counts and surname shard map, generated during deployment.
- `search-index.json`: compact search manifest listing four-character token-prefix shards, generated during deployment.
- `search-data/`: generated token-prefix search shards, fetched on demand for each query.
- `surname-data-2/`: generated two-letter surname evidence shards, fetched only when a family-name group or full record is opened.
- `record-lookup.json`: generated stable archive-ID-to-evidence-shard map, fetched only for direct record links.
- `tools/build-search-index.mjs`: reproducibly rebuilds both indexes and fails deployment if archive IDs are duplicated or a record lacks a stable ID/name.
- `schema/veteran-record.schema.json`: validation contract for future records.
- `index.html`: public search interface.

## Record status
- `verified`: identity and service are supported by reliable evidence.
- `probable`: substantial evidence exists, but an identity or service detail remains unresolved.
- `unverified`: submitted or discovered lead; not presented as established fact.
- `conflicted`: credible sources disagree; disagreement is disclosed.
- `rejected`: investigated and excluded, with reason retained internally.
- `source_index`: transcribed from an institution's published catalogue/index; not the same as independent verification of a complete service file.

Public search may include `source_index` entries when their institutional source and exact limits are disclosed on the record. The interface must display each record's status clearly. `probable`, `unverified`, `conflicted`, and `rejected` research leads must never be presented as established service facts; any future public lead view must be explicitly separated from the main results.

## Evidence and identity rules
1. A source must support the specific claim attached to it.
2. A casualty register is not a complete list of veterans or survivors.
3. Prisoner-of-war records are not a complete list of a nation's armed forces.
4. An enlistment index is not proof of every subsequent posting, operation, rank, or award.
5. Names are retained in the source's original form; transliterations and variants are additional fields.
6. Two people are not merged on name similarity alone.
7. No biographical detail, photograph, rank, unit, award, or date is inferred.
8. Image availability, copyright status, and permission to republish are separate fields.
9. Sensitive personal information about living people is not published.
10. Each record has a provenance trail and a unique stable archive ID.

## Source-use policy
The catalogue points researchers to original custodians and discovery tools. It does not imply permission to scrape, bulk-download, reproduce, or republish their data. Before importing records or images, check each source's terms, copyright, privacy restrictions, API conditions, and attribution requirements. Prefer linking to the custodian's original record.

## Coverage policy
Coverage is tracked by source, country, conflict, service branch, population type, date range, and digitisation/access status. Known gaps must be documented. No source is described as comprehensive unless its custodian explicitly establishes that scope.

## Search architecture
The browser loads a compact search manifest and fetches only relevant token-prefix shards for a query. Full evidence is partitioned into two-letter surname shards and fetched only when a surname group or individual record is opened. Search normalisation removes diacritics and treats common apostrophe/hyphen variants consistently. Four-character token-prefix shards are intersected across query terms, with limited one-edit typo matching; exact archive IDs use the separate lazy lookup. It does not merge identities. Permanent profile links use the stable archive ID in the URL fragment. The deployment workflow rebuilds both indexes from the letter shards before publishing, and duplicate archive IDs stop the build.

## Long-term architecture
GitHub Pages is the initial static presentation layer. The data format is deliberately portable. At scale, search and ingestion should move to a dedicated database and search service, while this repository retains versioned schemas, source documentation, public exports, and deployment assets.

## Next research priorities
1. Map national archives and official service-record repositories country by country.
2. Identify structured downloadable datasets and documented APIs.
3. Record legal/reuse conditions before ingestion.
4. Pilot a small, well-sourced batch across different countries and both wars.
5. Test duplicate resolution, source citations, image rights, and search quality before expanding.


## Historical-name and search architecture

- The browser reads a small search manifest and fetches token-prefix shards relevant to the user's query. It does not download the complete searchable collection for every search.
- Search terms are normalised for diacritics, punctuation and case. Search shards cover names, documented variants, transliterations, service identifiers, units, branches and country associations.
- Full evidence records are generated into two-letter surname shards. Alphabet navigation first selects a letter and then a two-letter subgroup, so large letter groups can be opened in smaller partitions.
- The canonical schema distinguishes display name, original recorded name, given names, family name, name order, original script, transliterations and documented variants. Family names are never inferred from the last word of a person's name.
- Original source spelling and source references are preserved. A source-index entry remains distinct from an independently verified service biography.
- Stable archive IDs resolve directly to the correct evidence shard.
- The deployment builder validates IDs, war designation, record status and source references, and fails on duplicate archive IDs.

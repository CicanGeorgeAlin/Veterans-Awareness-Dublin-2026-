# Global Veterans Archive — Permanent Strategy
**Project:** Veteran Awareness Dublin 2026  
**Archive scope:** World War I (1914–1918) and World War II (1939–1945)  
**Project founder:** CICAN GEORGE ALIN  
**Strategy version:** 1.0  
**Status:** Foundation plan — production website intentionally unchanged  
**Principle:** Leave no veteran behind.

## 1. Mission and promise

Build a worldwide, evidence-first discovery archive that helps people find and understand individuals who served in armed forces and other formally organised wartime services during the First and Second World Wars. The archive will connect people to trustworthy historical records, photographs, service files, memorials and family histories.

The ambition is maximum responsible coverage, not an unsupported claim that every person can be found. No single complete worldwide roll exists. Records are uneven, lost, restricted, duplicated, untranslated or never digitised. Every public progress report must distinguish verified coverage from estimates and unknowns.

The archive complements—not replaces—the existing Dublin memorial, the documented family story of Nicolae Urluescu, the first commemorative book, the second War Memorial Gardens book, the peace message and the existing memorial game.

## 2. Non-negotiable preservation rules

1. **Protect the existing production website.** Do not redesign, remove, rename or reorder its memorial, family-history, book, second-book/Coming Soon, contribution, contact or game sections without explicit approval.
2. **Do not interrupt the second book.** Its current cover asset, cican-george-alin-wwii.png, and Coming Soon section must remain intact.
3. **Build in parallel first.** Research, data model, source register, validation and search prototype are developed separately from the live homepage. Integration is a later controlled release.
4. **Evidence before publication.** No invented names, ranks, units, biographies, dates, medals, photographs or family relationships.
5. **Preserve provenance.** Every factual assertion must be traceable to one or more sources, with source-level citations and retrieval metadata.
6. **Respect people and rights.** Apply privacy rules to potentially living people, copyright and image licences, archive terms, cultural sensitivities and takedown/correction requests.
7. **Never merge on name alone.** Identity matching must use multiple independent attributes and retain uncertainty.
8. **Keep the archive reversible.** Preserve source snapshots/identifiers, version history, stable IDs, backups and change logs.

## 3. What counts as an archive record

The primary population is people with documented service in a national or other recognised armed force during 1914–1918 or 1939–1945. Include all genders, ranks, branches, nationalities and theatres of service. Include nurses and other uniformed/formally organised military support personnel when the source establishes the service relationship.

Keep distinct categories for served and survived; killed in action or died of wounds; died while serving from other causes; missing or presumed dead; prisoners of war and internees; discharged, demobilised or invalided; civilian wartime personnel and resistance members (separate collection, not silently labelled as military veterans); and family-submitted or commemorative-only entries awaiting evidence.

A casualty database is not a complete veteran roll. A memorial entry is not, by itself, proof of the full service history. The record must state exactly what the evidence establishes.

## 4. Search experience — target design

The future archive search should support full name, surname, initials and known aliases; original-script and transliterated names; diacritics-insensitive matching while preserving original spelling; approximate spelling and phonetic suggestions; service number, regiment/unit, branch and rank; country/nationality, conflict, year range and theatre; birth/death dates and places, where public and documented; burial, cemetery and memorial location; and filters for record status, source type and photograph availability.

Search results must show enough context to distinguish people with common names: country, service number, unit, dates, source and record confidence. Ambiguous results must be presented as possible matches, not a single asserted identity.

Every public person page should show a stable archive ID and preferred display name; variant names in their original forms; clearly labelled service details; a short evidence-based summary, not an invented narrative; service chronology only where sourced; photographs with identity attribution, source, rights/licence and permitted reuse; citations beside claims and a complete source list; uncertainty, conflicts between sources and correction history; and links to the original archive record whenever possible.

## 5. Universal data model

Use a person-centred model with separate linked entities. Do not put everything into one flat spreadsheet.

### Core entities
- **Person:** internal stable ID, display name, original name, name variants, dates/places (with precision and uncertainty), gender only where relevant and sourced.
- **Service episode:** conflict, country/force, branch, unit, rank, service number, role, start/end dates and source for each field.
- **Event:** enlistment, promotion, transfer, deployment, capture, release, injury, death, discharge and other documented events.
- **Source:** institution, collection, catalogue/reference ID, title, source URL, source type, language, date created, date accessed, archival citation, access conditions and reliability notes.
- **Assertion:** a single factual claim, value, source link, exact supporting passage/page/image region, confidence and review status.
- **Media asset:** original URL/archive reference, creator, date, subject attribution, rights holder, licence/permission, allowed uses, credit line, local derivative path and checksum.
- **Place:** historical and current names, country, coordinates only when reliable, and source.
- **Relationship:** family or identity relationship, only when documented and appropriately consented.
- **Contribution/correction:** submitter, claim, supporting evidence, consent, moderation status and audit trail.

### Required record controls
- Globally unique internal IDs (UUID/ULID) that never depend on a person's name.
- Original-language strings retained alongside standardised search forms.
- Date precision values such as exact, month-only, year-only, estimated and unknown.
- Field-level source attribution; a source for one field must not be treated as proof of every field.
- Explicit statuses: verified_primary, corroborated, partially_documented, unverified_submission, possible_duplicate, disputed, restricted, withdrawn.
- No fabricated values. Unknown is stored as unknown, not guessed.

## 6. Source discovery and research method

Create a country-by-country and collection-by-collection source register before large-scale importing. Search official national archives, defence/ministry archives, military personnel repositories, national libraries, state and regional archives, war museums, official memorial commissions, cemetery/graves databases, digitised newspapers, universities, specialist collections and reputable genealogy projects.

For each source, record country and institution; conflict coverage and date range; people/categories included and excluded; approximate scale only if the institution publishes it; searchable interface, API, bulk download, IIIF/OAI-PMH/CSV or manual-only access; terms of use, copyright, privacy and reuse conditions; language, scripts and transliteration needs; stable record identifiers and citation quality; update frequency, known gaps and access date; ingestion method and automation permission.

Prioritise sources by official authority, uniqueness, record scale, public accessibility, stable identifiers, source quality, rights clarity and ability to update. Do not scrape against terms, bypass access controls or overload archive websites. Prefer documented APIs, downloads, open data and permitted research access.

### Initial geographic coverage plan
1. Establish global source inventory and a source coverage map.
2. Pilot countries with accessible, well-described official datasets across different languages and archival systems.
3. Expand to all participating nations and empires, including former states and colonial forces.
4. Add countries with restricted, fragmented, paper-only or damaged records through catalogue-level discovery and carefully cited manual research.
5. Revisit sources regularly for newly digitised collections and corrections.

No country is considered complete merely because one national casualty database has been imported.

## 7. Collection and ingestion pipeline

Every batch follows this controlled sequence:

**DISCOVER → REGISTER SOURCE → CHECK RIGHTS/ACCESS → EXTRACT → NORMALISE → MATCH → VERIFY → REVIEW → PUBLISH → TEST → LOG**

1. Discover a collection and record it in the source register.
2. Check terms, privacy, licence, access method and attribution requirements.
3. Capture source records without altering the source evidence; retain record IDs and original language.
4. Normalise names, dates, places, units and country labels in separate derived fields.
5. Generate candidate identity matches; do not auto-merge uncertain people.
6. Attach each assertion to its supporting source.
7. Review high-impact or ambiguous records; record reviewer and decision.
8. Publish only fields meeting the publication policy.
9. Validate links, images, search indexing, mobile presentation and citations.
10. Log batch ID, date, source, records processed, added, updated, rejected, duplicates, unresolved cases and test results.

Batch sizes should be small enough to audit. High-volume imports require automated schema validation plus sampled human review and a documented error threshold.

## 8. Identity resolution and duplicate control

A match score may use name similarity, birth/death dates, service number, unit, rank, country, place and chronology. Service number plus matching force is strong evidence; name alone is weak evidence. Common names require additional corroboration.

- Exact source record IDs are preserved even when records are linked to one person.
- Candidate matches are queued for review when evidence is insufficient.
- Conflicting dates or units remain visible as source disagreements until resolved.
- Never delete a source record because it appears duplicated.
- Maintain merge/split history so a mistaken merge can be reversed.
- Measure false merges and missed duplicates in every quality audit.

## 9. Photographic and document policy

A photograph is not attached to a person solely because a search engine caption or filename says so. Verify the identity from the originating collection, a reliable caption, a catalogue entry or corroborating evidence.

For every image record capture creator/photographer (if known), original collection, item ID, source URL, caption, date, rights holder, licence/permission, required credit, permitted display/download uses and review status.

Use, in order of preference: public-domain material with a documented legal basis; openly licensed material with all licence conditions met; material with written permission; an external link/embedded viewer where permitted but republication is not; or a text-only record when image rights or identity cannot be established.

Never remove watermarks, imply ownership, or publish a restricted/private service file. A missing photograph is a legitimate archive state.

## 10. Technology and hosting strategy

### Phase A — foundation compatible with the current site
- Keep the existing GitHub Pages site and design intact.
- Store research data in validated, version-controlled structured files (JSON/JSONL or CSV for controlled exchange).
- Build a separate archive prototype and search index outside the homepage.
- Use static generation for public person pages where practical, with a client-side search index for an initial catalogue.
- Split large datasets into country/conflict shards; do not load the entire global archive into every browser session.
- Keep source/media metadata separate from large image binaries.

### Phase B — scale architecture
When volume, update frequency, search quality or contributor workflows outgrow static files, introduce a database and API. Evaluate a managed PostgreSQL/search service, object storage and a search engine only after comparing cost, data portability, privacy, backups, rate limits and long-term maintenance. GitHub Pages remains the presentation layer if suitable.

The final choice must be documented before any migration. Avoid vendor lock-in and keep exportable canonical records.

### Security, operations and accessibility
- No private keys, API secrets or personal data in public Git history.
- Use least-privilege credentials and rate limits.
- Validate and sanitise all submitted text and uploaded files.
- Back up canonical data and test restoration.
- Use HTTPS, accessible keyboard navigation, screen-reader labels, readable contrast and responsive layouts.
- Provide language-aware search and clear translations; never overwrite original names.
- Monitor broken links, search errors, deployment health and data quality.

## 11. Legal, ethical and privacy safeguards

The project is a historical research and remembrance archive, not an official government personnel registry. Display the distinction prominently.

Before publishing personal data, assess applicable privacy and data-protection rules, especially for potentially living people and recently deceased people whose records may contain sensitive details. Apply source access restrictions and archival terms. Do not expose home addresses, private contact details, unredacted sensitive service files or data that creates a safety risk.

Provide a clear correction, attribution, rights and removal-request process. Record the request and resolution. Family submissions must include submitter authority/consent and supporting evidence; submissions remain unpublished until reviewed.

For every country, document local restrictions and cultural/historical sensitivities. Avoid presenting contested historical interpretations as settled fact.

## 12. Quality assurance and acceptance gates

A record batch is not complete because it imports without errors. Test schema and required-field validity; source links and stable IDs; name and diacritic search; candidate matching and duplicate review; chronology consistency; image attribution and rights; citations for every published assertion; mobile and desktop search; accessibility and performance; pagination/sharding and large-index behaviour; correction workflow and audit trail.

Release gates: source and rights reviewed; import/schema checks passed; identity and evidence review passed; media and citation review passed; search and usability tests passed; deployment and rollback verified.

Never describe a smoke test as proof that all historical facts are accurate.

## 13. Permanent progress measurement

There is no defensible known denominator for every WWI and WWII servicemember worldwide. Therefore the project must never claim a mathematically exact percentage of all veterans found.

Publish separate metrics: source discovery (registered institutions/collections divided by identified target institutions/collections in the maintained source inventory); source assessment (sources with completed access/rights/coverage assessments divided by registered sources); collection processing (source records processed divided by records available in collections with a measurable total); unique people published by conflict, country, service category and evidence status; primary-source verification and independent corroboration; rights-cleared, identity-verified photographs; quality indicators such as unresolved duplicates, broken citations, disputed assertions, correction backlog and sampled error rate; and coverage gaps by country, force, year, group, language and collection.

A single headline progress figure may be shown only as a clearly labelled project execution score, calculated from weighted completion of these measurable workstreams. It must not be described as the percentage of all veterans found. Always show the underlying counts and denominators.

Each CONTINUE session must inspect the current repository and latest progress ledger; resume the next incomplete task; work in a bounded batch; update source register and progress ledger; validate evidence and rights; run relevant tests; save durable work to GitHub; and report additions, corrections, unresolved issues, test outcomes, next task and updated progress measures.

## 14. Autopilot operating protocol

The user can say CONTINUE to resume. The assistant takes the lead and does not ask the user to repeat known project decisions.

Autopilot may research, catalogue, normalise, compare, deduplicate candidate records, prepare citations, build data structures and test code. It must pause for user input when an action requires private credentials, payment, legal permission, archive account access, consent, uncertain rights, or a decision that could materially change the existing memorial.

Autopilot must not overwrite the production homepage or second-book content without explicit release approval; publish uncertain identity matches as facts; bulk-copy copyrighted images or restricted personal files; fabricate a total worldwide population or progress percentage; or claim continuous monitoring or completed tests it did not perform.

## 15. Website integration plan

The first integration should be a clearly signposted World Veterans Archive entry point that visually belongs to the existing black-and-white memorial design. The existing homepage remains the memorial and book story; the archive becomes a dedicated destination/page or app, not an intrusive replacement.

Recommended future navigation: Memorial; Nicolae Urluescu / Family Story; Commemorative Books; World Veterans Archive; About / Sources / Contribute.

The archive landing page should explain its scope and evidence standards, then offer a prominent search. Search results and person pages should be clean, fast and accessible. The current book section and Coming Soon second-book section remain unchanged.

Before integration, create a preview branch, test every existing section and image, verify book links, game routes, mobile layout, SEO metadata, robots.txt and sitemap, then obtain approval before merging to main.

## 16. Immediate work order

1. Preserve and baseline the current site and repository.
2. Complete the global source register, beginning with official national archives and major memorial databases.
3. Assess APIs, downloads, licences, restrictions and coverage for each source.
4. Finalise schema and sample records using a small pilot collection.
5. Build and test a separate search prototype.
6. Run a controlled multi-country pilot and publish a quality report.
7. Expand systematically by country, conflict, force and source.
8. Integrate the archive into the existing site only after the second-book work and preservation checks.
9. Continue long-term source discovery, ingestion, correction and audit.

**Founding promise:** Every name must be treated as a human life, every claim must have evidence, and every source must be acknowledged.

**LEAVE NO VETERAN BEHIND.**
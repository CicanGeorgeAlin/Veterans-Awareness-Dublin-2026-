import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const dataDir = new URL("../surname-data/", import.meta.url);
const searchDir = new URL("../search-data/", import.meta.url);
const surnameDir = new URL("../surname-data-2/", import.meta.url);
const files = (await readdir(dataDir)).filter(name => /^[A-Z]\.json$/.test(name)).sort();
const compactRecords = [];
const fullGroups = new Map();
const seen = new Set();
const letters = {};
const tokenShards = new Map();

const normalize = value => String(value ?? "").normalize("NFKD")
  .replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase()
  .replace(/[’']/g, " ").replace(/[-‐‑‒–—]/g, " ")
  .replace(/[^\p{L}\p{N}]+/gu, " ").trim().replace(/\s+/g, " ");

const normalizationFixtures = [
  ["Ștefan", "Stefan"], ["ȚĂRAN", "TARAN"], ["Müller", "Muller"],
  ["O’Connor", "O Connor"], ["Jean-Luc", "Jean Luc"], ["Иванов", "Иванов"]
];
for (const [input, expected] of normalizationFixtures) {
  if (normalize(input) !== normalize(expected)) throw new Error("Name normalisation test failed: " + input);
}

const tokensFor = record => {
  const values = [record.display_name, record.name_original, record.given_names,
    record.family_name, record.surname, record.service_number, record.rank,
    record.unit_or_formation, record.service_summary, ...(record.archive_id ? [record.archive_id.split("-").at(-1)] : []),
    ...(record.name_variants || []), ...(record.aliases || []),
    ...(record.alternative_names || []),
    ...(record.transliterations || []).map(x => typeof x === "string" ? x : x.value),
    ...(record.service_branch || []), ...(record.country_associations || []),
    ...(record.source_references || record.sources || []).flatMap(source => [source.source_id, source.institution, source.title, source.record_reference])];
  return [...new Set(values.flatMap(value => normalize(value).split(" ").filter(Boolean)))];
};

for (const file of files) {
  const data = JSON.parse(await readFile(new URL(file, dataDir), "utf8"));
  if (!Array.isArray(data.records)) throw new Error(`${file}: records must be an array`);
  for (const record of data.records) {
    if (!record.archive_id || !/^(?:CVA|CICAN)-(?:WWI|WWII)-[A-Z0-9-]+$/.test(record.archive_id) || !record.display_name && !record.name_original) throw new Error(`${file}: record missing a valid stable ID or name`);
    if (seen.has(record.archive_id)) throw new Error(`Duplicate archive ID: ${record.archive_id}`);
    if (!["WWI", "WWII"].includes(record.conflict)) throw new Error(`${record.archive_id}: invalid conflict`);
    if (!["verified", "probable", "unverified", "conflicted", "rejected", "source_index"].includes(record.record_status)) throw new Error(`${record.archive_id}: invalid record status`);
    const refs = Array.isArray(record.source_references) ? record.source_references : record.sources;
    if (!Array.isArray(refs) || !refs.length || refs.some(source => typeof source.url !== "string" || !(source.url.startsWith("https://") || source.url.startsWith("http://")))) throw new Error(record.archive_id + ": missing or invalid source references");
    seen.add(record.archive_id);

    const surname = String(record.family_name || record.surname || record.last_name || "");
    const normalizedSurname = normalize(surname).replace(/ /g, "");
    const initial = normalizedSurname.slice(0, 1).toUpperCase();
    const letter = /^[A-Z]$/.test(initial) ? initial : "OTHER";
    const prefix = letter === "OTHER" ? "OTHER" : (normalizedSurname.length >= 2 ? normalizedSurname.slice(0, 2).toUpperCase() : letter + "_");

    (letters[letter] ||= { count: 0, subgroups: {} }).count++;
    (letters[letter].subgroups[prefix] ||= { count: 0 }).count++;

    const shard = `surname-data-2/${prefix}.json`;
    const full = { ...record, shard };
    if (!fullGroups.has(prefix)) fullGroups.set(prefix, []);
    fullGroups.get(prefix).push(full);

    const compact = {
      archive_id: record.archive_id,
      display_name: record.display_name || record.name_original || "",
      name_original: record.name_original || "",
      given_names: record.given_names || "",
      family_name: record.family_name || surname,
      surname,
      name_variants: record.name_variants || [],
      aliases: record.aliases || [],
      alternative_names: record.alternative_names || [],
      transliterations: record.transliterations || [],
      name_script: record.name_script || "",
      conflict: record.conflict,
      country_associations: record.country_associations || [],
      service_branch: record.service_branch || [],
      service_number: record.service_number || "",
      rank: record.rank || "",
      unit_or_formation: record.unit_or_formation || "",
      record_status: record.record_status,
      subject_type: record.subject_type || "unknown",
      service_summary: record.service_summary || "",
      source_references: (record.source_references || record.sources || []).map(source => ({ source_id: source.source_id || "", institution: source.institution || "", title: source.title || "", record_reference: source.record_reference || "" })),
      shard
    };
    compactRecords.push(compact);
    for (const token of tokensFor(record)) {
      const prefixKey = token.slice(0, Math.min(3, token.length));
      if (!prefixKey) continue;
      if (!tokenShards.has(prefixKey)) tokenShards.set(prefixKey, new Map());
      tokenShards.get(prefixKey).set(record.archive_id, compact);
    }
  }
}

await mkdir(searchDir, { recursive: true });
await mkdir(surnameDir, { recursive: true });
for (const name of await readdir(searchDir)) if (/^u[0-9a-f-]+\.json$/.test(name)) await (await import("node:fs/promises")).unlink(new URL(name, searchDir));
for (const name of await readdir(surnameDir)) if (/^[A-Z_]+\.json$/.test(name)) await (await import("node:fs/promises")).unlink(new URL(name, surnameDir));

const tokenManifest = {};
for (const [prefix, docs] of [...tokenShards].sort(([a], [b]) => a.localeCompare(b))) {
  const name = `u${[...prefix].map(ch => ch.codePointAt(0).toString(16)).join("-")}.json`;
  const values = [...docs.values()];
  await writeFile(new URL(name, searchDir), JSON.stringify({ prefix, count: values.length, records: values }) + "\n");
  tokenManifest[prefix] = { file: `search-data/${name}`, count: values.length };
}
for (const [prefix, records] of fullGroups) {
  await writeFile(new URL(`${prefix}.json`, surnameDir), JSON.stringify({ prefix, count: records.length, records }, null, 2) + "\n");
}

const letterManifest = {};
for (const [letter, value] of Object.entries(letters).sort(([a], [b]) => a.localeCompare(b))) {
  letterManifest[letter] = {
    count: value.count,
    subgroups: Object.fromEntries(Object.entries(value.subgroups).sort(([a], [b]) => a.localeCompare(b)).map(([prefix, group]) => [prefix, {
      count: group.count, file: `surname-data-2/${prefix}.json`
    }]))
  };
}
const surnameIndex = { schema_version: 2, record_count: compactRecords.length, generated_from: "surname-data/*.json", letters: letterManifest };
const searchIndex = {
  schema_version: 2,
  generated_from: "surname-data/*.json",
  record_count: compactRecords.length,
  strategy: "static-token-prefix-shards",
  token_prefix_length: 3,
  shard_count: Object.keys(tokenManifest).length,
  token_shards: tokenManifest,
  countries: [...new Set(compactRecords.flatMap(p => p.country_associations || []))].sort(),
  subject_counts: {
    human: compactRecords.filter(p => p.subject_type === "human").length,
    animal: compactRecords.filter(p => /animal|canine|dog|horse|equine|pigeon|mule|mascot/i.test(p.subject_type || "")).length,
    unknown: compactRecords.filter(p => p.subject_type === "unknown").length
  },
  description: "Searchable name and service fields are split into token-prefix shards. The browser fetches only shards relevant to the entered query. Full evidence is split into two-letter surname shards."
};
await writeFile(new URL("surname-index.json", root), JSON.stringify(surnameIndex, null, 2) + "\n");
await writeFile(new URL("search-index.json", root), JSON.stringify(searchIndex, null, 2) + "\n");
await writeFile(new URL("record-lookup.json", root), JSON.stringify(Object.fromEntries(compactRecords.map(p => [p.archive_id, p.shard]))) + "\n");
console.log(`Built ${compactRecords.length} records into ${Object.keys(tokenManifest).length} search shards and ${fullGroups.size} two-letter surname shards.`);

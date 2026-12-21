import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const dataDir = new URL("../surname-data/", import.meta.url);
const searchDir = new URL("../search-data/", import.meta.url);
const files = (await readdir(dataDir)).filter(name => /^(?:[A-Z]|OTHER)\.json$/.test(name)).sort();
const records = [];
const seen = new Set();
const letters = {};
const tokenShards = new Map();

const normalize = value => String(value ?? "")
  .normalize("NFKD")
  .replace(/[\u0300-\u036f]/g, "")
  .toLocaleLowerCase()
  .replace(/[’']/g, " ")
  .replace(/[-‐‑‒–—]/g, " ")
  .replace(/[^\p{L}\p{N}]+/gu, " ")
  .trim()
  .replace(/\s+/g, " ");

const tokensFor = record => {
  const values = [
    record.display_name, record.name_original, record.given_names,
    record.family_name, record.surname, record.service_number,
    record.rank, record.unit_or_formation, record.service_summary,
    record.archive_id, ...(record.name_variants || []),
    ...(record.aliases || []), ...(record.alternative_names || []),
    ...(record.transliterations || []).map(x => typeof x === "string" ? x : x.value),
    ...(record.service_branch || []), ...(record.country_associations || [])
  ];
  return [...new Set(values.flatMap(value => normalize(value).split(" ").filter(Boolean)))];
};

for (const file of files) {
  const data = JSON.parse(await readFile(new URL(file, dataDir), "utf8"));
  if (!Array.isArray(data.records)) throw new Error(`${file}: records must be an array`);
  for (const record of data.records) {
    if (!record.archive_id || !record.display_name && !record.name_original) throw new Error(`${file}: record missing stable ID or name`);
    if (seen.has(record.archive_id)) throw new Error(`Duplicate archive ID: ${record.archive_id}`);
    if (!["WWI", "WWII"].includes(record.conflict)) throw new Error(`${record.archive_id}: invalid conflict`);
    if (!record.record_status) throw new Error(`${record.archive_id}: missing record status`);
    if (!Array.isArray(record.source_references) && !Array.isArray(record.sources)) throw new Error(`${record.archive_id}: missing source references`);
    seen.add(record.archive_id);
    const surname = String(record.family_name || record.surname || record.last_name || "");
    const initial = normalize(surname).slice(0, 1).toUpperCase();
    const letter = /^[A-Z]$/.test(initial) ? initial : "OTHER";
    (letters[letter] ||= { count: 0, file: `surname-data/${letter}.json`, surnames: new Set() });
    letters[letter].count++;
    if (surname) letters[letter].surnames.add(surname);
    const fullShard = file;
    const compact = {
      archive_id: record.archive_id,
      display_name: record.display_name || record.name_original || "",
      name_original: record.name_original || record.display_name || "",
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
      subject_type: record.subject_type || "human",
      service_summary: record.service_summary || "",
      shard: fullShard
    };
    records.push(compact);
    for (const token of tokensFor(record)) {
      const prefix = token.slice(0, Math.min(3, token.length));
      if (!prefix) continue;
      if (!tokenShards.has(prefix)) tokenShards.set(prefix, new Map());
      tokenShards.get(prefix).set(record.archive_id, compact);
    }
  }
}

await mkdir(searchDir, { recursive: true });
const oldSearchFiles = (await readdir(searchDir)).filter(name => /^[a-z0-9_-]+\.json$/.test(name));
for (const name of oldSearchFiles) {
  const { unlink } = await import("node:fs/promises");
  await unlink(new URL(name, searchDir));
}
const shardManifest = {};
for (const [prefix, docs] of [...tokenShards].sort(([a], [b]) => a.localeCompare(b))) {
  const name = `${prefix}.json`;
  const values = [...docs.values()];
  await writeFile(new URL(name, searchDir), JSON.stringify({ prefix, count: values.length, records: values }) + "\n");
  shardManifest[prefix] = { file: `search-data/${name}`, count: values.length };
}

const surnameIndex = {
  schema_version: 2,
  record_count: records.length,
  generated_from: "surname-data/*.json",
  letters: Object.fromEntries(Object.entries(letters).sort(([a], [b]) => a.localeCompare(b)).map(([letter, value]) => [letter, {
    count: value.count, file: value.file, surnames: [...value.surnames].sort((a, b) => a.localeCompare(b))
  }]))
};
const searchIndex = {
  schema_version: 2,
  generated_from: "surname-data/*.json",
  record_count: records.length,
  strategy: "static-token-prefix-shards",
  token_prefix_length: 3,
  shard_count: Object.keys(shardManifest).length,
  countries: [...new Set(records.flatMap(p => p.country_associations || []))].sort(),
  subject_counts: { human: records.filter(p => !/animal|canine|dog|horse|equine|pigeon|mule|mascot/i.test(p.subject_type || "")).length, animal: records.filter(p => /animal|canine|dog|horse|equine|pigeon|mule|mascot/i.test(p.subject_type || "")).length },
  token_shards: shardManifest,
  record_lookup: Object.fromEntries(records.map(p => [p.archive_id, p.shard])),
  description: "Searchable name and service fields are split into small token-prefix shards. The browser fetches only shards relevant to the entered query. Full evidence remains in surname-data letter files."
};
await writeFile(new URL("surname-index.json", root), JSON.stringify(surnameIndex, null, 2) + "\n");
await writeFile(new URL("search-index.json", root), JSON.stringify(searchIndex, null, 2) + "\n");
console.log(`Built ${records.length} compact records into ${Object.keys(shardManifest).length} token-prefix shards and ${Object.keys(letters).length} surname groups.`);

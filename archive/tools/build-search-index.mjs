import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const root = new URL("../", import.meta.url);
const dataDir = new URL("../surname-data/", import.meta.url);
const files = (await readdir(dataDir)).filter(name => /^(?:[A-Z]|OTHER)\.json$/.test(name)).sort();
const records = [];
const seen = new Set();
const letters = {};

const normalize = value => String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
for (const file of files) {
  const data = JSON.parse(await readFile(new URL(file, dataDir), "utf8"));
  if (!Array.isArray(data.records)) throw new Error(`${file}: records must be an array`);
  for (const record of data.records) {
    if (!record.archive_id || !record.display_name && !record.name_original) throw new Error(`${file}: record missing stable ID or name`);
    if (seen.has(record.archive_id)) throw new Error(`Duplicate archive ID: ${record.archive_id}`);
    seen.add(record.archive_id);
    const surname = String(record.surname || record.family_name || record.last_name || (record.display_name || record.name_original).trim().split(/\s+/).pop());
    const letter = normalize(surname).slice(0, 1);
    if (!/^[A-Z]$/.test(letter)) throw new Error(`${record.archive_id}: unsupported surname initial "${letter}"`);
    (letters[letter] ||= { count: 0, file: `surname-data/${letter}.json`, surnames: new Set() });
    letters[letter].count++;
    letters[letter].surnames.add(surname);
    records.push({ ...record, surname });
  }
}
const compact = records.map(p => ({
  archive_id: p.archive_id,
  display_name: p.display_name || p.name_original || "",
  name_original: p.name_original || p.display_name || "",
  name_variants: p.name_variants || [],
  aliases: p.aliases || [],
  alternative_names: p.alternative_names || [],
  surname: p.surname,
  conflict: p.conflict || "",
  country_associations: p.country_associations || [],
  service_branch: p.service_branch || [],
  service_number: p.service_number || "",
  rank: p.rank || "",
  unit_or_formation: p.unit_or_formation || "",
  record_status: p.record_status || "unverified",
  subject_type: p.subject_type || "human",
  service_summary: p.service_summary || "",
  shard: (/^[A-Z]$/.test(normalize(p.surname).slice(0, 1)) ? normalize(p.surname).slice(0, 1) : "OTHER") + ".json"
}));
const surnameIndex = {
  schema_version: 1,
  record_count: records.length,
  generated_from: "surname-data/*.json",
  letters: Object.fromEntries(Object.entries(letters).sort(([a], [b]) => a.localeCompare(b)).map(([letter, value]) => [letter, {
    count: value.count, file: value.file, surnames: [...value.surnames].sort((a, b) => a.localeCompare(b))
  }]))
};
const searchIndex = {
  schema_version: 1,
  generated_from: "surname-data/*.json",
  record_count: compact.length,
  description: "Compact searchable fields only. Full evidence and source references remain in surname-data letter shards.",
  records: compact
};
await writeFile(new URL("surname-index.json", root), JSON.stringify(surnameIndex, null, 2) + "\n");
await writeFile(new URL("search-index.json", root), JSON.stringify(searchIndex, null, 2) + "\n");
console.log(`Built indexes for ${records.length} records across ${Object.keys(letters).length} surname groups.`);

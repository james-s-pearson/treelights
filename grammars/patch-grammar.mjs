// Applies a Treelights grammar patch (grammars/patches/<lang>.json) to a
// grammar's src/grammar.json. The parser is then regenerated from that
// JSON with `tree-sitter generate src/grammar.json`, so none of the
// upstream grammar's JavaScript runs. Supported changes:
//   addChoiceMembers: { rule: ["literal", ...] }  more strings in a CHOICE rule
//   addAlternatives:  { rule: [ruleJson, ...] }     more alternatives in a CHOICE rule
//   addRules:         { rule: ruleJson }            rules the grammar does not have
//   replaceRules:     { rule: ruleJson }            a whole rule, replaced
//   replaceParts:     [{ rule, find, with, count }] each exact part of a rule, replaced;
//                     stops unless it occurs count times (default 1)
//   precRight:        ["rule", ...]                 rules that take in as much as they can
//   addConflicts:     [["rule", ...], ...]          ambiguities to settle while parsing
// In any rule, { "keyword": "end_if" } stands for that word in any mix of
// upper and lower case, named by its lower-case spelling.
// Usage: node grammars/patch-grammar.mjs <grammar.json> <patch.json>
import fs from "node:fs";

const [file, patchFile] = process.argv.slice(2);
const g = JSON.parse(fs.readFileSync(file, "utf8"));

/** The grammar JSON for a word in any mix of upper and lower case. */
const keywordRule = (word) => {
  const anyCase = word.replace(/[a-z]/g, (letter) => `[${letter}${letter.toUpperCase()}]`);
  const token = { type: "PREC", value: 1, content: { type: "PATTERN", value: anyCase } };

  return { type: "ALIAS", content: { type: "TOKEN", content: token }, named: false, value: word };
};
const patch = JSON.parse(
  fs.readFileSync(patchFile, "utf8"),
  (_key, value) => (typeof value?.keyword === "string" ? keywordRule(value.keyword) : value),
);

const fail = (message) => {
  console.error(`patch-grammar: ${message}`);
  process.exit(1);
};

/** Replaces every part of `node` equal to `find`; returns the result and how many there were. */
const replacePart = (node, find, replacement) => {
  if (JSON.stringify(node) === JSON.stringify(find)) {
    return [replacement, 1];
  }

  if (!node || typeof node !== "object") {
    return [node, 0];
  }

  let count = 0;
  const visit = (child) => {
    const [changed, found] = replacePart(child, find, replacement);
    count += found;
    return changed;
  };
  const changed = Array.isArray(node)
    ? node.map(visit)
    : Object.fromEntries(Object.entries(node).map(([key, child]) => [key, visit(child)]));

  return [changed, count];
};

const choice = (name) => {
  const r = g.rules[name];
  if (!r || r.type !== "CHOICE") { console.error(`patch-grammar: rule ${name} is not a CHOICE`); process.exit(1); }
  return r;
};

for (const [name, rule] of Object.entries(patch.addRules ?? {})) {
  if (g.rules[name]) {
    fail(`rule ${name} already exists`);
  }

  g.rules[name] = rule;
}

for (const [name, rule] of Object.entries(patch.replaceRules ?? {})) {
  if (!g.rules[name]) {
    fail(`no rule ${name} to replace`);
  }

  g.rules[name] = rule;
}

for (const { rule, find, with: replacement, count = 1 } of patch.replaceParts ?? []) {
  const [changed, found] = replacePart(g.rules[rule], find, replacement);
  if (found !== count) {
    fail(`rule ${rule} has ${found} of the part to replace, not ${count}: ${JSON.stringify(find)}`);
  }

  g.rules[rule] = changed;
}

for (const [name, words] of Object.entries(patch.addChoiceMembers ?? {})) {
  const r = choice(name);
  for (const w of words) if (!r.members.some((m) => m.type === "STRING" && m.value === w)) r.members.push({ type: "STRING", value: w });
}
for (const [name, alts] of Object.entries(patch.addAlternatives ?? {})) {
  const r = choice(name);
  for (const a of alts) if (!r.members.some((m) => JSON.stringify(m) === JSON.stringify(a))) r.members.push(a);
}

for (const name of patch.precRight ?? []) {
  if (!g.rules[name]) {
    fail(`no rule ${name} to make right-associative`);
  }

  g.rules[name] = { type: "PREC_RIGHT", value: 0, content: g.rules[name] };
}

if (patch.addConflicts) {
  g.conflicts.push(...patch.addConflicts);
}

fs.writeFileSync(file, JSON.stringify(g, null, 2) + "\n");
console.log(`patch-grammar: applied ${patchFile} to ${file}`);

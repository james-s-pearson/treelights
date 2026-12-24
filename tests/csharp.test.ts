// The C# grammar, its queries and its code-fence names. Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { Language, Parser, Query } from "web-tree-sitter";
import { highlight, normaliseLanguage, paint, prepareQuery } from "../src/engine.ts";

const root = path.resolve(import.meta.dirname, "..");
const sample = fs.readFileSync(path.join(root, "tests/samples/Sample.cs"), "utf8");
await Parser.init();
const parser = new Parser();
const language = await Language.load(path.join(root, "build/wasm/c_sharp.wasm"));

test("C#: the usual code-fence names select the grammar", () => {
  for (const name of ["c#", "C#", "cs", "csharp", "CSharp"]) assert.equal(normaliseLanguage(name), "c_sharp", name);
});

test("C#: the sample parses without errors", () => {
  parser.setLanguage(language);
  const tree = parser.parse(sample)!;
  assert.equal(tree.rootNode.hasError, false);
  tree.delete();
});

test("C#: the queries color the sample", () => {
  const query = fs.readFileSync(path.join(root, "queries/c_sharp/highlights.scm"), "utf8");
  const highlights = new Query(language, prepareQuery(query));
  const spans = highlight(sample, "c_sharp", (name) => (name === "c_sharp" ? { language, highlights } : undefined), parser);
  const winner = paint(sample, spans, () => true);
  const captureOf = (text: string) => spans[winner[sample.indexOf(text)]]?.capture;

  assert.equal(captureOf("// C# sample"), "comment");
  assert.equal(captureOf("/// <summary>"), "comment.documentation");
  assert.equal(captureOf("sealed"), "keyword.modifier");
  assert.equal(captureOf("OpenAsync"), "function.method");
  assert.equal(captureOf("1_024"), "number");
  assert.equal(captureOf("await Task"), "keyword.coroutine");
  assert.equal(captureOf('"ssh"'), "string");
  assert.equal(captureOf("SELECT"), "string");
});

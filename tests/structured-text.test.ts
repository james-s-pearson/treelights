// The Structured Text (IEC 61131-3) grammar, its build-time patch
// (grammars/patches/structured_text.json), its queries and its code-fence
// names. Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { Language, Parser, Query } from "web-tree-sitter";
import { highlight, normaliseLanguage, paint, prepareQuery } from "../src/engine.ts";

const root = path.resolve(import.meta.dirname, "..");
const sample = fs.readFileSync(path.join(root, "tests/samples/sample.st"), "utf8");
await Parser.init();
const parser = new Parser();
const language = await Language.load(path.join(root, "build/wasm/structured_text.wasm"));
const query = fs.readFileSync(path.join(root, "queries/structured_text/highlights.scm"), "utf8");
const highlights = new Query(language, prepareQuery(query));
const provider = (name: string) => (name === "structured_text" ? { language, highlights } : undefined);

/** The color that wins at the first `text` in `code`. */
const captureIn = (code: string, text: string) => {
  const spans = highlight(code, "structured_text", provider, parser);
  const winner = paint(code, spans, () => true);
  return spans[winner[code.indexOf(text)]]?.capture;
};

/** Asserts that the grammar understands all of `code`. */
const assertParses = (code: string) => {
  parser.setLanguage(language);
  const tree = parser.parse(code)!;
  assert.equal(tree.rootNode.hasError, false, `does not parse: ${code.slice(0, 80)}`);
  tree.delete();
};

test("Structured Text: the usual code-fence names select the grammar", () => {
  for (const name of ["st", "ST", "iecst", "structured-text", "StructuredText", "structured_text", "iec61131-3-st", "IEC-61131-3-ST"]) {
    assert.equal(normaliseLanguage(name), "structured_text", name);
  }
});

test("Structured Text: the sample parses without errors", () => {
  assertParses(sample);
});

test("Structured Text: excerpts parse without the code around them", () => {
  const excerpts = [
    "VAR\n  a, b : INT;\nEND_VAR",
    "VAR_INPUT\n  x : REAL;\nEND_VAR\ny := x * 2.0;",
    "fbTimer : TON;",
    "a := 1;\nIF a = 1 THEN\n  b();\nEND_IF",
    "FUNCTION_BLOCK FB_A\nVAR\n  n : INT;\nEND_VAR\n\nn := n + 1;",
    "METHOD PUBLIC Run : BOOL\nVAR_INPUT\n  n : INT;\nEND_VAR",
    "PROPERTY Speed : REAL",
    "INTERFACE I_Drive EXTENDS I_Base",
    "FUNCTION_BLOCK FB_A\nVAR\nEND_VAR\n\nFUNCTION_BLOCK FB_B\nVAR\nEND_VAR",
  ];
  for (const excerpt of excerpts) {
    assertParses(excerpt);
  }
});

test("Structured Text: syntax added by the patch parses", () => {
  const additions = [
    "(****** banner ******)\na := 1; (**) b := 2; /* c */",
    "a S= b; c R= d; e REF= f;",
    "a := b AND_THEN c OR_ELSE d & e;",
    "a.B().C(x := 1).D();",
    "fb(IN := , PT := T#1m30s, Q => );",
    "t := T#5d_14h_12m_18s_3.5ms; d := DT#2026-12-28-12:00; o := TOD#12:30;",
    "a := INT#-5; b := E_Color#Red;",
    "VAR_STAT\n  a : ARRAY [*] OF REF_TO INT;\n  b : FB_Task(THIS^, n := 1);\nEND_VAR",
    "TYPE INTERNAL E_Color : (Red, Green) DINT; END_TYPE",
    "TYPE A : (One, Two)\nB : INT;\nEND_TYPE",
    "USING Plant.Io;\nNAMESPACE Plant.Line\nFUNCTION F : INT\nF := 1;\nEND_FUNCTION\nEND_NAMESPACE",
  ];
  for (const addition of additions) {
    assertParses(addition);
  }
});

test("Structured Text: the queries color the sample", () => {
  const captureOf = (text: string) => captureIn(sample, text);

  assert.equal(captureOf("(**** Structured"), "comment");
  assert.equal(captureOf("{attribute"), "attribute");
  assert.equal(captureOf("FUNCTION_BLOCK"), "keyword.function");
  assert.equal(captureOf("FB_Conveyor"), "type");
  assert.equal(captureOf("bStart"), "variable.parameter");
  assert.equal(captureOf("BOOL;"), "type.builtin");
  assert.equal(captureOf("%QX0.1"), "constant.builtin");
  assert.equal(captureOf("AND_THEN"), "keyword.operator");
  assert.equal(captureOf("T#1h"), "number");
  assert.equal(captureOf("'drive'"), "string");
  assert.equal(captureOf("Write("), "function.method.call");
  assert.equal(captureOf("INT_TO_STRING"), "function.builtin");
  assert.equal(captureOf("END_FOR"), "keyword.repeat");
});

test("Structured Text: keywords are colored in any mix of upper and lower case", () => {
  for (const code of ["IF a THEN b(); END_IF", "if a then b(); end_if", "If a Then b(); End_If"]) {
    const captures = highlight(code, "structured_text", provider, parser).map((span) => span.capture);
    assert.equal(captures.filter((capture) => capture === "keyword.conditional").length, 3, code);
  }
});

test("Structured Text: keywords are colored when their statement starts outside the excerpt", () => {
  const excerpt = "  a := 1;\nELSE\n  a := 2;\nEND_IF\nb := 3;\nEND_WHILE";

  assert.equal(captureIn(excerpt, "ELSE"), "keyword.conditional");
  assert.equal(captureIn(excerpt, "END_IF"), "keyword.conditional");
  assert.equal(captureIn(excerpt, "END_WHILE"), "keyword.repeat");
});

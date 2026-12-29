# Changelog

## 1.2.0 (December 28, 2026)

- New: C# highlighting (`csharp`, `cs` and `c#`), contributed by
  NathanRWoodward.
- Treelights can now be built on Windows and Linux as well as macOS, also
  contributed by NathanRWoodward.
- `npm run build` works on a fresh copy: it compiles any missing grammars
  itself.
- Building gives the same `main.js` with different versions of Node.
- Release files are built on GitHub, with signed proof of the commit and
  workflow they came from.

## 1.1.0 (December 19, 2026)

- New: security badges in normal text. IP, MAC and email addresses, CVE,
  CWE and ATT&CK IDs, secrets such as API keys, and hidden characters are
  now marked in paragraphs, headings, lists, tables and callouts, not only
  in code. This is on for everyone who has Security features turned on;
  "Check normal text too" in the settings turns it off. An ID that is
  already part of a link or tag is left alone. URLs, file paths and hashes
  are still marked only in code.
- New: hidden data in variation selectors (invisible characters that can
  carry a message after an emoji or letter) and blank Hangul filler
  characters are marked, in code and in normal text.
- Fixed: in Live Preview, badges inside tables and callouts did not
  follow a settings or theme change until the note was reopened.
- Fixed: a badge drawn while Treelights was still starting could keep the
  wrong color.
- Settings and messages: wording updates, including the "Color previews"
  setting name, several setting descriptions, the theme-import messages
  and the color chip's hover label. Saved settings carry over unchanged.

## 1.0.2 (November 12, 2026)

Fixes and hardening after Obsidian's plugin review; colors are
unchanged except for the fix below.

- Fixed: in Live Preview, code inside code (for example Vim commands in
  a Lua string) could stay uncolored when a note was opened before the
  inner language had loaded.
- Fixed: tags in comments, such as TODO, NOTE, WARNING and FIXME, are
  now colored. Their highlight rules were missing from earlier
  releases; a test now checks that every grammar has its rules.
- Settings now use Obsidian's declarative settings, so each one appears
  in Obsidian's settings search (for example "secret" or a language
  name).
- `styles.css` no longer uses `!important`; checked against six themes
  in dark and light mode with no visible change.
- The bundled runtime's unused code for downloading files and for
  running JavaScript embedded in a grammar (`eval`) is removed, and the
  build refuses any grammar that carries JavaScript. `main.js` now
  contains no network, file-system or `eval` code apart from the
  Cmd-click link to CVE, CWE and ATT&CK pages.
- Generated source files are now included in the repository, and
  CONTRIBUTING.md explains how to build and test. Releases now also run
  the TypeScript type check.

## 1.0.1 (November 12, 2026)

Changes for Obsidian's plugin review; highlighting looks the same.

- Highlight styles now live in `styles.css`, which Obsidian loads; the
  plugin no longer creates a `<style>` element and sets only CSS
  variables. Pop-out windows get the styles too.
- The bundled Tree-sitter runtime no longer contains its unused
  Node.js file-reading code, so `main.js` has no file-system access.
- The theme file picker is hidden with a CSS class instead of an
  inline style; the "Remove" button uses Obsidian's current API.

## 1.0.0 (November 12, 2026)

First public release.

- Tree-sitter highlighting for 31 languages, including code inside code
  (for example Vim script inside Lua), in Live Preview and Reading view.
- Themes: Follow Obsidian theme (default), Neon Alley, Tokyo Night and
  nine Helix themes; Helix theme import; Neovim color-scheme export
  tool.
- Color previews for hex, rgb() and hsl() colors.
- Security features: indicators (addresses, URLs, paths, registry keys,
  hashes, wallets, CVE, CWE and ATT&CK IDs, with links), secret
  warnings and hidden-character checks, in code blocks and inline code.
- Our own YARA grammar; the Vim lexer split so Obsidian can compile it;
  extra KQL operators.
- Supply-chain safeguards for the build (see SECURITY.md).

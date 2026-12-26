const { describe, beforeEach, it } = require("node:test");
const assert = require("node:assert/strict");
describe("Tree-sitter YAML grammar", () => {
  beforeEach(async () => {
    await lumine.packages.activatePackage("language-yaml");
  });

  it("parses documents beyond the range of 16-bit scanner row state", async () => {
    const lines = [];
    for (let row = 0; row < 32769; row++) {
      lines.push(`key${row}: ${row}`);
    }

    const editor = await lumine.workspace.open("large.yaml");
    editor.setText(lines.join("\n"));
    editor.setGrammar(lumine.grammars.grammarForScopeName("source.yaml"));
    await editor.getBuffer().languageMode.ready;

    const rootNode = editor.getSyntaxNodeAtBufferPosition([0, 0], (node) => node.parent == null);
    assert.equal(rootNode.endPosition.row, 32768);
    assert.equal(editor.languageMode.tree.rootNode.hasError, false);
  });
});

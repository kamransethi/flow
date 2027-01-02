/** @jest-environment jsdom */

/**
 * Renderer/registry parity (spec 283): the production content-renderer
 * registration must match the generated linked-content rows exactly, and the
 * parser/serializer must agree with the registry's image-syntax rule.
 */
import { Node as PMNode } from "@tiptap/pm/model";
import "../../webview/extensions/contentRenderers/registerAll";
import {
  contentRendererRegistry,
  getRendererByExtension,
} from "../../webview/extensions/contentRenderers";
import { LINKED_CONTENT_FORMATS } from "../../shared/linkedContentRegistry.generated";
import { productionMarkdownPipeline } from "../helpers/productionSchema";

function nodesOfType(doc: PMNode, type: string): PMNode[] {
  const found: PMNode[] = [];
  doc.descendants((node) => {
    if (node.type.name === type) found.push(node);
  });
  return found;
}

function linkMarks(doc: PMNode): string[] {
  const found: string[] = [];
  doc.descendants((node) => {
    if (!node.isText) return;
    if (node.marks.some((mark) => mark.type.name === "link")) {
      found.push(node.text ?? "");
    }
  });
  return found;
}

describe("linked-content renderer/registry parity", () => {
  const { schema, markdown } = productionMarkdownPipeline();
  const parse = (md: string): PMNode =>
    PMNode.fromJSON(schema, markdown.parse(md));

  it("registers exactly one renderer per registry row with its exact extension set", () => {
    const rows = [...LINKED_CONTENT_FORMATS];
    expect([...contentRendererRegistry.keys()].sort()).toEqual(
      rows.map((row) => row.id).sort(),
    );

    for (const row of rows) {
      const renderer = contentRendererRegistry.get(row.id);
      expect(renderer).toBeDefined();
      const registeredExtensions = new Set([
        renderer!.fileExtension,
        ...(renderer!.fileExtensions ?? []),
      ]);
      expect([...registeredExtensions].sort()).toEqual(
        [...row.extensions].sort(),
      );
      for (const ext of row.extensions) {
        expect(getRendererByExtension(ext)).toBe(renderer);
      }
    }
  });

  it("parses standalone ![alt](path) to the registry format and keeps [label](path) a plain link", () => {
    for (const row of LINKED_CONTENT_FORMATS) {
      if (row.id === "drawio") continue;
      const ext = row.extensions[0];

      const imageDoc = parse(`![Sample](media/sample${ext})`);
      const linked = nodesOfType(imageDoc, "linkedContent");
      expect(linked).toHaveLength(1);
      expect(linked[0].attrs.format).toBe(row.id);
      expect(linked[0].attrs.mode).toBe("external");

      const linkDoc = parse(`[Sample](media/sample${ext})`);
      expect(nodesOfType(linkDoc, "linkedContent")).toHaveLength(0);
      expect(nodesOfType(linkDoc, "image")).toHaveLength(0);
      expect(linkMarks(linkDoc)).toEqual(["Sample"]);
    }

    const drawioDoc = parse("![Sample](media/board.drawio.svg)");
    expect(nodesOfType(drawioDoc, "image")).toHaveLength(1);
    expect(nodesOfType(drawioDoc, "linkedContent")).toHaveLength(0);
  });

  it("serializes a linked-content table node with its own format fence", () => {
    const node = schema.nodes.linkedContentTable.create({
      format: "dataset",
      mode: "external",
      filePath: "data/rows.tsv",
      name: "Rows",
    });
    const doc = schema.nodes.doc.create(null, [node]);
    const saved = markdown.serialize(doc.toJSON() as never);
    expect(saved).toContain("```dataset\n");
    expect(saved).not.toContain("```spreadsheet");
    expect(saved).toContain("path: data/rows.tsv");
    expect(saved).toContain("name: Rows");
  });
});

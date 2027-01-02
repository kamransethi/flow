/** @jest-environment node */
import { spawnSync } from "child_process";
import * as fs from "fs";
import { createRequire } from "module";
import * as os from "os";
import * as path from "path";
import {
  LINKED_CONTENT_FILE_EDITOR_VIEW_TYPES,
  LINKED_CONTENT_FORMATS,
} from "../../shared/linkedContentRegistry.generated";
import {
  DIAGRAM_FILE_EDITOR_VIEW_TYPES,
  DIAGRAM_FORMATS,
} from "../../shared/diagramRegistry.generated";
import {
  linkedContentFileEditorViewTypes,
  linkedContentFormatById,
  linkedContentFormatByRendererId,
  linkedContentFormatForFilePath,
  linkedContentViewTypeForFilePath,
} from "../../shared/linkedContentFormats";

const ROOT = path.resolve(__dirname, "../../..");
const requireGenerator = createRequire(__filename);

interface LinkedFormat {
  id: string;
  label: string;
  extensions: string[];
  fileEditor: string;
  editorDisplayName: string;
}

interface LinkedRegistry {
  version: number;
  formats: LinkedFormat[];
}

const generator = requireGenerator(
  path.join(ROOT, "scripts/lib/diagramRegistry.js"),
) as {
  validateLinkedContent: (
    linkedRegistry: unknown,
    diagramRegistry: unknown,
  ) => void;
  renderLinkedContentTs: (
    diagramRegistry: unknown,
    linkedRegistry: unknown,
  ) => string;
  applyPackageContribution: (
    pkg: unknown,
    diagramRegistry: unknown,
    linkedRegistry?: unknown,
  ) => {
    activationEvents: string[];
    contributes: {
      customEditors: Array<{ viewType: string }>;
      configurationDefaults: {
        "workbench.editorAssociations": Record<string, string>;
      };
    };
  };
  applyNls: (
    nls: Record<string, string>,
    diagramRegistry: unknown,
    linkedRegistry: unknown,
  ) => Record<string, string>;
};

const diagramRegistry = JSON.parse(
  fs.readFileSync(path.join(ROOT, "src/shared/diagramFormats.json"), "utf8"),
) as { version: number; formats: unknown[] };
const linkedRegistry = JSON.parse(
  fs.readFileSync(
    path.join(ROOT, "src/shared/linkedContentFormats.json"),
    "utf8",
  ),
) as LinkedRegistry;
const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const DIAGRAM_VIEW_TYPES = [
  "flow.diagram",
  "flow.cliDiagram",
  "flow.ofk",
  "flow.drawing",
  "flow.openflowCanvas",
  "flow.bpmn",
  "flow.dmn",
  "flow.form",
];

function nlsFixture(): Record<string, string> {
  return {
    "customEditor.editor.displayName": "Flow Editor",
    "customEditor.diagram.displayName": "Flow Diagram Editor",
    "customEditor.cliDiagram.displayName":
      "Diagram (Mermaid, D2, Graphviz DOT)",
    "customEditor.ofk.displayName": "Flow OpenFlowKit Editor",
    "customEditor.drawing.displayName": "Drawing",
    "customEditor.openflowCanvas.displayName": "OpenFlowKit canvas",
    "customEditor.bpmn.displayName": "Flow BPMN Editor",
    "customEditor.dmn.displayName": "Flow DMN Editor",
    "customEditor.form.displayName": "Flow Form Editor",
  };
}

describe("linked-content format registry", () => {
  it("generated output and package contributions are current", () => {
    const result = spawnSync(
      process.execPath,
      [path.join(ROOT, "scripts/generate-diagram-registry.js"), "--check"],
      { cwd: ROOT, encoding: "utf8" },
    );
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("up to date");

    const pkg = JSON.parse(
      fs.readFileSync(path.join(ROOT, "package.json"), "utf8"),
    );
    expect(
      generator.applyPackageContribution(pkg, diagramRegistry, linkedRegistry),
    ).toEqual(pkg);
    const nls = JSON.parse(
      fs.readFileSync(path.join(ROOT, "package.nls.json"), "utf8"),
    ) as Record<string, string>;
    expect(generator.applyNls(nls, diagramRegistry, linkedRegistry)).toEqual(
      nls,
    );
  });

  it("projects the 10 diagram rows by reference plus the 4 non-diagram rows", () => {
    expect(LINKED_CONTENT_FORMATS).toHaveLength(DIAGRAM_FORMATS.length + 4);
    for (const row of DIAGRAM_FORMATS) {
      const projected = LINKED_CONTENT_FORMATS.find(
        (item) => item.source === "diagram" && item.diagramFormatId === row.id,
      );
      expect(projected).toBeDefined();
      expect(projected?.id).toBe(row.card.linkedFormat ?? row.id);
      expect(projected?.label).toBe(row.label);
      expect(projected?.extensions).toEqual(row.extensions);
      expect(projected?.fileEditor).toBe(row.fileEditor);
      expect(projected?.editorDisplayName).toBeNull();
      expect(projected).not.toHaveProperty("engine");
      expect(projected).not.toHaveProperty("cli");
      expect(projected).not.toHaveProperty("modeler");
    }

    const nonDiagram = LINKED_CONTENT_FORMATS.filter(
      (item) => item.source === "linked-content",
    );
    expect(nonDiagram.map((item) => item.id)).toEqual([
      "spreadsheet",
      "pdf",
      "office",
      "html",
    ]);
    expect(nonDiagram.map((item) => item.fileEditor)).toEqual([
      "flow.spreadsheet",
      "flow.pdf",
      "flow.office",
      "flow.htmlOutline",
    ]);
    expect(nonDiagram.map((item) => item.editorDisplayName)).toEqual([
      "Flow Spreadsheet Editor",
      "Flow PDF Viewer",
      "Flow Office Viewer",
      "Flow Outline",
    ]);
    for (const row of nonDiagram) {
      expect(row.diagramFormatId).toBeNull();
    }
  });

  it("resolves formats by renderer id, source id, extension and view type", () => {
    expect(linkedContentFormatByRendererId("drawing")?.diagramFormatId).toBe(
      "excalidraw",
    );
    expect(linkedContentFormatById("excalidraw")?.id).toBe("drawing");
    expect(linkedContentFormatById("spreadsheet")?.fileEditor).toBe(
      "flow.spreadsheet",
    );
    expect(linkedContentFormatForFilePath("/ws/arch.DRAWIO.SVG")?.id).toBe(
      "drawio",
    );
    expect(
      linkedContentFormatForFilePath("/ws/canvas/BOARD.OPENFLOW.JSON")?.id,
    ).toBe("openflow");
    expect(linkedContentFormatForFilePath("/ws/data/codes.TSV")?.id).toBe(
      "spreadsheet",
    );
    expect(
      linkedContentFormatForFilePath("/ws/notes/readme.md"),
    ).toBeUndefined();
    expect(linkedContentViewTypeForFilePath("/ws/pages/report.htm")).toBe(
      "flow.htmlOutline",
    );
    expect(linkedContentViewTypeForFilePath("/ws/img/photo.png")).toBeNull();
  });

  it("generates the combined extension view-type projection", () => {
    expect(linkedContentFileEditorViewTypes()).toBe(
      LINKED_CONTENT_FILE_EDITOR_VIEW_TYPES,
    );
    expect(LINKED_CONTENT_FILE_EDITOR_VIEW_TYPES[".xlsx"]).toBe(
      "flow.spreadsheet",
    );
    expect(LINKED_CONTENT_FILE_EDITOR_VIEW_TYPES[".htm"]).toBe(
      "flow.htmlOutline",
    );
    const viewTypes: Readonly<Record<string, string>> =
      LINKED_CONTENT_FILE_EDITOR_VIEW_TYPES;
    for (const [ext, viewType] of Object.entries(
      DIAGRAM_FILE_EDITOR_VIEW_TYPES,
    )) {
      expect(viewTypes[ext]).toBe(viewType);
    }
  });

  it("projection includes every diagram extension once with the shared view type", () => {
    for (const row of LINKED_CONTENT_FORMATS) {
      if (!row.fileEditor) continue;
      const viewTypes: Readonly<Record<string, string>> =
        LINKED_CONTENT_FILE_EDITOR_VIEW_TYPES;
      for (const ext of row.extensions) {
        expect(viewTypes[ext]).toBe(row.fileEditor);
      }
    }
  });

  it("a maintainer adds a row and regenerates the module, package and NLS output", () => {
    const fixture = clone(linkedRegistry);
    fixture.formats.push({
      id: "markmap",
      label: "Markmap",
      extensions: [".markmap"],
      fileEditor: "flow.markmap",
      editorDisplayName: "Flow Markmap Editor",
    });
    expect(() =>
      generator.validateLinkedContent(fixture, diagramRegistry),
    ).not.toThrow();

    const generated = generator.renderLinkedContentTs(diagramRegistry, fixture);
    expect(generated).toContain('"id": "markmap"');
    expect(generated).toContain('".markmap": "flow.markmap"');
    expect(generated).toContain('"editorDisplayName": "Flow Markmap Editor"');
    expect(generated).not.toBe(
      fs.readFileSync(
        path.join(ROOT, "src/shared/linkedContentRegistry.generated.ts"),
        "utf8",
      ),
    );

    const pkg = generator.applyPackageContribution(
      {
        activationEvents: [
          "onCustomEditor:flow.editor",
          "onCustomEditor:flow.removed",
        ],
        contributes: {
          customEditors: [
            {
              viewType: "flow.editor",
              displayName: "%customEditor.editor.displayName%",
              selector: [{ filenamePattern: "*.md" }],
            },
          ],
          configurationDefaults: {
            "workbench.editorAssociations": {
              "{git,gitlens,git-show}:/**/*.{md}": "default",
            },
          },
        },
      },
      diagramRegistry,
      fixture,
    );
    expect(
      pkg.contributes.customEditors.map((entry) => entry.viewType),
    ).toEqual([
      "flow.editor",
      "flow.spreadsheet",
      "flow.pdf",
      "flow.office",
      "flow.htmlOutline",
      "flow.markmap",
      ...DIAGRAM_VIEW_TYPES,
    ]);
    expect(pkg.activationEvents).toContain("onCustomEditor:flow.markmap");
    expect(pkg.activationEvents).not.toContain("onCustomEditor:flow.removed");
    expect(
      pkg.contributes.configurationDefaults["workbench.editorAssociations"][
        "{git,gitlens,git-show}:/**/*.{markmap}"
      ],
    ).toBe("default");

    const nls = generator.applyNls(nlsFixture(), diagramRegistry, fixture);
    expect(nls["customEditor.spreadsheet.displayName"]).toBe(
      "Flow Spreadsheet Editor",
    );
    expect(nls["customEditor.markmap.displayName"]).toBe("Flow Markmap Editor");
    expect(generator.applyNls(nls, diagramRegistry, fixture)).toEqual(nls);

    const stale = clone(fixture);
    stale.formats[0].editorDisplayName = "Old Spreadsheet Label";
    expect(
      generator.applyNls(nlsFixture(), diagramRegistry, stale)[
        "customEditor.spreadsheet.displayName"
      ],
    ).toBe("Old Spreadsheet Label");
  });

  it("the check accepts current data and fails on a stale linked-content module", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "flow-linked-check-"));
    try {
      const added = clone(linkedRegistry);
      added.formats[0].label = "Sheets";
      const addedFile = path.join(tmp, "linked.json");
      fs.writeFileSync(addedFile, JSON.stringify(added));
      const stale = spawnSync(
        process.execPath,
        [
          path.join(ROOT, "scripts/generate-diagram-registry.js"),
          "--check",
          "--linked-source",
          addedFile,
        ],
        { cwd: ROOT, encoding: "utf8" },
      );
      expect(stale.status).toBe(1);
      expect(stale.stderr).toContain(
        "src/shared/linkedContentRegistry.generated.ts",
      );
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it("rejects duplicate ids, duplicates of diagram rows and duplicate extensions", () => {
    const duplicateId = clone(linkedRegistry);
    duplicateId.formats.push({
      ...duplicateId.formats[0],
      extensions: [".unique"],
      fileEditor: "flow.unique",
      editorDisplayName: "Unique",
    });
    expect(() =>
      generator.validateLinkedContent(duplicateId, diagramRegistry),
    ).toThrow(/duplicate format id "spreadsheet"/);

    const duplicateDiagramRow = clone(linkedRegistry);
    duplicateDiagramRow.formats[0].id = "mermaid";
    expect(() =>
      generator.validateLinkedContent(duplicateDiagramRow, diagramRegistry),
    ).toThrow(/duplicates a diagram row/);

    const duplicateExtension = clone(linkedRegistry);
    duplicateExtension.formats[1].extensions = [".xlsx"];
    expect(() =>
      generator.validateLinkedContent(duplicateExtension, diagramRegistry),
    ).toThrow(/duplicate extension "\.xlsx"/);

    const diagramCollision = clone(linkedRegistry);
    diagramCollision.formats[1].extensions = [".mmd"];
    expect(() =>
      generator.validateLinkedContent(diagramCollision, diagramRegistry),
    ).toThrow(/duplicate extension "\.mmd"/);

    const duplicateEditor = clone(linkedRegistry);
    duplicateEditor.formats[1].fileEditor = "flow.spreadsheet";
    expect(() =>
      generator.validateLinkedContent(duplicateEditor, diagramRegistry),
    ).toThrow(/duplicate fileEditor "flow\.spreadsheet"/);
  });

  it("rejects missing fields, invalid view types and diagram view-type reuse", () => {
    const missingLabel = clone(linkedRegistry);
    delete (missingLabel.formats[0] as Partial<LinkedFormat>).label;
    expect(() =>
      generator.validateLinkedContent(missingLabel, diagramRegistry),
    ).toThrow(/missing label/);

    const missingDisplayName = clone(linkedRegistry);
    delete (missingDisplayName.formats[0] as Partial<LinkedFormat>)
      .editorDisplayName;
    expect(() =>
      generator.validateLinkedContent(missingDisplayName, diagramRegistry),
    ).toThrow(/missing editorDisplayName/);

    const emptyExtensions = clone(linkedRegistry);
    emptyExtensions.formats[0].extensions = [];
    expect(() =>
      generator.validateLinkedContent(emptyExtensions, diagramRegistry),
    ).toThrow(/extensions must be a non-empty array/);

    const invalidEditor = clone(linkedRegistry);
    invalidEditor.formats[0].fileEditor = "editor";
    expect(() =>
      generator.validateLinkedContent(invalidEditor, diagramRegistry),
    ).toThrow(/fileEditor must be a flow\.\* view type/);

    const diagramViewType = clone(linkedRegistry);
    diagramViewType.formats[0].fileEditor = "flow.diagram";
    expect(() =>
      generator.validateLinkedContent(diagramViewType, diagramRegistry),
    ).toThrow(/duplicates a diagram row/);
  });

  it("fails NLS checks on missing or orphan custom-editor labels", () => {
    const missing = nlsFixture();
    delete missing["customEditor.bpmn.displayName"];
    expect(() =>
      generator.applyNls(missing, diagramRegistry, linkedRegistry),
    ).toThrow(/missing display name key "customEditor\.bpmn\.displayName"/);

    const orphan = {
      ...nlsFixture(),
      "customEditor.retired.displayName": "Retired Editor",
    };
    expect(() =>
      generator.applyNls(orphan, diagramRegistry, linkedRegistry),
    ).toThrow(
      /orphan custom editor label "customEditor\.retired\.displayName"/,
    );
  });
});

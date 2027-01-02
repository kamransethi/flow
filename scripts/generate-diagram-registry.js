#!/usr/bin/env node
/**
 * generate-diagram-registry.js
 *
 * Regenerates the typed diagram and linked-content registry modules,
 * package.json's linked-content custom-editor contributions, package.nls.json's
 * custom-editor labels and the docs format table from
 * src/shared/diagramFormats.json and src/shared/linkedContentFormats.json.
 *
 *   npm run generate:diagram-registry
 *   npm run lint:diagram-registry   (--check)
 */
"use strict";

const fs = require("fs");
const path = require("path");
const prettier = require("prettier");
const {
  applyDocsTable,
  applyNls,
  applyPackageContribution,
  projectLinkedContentFormats,
  renderGeneratedTs,
  renderLinkedContentTs,
  scanLegacySymbols,
  validate,
  validateLinkedContent,
} = require("./lib/diagramRegistry");

const ROOT = path.resolve(__dirname, "..");
const SOURCE_FILE = path.join(ROOT, "src/shared/diagramFormats.json");
const LINKED_SOURCE_FILE = path.join(
  ROOT,
  "src/shared/linkedContentFormats.json",
);
const GENERATED_FILE = path.join(
  ROOT,
  "src/shared/diagramRegistry.generated.ts",
);
const LINKED_GENERATED_FILE = path.join(
  ROOT,
  "src/shared/linkedContentRegistry.generated.ts",
);
const PACKAGE_FILE = path.join(ROOT, "package.json");
const NLS_FILE = path.join(ROOT, "package.nls.json");
const DOCS_FILE = path.join(ROOT, "docs/site/03.diagrams/01.diagrams.md");

async function formatGeneratedTs(source, filePath = GENERATED_FILE) {
  const config = await prettier.resolveConfig(filePath);
  return prettier.format(source, { ...config, parser: "typescript" });
}

async function main(argv = process.argv.slice(2)) {
  const checkOnly = argv.includes("--check");
  const sourceArgIndex = argv.indexOf("--source");
  const linkedSourceArgIndex = argv.indexOf("--linked-source");
  const packageArgIndex = argv.indexOf("--package");
  const sourceFile =
    sourceArgIndex >= 0 ? path.resolve(argv[sourceArgIndex + 1]) : SOURCE_FILE;
  const linkedSourceFile =
    linkedSourceArgIndex >= 0
      ? path.resolve(argv[linkedSourceArgIndex + 1])
      : LINKED_SOURCE_FILE;
  const packageFile =
    packageArgIndex >= 0
      ? path.resolve(argv[packageArgIndex + 1])
      : PACKAGE_FILE;

  const registry = JSON.parse(fs.readFileSync(sourceFile, "utf8"));
  const linkedRegistry = JSON.parse(fs.readFileSync(linkedSourceFile, "utf8"));
  validate(registry);
  validateLinkedContent(linkedRegistry, registry);
  const generatedTs = await formatGeneratedTs(renderGeneratedTs(registry));
  const linkedGeneratedTs = await formatGeneratedTs(
    renderLinkedContentTs(registry, linkedRegistry),
    LINKED_GENERATED_FILE,
  );
  const generatedNow = fs.existsSync(GENERATED_FILE)
    ? fs.readFileSync(GENERATED_FILE, "utf8")
    : "";
  const linkedGeneratedNow = fs.existsSync(LINKED_GENERATED_FILE)
    ? fs.readFileSync(LINKED_GENERATED_FILE, "utf8")
    : "";
  const pkgRaw = fs.readFileSync(packageFile, "utf8");
  const pkgOut = `${JSON.stringify(
    applyPackageContribution(JSON.parse(pkgRaw), registry, linkedRegistry),
    null,
    2,
  )}\n`;
  const nlsRaw = fs.existsSync(NLS_FILE)
    ? fs.readFileSync(NLS_FILE, "utf8")
    : "{}\n";
  const nlsOut = `${JSON.stringify(
    applyNls(JSON.parse(nlsRaw), registry, linkedRegistry),
    null,
    2,
  )}\n`;
  const docsRaw = fs.existsSync(DOCS_FILE)
    ? fs.readFileSync(DOCS_FILE, "utf8")
    : "";
  const docsOut = applyDocsTable(docsRaw, registry);
  const scanProblems = scanLegacySymbols(ROOT, registry);

  if (checkOnly) {
    const stale = [];
    if (generatedTs !== generatedNow)
      stale.push("src/shared/diagramRegistry.generated.ts");
    if (linkedGeneratedTs !== linkedGeneratedNow)
      stale.push("src/shared/linkedContentRegistry.generated.ts");
    if (pkgOut !== pkgRaw)
      stale.push("package.json linked-content contributions");
    if (nlsOut !== nlsRaw) stale.push("package.nls.json editor labels");
    if (docsOut !== docsRaw) stale.push("docs/site/03.diagrams/01.diagrams.md");
    if (stale.length) {
      console.error(
        `Diagram registry output is stale: ${stale.join(", ")}. Run npm run generate:diagram-registry.`,
      );
      process.exit(1);
    }
    if (scanProblems.length) {
      console.error(scanProblems.join("\n"));
      process.exit(1);
    }
    console.log("Diagram registry generated output is up to date.");
    return;
  }

  if (generatedTs !== generatedNow) {
    fs.writeFileSync(GENERATED_FILE, generatedTs);
    console.log("Wrote src/shared/diagramRegistry.generated.ts.");
  }
  if (linkedGeneratedTs !== linkedGeneratedNow) {
    fs.writeFileSync(LINKED_GENERATED_FILE, linkedGeneratedTs);
    console.log("Wrote src/shared/linkedContentRegistry.generated.ts.");
  }
  if (pkgOut !== pkgRaw) {
    fs.writeFileSync(packageFile, pkgOut);
    console.log("Updated package.json linked-content contributions.");
  }
  if (nlsOut !== nlsRaw) {
    fs.writeFileSync(NLS_FILE, nlsOut);
    console.log("Updated package.nls.json editor labels.");
  }
  if (docsOut !== docsRaw) {
    fs.writeFileSync(DOCS_FILE, docsOut);
    console.log("Updated docs/site/03.diagrams/01.diagrams.md.");
  }
  if (scanProblems.length) {
    console.error(scanProblems.join("\n"));
    process.exit(1);
  }
  if (
    generatedTs === generatedNow &&
    linkedGeneratedTs === linkedGeneratedNow &&
    pkgOut === pkgRaw &&
    nlsOut === nlsRaw &&
    docsOut === docsRaw
  ) {
    console.log("Diagram registry already up to date.");
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  });
}

module.exports = {
  applyDocsTable,
  applyNls,
  applyPackageContribution,
  projectLinkedContentFormats,
  renderGeneratedTs,
  renderLinkedContentTs,
  scanLegacySymbols,
  validate,
  validateLinkedContent,
};

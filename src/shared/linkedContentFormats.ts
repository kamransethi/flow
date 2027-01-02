/**
 * Lookup helpers over the generated linked-content format registry. The
 * generated module is the single source of truth for file-backed linked
 * content formats: diagram rows projected from diagramFormats.json plus the
 * non-diagram rows in linkedContentFormats.json.
 */

import {
  LINKED_CONTENT_FILE_EDITOR_VIEW_TYPES,
  LINKED_CONTENT_FORMATS,
  type GeneratedLinkedContentFormat,
  type LinkedContentFormatId,
} from "./linkedContentRegistry.generated";

export type { GeneratedLinkedContentFormat, LinkedContentFormatId };

const FORMATS: readonly GeneratedLinkedContentFormat[] = LINKED_CONTENT_FORMATS;

export function linkedContentFormats(): readonly GeneratedLinkedContentFormat[] {
  return FORMATS;
}

/** Resolve by renderer format id (e.g. "drawing", "spreadsheet"). */
export function linkedContentFormatByRendererId(
  rendererId: string,
): GeneratedLinkedContentFormat | undefined {
  return FORMATS.find((row) => row.id === rendererId);
}

/** Resolve by renderer format id or source diagram format id (e.g. "excalidraw"). */
export function linkedContentFormatById(
  id: string,
): GeneratedLinkedContentFormat | undefined {
  return FORMATS.find((row) => row.id === id || row.diagramFormatId === id);
}

/** Any registered linked-content file, case-insensitive, longest extension wins. */
export function linkedContentFormatForFilePath(
  filePath: string,
): GeneratedLinkedContentFormat | undefined {
  const lower = filePath.toLowerCase();
  let best: GeneratedLinkedContentFormat | undefined;
  let bestLength = 0;
  for (const format of FORMATS) {
    for (const extension of format.extensions) {
      if (
        lower.endsWith(extension.toLowerCase()) &&
        extension.length > bestLength
      ) {
        best = format;
        bestLength = extension.length;
      }
    }
  }
  return best;
}

/** Generated extension → custom editor view type projection. */
export function linkedContentFileEditorViewTypes(): Readonly<
  Record<string, string>
> {
  return LINKED_CONTENT_FILE_EDITOR_VIEW_TYPES;
}

/** The custom editor view type for a linked-content path, or null. */
export function linkedContentViewTypeForFilePath(
  filePath: string,
): string | null {
  return linkedContentFormatForFilePath(filePath)?.fileEditor ?? null;
}

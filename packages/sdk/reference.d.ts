/** The caller's trusted workspace context, independent of the URI. */
export type ReferenceBinding = {
  instance: string;
  spaceId: string;
};

export type ContainerReference = ReferenceBinding & { folderId?: string };

export type DocumentRef = ReferenceBinding & {
  version: 1;
  fileId: string;
  revisionId?: string;
  child?: {
    kind: "slide" | "page" | "sheet" | "master" | "layout" | "theme";
    id: string;
  };
  selectors?: Record<string, string>;
};

export type ReferenceErrorCode =
  | "INVALID_REFERENCE"
  | "REFERENCE_INSTANCE_MISMATCH"
  | "REFERENCE_SPACE_MISMATCH"
  | "UNSUPPORTED_REFERENCE";

export class ReferenceError extends Error {
  readonly code: ReferenceErrorCode;
  constructor(code: ReferenceErrorCode);
}

/** Parse and check the workspace binding. An unbound input uses the caller's instance. */
export function parseReference(
  uri: string,
  binding: ReferenceBinding,
): DocumentRef;
/** Return a canonical URI carrying an explicit API base URL. */
export function formatReference(ref: DocumentRef): string;
/** Check child and selector support against the resolved file or revision format. */
export function validateReference(
  ref: DocumentRef,
  format: string | null | undefined,
): void;

/** Containers use the reserved @root and @folder paths. */
export function parseContainerReference(
  uri: string,
  binding: ReferenceBinding,
): ContainerReference;
export function formatContainerReference(ref: ContainerReference): string;

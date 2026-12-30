// Every collection, including logical relationships, preserves member order and identity.
// Parent navigation never turns the target resource into a membership ID.
type Member = {
  kind: string;
  member_id: string;
  ref: string | null | undefined;
  enumerable: boolean;
};
export function memberPage<T extends Member>(
  parent_ref: string | null | undefined,
  subset: string,
  snapshot: string,
  coverage: string,
  items: T[],
  next_cursor: string | null,
) {
  return {
    parent_ref,
    subset,
    snapshot,
    coverage,
    partial: coverage === "partial",
    items: items.map((item) => ({ ...item, parent_ref })),
    next_cursor,
  };
}

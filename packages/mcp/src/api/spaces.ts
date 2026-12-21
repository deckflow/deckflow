import type { ApiClient } from "./client.js";

/** GET /my/spaces 返回项（裸数组，只取所需字段） */
export interface SpaceSummary {
  id: string;
  name?: string;
  type?: string;
  status?: string;
  memberStatus?: string;
}

/**
 * 未显式配置 spaceId 时的自动解析：取 /my/spaces 中第一个 memberStatus=activated 的空间。
 */
export async function resolveActiveSpaceId(client: ApiClient): Promise<string> {
  const spaces = await client.json<SpaceSummary[]>("GET", "/my/spaces");
  if (!Array.isArray(spaces) || spaces.length === 0) {
    throw new Error(
      "No spaces found for this API key. Set DECKFLOW_SPACE_ID (or the X-Space-Id header in HTTP mode) explicitly",
    );
  }
  const active = spaces.find((space) => space.memberStatus === "activated");
  if (!active) {
    throw new Error(
      "No activated space found for this API key (memberStatus=activated). Set DECKFLOW_SPACE_ID (or the X-Space-Id header in HTTP mode) explicitly",
    );
  }
  return active.id;
}

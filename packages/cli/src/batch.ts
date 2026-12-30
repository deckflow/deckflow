import type { Params } from "@deckflow/sdk";
import { continuation } from "./search.js";
import { posix } from "node:path";
import { type Context, CliError, usage, integer } from "./core.js";
import {
  array,
  expired,
  filtered,
  filters,
  localPlan,
  type Picked,
  repeated,
  select,
  selectionOptions,
  snapshot,
  stale,
} from "./fixed.js";
import { t } from "./i18n.mjs";
import { reviewMove, applyMove, reviewTrash, applyTrash } from "./lifecycle.js";
import { reviewMarks, applyMarks, reviewStar, applyStar } from "./marks.js";
import {
  type Add,
  type ObjectRow,
  type Options,
  directory,
  resolveObject,
} from "./runtime.js";
import type { Command } from "commander";

type Step = "tag" | "star" | "move" | "trash";
type Check = {
  approval?: string;
  plan_id: string;
  changed: boolean;
  before?: string[] | boolean;
  create?: string[];
  reuse?: string[];
  impact?: {
    files: number;
    folders: number;
    access: {
      gained: number;
      lost: number;
      upgraded: number;
      downgraded: number;
    };
    access_details?: { coverage: string; hiddenMembers: number };
    requires_confirmation: boolean;
  };
};
type Action = {
  kind: Step;
  state: "pending" | "blocked" | "done" | "failed" | "skipped" | "covered";
  check?: Check;
  reason?: string;
  receipt?: Record<string, unknown>;
};
type Destination = { parentId: string | null; name: string; path: string };
type Target = {
  object: Picked;
  steps: Action[];
  destination?: Destination;
  covered_by?: string;
};
type Plan = {
  batchVersion?: 1;
  targets: Target[];
  tags: string[];
  expires_at?: string;
  selection?: {
    scope: string | null;
    conditions: Options;
    included: number;
    move?: string;
  };
};
const completed = (step: Action) => step.state === "done";
const structural = (kind: Step) => kind === "move" || kind === "trash";
const reason = (error: unknown) => {
  const { status, code } = error as { status?: number; code?: string };
  if (status === 403) return "PERMISSION_DENIED";
  if (status === 404) return "OBJECT_NOT_FOUND";
  if (status === 409) return "VERSION_CONFLICT";
  return code && /^[a-z0-9_]{1,64}$/i.test(code) ? code : "UNAVAILABLE";
};

async function current(ctx: Context, object: Picked) {
  const row = await resolveObject(ctx, "id:" + object.id, object.kind);
  const next = snapshot(row);
  if (
    object.revisionId !== next.revisionId ||
    object.rowVersion !== next.rowVersion ||
    object.parentId !== next.parentId ||
    object.name !== next.name ||
    object.path !== next.path
  )
    stale();
  return row;
}

async function inspect(
  ctx: Context,
  row: ObjectRow,
  target: Target,
  kind: Step,
  tags: string[],
): Promise<{ check: Check; apply: () => Promise<Record<string, unknown>> }> {
  if (kind === "tag") {
    const { review, request } = await reviewMarks(ctx, row, tags);
    return {
      check: {
        plan_id: review.planId,
        changed: review.changed,
        before: review.before,
        create: review.create,
        reuse: review.reuse,
      },
      apply: () => applyMarks(ctx, request, review),
    };
  }
  if (kind === "star") {
    const { review, request } = await reviewStar(ctx, row, true);
    return {
      check: {
        plan_id: review.planId,
        changed: review.changed,
        before: review.before,
      },
      apply: () => applyStar(ctx, request, review),
    };
  }
  const { review, request } =
    kind === "move"
      ? await reviewMove(ctx, row, target.destination!)
      : await reviewTrash(ctx, row);
  return {
    check: {
      plan_id: review.planId,
      changed: review.changed,
      impact: {
        files: review.fileCount,
        folders: review.folderCount,
        access: review.access,
        ...(review.accessDetails
          ? {
              access_details: {
                coverage: review.accessDetails.coverage,
                hiddenMembers: review.accessDetails.hiddenMembers,
              },
            }
          : {}),
        requires_confirmation: review.requiresConfirmation,
      },
    },
    apply: async () => {
      const response =
        kind === "move"
          ? await applyMove(ctx, request, review)
          : await applyTrash(ctx, request, review);
      return {
        plan_id: response.planId,
        target_id: response.targetId,
        entry_id: response.entryId,
        row_version: response.rowVersion,
      };
    },
  };
}

// A tag created on the first target may already exist when the next one is reviewed.
function matches(before: Check | undefined, now: Check, kind: Step) {
  if (!before) return false;
  if (before.plan_id === now.plan_id) return true;
  if (
    kind !== "tag" ||
    !before.create?.length ||
    JSON.stringify(before.before) !== JSON.stringify(now.before)
  )
    return false;
  const names = (v: Check) => [...(v.create ?? []), ...(v.reuse ?? [])].sort();
  return (
    JSON.stringify(names(before)) === JSON.stringify(names(now)) &&
    now.create?.every((name) => before.create!.includes(name))
  );
}

function summary(plan: Plan) {
  const reasons: Record<string, number> = Object.create(null);
  const blocked: Record<string, number> = {};
  const steps: Record<string, number> = {};
  const access = { gained: 0, lost: 0, upgraded: 0, downgraded: 0 };
  const impact = {
    files: 0,
    folders: 0,
    access,
    hidden_member_occurrences: 0,
    restricted_steps: 0,
    unknown_steps: 0,
    requires_confirmation: 0,
  };
  const conflicts = { renamed: 0, blocked: 0 };
  const sample = [];
  for (const { object, steps: actions, destination } of plan.targets) {
    if (destination && destination.name !== object.name) conflicts.renamed++;
    if (sample.length < 3)
      sample.push({ id: object.id, path: object.path, to: destination?.path });
    for (const step of actions) {
      const k = step.kind + "." + step.state;
      steps[k] = (steps[k] ?? 0) + 1;
      if (step.state === "blocked") {
        blocked[step.kind] = (blocked[step.kind] ?? 0) + 1;
        const why = step.reason ?? "UNAVAILABLE";
        reasons[why] = (reasons[why] ?? 0) + 1;
        if (/CONFLICT|EXISTS|PLAN_CHANGED/.test(why)) conflicts.blocked++;
        if (structural(step.kind)) impact.unknown_steps++;
        continue;
      }
      if (step.state !== "pending" || !structural(step.kind)) continue;
      const review = step.check?.impact;
      if (!review) {
        impact.unknown_steps++;
        continue;
      }
      impact.files += review.files;
      impact.folders += review.folders;
      if (review.requires_confirmation) impact.requires_confirmation++;
      for (const key of Object.keys(access) as (keyof typeof access)[])
        access[key] += review.access[key];
      if (!review.access_details) impact.unknown_steps++;
      else {
        if (review.access_details.coverage !== "complete")
          impact.restricted_steps++;
        impact.hidden_member_occurrences += review.access_details.hiddenMembers;
      }
    }
  }
  return {
    summary: true,
    steps,
    blocked,
    reasons,
    impact,
    conflicts,
    sample,
    omitted: plan.targets.length - sample.length,
  };
}

// Approval data binds the saved action to the service review. It is never part
// of the public manifest or the execution receipt.
function publicTarget(target: Target) {
  return {
    ...target,
    steps: target.steps.map((step) => {
      if (!step.check?.approval) return step;
      const check = { ...step.check };
      delete check.approval;
      return { ...step, check };
    }),
  };
}

function preview(plan: Plan, id?: string, brief = false) {
  return {
    dry_run: true,
    ...(id ? { plan_id: id } : {}),
    count: plan.targets.length,
    selection: plan.selection,
    expires_at: plan.expires_at,
    ...(brief
      ? {
          ...summary(plan),
          ...(id ? { details: ["batch", "--details", id, "--json"] } : {}),
        }
      : { items: plan.targets.map(publicTarget) }),
    tags: plan.tags,
    cost: { status: "free" },
    requires_confirmation: true,
    verified: ["selection", "versions", "action_preconditions"],
    unverified: ["authorization_at_execution"],
  };
}

type Pending = { target: Target; step: Action };
const batchPageSize = 50;

function wire({
  target,
  step,
}: Pending): Params<"library.batchReview">["items"][number] {
  const { id, kind, name, path, parentId, rowVersion, revisionId } =
    target.object;
  return {
    id,
    kind: step.kind,
    targetType: kind === "file" ? "file" : "folder",
    name,
    path,
    parentId,
    rowVersion,
    revisionId,
    ...(step.kind === "move" ? { destination: target.destination } : {}),
  };
}

function validateCheck(check: Check, step: Action) {
  if (
    !/^[0-9a-f]{64}$/.test(check.plan_id) ||
    !check.approval ||
    !/^[0-9a-f]{64}$/.test(check.approval) ||
    typeof check.changed !== "boolean" ||
    (step.kind === "star" && typeof check.before !== "boolean") ||
    (step.kind === "tag" &&
      (!Array.isArray(check.before) ||
        !Array.isArray(check.create) ||
        !Array.isArray(check.reuse)))
  )
    stale();
  if (structural(step.kind)) {
    const impact = check.impact;
    if (
      !impact ||
      typeof impact.requires_confirmation !== "boolean" ||
      ![
        impact.files,
        impact.folders,
        impact.access?.gained,
        impact.access?.lost,
        impact.access?.upgraded,
        impact.access?.downgraded,
      ].every((n) => Number.isSafeInteger(n) && n >= 0) ||
      ((impact.access.gained || impact.access.upgraded) &&
        !impact.requires_confirmation)
    )
      stale();
  }
}

function refresh(step: Action, check: Check, target: Target, retry: boolean) {
  if (
    retry &&
    structural(step.kind) &&
    step.check?.plan_id !== check.plan_id &&
    (target.object.kind === "directory" ||
      check.impact?.files !== 1 ||
      check.impact.folders !== 0 ||
      (step.check && step.check.impact?.files !== 1))
  )
    stale();
  step.state = "pending";
  step.check = check;
  delete step.reason;
}

function* pages(plan: Plan) {
  let group: Target[] = [];
  for (const target of plan.targets) {
    if (!target.steps.some((s) => !completed(s) && s.state !== "covered"))
      continue;
    if (
      group.length === batchPageSize ||
      (group.at(-1)?.covered_by && !target.covered_by)
    ) {
      yield group;
      group = [];
    }
    group.push(target);
  }
  if (group.length) yield group;
}

async function reviewPages(ctx: Context, plan: Plan, retry: boolean) {
  const api = await ctx.client();
  const spaceId = await ctx.space();
  for (const group of pages(plan)) {
    const pending = group.flatMap((target) =>
      target.steps
        .filter((step) => !completed(step) && step.state !== "covered")
        .map((step) => ({ target, step })),
    );
    const { rows } = await api("library.batchReview", {
      spaceId,
      tags: plan.tags,
      expiresAt: plan.expires_at!,
      items: pending.map(wire),
    });
    if (!Array.isArray(rows) || rows.length !== pending.length) stale();
    for (const [index, { target, step }] of pending.entries()) {
      const result = rows[index];
      if (
        result?.id !== target.object.id ||
        result.kind !== step.kind ||
        Boolean(result.check) === Boolean(result.reason)
      )
        stale();
      if (result.check) validateCheck(result.check, step);
      try {
        if (!result.check) {
          step.state = "blocked";
          step.reason = result.reason;
          continue;
        }
        refresh(step, result.check, target, retry);
      } catch (error) {
        step.state = "blocked";
        step.reason = reason(error);
      }
    }
  }
}

function validReceipt(
  step: Action,
  target: Target,
  r: Record<string, unknown>,
) {
  if (!step.check?.changed)
    return (
      r.changed === false ||
      (structural(step.kind) &&
        r.plan_id === step.check?.plan_id &&
        r.target_id === target.object.id)
    );
  if (step.kind === "star")
    return r.starred === true && typeof r.changed === "boolean";
  if (step.kind === "tag")
    return Array.isArray(r.tagIds) && typeof r.changed === "boolean";
  return (
    r.plan_id === step.check.plan_id &&
    r.target_id === target.object.id &&
    Number.isSafeInteger(r.row_version) &&
    (step.kind !== "trash" || typeof r.entry_id === "string")
  );
}

async function executePages(
  ctx: Context,
  plan: Plan,
  id: string,
  save: (p: Plan) => Promise<void>,
  failed: Map<string, unknown>,
) {
  const api = await ctx.client();
  const spaceId = await ctx.space();
  for (const group of pages(plan)) {
    if (expired(plan.expires_at)) stale();
    const pending: Pending[] = [];
    for (const target of group) {
      for (const step of target.steps) {
        if (completed(step) || step.state === "covered") continue;
        if (failed.has(target.object.id)) {
          if (step.state !== "blocked") step.state = "skipped";
          continue;
        }
        if (
          step.state === "blocked" ||
          (structural(step.kind) &&
            plan.targets.some(
              (t) =>
                t.covered_by === target.object.id && failed.has(t.object.id),
            ))
        ) {
          if (step.state !== "blocked") {
            step.state = "failed";
            step.reason = "PLAN_CHANGED";
          }
          failed.set(target.object.id, actionError(step));
          continue;
        }
        pending.push({ target, step });
      }
    }
    if (!pending.length) continue;
    const items = pending.map((entry) => {
      const a = wire(entry),
        c = entry.step.check;
      if (!c?.approval) stale();
      return {
        ...a,
        approval: c.approval,
        planId: c.plan_id,
        create: c.create,
        idempotencyKey: [id, a.targetType, a.id, a.kind].join(":"),
      };
    });
    const { rows } = await api("library.batchApply", {
      spaceId,
      tags: plan.tags,
      expiresAt: plan.expires_at!,
      confirmed: true,
      items,
    });
    if (!Array.isArray(rows) || rows.length !== pending.length) stale();
    const rejected = new Set<string>();
    for (const [i, { target, step }] of pending.entries()) {
      const result = rows[i];
      if (
        result?.id !== target.object.id ||
        result.kind !== step.kind ||
        Boolean(result.receipt) === Boolean(result.reason) ||
        (result.reason === "SKIPPED") !== rejected.has(result.id) ||
        (result.receipt && !validReceipt(step, target, result.receipt))
      )
        stale();
      if (result.reason) rejected.add(result.id);
    }
    for (const [i, { target, step }] of pending.entries()) {
      const { reason, receipt } = rows[i];
      if (reason === "SKIPPED") {
        step.state = "skipped";
        delete step.reason;
      } else if (reason) {
        step.state = "failed";
        step.reason = reason;
        failed.set(target.object.id, actionError(step));
      } else {
        step.receipt = receipt;
        step.state = "done";
        delete step.reason;
      }
    }
    await save(plan);
  }
}

function receiptSummary(plan: Plan, id: string, failed: Map<string, unknown>) {
  const reasons: Record<string, number> = Object.create(null);
  const failures = [];
  for (const target of plan.targets) {
    const error = failed.get(target.object.id);
    if (!error) continue;
    const code = reason(error);
    reasons[code] = (reasons[code] ?? 0) + 1;
    if (failures.length < 3) failures.push({ id: target.object.id, code });
  }
  const count = plan.targets.length;
  return {
    batch: true,
    summary: true,
    plan_id: id,
    count,
    completed: count - failed.size,
    remaining: failed.size,
    steps: summary(plan).steps,
    reasons,
    failures,
    details: ["batch", "--details", id, "--limit", "50", "--json"],
    ...(failed.size
      ? { retry: ["batch", "--plan", id, "--summary", "--json"] }
      : {}),
  };
}

async function details(ctx: Context, plan: Plan, id: string, o: Options) {
  const result = {
    ...preview(plan, id),
    workspace_id: await ctx.space(),
    saved_snapshot: true,
    verified: ["local_manifest"],
    unverified: ["current_permissions", "current_versions"],
    expired: expired(plan.expires_at),
  };
  if (o.limit === undefined && o.cursor === undefined) return result;
  const limit = integer(o.limit ?? "50", 1, 100);
  const page = await continuation(ctx, ["batch.details", id, plan], o.cursor);
  if (
    page.offset >= plan.targets.length ||
    (page.cursor && page.cursor !== String(page.offset))
  )
    stale();
  const items = plan.targets
    .slice(page.offset, page.offset + limit)
    .map(publicTarget);
  const next = page.offset + items.length;
  return {
    ...result,
    items,
    offset: page.offset,
    next_cursor: page.next(
      next < plan.targets.length ? String(next) : null,
      items.length,
    ),
  };
}

async function reviewed(
  ctx: Context,
  plan: Plan,
  brief: boolean,
  retry = false,
) {
  const store = await localPlan<Plan>(ctx, "batches");
  const save = plan.targets.length > 0 && !ctx.opts.dryRun;
  plan.expires_at = new Date(Date.now() + 30 * 60 * 1000).toISOString();
  if (plan.batchVersion) await reviewPages(ctx, plan, retry);
  else
    for (const target of plan.targets) {
      const steps = target.steps.filter(
        (step) =>
          !completed(step) && !(target.covered_by && structural(step.kind)),
      );
      if (!steps.length) continue;
      let row: ObjectRow;
      try {
        row = await current(ctx, target.object);
      } catch (error) {
        for (const step of steps) {
          step.state = "blocked";
          step.reason = reason(error);
        }
        continue;
      }
      for (const step of steps) {
        try {
          if (retry && step.kind === "move" && target.destination) {
            const { parentId, name, path } = target.destination;
            const folder = await directory(ctx, "id:" + (parentId ?? "root"));
            if (posix.join(folder.path, name) !== path) stale();
          }
          const { check } = await inspect(
            ctx,
            row,
            target,
            step.kind,
            plan.tags,
          );
          refresh(step, check, target, retry);
        } catch (error) {
          step.state = "blocked";
          step.reason = reason(error);
        }
      }
    }
  if (!save) delete plan.expires_at;
  if (save) await store.save(plan);
  return {
    ...preview(plan, save ? store.id : undefined, brief),
    workspace_id: await ctx.space(),
  };
}

function targetPath(parent: ObjectRow, name: string, used: Set<string>) {
  const ext = posix.extname(name);
  let output = name;
  let i = 2;
  while (used.has(output.normalize("NFC")))
    output = name.slice(0, name.length - ext.length) + " " + String(i++) + ext;
  used.add(output.normalize("NFC"));
  return {
    parentId: parent.id === "root" ? null : parent.id,
    name: output,
    path: posix.join(parent.path, output),
  };
}
async function prepare(
  ctx: Context,
  scope: string | undefined,
  o: Options,
): Promise<Plan> {
  const tags = array(o.tag);
  const kinds: Step[] = [];
  if (tags.length) kinds.push("tag");
  if (o.star) kinds.push("star");
  if (o.move !== undefined) kinds.push("move");
  if (o.trash) kinds.push("trash");
  if (
    !kinds.length ||
    (o.move !== undefined && o.trash) ||
    (!scope && !o.include && !filtered(o))
  )
    throw usage("batch [SCOPE] --tag NAME / --star / --move DIR / --trash");
  let paged = filtered(o);
  const selected = await select(ctx, scope, o, false, (available) => {
    paged &&= available;
  });
  const destination =
    o.move !== undefined ? await directory(ctx, o.move) : undefined;
  const used = new Set<string>();
  const targets: Target[] = [];
  const folders = new Set(
    selected.filter((row) => row.kind === "directory").map((row) => row.id),
  );
  const ancestors = new Map(
    selected
      .filter((row) => row.kind === "directory")
      .map((row) => [row.id, row.parentId]),
  );
  for (const object of selected) {
    let covered_by: string | undefined;
    if ((destination || o.trash) && folders.size) {
      const seen = new Set<string>();
      for (
        let parent = object.parentId;
        parent;
        parent = ancestors.get(parent) ?? null
      ) {
        if (seen.has(parent)) stale();
        seen.add(parent);
        if (folders.has(parent)) covered_by = parent;
        if (!ancestors.has(parent)) {
          const row = await (
            await ctx.client()
          )("folder.detail", { spaceId: await ctx.space(), folderId: parent });
          if (row.id !== parent) stale();
          ancestors.set(parent, row.parentId ?? null);
        }
      }
    }
    const steps: Action[] = kinds.map((kind) => ({
      kind,
      state: covered_by && structural(kind) ? "covered" : "pending",
    }));
    targets.push({
      object,
      steps,
      covered_by,
      ...(destination && !covered_by
        ? { destination: targetPath(destination, object.name, used) }
        : {}),
    });
  }
  targets.sort((a, b) => Number(!!b.covered_by) - Number(!!a.covered_by));
  return {
    targets,
    ...(paged ? { batchVersion: 1 as const } : {}),
    tags,
    selection: {
      scope: scope ?? (filtered(o) ? "/" : null),
      included: array(o.include).length,
      conditions: Object.fromEntries(
        filters.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]),
      ),
      move: o.move,
    },
  };
}

function actionError(step: Action) {
  const why = step.reason ?? "PLAN_CHANGED";
  return new CliError(
    why,
    why === "PERMISSION_DENIED"
      ? t("资源不存在或不可访问")
      : t("批量计划已变化，请重新预检"),
    why === "PERMISSION_DENIED" ? 4 : 6,
  );
}

async function execute(
  ctx: Context,
  plan: Plan,
  id: string,
  save: (p: Plan) => Promise<void>,
  brief: boolean,
) {
  const failed = new Map<string, unknown>();
  let any = false;
  if (plan.batchVersion) {
    await executePages(ctx, plan, id, save, failed);
    any = plan.targets.some((t) => t.steps.some(completed));
  } else
    for (const target of plan.targets) {
      const { object, steps } = target;
      for (const step of steps) {
        if (completed(step)) {
          any = true;
          continue;
        }
        if (step.state === "covered") continue;
        if (failed.has(object.id)) {
          if (step.state !== "blocked") step.state = "skipped";
          continue;
        }
        try {
          if (step.state === "blocked") throw actionError(step);
          if (
            structural(step.kind) &&
            plan.targets.some(
              (t) => t.covered_by === object.id && failed.has(t.object.id),
            )
          )
            stale();
          const row = await current(ctx, object);
          const { check, apply } = await inspect(
            ctx,
            row,
            target,
            step.kind,
            plan.tags,
          );
          if (!matches(step.check, check, step.kind)) stale();
          step.receipt = check.changed ? await apply() : { changed: false };
          step.state = "done";
          delete step.reason;
          any = true;
          await save(plan);
        } catch (error) {
          if (step.state !== "blocked" && !completed(step))
            step.state = "failed";
          step.reason = reason(error);
          failed.set(object.id, error);
        }
      }
    }
  const byId = new Map(plan.targets.map((t) => [t.object.id, t]));
  for (const target of plan.targets) {
    if (!target.covered_by) continue;
    const parent = byId.get(target.covered_by);
    const step = target.steps.at(-1)!;
    if (!parent || !completed(parent.steps.at(-1)!)) {
      failed.set(
        target.object.id,
        failed.get(target.object.id) ??
          failed.get(target.covered_by) ??
          actionError(step),
      );
      continue;
    }
    step.state = "done";
    step.receipt = { covered_by: target.covered_by };
  }
  await save(plan);
  const results = plan.targets.map((target) => {
    const { object, covered_by } = target;
    const owner = covered_by ? byId.get(covered_by)! : target;
    const final = owner.steps.at(-1)!;
    const applied = structural(final.kind) && completed(final);
    const path = applied
      ? owner.destination
        ? owner.destination.path + object.path.slice(owner.object.path.length)
        : null
      : object.path;
    const error = failed.get(object.id);
    return {
      ...publicTarget(target),
      current_path: path,
      ...(error ? { ok: false, error } : { ok: true }),
    };
  });
  return {
    batch: true,
    baseSucceeded: any,
    ...(brief ? { receiptSummary: receiptSummary(plan, id, failed) } : {}),
    plan_id: id,
    count: results.length,
    results,
  };
}

export function registerBatch(root: Command, add: Add) {
  add(
    root,
    "batch [scope]",
    t("预检或执行一组固定对象上的操作"),
    async (ctx, [scope], o) => {
      if (
        o.receipt !== undefined &&
        (!["summary", "full"].includes(o.receipt) ||
          o.plan === undefined ||
          !ctx.opts.yes ||
          ctx.opts.dryRun)
      )
        throw usage("batch --plan ID --yes --receipt full|summary");
      if (
        (o.limit !== undefined || o.cursor !== undefined) &&
        (o.details === undefined || !ctx.opts.json)
      )
        throw usage("batch --details ID --limit N --json");
      await ctx.bindReadContext();
      if (o.summary && ctx.opts.yes && !ctx.opts.dryRun)
        throw usage("batch --summary");
      if (o.plan !== undefined || o.details !== undefined) {
        if (
          (o.details !== undefined &&
            (o.plan !== undefined || ctx.opts.yes || o.summary)) ||
          scope !== undefined ||
          filtered(o) ||
          o.include !== undefined ||
          o.tag !== undefined ||
          o.star ||
          o.move !== undefined ||
          o.trash
        )
          throw usage("batch --plan ID [--yes]");
        const store = await localPlan<Plan>(
          ctx,
          "batches",
          o.plan ?? o.details,
        );
        if (o.details !== undefined)
          return store.run((plan) => details(ctx, plan, store.id, o));
        if (ctx.opts.dryRun || !ctx.opts.yes)
          return store.run((plan) => reviewed(ctx, plan, !!o.summary, true));
        return store.run((plan) => {
          if (expired(plan.expires_at)) stale();
          return execute(
            ctx,
            plan,
            store.id,
            store.save,
            o.receipt === "summary",
          );
        });
      }
      if (ctx.opts.yes && !ctx.opts.dryRun)
        throw usage(t("必须先预检并指定批量计划 ID"));
      return reviewed(ctx, await prepare(ctx, scope, o), !!o.summary);
    },
    (c) =>
      selectionOptions(c)
        .option(
          "--summary",
          t("仅预检摘要，显示冲突、阻塞、权限影响及到期时间"),
        )
        .option(
          "--receipt <format>",
          t("执行回执为 full 或 summary，默认 full"),
        )
        .option("--limit <n>", t("每次返回 1 至 100 项，需配合 --json"))
        .option("--cursor <token>", t("继续游标"))
        .option("--details <id>", t("只读本机保存的完整清单，不重新选择或执行"))
        .option("--plan <id>", t("使用已预检清单，确认执行时加 --yes"))
        .option("--tag <name>", t("给所选对象加标签，可重复"), repeated)
        .option("--star", t("给所选对象标星"))
        .option("--move <directory>", t("将所选对象移入指定目录"))
        .option("--trash", t("将所选对象移入废纸篓")),
  );
}

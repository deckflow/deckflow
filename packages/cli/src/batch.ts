import { posix } from "node:path";
import { type Context, CliError, usage } from "./core.js";
import {
  array,
  filtered,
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
  plan_id: string;
  changed: boolean;
  before?: string[] | boolean;
  create?: string[];
  reuse?: string[];
  impact?: {
    files: number;
    folders: number;
    access: unknown;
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
type Plan = { targets: Target[]; tags: string[] };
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

async function reviewed(ctx: Context, plan: Plan, retry = false) {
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
        const { check } = await inspect(ctx, row, target, step.kind, plan.tags);
        if (
          retry &&
          structural(step.kind) &&
          step.check?.plan_id !== check.plan_id &&
          (row.kind === "directory" ||
            check.impact?.files !== 1 ||
            check.impact.folders !== 0 ||
            (step.check && step.check.impact?.files !== 1))
        )
          stale();
        step.state = "pending";
        step.check = check;
        delete step.reason;
      } catch (error) {
        step.state = "blocked";
        step.reason = reason(error);
      }
    }
  }
  const store = await localPlan<Plan>(ctx, "batches");
  if (plan.targets.length) await store.save(plan);
  return {
    dry_run: true,
    ...(!ctx.opts.dryRun && plan.targets.length ? { plan_id: store.id } : {}),
    workspace_id: await ctx.space(),
    count: plan.targets.length,
    items: plan.targets,
    tags: plan.tags,
    cost: { status: "free" },
    requires_confirmation: true,
    verified: ["selection", "versions", "action_preconditions"],
    unverified: ["authorization_at_execution"],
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
  const selected = await select(ctx, scope, o);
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
  return { targets, tags };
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
) {
  const failed = new Map<string, unknown>();
  let any = false;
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
        if (step.state !== "blocked" && !completed(step)) step.state = "failed";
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
      ...target,
      current_path: path,
      ...(error ? { ok: false, error } : { ok: true }),
    };
  });
  return {
    batch: true,
    baseSucceeded: any,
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
      await ctx.bindReadContext();
      if (o.plan !== undefined) {
        if (
          scope !== undefined ||
          filtered(o) ||
          o.include !== undefined ||
          o.tag !== undefined ||
          o.star ||
          o.move !== undefined ||
          o.trash
        )
          throw usage("batch --plan ID [--yes]");
        const store = await localPlan<Plan>(ctx, "batches", o.plan);
        if (ctx.opts.dryRun || !ctx.opts.yes)
          return store.run((plan) => reviewed(ctx, plan, true));
        return store.run((plan) => execute(ctx, plan, store.id, store.save));
      }
      if (ctx.opts.yes && !ctx.opts.dryRun)
        throw usage(t("必须先预检并指定批量计划 ID"));
      return reviewed(ctx, await prepare(ctx, scope, o));
    },
    (c) =>
      selectionOptions(c)
        .option("--plan <id>", t("使用已预检清单，确认执行时加 --yes"))
        .option("--tag <name>", t("给所选对象加标签，可重复"), repeated)
        .option("--star", t("给所选对象标星"))
        .option("--move <directory>", t("将所选对象移入指定目录"))
        .option("--trash", t("将所选对象移入废纸篓")),
  );
}

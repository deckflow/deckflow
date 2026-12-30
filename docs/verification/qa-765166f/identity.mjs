// node identity.mjs /absolute/path/to/installed/cli.js > identity.json
// Temporary synthetic accounts and a two-workspace loopback HTTP server only.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawn } from "node:child_process";
const bin = resolve(process.argv[2]);
const home = mkdtempSync(join(tmpdir(), "qa-identity-"));
const events = [],
  rows = [],
  spaces = { alpha: "Primary", beta: "Alternative" };
let login = { user: "A", preferred: "alpha" },
  resigned = false,
  disabled = false;
const server = createServer(async (req, res) => {
  let raw = "";
  for await (const c of req) raw += c;
  const u = new URL(req.url, "http://127.0.0.1"),
    p = u.pathname,
    body = raw ? JSON.parse(raw) : {};
  const detail = (o, status = 200) =>
    res
      .writeHead(status, { "content-type": "application/json" })
      .end(JSON.stringify(o));
  const user = req.headers.authorization?.split("_")[1];
  events.push(req.method + " " + p);
  if (p === "/api/cli/authorizations") {
    const cb = new URL(body.redirectUri);
    assert.equal(cb.hostname, "127.0.0.1");
    assert.equal(cb.pathname, "/callback");
    cb.searchParams.set("state", body.state);
    detail({
      deviceCode: "d".repeat(43),
      userCode: "ABC123",
      verificationPath: "/cli/authorize",
      expiresIn: 8,
      interval: 1,
    });
    const call = await fetch(cb, { redirect: "error" });
    assert.equal(call.status, 200);
    await call.text();
    return;
  }
  if (p === "/api/cli/authorizations/exchange") {
    return detail({
      status: "redeemed",
      mode: "token",
      credential: "cli_" + login.user + "_test",
      userId: login.user,
      expiredAt: null,
      ...(login.legacy ? {} : { preferredSpaceId: login.preferred }),
    });
  }
  if (p === "/api/user")
    return detail({
      id: user,
      name: "User " + user,
      preferredSpaceId: login.preferred,
    });
  if (p === "/api/my/spaces")
    return detail(Object.entries(spaces).map(([id, name]) => ({ id, name })));
  if (p === "/api/auth") return detail({ expiredAt: null });
  const sp = p.split("/")[3];
  if (spaces[sp] && p.startsWith("/api/spaces/")) {
    if (resigned && sp === "alpha") return detail({ code: "FORBIDDEN" }, 403);
    if (disabled === "404" && sp === "beta")
      return detail({ code: "NOT_FOUND" }, 404);
    if (p.endsWith("/name") && req.method === "PUT") {
      if (!body.name.trim() || body.name.length > 64)
        return detail({ code: "INVALID_PARAMETER" }, 400);
      spaces[sp] = body.name;
      return detail({ id: sp, name: spaces[sp] });
    }
    if (p.endsWith("/discovery"))
      return detail({
        sortBy: "name",
        snapshot: "s",
        items: [],
        nextCursor: null,
      });
    if (p.endsWith("/files") || p.endsWith("/folders"))
      return detail({ rows: [], count: 0 });
    return detail({
      id: sp,
      name: spaces[sp],
      status: disabled && sp === "beta" ? "disabled" : "enabled",
      memberStatus: "activated",
    });
  }
  return detail({ code: "NOT_FOUND" }, 404);
});
const run = async (label, args, env = {}, input = "") => {
  const names = JSON.stringify(spaces);
  events.length = 0;
  const result = await new Promise((yes, no) => {
    const child = spawn(
      process.execPath,
      [bin, ...args, "--no-input", "--json"],
      {
        cwd: home,
        timeout: 15000,
        env: {
          HOME: home,
          USERPROFILE: home,
          XDG_CONFIG_HOME: home,
          PATH: process.env.PATH,
          DECKFLOW_LANG: "zh",
          DECKFLOW_API_URL: base + "/api",
          DECKFLOW_WEB_URL: base,
          ...env,
        },
      },
    );
    let stdout = "",
      stderr = "";
    child.stdout.on("data", (s) => (stdout += s));
    child.stderr.on("data", (s) => (stderr += s));
    child.stdin.end(input);
    child.on("error", no);
    child.on("close", (status) => yes({ stdout, stderr, status }));
  });
  const doc = JSON.parse(result.stdout),
    d = doc.data || {};
  assert(!/cli_[ABC]_test/.test(result.stdout + result.stderr));
  rows.push({
    label,
    args: args.map((v, i) => (args[i - 1] === "--plan" ? "[preflight]" : v)),
    envKeys: Object.keys(env),
    exit: result.status,
    ok: doc.ok,
    code: doc.error?.code,
    meta: doc.meta.workspace_id ?? null,
    workspace: d.workspace_id,
    account: d.account?.id || d.user?.id,
    value: d.value,
    target: d.target?.workspace_id || d.id,
    name: d.name,
    verified: d.verified,
    omitted: d.unverified,
    removed: d.localCredentialRemoved,
    environmentActive: d.environmentTokenActive,
    request: [...events],
    updated: names !== JSON.stringify(spaces) ? { ...spaces } : undefined,
  });
  return d;
};
await new Promise((yes, no) =>
  server.once("error", no).listen(0, "127.0.0.1", yes),
);
const base = "http://127.0.0.1:" + server.address().port;
try {
  const auth = ["auth", "login", "--no-browser"],
    get = ["config", "get", "space"],
    list = ["ls", "/"];
  await run("unconfigured", list);
  await run("login-exchange", auth);
  await run("saved-A", get);
  login = { user: "B", preferred: "beta", legacy: true };
  await run("login-old-server", auth);
  await run("saved-B", get);
  await run("switch-preview", ["auth", "switch", "--user", "A", "--dry-run"]);
  await run("switch-unchanged", get);
  await run("switch-A", ["auth", "switch", "--user", "A"]);
  await run("fallback-A", list);
  await run("override-env", list, { DECKFLOW_WORKSPACE: "beta" });
  await run("override-flag", ["--ws", "alpha", ...list], {
    DECKFLOW_WORKSPACE: "beta",
  });
  await run("original-saved", get);
  await run("env-owner", list, { DECKFLOW_TOKEN: "cli_C_test" });
  resigned = true;
  await run("revoked-list", list);
  await run("revoked-mkdir", ["mkdir", "/Demo"]);
  resigned = false;
  login = { user: "A", preferred: null };
  await run("login-null", auth);
  await run("saved-null", get);
  await run("positional-members", ["--ws", "alpha", "ws", "members", "beta"]);
  await run("positional-rm", [
    "--ws",
    "alpha",
    "ws",
    "rm",
    "beta",
    "--dry-run",
  ]);
  await run("positional-info", ["--ws", "alpha", "ws", "info", "beta"]);
  await run("positional-preview", [
    "--ws",
    "alpha",
    "ws",
    "edit",
    "beta",
    "--name",
    "Renamed",
    "--dry-run",
  ]);
  await run("positional-edit", [
    "--ws",
    "alpha",
    "ws",
    "edit",
    "beta",
    "--name",
    "Renamed",
  ]);
  await run("verify-edited", ["ws", "info", "beta"]);
  await run("positional-use", ["--ws", "alpha", "ws", "use", "beta"]);
  await run("saved-after-use", get);
  await run("next-default", list);
  await run("navigate-via-env", ["ws", "use", "alpha"], {
    DECKFLOW_WORKSPACE: "beta",
  });
  await run("next-via-env", list, { DECKFLOW_WORKSPACE: "beta" });
  await run("config-via-env", get, { DECKFLOW_WORKSPACE: "beta" });
  await run(
    "mismatch-env",
    ["--ws", "alpha", "ws", "edit", "--name", "Primary"],
    { DECKFLOW_WORKSPACE: "beta" },
  );
  const preview = await run("explicit-alpha-plan", [
    "ws",
    "edit",
    "alpha",
    "--name",
    "After",
    "--dry-run",
  ]);
  await run("wrong-plan", [
    "--ws",
    "alpha",
    "ws",
    "edit",
    "beta",
    "--name",
    "After",
    "--plan",
    preview.action_id,
  ]);
  await run("positional-edit-trailing", [
    "ws",
    "edit",
    "beta",
    "--name",
    "Trailing",
    "--ws",
    "alpha",
  ]);
  await run("verify-trailing", ["ws", "info", "beta"]);
  for (const [k, name] of [
    ["blank", "   "],
    ["oversize", "A".repeat(65)],
  ]) {
    await run(k + "-preview", [
      "ws",
      "edit",
      "alpha",
      "--name",
      name,
      "--dry-run",
    ]);
    await run(k + "-actual", ["ws", "edit", "alpha", "--name", name]);
  }
  await run("saved-before-disabled", get);
  disabled = "404";
  await run("disabled-404-use", ["ws", "use", "beta"]);
  await run("disabled-404-config", ["config", "set", "space", "beta"]);
  await run("saved-after-404", get);
  disabled = true;
  await run("disabled-use", ["ws", "use", "beta"]);
  await run("saved-after-disabled", get);
  await run("next-disabled", list);
  await run("restore-active", ["ws", "use", "alpha"]);
  await run("disabled-config", ["config", "set", "space", "beta"]);
  await run("next-config-disabled", list);
  await run("disabled-explicit", ["ls", "/", "--ws", "beta"]);
  await run("env-revoke-preview", ["auth", "logout", "--revoke", "--dry-run"], {
    DECKFLOW_TOKEN: "cli_C_test",
  });
  await run("env-revoke", ["auth", "logout", "--revoke"], {
    DECKFLOW_TOKEN: "cli_C_test",
  });
  await run("env-logout-preview", ["auth", "logout", "--dry-run"], {
    DECKFLOW_TOKEN: "cli_C_test",
  });
  await run("env-logout", ["auth", "logout"], { DECKFLOW_TOKEN: "cli_C_test" });
  await run("after-env-logout", list);
  console.log(JSON.stringify(rows, null, 2));
} finally {
  server.closeAllConnections();
  server.close();
  rmSync(home, { force: true, recursive: true });
}

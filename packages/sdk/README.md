# DeckFlow SDK

**English** · [简体中文](https://github.com/deckflow/deckflow/blob/main/packages/sdk/README-zh-CN.md)

Browse files in a DeckFlow workspace, upload a document or keep a view in sync with server-sent events. Use this client in Node.js or a browser. For a terminal workflow, see the [DeckFlow CLI](https://github.com/deckflow/deckflow#quick-start).

[API reference](https://developers.deckflow.com/api) · [SDK guide](https://developers.deckflow.com/sdk/deckflow/installation) · [Workspace guide and skills](https://github.com/deckflow/deckflow) · [Quick start](#quick-start) · [npm releases](https://www.npmjs.com/package/@deckflow/sdk?activeTab=versions)

Requests go to the workspace service. A file upload sends its contents to remote storage. Use a read-only credential for listing files. Processing jobs may incur charges.

`@deckflow/sdk` is a JavaScript and TypeScript client for the DeckFlow workspace API. It generates method names, parameters, and return types from the API contracts. It supports both ESM and CommonJS and has no runtime dependencies.

[Report an issue](https://github.com/deckflow/deckflow/issues/new) · [Browse issues](https://github.com/deckflow/deckflow/issues)

## Installation

```sh
npm install @deckflow/sdk
```

Use Node.js 22.12.0 or later. In a browser, you need `fetch` support. For cross-origin requests, the server must allow your application's origin.

If your npm configuration routes the `@deckflow` scope to GitHub Packages, you can select the public npm registry for this installation.

```sh
npm install @deckflow/sdk --@deckflow:registry=https://registry.npmjs.org/
```

## Upgrading from 0.5.x to 0.6

Run your TypeScript checks again and confirm your workspace service supports the methods you use. The full contract is now `DeckflowApi`. The old name `DeckbaseApi` remains an alias.

- In `accessGrant.add` results, `userId` can be `null`. Check `subjectRole` and handle the new `role: "none"` value.
- In `space.detail` results, `ownerName`, `usage` and `memberSeatsUsed` can be absent. Check for these fields before displaying or calculating usage.
- Import `@deckflow/sdk/reference` from the same package to parse document references offline.

## Quick start

This example lists files in a space. Replace the example URL with your API base URL, including any path prefix. Pass a session token or API key without the `Bearer` prefix. The client adds it automatically. Keep long-lived API keys out of browser code.

```ts
import { createClient, type Params, type Result } from "@deckflow/sdk";

export async function listFiles(credential: string, spaceId: string) {
  const client = createClient("https://api.example.com", credential);
  const params: Params<"file.list"> = { spaceId, _maxResults: 20 };
  const page: Result<"file.list"> = await client.call("file.list", params);

  console.log(`Total files: ${page.count}`);
  for (const file of page.rows) console.log(file.id, file.name);
  return page;
}
```

A successful request returns `count` and `rows`. An empty list is valid. If a call fails, check the HTTP status before retrying. For example, request read access after a 403.

```ts
try {
  await listFiles(credential, spaceId);
} catch (error) {
  if (error instanceof Error && 'status' in error && error.status === 403) {
    console.error('Check access to the selected workspace.');
  } else {
    throw error;
  }
}
```

`call` infers the parameter and return types from the method name. Use `Method`, `Params<M>`, and `Result<M>` to type your own wrappers, or inspect `DeckflowApi` for the full API contract. Date and time fields arrive as JSON strings.

## Workspace references

Use `@deckflow/sdk/reference` to parse a link in the caller's trusted workspace. The instance includes the API path prefix. Read the selected revision's format from the service before validating the selection.

```ts
import { formatReference, parseReference, validateReference } from "@deckflow/sdk/reference";

const binding = { instance: "https://api.example.com/api", spaceId: "ws_123" };
const ref = parseReference("deckflow://ws_123/doc_456/rev_7/slide/18#table=2&cell=B3", binding);
validateReference(ref, "pptx");
console.log(formatReference(ref));
```

Every formatted link binds the instance explicitly. An input without `?instance=` uses the supplied binding. Both forms require a matching space. These helpers run offline. The service still checks access, revision availability and the actual selection bounds.

Any file can be referenced, including a ZIP archive or a file with no extension. A supported format can expose one child, such as `/sheet/Revenue#cell=B3:C4`. Pages, lines, tables and charts use one-based numbers. Use `parseContainerReference` and `formatContainerReference` for `/@root` and `/@folder/f123`. Only `/@root` represents the whole space.

The package exports the [v1 schema](https://github.com/deckflow/deckflow/blob/main/packages/sdk/reference.schema.json) and [test cases](https://github.com/deckflow/deckflow/blob/main/packages/sdk/reference.examples.json) as `@deckflow/sdk/reference.schema.json` and `@deckflow/sdk/reference.examples.json`. See the [CLI reference guide](https://github.com/deckflow/deckflow/blob/main/docs/references.en.md) for supported commands.

## Read a saved parse

Use the file and revision from an authorized hit. The service checks access on every page.

```ts
const page = await client.call('revision.parsed', {
  spaceId: 'ws_123', fileId: 'doc_456', revisionId: 'rev_7',
  representation: 'body', page: 18,
});
console.log(page.status, page.source, page.coverage, page.missing);
```

Set `dryRun: true` to receive coverage without text. Use `representation: 'outline'` for saved headings. Other selectors include `pages`, `sheet` with `range`, `at` or `start` with `end` in seconds. Read `items` with `limit` from 1 to 100. Pass `nextCursor` as `cursor` for the same selection and check `snapshot`. An empty selection and missing data have distinct statuses. The call starts no processing.

## Requests and errors

- Pass a `fetch`-compatible function as the third argument to `createClient` to override the global `fetch`.
- Use `client.call(method, params, { headers, signal, credentials })` to set request headers, cancel a request, or control when the browser sends cookies.
- For HTTP errors, the SDK throws an error with `status` and `message`. The error also includes `code` and `data` when the server provides them.

## Uploads and real-time events

- Use `uploadAvatar` with `space.setAvatar` or `spaceUser.setAvatar` for avatars. Use `uploadTool` with `tool.create` or `tool.batch` for tool inputs. Both helpers accept `Blob` and `File` objects and build multipart requests automatically.
- For regular files, start an upload session to get a signed URL. Upload the file directly to object storage. Once the upload passes verification, pass the `uploadId` to `file.add`.
- Call `client.subscribeEvents({ signal, onEvent, onState })` to receive server-sent events from `/events`. The client reconnects automatically after a disconnect. Reload the current data on `ready` or `resync`, and refresh affected resources on `invalidate`. To unsubscribe, call `abort()` on the controller that supplied the signal.

## Feedback

Use [GitHub Issues](https://github.com/deckflow/deckflow/issues) to report bugs or request features. For bugs, include the SDK version, runtime environment, a minimal reproduction, and the expected and actual results. Remove tokens, API keys, signed URLs, and private file contents before posting.

## Direct members and discovery

The CLI uses `ls` to enumerate an object’s direct members. Inspect `file.capabilities` for declared subsets, use `file.discover` for filtered resources, `revision.members` for saved document structure, and `fileLink.list` with `direction=sources` for visible references. Keep pagination bound to the original account, parent, revision and conditions.

## License

[MIT License](https://github.com/deckflow/deckflow/blob/main/LICENSE)

import { describe, expect, it } from "vitest";

import { SseParser, sseEvents } from "../../src/api/sse.js";

describe("SseParser", () => {
  it("解析完整事件", () => {
    const parser = new SseParser();
    const events = parser.push('data: {"a":1}\n\ndata: {"b":2}\n\n');
    expect(events.map((e) => e.data)).toEqual(['{"a":1}', '{"b":2}']);
  });

  it("处理分包（半个事件跨 chunk）", () => {
    const parser = new SseParser();
    expect(parser.push('data: {"a"')).toEqual([]);
    expect(parser.push(":1}\n")).toEqual([]);
    const events = parser.push("\n");
    expect(events).toHaveLength(1);
    expect(events[0].data).toBe('{"a":1}');
  });

  it("兼容 \\r\\n 分隔与多 data 行", () => {
    const parser = new SseParser();
    const events = parser.push("data: line1\r\ndata: line2\r\n\r\n");
    expect(events[0].data).toBe("line1\nline2");
  });

  it("忽略注释与非 data 字段", () => {
    const parser = new SseParser();
    const events = parser.push(": keepalive\n\nevent: foo\ndata: x\n\n");
    expect(events).toHaveLength(1);
    expect(events[0].data).toBe("x");
  });
});

describe("sseEvents", () => {
  it("从 Response 流式产出事件", async () => {
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        const enc = new TextEncoder();
        controller.enqueue(enc.encode('data: {"status":"running"}\n\n'));
        controller.enqueue(enc.encode('data: {"status":"comp'));
        controller.enqueue(enc.encode('leted"}\n\n'));
        controller.close();
      },
    });
    const res = new Response(stream, { headers: { "content-type": "text/event-stream" } });
    const seen: string[] = [];
    for await (const event of sseEvents(res)) seen.push(event.data);
    expect(seen).toEqual(['{"status":"running"}', '{"status":"completed"}']);
  });
});

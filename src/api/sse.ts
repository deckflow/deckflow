/**
 * 极简 SSE 解析器：把 Response 流增量解析为逐条事件。
 * 上游 ttask.detail 的 SSE 每条形如 `data: <JSON>\n\n`。
 */

export interface SseEvent {
  data: string;
}

/** 增量喂入文本块，产出完整事件（处理分包/粘包） */
export class SseParser {
  private buffer = "";

  push(chunk: string): SseEvent[] {
    this.buffer += chunk;
    const events: SseEvent[] = [];
    // 事件以空行分隔；兼容 \r\n
    for (;;) {
      const match = this.buffer.match(/\r?\n\r?\n/);
      if (!match || match.index === undefined) break;
      const block = this.buffer.slice(0, match.index);
      this.buffer = this.buffer.slice(match.index + match[0].length);
      const dataLines = block
        .split(/\r?\n/)
        .filter((line) => line.startsWith("data:"))
        .map((line) => line.slice(5).trimStart());
      if (dataLines.length) events.push({ data: dataLines.join("\n") });
    }
    return events;
  }
}

/** 把 SSE Response 转为异步事件流；调用方 abort signal 可随时终止 */
export async function* sseEvents(res: Response): AsyncGenerator<SseEvent> {
  if (!res.body) return;
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  const parser = new SseParser();
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      for (const event of parser.push(decoder.decode(value, { stream: true }))) yield event;
    }
  } finally {
    reader.releaseLock();
  }
}

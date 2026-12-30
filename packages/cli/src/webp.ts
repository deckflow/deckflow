import decoder from "@jsquash/webp/codec/dec/webp_dec.js";
import wasmBinary from "@jsquash/webp/codec/dec/webp_dec.wasm";

// Imported only after the download and dimension checks. Share the decoder
// across the pages of a batch, without retaining the decoded frames.
const ready = decoder({ noInitialRun: true, ...{ wasmBinary } });

export async function decodePreview(bytes: Buffer) {
  const codec = await ready;
  try {
    return codec.decode(new Uint8Array(bytes));
  } catch {
    return null;
  }
}

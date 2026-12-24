// The WASI SDK's clang writes its version into every grammar it compiles
// (the WebAssembly "producers" section). The macOS and Linux SDKs write
// "21.1.4-wasi-sdk"; the Windows SDK writes "21.1.4".
const SUFFIX = "-wasi-sdk";
const BARE_VERSION = /(\x05clang)([\s\S])(\d+\.\d+\.\d+)(?= \()/;

/** An unsigned LEB128 number at `offset`, and the offset after it. */
function readNumber(bytes, offset) {
  let value = 0, shift = 0, byte;
  do {
    byte = bytes[offset++];
    value += (byte & 0x7f) * 2 ** shift;
    shift += 7;
  } while (byte & 0x80);

  return { value, next: offset };
}

/** `value` as unsigned LEB128 bytes. */
function writeNumber(value) {
  const bytes = [];
  while (value > 0x7f) {
    bytes.push((value & 0x7f) | 0x80);
    value >>>= 7;
  }

  return Buffer.from([...bytes, value]);
}

/** The grammar with the SDK's name in its compiler label, so every platform gives the same bytes. */
export function withSdkLabel(wasm) {
  const parts = [wasm.subarray(0, 8)];
  for (let start = 8; start < wasm.length;) {
    const { value: size, next: bodyStart } = readNumber(wasm, start + 1);
    const end = bodyStart + size;
    const body = wasm.toString("latin1", bodyStart, end);
    const isProducers = wasm[start] === 0 && body.startsWith("\x09producers");

    if (isProducers && BARE_VERSION.test(body)) {
      const labeled = body.replace(BARE_VERSION, (_, name, length, version) =>
        name + String.fromCharCode(length.charCodeAt(0) + SUFFIX.length) + version + SUFFIX);
      parts.push(wasm.subarray(start, start + 1), writeNumber(labeled.length), Buffer.from(labeled, "latin1"));
    } else {
      parts.push(wasm.subarray(start, end));
    }

    start = end;
  }

  return Buffer.concat(parts);
}

import { ConsoleStdout, File, OpenFile, WASI } from "../../lab-runtime/wasi/index.js";

const outputLimit = 64 * 1024;
const outputExceeded = new Error("Output limit exceeded");

self.onmessage = async ({ data: { artifact, stdin } }) => {
  let remaining = outputLimit;
  const out = new TextDecoder();
  const err = new TextDecoder();
  let stdout = "";
  let stderr = "";

  function write(bytes, decoder, append) {
    const accepted = bytes.subarray(0, remaining);
    append(decoder.decode(accepted, { stream: true }));
    remaining -= accepted.byteLength;
    if (accepted.byteLength !== bytes.byteLength) throw outputExceeded;
  }

  const wasi = new WASI([], [], [
    new OpenFile(new File(new TextEncoder().encode(stdin), { readonly: true })),
    new ConsoleStdout(bytes => write(bytes, out, text => { stdout += text; })),
    new ConsoleStdout(bytes => write(bytes, err, text => { stderr += text; })),
  ]);

  let status = "ok";
  let diagnostics = "";
  try {
    const instance = await WebAssembly.instantiate(artifact, { wasi_snapshot_preview1: wasi.wasiImport });
    const exitCode = wasi.start(instance);
    if (exitCode !== 0) {
      status = "runtime-error";
      diagnostics = `退出码 ${exitCode}`;
    }
  } catch (error) {
    status = error === outputExceeded ? "output-limit" : "runtime-error";
    diagnostics = error.message;
  }
  self.postMessage({ result: {
    status, diagnostics, stdout: stdout + out.decode(), stderr: stderr + err.decode(),
  } });
};

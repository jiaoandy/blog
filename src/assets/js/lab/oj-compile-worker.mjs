const fetchAsset = self.fetch.bind(self);
const compressed = new Map([
  ["llvm.core.wasm", "application/wasm"],
  ["llvm-resources.tar", "application/x-tar"],
]);
let toolchain;

async function loadCompiler(url) {
  // The pinned YoWASP loader resolves these files relative to its own module.
  const directory = new URL(".", url).href;
  self.fetch = async (input, options) => {
    const original = new URL(input.url ?? input, self.location.href);
    const type = compressed.get(original.href.slice(directory.length));
    if (!original.href.startsWith(directory) || !type) return fetchAsset(input, options);

    const response = await fetchAsset(`${original.href}.gz`, options);
    if (!response.ok || !response.body) throw new Error(`Compiler asset HTTP ${response.status}`);
    return new Response(response.body.pipeThrough(new DecompressionStream("gzip")), {
      headers: { "Content-Type": type },
    });
  };
  return import(url);
}

self.onmessage = async ({ data: { compilerUrl, language, source } }) => {
  try {
    if (!toolchain) {
      self.postMessage({ state: "loading" });
      const compiler = await loadCompiler(compilerUrl);
      await compiler.runLLVM(["size", "--version"], {}, { stdout() {}, stderr() {} });
      toolchain = compiler;
    }
  } catch (error) {
    self.postMessage({ result: { status: "load-error", diagnostics: error.message } });
    return;
  }

  const cpp = language === "cpp";
  const filename = cpp ? "main.cpp" : "main.c";
  const argumentsList = [
    cpp ? "clang++" : "clang",
    cpp ? "-std=c++17" : "-std=c17",
    "-O2", "-fno-color-diagnostics", "-Wl,--max-memory=67108864",
    ...(cpp ? ["-fno-exceptions"] : []),
    filename, "-o", "main.wasm",
  ];
  const decoder = new TextDecoder();
  let diagnostics = "";
  const capture = bytes => {
    const text = bytes ? decoder.decode(bytes, { stream: true }) : decoder.decode();
    if (diagnostics.length < 32000) diagnostics = (diagnostics + text).slice(0, 32000);
  };

  self.postMessage({ state: "compiling" });
  try {
    const files = await toolchain.runClang(argumentsList, { [filename]: source }, {
      stdout: capture,
      stderr: capture,
    });
    const artifact = await WebAssembly.compile(files["main.wasm"]);
    self.postMessage({ result: { status: "compiled", artifact, diagnostics } });
  } catch (error) {
    self.postMessage({ result: { status: "compile-error", diagnostics: diagnostics || error.message } });
  }
};

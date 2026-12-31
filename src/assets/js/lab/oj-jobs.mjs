const loadTimeout = 120_000;
const compileTimeout = 30_000;
const caseTimeout = 2500;

function request(worker, data, signal, timeout, onState) {
  return new Promise((resolve, reject) => {
    let deadline;
    function finish(callback, value) {
      clearTimeout(deadline);
      worker.removeEventListener("message", receive);
      worker.removeEventListener("error", fail);
      worker.removeEventListener("messageerror", fail);
      signal.removeEventListener("abort", abort);
      callback(value);
    }
    function startTimer(duration) {
      clearTimeout(deadline);
      deadline = setTimeout(() => finish(reject, new DOMException("Worker timeout", "TimeoutError")), duration);
    }
    function receive({ data: response }) {
      if (response.result) {
        finish(resolve, response.result);
      } else if (response.state) {
        if (response.state === "compiling") startTimer(compileTimeout);
        onState?.(response.state);
      }
    }
    function fail(event) {
      event.preventDefault();
      finish(reject, new Error(event.message || "Worker failed"));
    }
    function abort() {
      finish(reject, signal.reason);
    }

    if (signal.aborted) {
      reject(signal.reason);
      return;
    }
    worker.addEventListener("message", receive);
    worker.addEventListener("error", fail);
    worker.addEventListener("messageerror", fail);
    signal.addEventListener("abort", abort, { once: true });
    startTimer(timeout);
    try {
      worker.postMessage(data);
    } catch (error) {
      finish(reject, error);
    }
  });
}

export function createRunner(compilerUrl) {
  let compiler;
  function dispose() {
    compiler?.terminate();
    compiler = undefined;
  }

  return {
    dispose,
    async compile(language, source, signal, onState) {
      const worker = compiler ??= new Worker(new URL("./oj-compile-worker.mjs", import.meta.url), { type: "module" });
      try {
        const result = await request(worker, { compilerUrl, language, source }, signal, loadTimeout, onState);
        if (result.status === "load-error") dispose();
        return result;
      } catch (error) {
        dispose();
        throw error;
      }
    },
    async run(artifact, stdin, signal) {
      const worker = new Worker(new URL("./oj-run-worker.mjs", import.meta.url), { type: "module" });
      try {
        return await request(worker, { artifact, stdin }, signal, caseTimeout);
      } catch (error) {
        if (error.name === "TimeoutError") return { status: "time-limit", stdout: "", stderr: "" };
        throw error;
      } finally {
        worker.terminate();
      }
    },
  };
}

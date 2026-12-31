for (const button of document.querySelectorAll("[data-copy-prompt]")) {
  const body = button.closest(".lab-prompt-body");
  const original = body.querySelector("[data-prompt-text]");
  const status = body.querySelector("[data-copy-status]");
  button.hidden = false;
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(original.textContent);
      status.textContent = "已复制";
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(original);
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = "已选中原文，可手动复制";
    }
  });
}

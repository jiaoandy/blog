const source = document.querySelector("script[data-lab-module]");
const mobile = matchMedia("(max-width: 48rem), (hover: none) and (pointer: coarse)");

function enableDesktop() {
  if (mobile.matches) return;
  mobile.removeEventListener("change", enableDesktop);
  import(source.dataset.labModule).catch(error => {
    console.error(error);
    const message = document.createElement("p");
    message.setAttribute("role", "status");
    message.textContent = "交互加载失败，请刷新页面后重试。";
    document.querySelector(".lab-desktop").prepend(message);
  });
}

mobile.addEventListener("change", enableDesktop);
enableDesktop();

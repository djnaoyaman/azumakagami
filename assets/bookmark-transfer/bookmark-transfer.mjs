import verifiedPassages from "./bookmark-passages.mjs";

const legacyPrefix = "https://djnaoyaman.github.io/kuranpo/azumakagami/";
const publishedLimit = 2081;
const linkTail = /^([0-9]{3,4})\.html(?:\?reading=(bookmark|resume|start))?(?:#(p-[0-9]+))?$/;

export function resolveBookmark(value, sourcePrefix, passages) {
  if (typeof value !== "string" || value.length > 256) {
    return { error: "format" };
  }
  const link = value.trim();
  if (!link.startsWith(sourcePrefix)) {
    return { error: "format" };
  }
  const match = linkTail.exec(link.slice(sourcePrefix.length));
  if (!match) {
    return { error: "format" };
  }
  const [, fileNumber, mode, passage] = match;
  const episode = Number(fileNumber);
  if (episode < 1 || episode > publishedLimit || fileNumber !== String(episode).padStart(3, "0")
      || !Array.isArray(passages[episode - 1])) {
    return { error: "episode" };
  }
  if ((mode === "start" && passage) || ((mode === "bookmark" || mode === "resume") && !passage)) {
    return { error: "format" };
  }
  if (passage && !passages[episode - 1].includes(passage)) {
    return { error: "passage" };
  }
  return { href: `./azumakagami/${fileNumber}.html${passage ? `#${passage}` : ""}` };
}

const messages = {
  episode: "引き継げるリンクは既刊の第1話から第2081話までです。",
  format: "以前のサイトの記事ページか、しおりのリンクを貼り付けてください。",
  passage: "その話にリンク先の段落が見つかりませんでした。",
};

function connect(section) {
  const input = section.querySelector("input");
  const button = section.querySelector("button");
  const status = section.querySelector("[role=status]");
  function open(event) {
    if (!event.isTrusted) return;
    const result = resolveBookmark(input.value, legacyPrefix, verifiedPassages);
    if (!result.href) {
      input.setAttribute("aria-invalid", "true");
      status.textContent = messages[result.error];
      input.focus();
      return;
    }
    const intended = new URL(result.href, window.location.href);
    if (new URL(result.href, document.baseURI).href !== intended.href) {
      status.textContent = "このページから記事を開けません。トップページを開き直してください。";
      return;
    }
    input.value = "";
    window.location.assign(result.href);
  }
  button.addEventListener("click", open);
  input.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.isComposing) {
      event.preventDefault();
      open(event);
    }
  });
  function clearStatus() {
    input.removeAttribute("aria-invalid");
    status.textContent = "";
  }
  input.addEventListener("input", clearStatus);
  window.addEventListener("pagehide", () => {
    input.value = "";
    clearStatus();
  });
  button.disabled = false;
}

if (typeof document !== "undefined") {
  for (const section of document.querySelectorAll("[data-bookmark-transfer]")) connect(section);
}

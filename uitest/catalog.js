import { examples } from "./example-manifest.js";

// 새 HTML 예제는 파일만 추가해도 목록에 나타난다.
const sources = import.meta.glob("./*.html", { query: "?raw", import: "default", eager: true });
const pages = Object.keys(sources)
  .map(path => path.slice(2))
  .filter(file => file !== "index.html" && file !== "examples.html")
  .sort((a, b) => (a === "basic.html" ? -1 : b === "basic.html" ? 1 : a.localeCompare(b)));
const titles = new Map(pages.map(file => {
  const source = sources[`./${file}`];
  const document = new DOMParser().parseFromString(source, "text/html");
  return [file, examples[file]?.[0] || document.querySelector("h1")?.textContent.trim() || document.title || file];
}));

const $ = id => document.getElementById(id);
const frame = $("exampleFrame");
let current;

function renderList() {
  const search = $("fileSearch").value.trim().toLocaleLowerCase();
  const matches = pages.filter(file => `${titles.get(file)} ${file}`.toLocaleLowerCase().includes(search));
  $("fileList").replaceChildren(...matches.map(file => {
    const link = document.createElement("a");
    link.href = `#${encodeURIComponent(file)}`;
    link.textContent = titles.get(file);
    link.title = file;
    if (file === current) link.setAttribute("aria-current", "page");
    return link;
  }));
  $("fileCount").textContent = matches.length ? `${matches.length} / ${pages.length}개 예제` : "검색 결과가 없습니다.";
}

function selectPage() {
  let requested;
  try {
    requested = decodeURIComponent(location.hash.slice(1));
  } catch {
    requested = "";
  }
  const file = pages.includes(requested) ? requested : "basic.html";
  if (current === file) return;
  current = file;
  const url = new URL(`./${file}`, import.meta.url);
  $("currentFile").textContent = file;
  $("openPage").href = url.href;
  $("previewStatus").textContent = "불러오는 중…";
  frame.title = `${titles.get(file)} 실행 화면`;
  if (frame.hasAttribute("src")) frame.contentWindow.location.replace(url.href);
  else frame.src = url.href;
  renderList();
}

frame.addEventListener("load", () => {
  $("previewStatus").textContent = "실행 화면";
  // 미리보기 안의 목록 링크는 바깥 탐색기에서 연다.
  frame.contentDocument?.addEventListener("click", event => {
    const link = event.target.closest?.("a[href]");
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const target = new URL(link.href);
    if (target.origin === location.origin && target.pathname === location.pathname) {
      event.preventDefault();
      location.href = target.href;
    }
  });
});
$("fileSearch").addEventListener("input", renderList);
$("reload").addEventListener("click", () => {
  $("previewStatus").textContent = "불러오는 중…";
  frame.contentWindow.location.reload();
});
window.addEventListener("hashchange", selectPage);
selectPage();

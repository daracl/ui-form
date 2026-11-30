const examples = {
  "index.html": ["기본 폼", "다양한 입력 필드와 기본 API를 확인합니다."],
  "horizontal.html": ["가로 배치", "orientation: horizontal 그룹의 필드 배치를 확인합니다."],
  "renderer.html": ["렌더러", "입력 필드별 렌더링 동작을 확인합니다."],
  "selectbox-multi.html": ["다중 선택", "여러 항목을 선택하는 셀렉트박스를 확인합니다."],
  "sub-group.html": ["하위 그룹", "그룹 안에 포함된 필드의 동작을 확인합니다."],
  "tab.html": ["탭", "탭으로 나뉜 폼 필드를 확인합니다."],
  "grid.html": ["그리드", "반복되는 행과 그리드 입력을 확인합니다."],
};

const file = location.pathname.split("/").pop() || "examples.html";
document.body.classList.add("example-page");
const shell = document.createElement("div");
shell.className = "example-shell";
const topbar = document.createElement("nav");
topbar.className = "example-topbar";
topbar.setAttribute("aria-label", "예제 탐색");
topbar.innerHTML = '<a class="example-brand" href="./examples.html">Dara<span>Form</span> / Examples</a>';
if (file !== "examples.html") {
  const back = document.createElement("a");
  back.className = "example-back";
  back.href = "./examples.html";
  back.textContent = "전체 예제 보기 ↗";
  topbar.append(back);
}
shell.append(topbar);
const hero = document.createElement("header");
hero.className = "example-hero";
const eyebrow = document.createElement("div");
eyebrow.className = "example-eyebrow";
eyebrow.textContent = file === "examples.html" ? "EXAMPLE LIBRARY" : "INTERACTIVE EXAMPLE";
const title = document.createElement("h1");
title.textContent = file === "examples.html" ? "폼 예제 모음" : examples[file]?.[0] || "폼 예제";
const description = document.createElement("p");
description.textContent = file === "examples.html" ? "예제를 선택해 화면과 동작을 직접 확인해 보세요." : examples[file]?.[1] || "폼 동작을 확인해 보세요.";
hero.append(eyebrow, title, description);
shell.append(hero);
document.body.prepend(shell);

if (file === "examples.html") {
  const grid = document.querySelector(".example-grid");
  if (grid) for (const [i, [path, [name, summary]]] of Object.entries(examples).entries()) {
    const card = document.createElement("a");
    card.className = "example-card";
    card.href = `./${path}`;
    card.innerHTML = `<span class="number">${String(i + 1).padStart(2, "0")}</span><strong></strong><span class="description"></span><span class="arrow">예제 보기 →</span>`;
    card.querySelector("strong").textContent = name;
    card.querySelector(".description").textContent = summary;
    grid.append(card);
  }
}

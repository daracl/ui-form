import { examples } from "./example-manifest.js";

const file = location.pathname.split("/").pop() || "examples.html";
document.body.classList.add("example-page");
const shell = document.createElement("div");
shell.className = "example-shell";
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

import { text } from "./views.js";

// Deliberately keep links, embedded images and raw HTML inert in local documents.
const inline = line => text(line).replace(/\*\*([^*\n]+)\*\*|`([^`\n]+)`/g,
  (_, bold, code) => bold ? `<strong>${bold}</strong>` : `<code>${code}</code>`);

export function documentText(name, source) {
  if (!source) return "<p>Файл пуст.</p>";
  if (!/\.md$/i.test(name) || source.length > 300000) return `<pre>${text(source)}</pre>`;
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  const parts = [];
  const cells = line => line.trim().slice(1).replace(/\|$/, "").split("|").map(s => s.trim());
  const row = (line, tag) => "<tr>" +
    cells(line).map(s => `<${tag}>${inline(s)}</${tag}>`).join("") + "</tr>";
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    if (line.startsWith("```")) {
      const block = [];
      while (++i < lines.length && !lines[i].startsWith("```")) block.push(lines[i]);
      parts.push(`<pre>${text(block.join("\n"))}</pre>`);
    } else if (/^#{1,6}\s+/.test(line)) {
      parts.push(`<h3>${inline(line.replace(/^#+\s+/, ""))}</h3>`);
    } else if (line.startsWith("|") && lines[i+1]?.startsWith("|") &&
               cells(lines[i+1]).every(c => /^:?-{3,}:?$/.test(c))) {
      parts.push('<div class="file-table"><table><thead>', row(line, "th"), "</thead><tbody>");
      i++;
      while (lines[i+1]?.startsWith("|")) parts.push(row(lines[++i], "td"));
      parts.push("</tbody></table></div>");
    } else {
      parts.push(`<p>${inline(line.replace(/^[-*] /, "• "))}</p>`);
    }
  }
  return parts.join("");
}

let previewUrl;

export async function previewArtifact(main, docs, fetchLocal) {
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  const box = main.querySelector(".file-preview");
  if (!box || !box.getClientRects().length) return;
  const doc = [...docs.values()].find(d => d.token === box.dataset.token);
  if (!doc) return;
  try {
    const response = await fetchLocal("/api/artifact/" + doc.token);
    if (doc.kind === "text/plain") {
      const source = await response.text();
      if (box.isConnected) box.innerHTML = documentText(doc.name, source);
    } else {
      const file = await response.blob();
      if (!box.isConnected) return;
      const image = document.createElement("img");
      image.alt = doc.title;
      image.onerror = () => { box.textContent = "Не удалось показать изображение. Скачайте файл для проверки."; };
      previewUrl = URL.createObjectURL(file);
      image.src = previewUrl;
      box.replaceChildren(image);
    }
  } catch {
    if (box.isConnected) box.textContent = "Версия недоступна. Проверьте файл у автора.";
  }
}

export async function downloadArtifact(doc, fetchLocal) {
  const response = await fetchLocal("/api/artifact/" + doc.token, {signal: AbortSignal.timeout(120000)});
  const url = URL.createObjectURL(await response.blob());
  const link = Object.assign(document.createElement("a"), {href:url, download:doc.name});
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

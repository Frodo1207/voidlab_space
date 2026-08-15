import "./styles.css";
import manifest from "./content-manifest.json";
import { extractMarkdownHeadings, renderMarkdownWithOptions } from "./markdown";

type FrontmatterMap = Record<string, string>;

type EntryManifest = {
  spaceSlug: string;
  sectionSlug: string;
  sectionLabel: string;
  sourcePath: string;
  sourceDirectory: string;
  fileName: string;
  title: string;
  slug: string;
  summary: string;
  readMinutes: number;
  coverPath: string;
};

type SpaceManifest = {
  slug: string;
  title: string;
  summary: string;
  introSourcePath: string;
  coverPath: string;
  icon: string;
  themeTint: string;
  entries: EntryManifest[];
};

type ManifestPayload = {
  generatedAt: string;
  spaces: SpaceManifest[];
};

type EntryRecord = Omit<EntryManifest, "coverPath"> & {
  coverUrl: string;
};

type SpaceRecord = Omit<SpaceManifest, "coverPath" | "entries"> & {
  coverUrl: string;
  entries: EntryRecord[];
};

const SECTION_ORDER = [
  "nav",
  "intro",
  "foundation",
  "loop",
  "build",
  "practice",
  "career",
  "system"
];

const rawFileLoaders = import.meta.glob("../content/entries/**/*.md", {
  query: "?raw",
  import: "default"
}) as Record<string, () => Promise<string>>;

const assetFiles = import.meta.glob(
  [
    "../content/**/*.{png,jpg,jpeg,gif,webp,svg,avif}",
    "!../content/**/_obsidian-inbox/**"
  ],
  {
    import: "default",
    eager: true
  }
) as Record<string, string>;

const markdownCache = new Map<string, string>();
const markdownPromiseCache = new Map<string, Promise<string>>();

function normalizeContentPath(value: string) {
  return value.replace(/\\/g, "/").replace(/^\.\.\//, "");
}

function dirname(path: string) {
  const normalized = normalizeContentPath(path);
  const index = normalized.lastIndexOf("/");
  return index >= 0 ? normalized.slice(0, index) : normalized;
}

function resolveRelativePath(baseDir: string, relativePath: string) {
  const baseParts = baseDir.split("/").filter(Boolean);
  const relativeParts = relativePath.split("/").filter(Boolean);
  const merged = [...baseParts];
  for (const part of relativeParts) {
    if (part === ".") {
      continue;
    }
    if (part === "..") {
      merged.pop();
      continue;
    }
    merged.push(part);
  }
  return merged.join("/");
}

function buildAssetUrlMap() {
  const map = new Map<string, string>();
  for (const [sourcePath, url] of Object.entries(assetFiles)) {
    const normalized = normalizeContentPath(sourcePath);
    map.set(normalized, url);
    map.set(normalized.replace(/^content\//, ""), url);
  }
  return map;
}

const assetUrlMap = buildAssetUrlMap();

function resolveAssetUrl(sourcePath: string, relativeTo = "") {
  const trimmed = sourcePath.trim();
  if (!trimmed) {
    return "";
  }

  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:")
  ) {
    return trimmed;
  }

  const normalized = trimmed.replace(/\\/g, "/");
  const candidates = new Set<string>();
  if (normalized.startsWith("/")) {
    candidates.add(normalized.slice(1));
  } else if (normalized.startsWith("content/")) {
    candidates.add(normalized);
  } else if (relativeTo) {
    candidates.add(resolveRelativePath(relativeTo, normalized));
  }

  candidates.add(normalized.replace(/^\.\//, ""));
  if (!normalized.startsWith("content/")) {
    candidates.add(`content/${normalized.replace(/^\.\//, "")}`);
    candidates.add(`content/assets/${normalized.replace(/^\.\//, "")}`);
  }

  for (const candidate of candidates) {
    const direct = assetUrlMap.get(candidate);
    if (direct) {
      return direct;
    }
  }

  return trimmed;
}

function parseFrontmatter(raw: string) {
  if (!raw.startsWith("---\n")) {
    return { frontmatter: {} as FrontmatterMap, body: raw.trim() };
  }

  const lines = raw.split("\n");
  let endIndex = -1;
  for (let index = 1; index < lines.length; index += 1) {
    if (lines[index].trim() === "---") {
      endIndex = index;
      break;
    }
  }

  if (endIndex < 0) {
    return { frontmatter: {} as FrontmatterMap, body: raw.trim() };
  }

  const frontmatter: FrontmatterMap = {};
  for (const line of lines.slice(1, endIndex)) {
    const separator = line.indexOf(":");
    if (separator <= 0) {
      continue;
    }
    const key = line.slice(0, separator).trim().toLowerCase();
    const value = line.slice(separator + 1).trim().replace(/^['"]|['"]$/g, "");
    if (key && value) {
      frontmatter[key] = value;
    }
  }

  return {
    frontmatter,
    body: lines.slice(endIndex + 1).join("\n").trim()
  };
}

function compareSection(left: string, right: string) {
  const leftIndex = SECTION_ORDER.indexOf(left);
  const rightIndex = SECTION_ORDER.indexOf(right);
  if (leftIndex === -1 && rightIndex === -1) {
    return left.localeCompare(right);
  }
  if (leftIndex === -1) {
    return 1;
  }
  if (rightIndex === -1) {
    return -1;
  }
  return leftIndex - rightIndex;
}

function buildSpacesFromManifest(payload: ManifestPayload) {
  return payload.spaces.map<SpaceRecord>((space) => ({
    slug: space.slug,
    title: space.title,
    summary: space.summary,
    introSourcePath: space.introSourcePath,
    coverUrl: resolveAssetUrl(space.coverPath, dirname(space.introSourcePath || `content/entries/${space.slug}`)),
    icon: space.icon,
    themeTint: space.themeTint,
    entries: space.entries.map((entry) => ({
      ...entry,
      coverUrl: resolveAssetUrl(entry.coverPath, entry.sourceDirectory)
    }))
  }));
}

const spaces = buildSpacesFromManifest(manifest as ManifestPayload);

function getSelection(spaceList: SpaceRecord[]) {
  const rawHash = window.location.hash.replace(/^#\/?/, "");
  const [hashSpace, hashEntry] = rawHash.split("/").filter(Boolean);
  const fallbackSpace = spaceList[0];
  const currentSpace =
    spaceList.find((space) => space.slug === hashSpace) ??
    fallbackSpace ??
    null;

  const currentEntry = hashEntry
    ? currentSpace?.entries.find((entry) => entry.slug === hashEntry) ?? null
    : null;

  const mode: "space" | "entry" = currentEntry ? "entry" : "space";
  if (currentSpace) {
    const expectedHash = currentEntry ? `#/${currentSpace.slug}/${currentEntry.slug}` : `#/${currentSpace.slug}`;
    if (window.location.hash !== expectedHash) {
      window.history.replaceState({}, "", expectedHash);
    }
  }

  return { currentSpace, currentEntry, mode };
}

function escapeHtml(value: unknown) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getLoaderKey(sourcePath: string) {
  return `../${normalizeContentPath(sourcePath)}`;
}

function hasMarkdownLoaded(sourcePath: string) {
  return markdownCache.has(normalizeContentPath(sourcePath));
}

function getMarkdownBody(sourcePath: string) {
  const raw = markdownCache.get(normalizeContentPath(sourcePath));
  if (!raw) {
    return "";
  }
  return parseFrontmatter(raw).body;
}

function loadMarkdownSource(sourcePath: string) {
  const normalized = normalizeContentPath(sourcePath);
  const cached = markdownCache.get(normalized);
  if (cached !== undefined) {
    return Promise.resolve(cached);
  }

  const pending = markdownPromiseCache.get(normalized);
  if (pending) {
    return pending;
  }

  const loader = rawFileLoaders[getLoaderKey(normalized)];
  if (!loader) {
    return Promise.resolve("");
  }

  const next = loader()
    .then((raw) => {
      markdownCache.set(normalized, raw);
      markdownPromiseCache.delete(normalized);
      return raw;
    })
    .catch(() => {
      markdownPromiseCache.delete(normalized);
      return "";
    });

  markdownPromiseCache.set(normalized, next);
  return next;
}

function renderTocLinks(markdownText: string) {
  if (!markdownText) {
    return `<div class="toc-empty">正在加载当前文档目录…</div>`;
  }

  const headings = extractMarkdownHeadings(markdownText);
  if (!headings.length) {
    return `<div class="toc-empty">当前文档还没有可提取的标题目录。</div>`;
  }

  return headings
    .map(
      (heading) => `
        <button class="toc-link level-${heading.level}" data-scroll-target="${escapeHtml(heading.id)}" type="button">
          ${escapeHtml(heading.title)}
        </button>
      `
    )
    .join("");
}

function renderEntryPreview(entry: EntryRecord, markdownText: string) {
  return renderMarkdownWithOptions(markdownText, {
    imageResolver: (src) => resolveEntryMarkdownImage(entry, src)
  });
}

function sectionEntryCountLabel(space: SpaceRecord) {
  const sectionCount = new Set(space.entries.map((entry) => entry.sectionSlug)).size;
  return `${space.entries.length} 篇 / ${sectionCount} 个分组`;
}

function groupEntriesBySection(space: SpaceRecord) {
  const grouped = new Map<string, EntryRecord[]>();
  for (const entry of space.entries) {
    const list = grouped.get(entry.sectionSlug) ?? [];
    list.push(entry);
    grouped.set(entry.sectionSlug, list);
  }
  return Array.from(grouped.entries()).sort(([left], [right]) => compareSection(left, right));
}

function resolveEntryMarkdownImage(entry: EntryRecord, src: string) {
  return resolveAssetUrl(src, entry.sourceDirectory);
}

function coverStyle(space: SpaceRecord) {
  if (space.coverUrl) {
    return `style="background-image: linear-gradient(rgba(255,255,255,0.12), rgba(255,255,255,0.04)), url('${escapeHtml(space.coverUrl)}'); background-size: cover; background-position: center;"`;
  }
  return "";
}

function renderSpaceHome(space: SpaceRecord) {
  const groupedEntries = groupEntriesBySection(space);
  const introMarkdown = space.introSourcePath ? getMarkdownBody(space.introSourcePath) : "";
  const renderedIntro = introMarkdown
    ? renderMarkdownWithOptions(introMarkdown, {
        imageResolver: (src) => resolveAssetUrl(src, dirname(space.introSourcePath || "content/entries"))
      })
    : "";

  return `
    <main class="preview-panel preview-space-home">
      <section class="space-cover ${space.themeTint}" ${coverStyle(space)}>
        <div class="space-cover-inner">
          <div class="space-icon">${escapeHtml(space.icon)}</div>
          <div class="space-cover-copy">
            <div class="eyebrow">SPACE HOME</div>
            <h1>${escapeHtml(space.title)}</h1>
            <div class="preview-stats">
              <span>${space.entries.length} 篇内容</span>
              <span>·</span>
              <span>${new Set(space.entries.map((entry) => entry.sectionSlug)).size} 个分组</span>
            </div>
            ${space.summary ? `<p class="preview-summary">${escapeHtml(space.summary)}</p>` : ""}
          </div>
        </div>
      </section>

      <section class="space-home-grid">
        <article class="space-intro markdown-entry markdown-space-intro">
          ${
            renderedIntro ||
            (space.introSourcePath
              ? `<p>正在加载 <code>${escapeHtml(space.introSourcePath)}</code> 的空间首页内容…</p>`
              : `<p>这个 space 还没有写 <code>_index.md</code>，你可以先补一篇空间首页说明。</p>`)
          }
        </article>

        <section class="space-directory-card">
          <div class="eyebrow">空间目录</div>
          ${groupedEntries
            .map(
              ([sectionSlug, sectionEntries]) => `
                <div class="space-directory-group">
                  <div class="space-directory-title">${escapeHtml(sectionEntries[0]?.sectionLabel || sectionSlug)}</div>
                  ${sectionEntries
                    .map(
                      (entry) => `
                        <a class="space-directory-item" href="#/${entry.spaceSlug}/${entry.slug}">
                          <div class="space-directory-main">
                            <span class="space-directory-doc">📄</span>
                            <span>${escapeHtml(entry.title)}</span>
                          </div>
                          <div class="space-directory-meta">
                            <span>${entry.readMinutes} 分钟</span>
                            <span>›</span>
                          </div>
                        </a>
                      `
                    )
                    .join("")}
                </div>
              `
            )
            .join("")}
        </section>
      </section>
    </main>
  `;
}

function renderEntryView(space: SpaceRecord, entry: EntryRecord) {
  const markdownText = getMarkdownBody(entry.sourcePath);
  const rendered = markdownText ? renderEntryPreview(entry, markdownText) : "";

  return `
    <main class="preview-panel entry-mode">
      <div class="entry-content">
        ${entry.coverUrl ? `<div class="entry-cover" style="background-image: linear-gradient(rgba(255,255,255,0.1), rgba(255,255,255,0.02)), url('${escapeHtml(entry.coverUrl)}');"></div>` : ""}

        <div class="preview-head preview-head-grid">
          <div class="preview-meta">
            <div class="eyebrow">SPACE PREVIEW</div>
            <div class="breadcrumb-row">
              <a href="#/${space.slug}">${escapeHtml(space.title)}</a>
              <span>›</span>
              <span>${escapeHtml(entry.sectionLabel)}</span>
            </div>
            <h1>${escapeHtml(entry.title)}</h1>
            <div class="preview-stats">
              <span>${escapeHtml(space.title)}</span>
              <span>·</span>
              <span>${escapeHtml(entry.sectionLabel)}</span>
              <span>·</span>
              <span>${entry.readMinutes} 分钟</span>
            </div>
            ${entry.summary ? `<p class="preview-summary">${escapeHtml(entry.summary)}</p>` : ""}
          </div>
          <div class="source-meta-card">
            <div class="source-meta-label">源文件路径</div>
            <code>${escapeHtml(entry.sourcePath)}</code>
          </div>
        </div>

        <article class="markdown-entry">
          ${rendered || `<p>正在加载 <code>${escapeHtml(entry.sourcePath)}</code>…</p>`}
        </article>
      </div>

      <aside class="toc-panel">
        <div class="toc-sticky">${renderTocLinks(markdownText)}</div>
      </aside>
    </main>
  `;
}

function renderEmptyState() {
  return `
    <div class="empty-shell">
      <div class="empty-card">
        <div class="eyebrow">VOIDLAB SPACE</div>
        <h1>这里已经是你的内容源空间了</h1>
        <p>把 Markdown 放进 <code>content/entries/&lt;space-slug&gt;/&lt;section&gt;/</code>，页面会自动刷新并显示最终预览效果。</p>
        <div class="empty-path">当前约定目录：<code>voidlab-space/content/entries</code></div>
      </div>
    </div>
  `;
}

async function ensureCurrentContentLoaded(currentSpace: SpaceRecord | null, currentEntry: EntryRecord | null) {
  const currentHash = window.location.hash;
  let didLoad = false;

  if (currentEntry) {
    if (!hasMarkdownLoaded(currentEntry.sourcePath)) {
      await loadMarkdownSource(currentEntry.sourcePath);
      didLoad = true;
    }
  } else if (currentSpace?.introSourcePath && !hasMarkdownLoaded(currentSpace.introSourcePath)) {
    await loadMarkdownSource(currentSpace.introSourcePath);
    didLoad = true;
  }

  if (didLoad && currentHash === window.location.hash) {
    renderApp();
  }
}

function renderApp() {
  const app = document.querySelector<HTMLDivElement>("#app");
  if (!app) {
    return;
  }

  if (spaces.length === 0) {
    app.innerHTML = renderEmptyState();
    return;
  }

  const { currentSpace, currentEntry, mode } = getSelection(spaces);
  if (!currentSpace) {
    app.innerHTML = renderEmptyState();
    return;
  }

  const groupedEntries = groupEntriesBySection(currentSpace);

  app.innerHTML = `
    <div class="shell">
      <aside class="sidebar">
        <div class="sidebar-header">
          <div class="sidebar-title">目录</div>
          <div class="sidebar-current-space">${escapeHtml(currentSpace.title)}</div>
        </div>

        <div class="sidebar-section-label">Space</div>
        <div class="space-switcher">
          ${spaces
            .map(
              (space) => `
                <a class="space-chip ${space.slug === currentSpace.slug ? "is-active" : ""}" href="#/${space.slug}">
                  <span>${escapeHtml(space.title)}</span>
                  <small>${escapeHtml(sectionEntryCountLabel(space))}</small>
                </a>
              `
            )
            .join("")}
        </div>

        <div class="sidebar-section-label">文章</div>
        <div class="entry-groups">
            ${groupedEntries
              .map(
                ([sectionSlug, sectionEntries]) => `
                  <section class="entry-group">
                    <div class="group-title">${escapeHtml(sectionEntries[0]?.sectionLabel || sectionSlug)}</div>
                    ${sectionEntries
                      .map(
                        (entry) => `
                          <a class="entry-link ${entry.slug === currentEntry?.slug ? "is-active" : ""}" href="#/${entry.spaceSlug}/${entry.slug}">
                            <span>${escapeHtml(entry.title)}</span>
                            <small>${entry.readMinutes} 分钟</small>
                          </a>
                        `
                      )
                      .join("")}
                  </section>
                `
              )
              .join("")}
        </div>

        <div class="sidebar-foot">
          <div>源文件</div>
          <code>${escapeHtml(mode === "space" ? currentSpace.introSourcePath || "content/entries/<space>/_index.md" : currentEntry?.sourcePath || "")}</code>
        </div>
      </aside>

      ${
        mode === "space" || !currentEntry
          ? renderSpaceHome(currentSpace)
          : renderEntryView(currentSpace, currentEntry)
      }
    </div>
  `;

  app.querySelectorAll<HTMLElement>("[data-scroll-target]").forEach((element) => {
    element.addEventListener("click", () => {
      const targetId = element.dataset.scrollTarget;
      if (!targetId) {
        return;
      }
      const target = document.getElementById(targetId);
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  app.querySelectorAll<HTMLButtonElement>(".md-copy-button").forEach((button) => {
    button.addEventListener("click", async () => {
      const code = button.parentElement?.querySelector("pre code")?.textContent ?? "";
      if (!code) {
        return;
      }

      try {
        await navigator.clipboard.writeText(code);
        button.textContent = "已复制";
        window.setTimeout(() => {
          button.textContent = "复制";
        }, 1400);
      } catch {
        button.textContent = "复制失败";
      }
    });
  });

  void ensureCurrentContentLoaded(currentSpace, currentEntry);
}

window.addEventListener("hashchange", renderApp);
renderApp();

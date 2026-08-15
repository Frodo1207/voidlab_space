import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const entriesRoot = path.join(rootDir, "content/entries");
const outputPath = path.join(rootDir, "src/content-manifest.json");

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

const SECTION_LABELS = {
  nav: "导航",
  intro: "认知",
  foundation: "基础",
  loop: "闭环",
  build: "构建",
  practice: "实战",
  career: "表达",
  system: "系统"
};

function normalizeContentPath(value) {
  return value.replace(/\\/g, "/");
}

function dirname(value) {
  const normalized = normalizeContentPath(value);
  const index = normalized.lastIndexOf("/");
  return index >= 0 ? normalized.slice(0, index) : normalized;
}

function humanizeSlug(value) {
  return value.replace(/^\d+[-_]?/, "").replace(/[-_]+/g, " ").trim();
}

function titleCaseWords(value) {
  const readable = humanizeSlug(value);
  if (!readable) {
    return value;
  }

  return readable
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function titleFromBody(markdown) {
  const matched = markdown.match(/^#\s+(.+)\s*$/m);
  return matched?.[1]?.trim() ?? "";
}

function parseFrontmatter(raw) {
  if (!raw.startsWith("---\n")) {
    return { frontmatter: {}, body: raw.trim() };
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
    return { frontmatter: {}, body: raw.trim() };
  }

  const frontmatter = {};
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

function extractSummary(markdown) {
  const lines = markdown
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .filter((line) => !line.startsWith("#") && !line.startsWith("```"));

  return lines[0] ?? "";
}

function countReadUnits(markdown) {
  const latinWords = markdown.match(/[A-Za-z0-9_]+/g)?.length ?? 0;
  const hanCount = Array.from(markdown).filter((char) => /\p{Script=Han}/u.test(char)).length;
  return latinWords + hanCount;
}

function readMinutes(markdown) {
  const units = countReadUnits(markdown);
  return Math.max(1, Math.ceil(units / 220));
}

function normalizeTitle(value) {
  return value.trim() || "未命名文档";
}

function compareSection(left, right) {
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

function listMarkdownFiles(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...listMarkdownFiles(fullPath));
      continue;
    }

    if (entry.isFile() && entry.name.endsWith(".md")) {
      files.push(fullPath);
    }
  }

  return files;
}

const files = fs.existsSync(entriesRoot) ? listMarkdownFiles(entriesRoot).sort() : [];
const entries = [];
const spaceMeta = new Map();

for (const fullPath of files) {
  const raw = fs.readFileSync(fullPath, "utf8");
  const relativePath = normalizeContentPath(path.relative(rootDir, fullPath));
  const relativeSegments = normalizeContentPath(path.relative(entriesRoot, fullPath)).split("/");
  const [spaceSlug = "default"] = relativeSegments;
  const { frontmatter, body } = parseFrontmatter(raw);

  if (frontmatter.status?.toLowerCase() === "draft") {
    continue;
  }

  if (relativeSegments.length === 2 && relativeSegments[1] === "_index.md") {
    spaceMeta.set(spaceSlug, {
      title: normalizeTitle(frontmatter.title || titleFromBody(body) || titleCaseWords(spaceSlug)),
      summary: frontmatter.public_summary || frontmatter.summary || extractSummary(body),
      introSourcePath: relativePath,
      coverPath: frontmatter.cover_url || frontmatter.cover || "",
      icon: frontmatter.icon || "📘",
      themeTint: frontmatter.theme_tint || "soft-paper"
    });
    continue;
  }

  const [, sectionSlug = "misc", fileName = "untitled.md"] = relativeSegments;
  const sourceDirectory = dirname(relativePath);
  entries.push({
    spaceSlug,
    sectionSlug,
    sectionLabel: frontmatter.section_name || SECTION_LABELS[sectionSlug] || humanizeSlug(sectionSlug),
    sourcePath: relativePath,
    sourceDirectory,
    fileName,
    title: normalizeTitle(frontmatter.title || titleFromBody(body) || humanizeSlug(fileName.replace(/\.md$/i, ""))),
    slug: (frontmatter.slug || fileName.replace(/\.md$/i, "").replace(/^\d+[-_]?/, "")).trim(),
    summary: frontmatter.public_summary || frontmatter.summary || extractSummary(body),
    readMinutes: Number(frontmatter.estimated_read_minutes || frontmatter.read_minutes) || readMinutes(body),
    coverPath: frontmatter.cover_url || frontmatter.cover || ""
  });
}

entries.sort((left, right) => {
  if (left.spaceSlug !== right.spaceSlug) {
    return left.spaceSlug.localeCompare(right.spaceSlug);
  }

  const sectionCompare = compareSection(left.sectionSlug, right.sectionSlug);
  if (sectionCompare !== 0) {
    return sectionCompare;
  }

  return left.fileName.localeCompare(right.fileName);
});

const spacesMap = new Map();
for (const entry of entries) {
  const meta = spaceMeta.get(entry.spaceSlug);
  const current = spacesMap.get(entry.spaceSlug) ?? {
    slug: entry.spaceSlug,
    title: meta?.title || titleCaseWords(entry.spaceSlug),
    summary: meta?.summary || "",
    introSourcePath: meta?.introSourcePath || "",
    coverPath: meta?.coverPath || "",
    icon: meta?.icon || "📘",
    themeTint: meta?.themeTint || "soft-paper",
    entries: []
  };

  current.entries.push(entry);
  spacesMap.set(entry.spaceSlug, current);
}

for (const [spaceSlug, meta] of spaceMeta.entries()) {
  if (!spacesMap.has(spaceSlug)) {
    spacesMap.set(spaceSlug, {
      slug: spaceSlug,
      title: meta.title || titleCaseWords(spaceSlug),
      summary: meta.summary,
      introSourcePath: meta.introSourcePath,
      coverPath: meta.coverPath,
      icon: meta.icon,
      themeTint: meta.themeTint,
      entries: []
    });
  }
}

const spaces = Array.from(spacesMap.values()).sort((left, right) => left.slug.localeCompare(right.slug));

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(
  outputPath,
  `${JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      spaces
    },
    null,
    2
  )}\n`
);

console.log(`Wrote content manifest to ${outputPath}`);

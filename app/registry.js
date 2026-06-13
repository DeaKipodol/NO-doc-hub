// 중앙 기록부(registry.json) 읽기/쓰기 — 스킬(register.py)과 동일한 파일·스키마를 공유한다.
// 앱은 이 기록부만 읽어 허브를 발견한다(디스크 스캔 없음).
const fs = require("fs");
const os = require("os");
const path = require("path");
const crypto = require("crypto");

const DEFAULT_REGISTRY = path.join(os.homedir(), ".doc-hub", "registry.json");

function readRegistry(registryPath) {
  const p = registryPath || DEFAULT_REGISTRY;
  try {
    const data = JSON.parse(fs.readFileSync(p, "utf-8"));
    if (data && Array.isArray(data.projects)) return data;
  } catch (e) {
    /* 없거나 깨졌으면 빈 기록부 */
  }
  return { version: 1, projects: [] };
}

function writeRegistry(registryPath, data) {
  const p = registryPath || DEFAULT_REGISTRY;
  fs.mkdirSync(path.dirname(p), { recursive: true });
  const tmp = p + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + "\n", "utf-8");
  fs.renameSync(tmp, p); // 원자적 교체
}

function projectId(docsRoot) {
  return crypto.createHash("sha1").update(docsRoot).digest("hex").slice(0, 10);
}

// docsRoot 기준 upsert. entry: { name, docsRoot, indexFile, hasPrivate, source? }
function upsert(registryPath, entry) {
  const data = readRegistry(registryPath);
  const abs = path.resolve(entry.docsRoot);
  const now = new Date().toISOString();
  const i = data.projects.findIndex((p) => path.resolve(p.docsRoot) === abs);
  if (i >= 0) {
    data.projects[i] = { ...data.projects[i], ...entry, docsRoot: abs, updatedAt: now };
  } else {
    data.projects.push({
      id: projectId(abs),
      source: "manual",
      installedAt: now,
      updatedAt: now,
      ...entry,
      docsRoot: abs,
    });
  }
  writeRegistry(registryPath, data);
  return data;
}

function removeByRoot(registryPath, docsRoot) {
  const data = readRegistry(registryPath);
  const abs = path.resolve(docsRoot);
  data.projects = data.projects.filter((p) => path.resolve(p.docsRoot) !== abs);
  writeRegistry(registryPath, data);
  return data;
}

module.exports = {
  DEFAULT_REGISTRY,
  readRegistry,
  writeRegistry,
  upsert,
  removeByRoot,
  projectId,
};

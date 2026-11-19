import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import os from "node:os";
import * as path from "node:path";
import chalk from "chalk";
import fs from "fs-extra";

export interface DokugenCache {
  version: string;
  files: Record<string, string>;
}

const DOKUGEN_HOME = path.join(os.homedir(), ".dokugen");

function projectKey(projectDir: string): string {
  return createHash("md5").update(projectDir).digest("hex").slice(0, 16);
}

export function getDokugenCachePath(projectDir: string): string {
  return path.join(DOKUGEN_HOME, "cache", `${projectKey(projectDir)}.json`);
}

export function getDokugenBackupPath(projectDir: string): string {
  return path.join(DOKUGEN_HOME, "backup", `${projectKey(projectDir)}.md`);
}

export const loadCache = async (projectDir: string): Promise<DokugenCache | null> => {
  const cachePath = getDokugenCachePath(projectDir);
  try {
    if (await fs.pathExists(cachePath)) {
      return await fs.readJson(cachePath);
    }
  } catch {}
  return null;
};

export const saveCache = async (projectDir: string, cache: DokugenCache): Promise<void> => {
  const cachePath = getDokugenCachePath(projectDir);
  try {
    await fs.ensureDir(path.dirname(cachePath));
    await fs.writeJson(cachePath, cache, { spaces: 2 });
  } catch {}
};

export const getFileHash = async (filePath: string): Promise<string> => {
  try {
    const content = await fs.readFile(filePath);
    return createHash("sha256").update(content).digest("hex");
  } catch {
    return "";
  }
};

export const matchesIgnorePattern = (filename: string, pattern: string): boolean => {
  const normalizedFilename = filename.toLowerCase();
  const normalizedPattern = pattern.toLowerCase();
  if (normalizedPattern.includes("*")) {
    const escapedPattern = normalizedPattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
    return new RegExp(`^${escapedPattern}$`).test(normalizedFilename);
  }
  return normalizedFilename === normalizedPattern;
};

export const extractFullCode = async (projectFiles: string[], projectDir: string): Promise<string> => {
  const fileGroups: Record<string, string[]> = {};

  for (const file of projectFiles) {
    const dir = path.dirname(file);
    if (!fileGroups[dir]) fileGroups[dir] = [];
    fileGroups[dir].push(file);
  }

  const snippets = await Promise.all(
    Object.entries(fileGroups).map(async ([dir, files]) => {
      const dirSnippets = await Promise.all(
        files.map(async (file) => {
          try {
            const filePath = path.resolve(projectDir, file);
            const stats = await fs.stat(filePath);

            const contentStream = fs.createReadStream(filePath, "utf-8");
            let content = "";

            for await (const chunk of contentStream) {
              content += chunk;
            }

            contentStream.close();

            const snippet = `### ${file}\n- **Path:** ${file}\n- **Size:** ${(stats.size / 1024).toFixed(2)} KB\n\`\`\`${path.extname(file).slice(1) || "txt"}\n${content}\n\`\`\`\n`;

            content = "";

            return snippet;
          } catch (error) {
            console.error(chalk.red(`Failed to read file: ${file}`));
            console.error(error);
            return null;
          }
        }),
      );

      const result = `## ${dir}\n${dirSnippets.filter(Boolean).join("")}`;
      return result;
    }),
  );

  return snippets.filter(Boolean).join("") || "No code snippets available";
};

export const scanFiles = async (dir: string): Promise<string[]> => {
  const ignoreDirs = new Set([
    "node_modules",
    ".turbo",
    "bower_components",
    "jspm_packages",
    "web_modules",
    "dist",
    "build",
    "out",
    "target",
    "bin",
    "obj",
    "lib",
    "release",
    "debug",
    "artifacts",
    "generated",
    "temp",
    "tmp",
    "cache",
    ".cache",
    ".temp",
    ".next",
    ".nuxt",
    ".svelte-kit",
    ".vercel",
    ".serverless",
    ".expo",
    ".output",
    "dist-electron",
    "release-builds",
    ".parcel-cache",
    "android",
    "ios",
    "windows",
    "linux",
    "macos",
    "web",
    ".dart_tool",
    ".pub-cache",
    ".pub",
    "Pods",
    ".bundle",
    "venv",
    ".venv",
    "env",
    ".env",
    "virtualenv",
    "envs",
    "__pycache__",
    ".pytest_cache",
    ".mypy_cache",
    ".tox",
    "htmlcov",
    "site-packages",
    "vendor",
    "var",
    "storage",
    ".gradle",
    ".mvn",
    ".idea",
    "tests",
    "_tests_",
    "_test_",
    "__tests__",
    "coverage",
    "test",
    "spec",
    "cypress",
    "e2e",
    "reports",
    ".git",
    ".svn",
    ".hg",
    ".vscode",
    ".vs",
    ".history",
    ".github",
    ".gitlab",
    "public",
    "static",
    "assets",
    "images",
    "media",
    "uploads",
    "fonts",
    "icons",
    "migrations",
    "data",
    "db",
    "database",
    "logs",
    "log",
    "dump",
    "backups",
    "docs",
    "javadoc",
    "tools",
    "scripts",
    "config",
    "settings",
    "cmake-build-debug",
    "packages",
    "plugins",
    "examples",
    "samples",
  ]);
  const ignoreFiles = new Set([
    "*.exe",
    "*.dll",
    "*.so",
    "*.dylib",
    "*.bin",
    "*.iso",
    "*.img",
    "*.dmg",
    "*.zip",
    "*.tar",
    "*.gz",
    "*.rar",
    "*.7z",
    "*.bz2",
    "*.xz",
    "*.mp4",
    "*.mkv",
    "*.avi",
    "*.mov",
    "*.wmv",
    "*.flv",
    "*.webm",
    "*.mp3",
    "*.wav",
    "*.flac",
    "*.aac",
    "*.ogg",
    "*.wma",
    "*.jpg",
    "*.jpeg",
    "*.png",
    "*.gif",
    "*.bmp",
    "*.ico",
    "*.svg",
    "*.webp",
    "*.tiff",
    "*.pdf",
    "*.doc",
    "*.docx",
    "*.ppt",
    "*.pptx",
    "*.xls",
    "*.xlsx",
    "*.csv",
    "*.ttf",
    "*.otf",
    "*.woff",
    "*.woff2",
    "*.eot",
    "*.pyc",
    "*.pyo",
    "*.pyd",
    "*.class",
    "*.jar",
    "*.war",
    "*.ear",
    "*.o",
    "*.obj",
    "*.a",
    "*.lib",
    "package-lock.json",
    "yarn.lock",
    "pnpm-lock.yaml",
    "bun.lockb",
    "tsconfig.json",
    "jsconfig.json",
    ".env",
    ".env.local",
    ".env.development",
    ".env.test",
    ".env.production",
    ".env*",
    "*.pem",
    "*.key",
    "*.p12",
    "*.pfx",
    "id_rsa",
    "id_ed25519",
    "credentials.json",
    "service-account*.json",
    "*.log",
    "npm-debug.log",
    "yarn-debug.log",
    "yarn-error.log",
    "LICENSE",
    "CHANGELOG.md",
    "CONTRIBUTING.md",
    "dockugen-windows.exe",
    "dokugen-linux",
    "dokugen-macos",
  ]);

  const results: string[] = [];

  const walk = async (currentDir: string) => {
    try {
      const list = await fs.readdir(currentDir);
      for (const file of list) {
        const fullPath = path.resolve(currentDir, file);
        const stat = await fs.lstat(fullPath);
        const relativePath = path.relative(dir, fullPath);

        // Never follow repository-controlled symlinks outside the project.
        if (stat.isSymbolicLink()) continue;

        if (stat.isDirectory()) {
          if (!ignoreDirs.has(file)) {
            await walk(fullPath);
          }
        } else {
          let shouldIgnore = false;
          const isEnvExample = file.toLowerCase() === ".env.example";
          if (!isEnvExample) {
            for (const pattern of ignoreFiles) {
              if (matchesIgnorePattern(file, pattern)) {
                shouldIgnore = true;
                break;
              }
            }
          }
          if (!shouldIgnore && stat.size < 150 * 1024) {
            results.push(relativePath);
          }
        }
      }
    } catch (error) {
      console.error(chalk.red(`Failed to scan directory: ${currentDir}`));
    }
  };

  await walk(dir);

  // Respect the repository's ignore rules so local, untracked secrets are not uploaded.
  if (results.length > 0) {
    const checkIgnored = spawnSync("git", ["check-ignore", "--stdin", "-z"], {
      cwd: dir,
      input: `${results.join("\0")}\0`,
      encoding: "utf-8",
      maxBuffer: 10 * 1024 * 1024,
    });
    const ignored = new Set((checkIgnored.stdout || "").split("\0").filter(Boolean));
    return results.filter((file) => !ignored.has(file) || path.basename(file).toLowerCase() === ".env.example");
  }

  return results;
};

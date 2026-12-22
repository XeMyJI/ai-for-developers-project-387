import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const reportDir = "report";
const training = process.env.TRAINING_REPORT === "true";
const fallbackUrl = "https://calendar-production-c97bfae9.up.railway.app";
const appUrl = (process.env.APP_URL || fallbackUrl).replace(/\/$/, "");

mkdirSync(reportDir, { recursive: true });

function writeReport(name, contents) {
  writeFileSync(path.join(reportDir, name), contents);
}

function formatMs(ms) {
  return `${Math.round(ms)} ms`;
}

async function probe(url) {
  const started = Date.now();
  try {
    const response = await fetch(url, {
      redirect: "follow",
      signal: AbortSignal.timeout(90_000),
    });
    const body = await response.text();
    return {
      url,
      ok: response.ok,
      status: response.status,
      ms: Date.now() - started,
      bytes: body.length,
      snippet: body.replace(/\s+/g, " ").slice(0, 240),
    };
  } catch (error) {
    return {
      url,
      ok: false,
      status: 0,
      ms: Date.now() - started,
      bytes: 0,
      snippet: error instanceof Error ? error.message : String(error),
    };
  }
}

function runLighthouse(url) {
  const outputBase = path.join(reportDir, "lighthouse");
  const result = spawnSync(
    "lighthouse",
    [
      url,
      "--quiet",
      "--chrome-flags=--headless=new --no-sandbox --disable-gpu",
      "--output=json",
      "--output=html",
      `--output-path=${outputBase}`,
      "--only-categories=performance,accessibility,best-practices,seo",
    ],
    { encoding: "utf8" },
  );

  writeReport(
    "lighthouse-cli.txt",
    [`exit=${result.status ?? "null"}`, result.stdout, result.stderr].filter(Boolean).join("\n"),
  );

  if (result.status !== 0) {
    return { error: result.stderr || result.stdout || "lighthouse failed" };
  }

  const jsonPath = `${outputBase}.report.json`;
  return JSON.parse(readFileSync(jsonPath, "utf8"));
}

function scoreOf(report, category) {
  const value = report.categories?.[category]?.score;
  return typeof value === "number" ? Math.round(value * 100) : null;
}

function failedAudits(report) {
  const audits = report.audits ?? {};
  return Object.values(audits)
    .filter(
      (audit) =>
        audit &&
        audit.score !== null &&
        audit.score < 1 &&
        audit.scoreDisplayMode !== "informative" &&
        audit.scoreDisplayMode !== "manual" &&
        audit.scoreDisplayMode !== "notApplicable",
    )
    .map((audit) => ({
      id: audit.id,
      title: audit.title,
      score: audit.score,
      description: String(audit.description ?? "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1"),
    }))
    .slice(0, 20);
}

function trainingSummary() {
  return `# УЧЕБНЫЙ ОТЧЁТ

Это учебный отчёт, а не проверка живого приложения.
Адрес в этом прогоне не открывался.

## Учебная находка

На учебной странице нет заголовка \`h1\`. Страница открывается без главного заголовка, поэтому гость не видит название сервиса.

- fingerprint: \`training:missing-h1\`
- важность: учебная задача, приложение не менять
- предлагаемое действие: завести issue с явной пометкой «Учебная задача»

Других находок в учебном отчёте нет.
`;
}

async function liveSummary() {
  const pages = ["/", "/host", "/meeting-types", "/schedule"];
  const probes = [];
  for (const page of pages) {
    probes.push(await probe(`${appUrl}${page}`));
  }
  writeReport("app-health.json", `${JSON.stringify(probes, null, 2)}\n`);

  const lighthouse = runLighthouse(`${appUrl}/`);
  if (lighthouse.error) {
    writeReport("lighthouse-error.txt", `${lighthouse.error}\n`);
  }

  const lines = [
    "# Отчёт аудита календаря звонков",
    "",
    `Адрес приложения: ${appUrl}`,
    `Время сбора: ${new Date().toISOString()}`,
    "",
    "## Доступность",
    "",
  ];

  for (const probeResult of probes) {
    const state = probeResult.ok ? "ok" : "fail";
    lines.push(
      `- ${probeResult.url}: ${state}, HTTP ${probeResult.status}, ${formatMs(probeResult.ms)}, ${probeResult.bytes} байт`,
    );
    if (!probeResult.ok) {
      lines.push(`  - ошибка: ${probeResult.snippet}`);
    }
  }

  const home = probes[0];
  if (home?.ok && home.ms > 15_000) {
    lines.push("");
    lines.push(
      `Главная страница ответила за ${formatMs(home.ms)}. Для бесплатного Railway это может быть пробуждение после сна.`,
    );
  }

  lines.push("", "## Lighthouse", "");
  if (lighthouse.error) {
    lines.push(`Lighthouse не собрал отчёт: ${lighthouse.error}`);
  } else {
    lines.push(`- Performance: ${scoreOf(lighthouse, "performance")}`);
    lines.push(`- Accessibility: ${scoreOf(lighthouse, "accessibility")}`);
    lines.push(`- Best practices: ${scoreOf(lighthouse, "best-practices")}`);
    lines.push(`- SEO: ${scoreOf(lighthouse, "seo")}`);
    const failed = failedAudits(lighthouse);
    lines.push("", "### Непройденные проверки", "");
    if (failed.length === 0) {
      lines.push("Непройденных проверок нет.");
    } else {
      for (const audit of failed) {
        lines.push(`- \`${audit.id}\`: ${audit.title} (score ${audit.score})`);
        if (audit.description) {
          lines.push(`  - ${audit.description}`);
        }
      }
    }
  }

  lines.push(
    "",
    "## Как читать отчёт",
    "",
    "Бесплатный Railway засыпает без трафика, поэтому первый ответ может быть долгим.",
    "Мелкие замечания Lighthouse без влияния на гостя или владельца не считаются находкой.",
    "",
  );

  return `${lines.join("\n")}\n`;
}

writeReport("app-url.txt", `${training ? "training-report" : appUrl}\n`);
const summary = training ? trainingSummary() : await liveSummary();
writeReport("summary.md", summary);
writeReport("mode.txt", `${training ? "training" : "live"}\n`);
console.log(summary);

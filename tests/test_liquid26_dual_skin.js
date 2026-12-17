// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 Nguyen Dai Hoanh (VNAIGC) <hoanh@vnaigc.com>
// Additional terms under AGPL-3.0 Section 7 apply; see NOTICE.
// ==========================================================================
// UNIT & HYGIENE TEST: LIQUID26 DUAL-SKIN ARCHITECTURE, OFFLINE FONTS & OSS
// ==========================================================================

import assert from "assert";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

console.log("==================================================================");
console.log("STARTING TEST SUITE: LIQUID26 DUAL-SKIN & ZERO-CDN VERIFICATION");
console.log("==================================================================");

// 1. Offline Be Vietnam Pro WOFF2 Fonts
const expectedFonts = [
  "bvp-400-latin.woff2",
  "bvp-400-vietnamese.woff2",
  "bvp-500-latin.woff2",
  "bvp-500-vietnamese.woff2",
  "bvp-600-latin.woff2",
  "bvp-600-vietnamese.woff2",
  "bvp-700-latin.woff2",
  "bvp-700-vietnamese.woff2",
  "bvp-800-latin.woff2",
  "bvp-800-vietnamese.woff2"
];
for (const fontFile of expectedFonts) {
  const fp = path.join(rootDir, "frontend/fonts", fontFile);
  assert(fs.existsSync(fp), `Missing offline font file: frontend/fonts/${fontFile}`);
  const st = fs.statSync(fp);
  assert(st.size > 1024, `Font file appears truncated: ${fontFile} (${st.size} bytes)`);
}
console.log(`   ✓ 1. All ${expectedFonts.length} Be Vietnam Pro WOFF2 font subsets verified locally.`);

// 2. Zero TwinB / Proprietary Branding & Zero External CDN URLs
const targetFiles = [
  "frontend/liquid26.css",
  "frontend/src/modules/liquid26Widgets.js",
  "frontend/index.html",
  "frontend/src/modules/navModule.js",
  "frontend/mobile.js",
  "frontend/sw.js"
];
const forbiddenPatterns = [
  { name: "TwinB branding", regex: /\btwinb\b|twinb_/i },
  { name: "Google Fonts CDN", regex: /fonts\.googleapis\.com|fonts\.gstatic\.com/i },
  { name: "Public JS/CSS CDN", regex: /cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com/i }
];
for (const relPath of targetFiles) {
  const content = fs.readFileSync(path.join(rootDir, relPath), "utf-8");
  for (const pat of forbiddenPatterns) {
    assert(!pat.regex.test(content), `${relPath} must NOT contain ${pat.name}`);
  }
}
console.log(`   ✓ 2. Zero TwinB branding & Zero external CDN references verified across ${targetFiles.length} files.`);

// 3. Index HTML Mounts, Default Light Mode & ?skin=classic Fallback
const indexHtml = fs.readFileSync(path.join(rootDir, "frontend/index.html"), "utf-8");
const requiredHtmlMarkers = [
  'href="liquid26.css?v=20261217_l26_v8b"',
  "var skin='liquid26'",
  "p==='classic'||p==='liquid26'",
  "fnbops_ui_skin",
  "wfm_theme",
  'id="l26TopPill"',
  'id="l26OpsMount"',
  'id="l26RosterMount"',
  'id="l26PayslipMount"',
  'id="l26AttendanceMount"',
  'id="btnThemeOptLight"',
  'id="btnThemeOptDark"',
  'id="btnSkinSheet"',
  'id="skinCurrentLabel"'
];
for (const marker of requiredHtmlMarkers) {
  assert(indexHtml.includes(marker), `frontend/index.html missing required dual-skin marker: ${marker}`);
}
assert(
  !indexHtml.includes("th='dark'") && !indexHtml.includes('th="dark"'),
  "frontend/index.html must default liquid26 to Warm Mist Light (data-theme='light'), never force dark by default"
);
console.log("   ✓ 3. frontend/index.html Warm Mist Light default, ?skin=classic & 5 mounts verified.");

// 4. CSS Scoped Rules & Service Worker Cache Coverage
const l26Css = fs.readFileSync(path.join(rootDir, "frontend/liquid26.css"), "utf-8");
assert(l26Css.includes('[data-skin="liquid26"]'), "liquid26.css must scope rules under [data-skin=\"liquid26\"]");
assert(l26Css.includes('./fonts/bvp-400-vietnamese.woff2'), "liquid26.css must reference local ./fonts/ WOFF2");

const swJs = fs.readFileSync(path.join(rootDir, "frontend/sw.js"), "utf-8");
assert(swJs.includes("fnbops-pwa-v12.0-liquid26"), "sw.js CACHE_NAME must be bumped to fnbops-pwa-v12.0-liquid26");
assert(swJs.includes("/liquid26.css"), "sw.js must precache /liquid26.css");
for (const fontFile of expectedFonts) {
  assert(swJs.includes(`/fonts/${fontFile}`), `sw.js must precache /fonts/${fontFile}`);
}
console.log("   ✓ 4. liquid26.css scoping and sw.js precache manifest verified.");

// 5. Bilingual VI/EN i18n Keys & NavModule Dual-Skin Exports
const viCommon = fs.readFileSync(path.join(rootDir, "frontend/src/i18n/locales/vi/common.js"), "utf-8");
const enCommon = fs.readFileSync(path.join(rootDir, "frontend/src/i18n/locales/en/common.js"), "utf-8");
const requiredL26Keys = [
  '"l26.att_title"',
  '"l26.roster_title"',
  '"l26.payslip_title"',
  '"l26.ops_title"',
  '"l26.channels_title"',
  '"l26.tile_export_title"'
];
for (const key of requiredL26Keys) {
  assert(viCommon.includes(key), `vi/common.js missing key: ${key}`);
  assert(enCommon.includes(key), `en/common.js missing key: ${key}`);
}

const navJs = fs.readFileSync(path.join(rootDir, "frontend/src/modules/navModule.js"), "utf-8");
assert(navJs.includes("export function initSkin()"), "navModule.js must export initSkin()");
assert(navJs.includes("export function applySkin("), "navModule.js must export applySkin()");
assert(navJs.includes("window.refreshLiquid26Widgets"), "navModule.js must notify liquid26Widgets on tab/theme change");
console.log("   ✓ 5. VI/EN i18n l26.* keys & navModule.js dual-skin controller verified.");
console.log("ALL LIQUID26 DUAL-SKIN TESTS PASSED 100%!");

// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 Nguyen Dai Hoanh (VNAIGC) <hoanh@vnaigc.com>
// Additional terms under AGPL-3.0 Section 7 apply; see NOTICE.
// ==========================================================================
// FNBOPS UI 2026 — READ-ONLY SPATIAL WIDGET ENGINE (LIQUID26 DUAL-SKIN)
// Renders ONLY the active tab when state/view changes; never alters core logic.
// ==========================================================================

import {
  state,
  getStaffBonusSummary,
  getStaffAdvanceSummary,
  getStaffDeductionSummary,
  currentRealtimeMonth
} from "../store/state.js";
import { fmtMoney, escapeHtml, removeAccents } from "../utils/formatters.js";
const formatVnd = (n) => fmtMoney.format(Math.round(Number(n) || 0)).replace("₫", "đ");
import { getAuthRole, getAuthName, getAuthUsername } from "../store/authStore.js";
import { fetchStoreConfigApi } from "../api/authApi.js";
import { triggerHaptic } from "../utils/haptics.js";
import { t, getLanguage, onLanguageChanged } from "../i18n/index.js";

const DAY_KEYS = ["day_mon", "day_tue", "day_wed", "day_thu", "day_fri", "day_sat", "day_sun"];
const DAY_FALLBACKS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const AVATAR_PALETTE = ["#E05A33", "#1B6B4D", "#3F3F46", "#B45309", "#0F766E"];

let _widgetsInitialized = false;
let _islandExpanded = false;
let _liveTicker = null;
let _rosterSegIdx = 0; // 0: Current week, 1: Next week, 2: Shift registration
let _selectedDayIdx = getTodayMonIdx();
let _storeConfigLoading = false;
let _storeConfigFailed = false;
let _lastHashes = {};
const _rosterFetchedKeys = new Set();
const _payrollFetchedKeys = new Set();

function isLiquid26Active() {
  return typeof document !== "undefined" && document.documentElement.getAttribute("data-skin") === "liquid26";
}

function getTodayMonIdx() {
  const jsDay = new Date().getDay();
  return jsDay === 0 ? 6 : jsDay - 1;
}

function getDayLabel(idx) {
  const key = DAY_KEYS[idx] || "day_mon";
  const fb = DAY_FALLBACKS[idx] || "T2";
  return t(`l26.${key}`, fb);
}

function getCurrentMonthNum() {
  const m = state.currentMonth || currentRealtimeMonth;
  if (!m || m === "all") return new Date().getMonth() + 1;
  return parseInt(m, 10) || (new Date().getMonth() + 1);
}

function getMonthRecords() {
  const m = state.currentMonth || currentRealtimeMonth;
  const recs = Array.isArray(state.records) ? state.records : [];
  return m === "all" ? recs : recs.filter((r) => String(r.month) === String(m));
}

function formatClockHMS() {
  return new Date().toTimeString().split(" ")[0];
}

function formatShortElapsed(mins) {
  const mTotal = Math.max(0, Math.round(Number(mins) || 0));
  const h = Math.floor(mTotal / 60);
  const m = mTotal % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function initialsOf(name) {
  const clean = removeAccents(String(name || "FO")).trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "FO";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[parts.length - 2][0] + parts[parts.length - 1][0]).toUpperCase();
}

function delegateClick(selector) {
  const el = document.querySelector(selector);
  if (el && typeof el.click === "function") {
    el.click();
    return true;
  }
  return false;
}

function getStoreBrandLabel() {
  const cfg = (typeof window !== "undefined" && window.currentStoreConfig) || null;
  const raw = (cfg && (cfg.store_name || cfg.brand_name)) || "";
  return String(raw).trim() || t("l26.brand_fallback", "FnBOps");
}

export function syncCleanBrandTitle() {
  if (typeof document === "undefined") return;
  const el = document.getElementById("brandTitle");
  if (!el) return;
  const cleanBrand = getStoreBrandLabel();
  const curText = (el.textContent || "").trim();
  if (curText && curText !== cleanBrand) {
    el.dataset.rawTitle = curText;
  }
  if (isLiquid26Active()) {
    if (curText !== cleanBrand) {
      el.title = el.dataset.rawTitle || curText || cleanBrand;
      el.textContent = cleanBrand;
    }
  } else if (el.dataset.rawTitle) {
    el.textContent = el.dataset.rawTitle;
  }
}

function getWifiDisplayLabel() {
  const cfg = (typeof window !== "undefined" && window.currentStoreConfig) || null;
  const statusWifi = state.lastAttendanceStatus && (state.lastAttendanceStatus.wifi_ssid || state.lastAttendanceStatus.wifi_name);
  return (cfg && (cfg.wifi_ssid || cfg.wifi_name)) || statusWifi || t("l26.wifi_fallback", "WFM_Store_WiFi");
}

function buildWeekDaysFallback(isNextWeek) {
  const now = new Date();
  const monday = new Date(now);
  const offsetToMon = now.getDay() === 0 ? -6 : 1 - now.getDay();
  monday.setDate(now.getDate() + offsetToMon + (isNextWeek ? 7 : 0));
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  });
}

function resetSliderVisual(thumb, fill) {
  if (thumb) thumb.style.transform = "translate3d(0px, 0, 0)";
  if (fill) fill.style.width = "52px";
}

async function triggerLiquid26Checkout(resetSlider) {
  const active = state.currentActiveAttendance;
  const isAdhocActive = Boolean(
    active &&
    (active.is_adhoc_manager || String(active.shift_key || "").startsWith("phat_sinh"))
  );
  const elapsedFn = typeof window.getActiveShiftElapsedMinutes === "function"
    ? window.getActiveShiftElapsedMinutes
    : null;
  const elapsedMins = elapsedFn ? elapsedFn(active) : 60;

  if (elapsedMins < 60 && !isAdhocActive && typeof window.openEarlyCheckoutModal === "function") {
    window.openEarlyCheckoutModal(elapsedMins);
    resetSlider();
    return;
  }

  if (typeof window.executeStaffCheckout === "function") {
    await window.executeStaffCheckout(isAdhocActive);
    if (state.currentActiveAttendance && !state.currentActiveAttendance.checkout_time) {
      resetSlider();
    }
  } else {
    resetSlider();
  }
}

// ==========================================================================
// 1. CONDITIONAL DYNAMIC ISLAND PILL (0px WHEN IDLE)
// ==========================================================================
function renderTopDynamicPill() {
  const mount = document.getElementById("l26TopPill");
  if (!mount) return;

  const active = state.currentActiveAttendance;
  const isWorking = Boolean(active && active.checkin_time && !active.checkout_time);
  if (!isWorking) {
    if (_lastHashes.pill !== "idle") {
      _lastHashes.pill = "idle";
      mount.innerHTML = "";
    }
    return;
  }

  const elapsedFn = typeof window.getActiveShiftElapsedMinutes === "function"
    ? window.getActiveShiftElapsedMinutes
    : null;
  const mins = elapsedFn ? elapsedFn(active) : 0;
  const shortElapsed = formatShortElapsed(mins);
  const lang = getLanguage();
  const brandLabel = getStoreBrandLabel();
  const sig = `${lang}|${brandLabel}|${active.shift_name || ""}|${active.checkin_time}|${_islandExpanded}`;
  if (_lastHashes.pill === sig && document.getElementById("l26IslandTime")) {
    document.getElementById("l26IslandTime").textContent = shortElapsed;
    return;
  }
  _lastHashes.pill = sig;

  const activeShiftTitle = active.shift_name || t("l26.island_working", "Đang trực");
  const pillCheckinLabel = t("l26.in_prefix", "Vào");

  mount.innerHTML = `
    <div class="l26-island l26-tap ${_islandExpanded ? "expanded" : ""}" id="l26IslandPill" role="button" tabindex="0">
      <div class="l26-island-row">
        <div class="l26-island-left">
          <img class="l26-island-mini-logo" src="/icons/favicon.svg?v=20261104_fnbops_kv" alt="${escapeHtml(brandLabel)}" width="18" height="18">
          <span class="l26-pulse-dot"></span>
          <span>${escapeHtml(activeShiftTitle)} • ${escapeHtml(pillCheckinLabel)} ${escapeHtml(active.checkin_time)}</span>
        </div>
        <span class="l26-island-time l26-num" id="l26IslandTime">${escapeHtml(shortElapsed)}</span>
      </div>
      <div class="l26-island-drawer">
        <span>WiFi ${escapeHtml(getWifiDisplayLabel())}</span>
        <button type="button" class="l26-island-btn" id="l26IslandOpenAtt">${escapeHtml(t("l26.island_open_att", "Xem ca"))}</button>
      </div>
    </div>
  `;

  const pill = mount.querySelector("#l26IslandPill");
  pill?.addEventListener("click", () => {
    _islandExpanded = !_islandExpanded;
    triggerHaptic("tap");
    pill.classList.toggle("expanded", _islandExpanded);
  });
  mount.querySelector("#l26IslandOpenAtt")?.addEventListener("click", (e) => {
    e.stopPropagation();
    triggerHaptic("tap");
    if (typeof window.switchTab === "function") window.switchTab("attendance");
  });
}

// ==========================================================================
// 2. TAB: CHẤM CÔNG (HERO SEMI-CIRCLE ARC + BENTO KPI)
// ==========================================================================
function renderAttendanceWidgets(force = false) {
  const mount = document.getElementById("l26AttendanceMount");
  if (!mount) return;

  const lang = getLanguage();
  const statusData = state.lastAttendanceStatus || null;
  const active = state.currentActiveAttendance;
  const isWorking = Boolean(active && active.checkin_time && !active.checkout_time);
  const elapsedFn = typeof window.getActiveShiftElapsedMinutes === "function"
    ? window.getActiveShiftElapsedMinutes
    : null;
  const elapsedMins = isWorking && elapsedFn ? elapsedFn(active) : 0;
  const stdMins = (active && active.shift_key === "sang") ? 330 : 360;
  const pct = isWorking ? Math.min(100, Math.round((elapsedMins / stdMins) * 100)) : 0;

  const myNameNorm = removeAccents(getAuthName() || getAuthUsername() || "").toLowerCase();
  const monthRecs = getMonthRecords();
  const role = String(getAuthRole() || "STAFF").toUpperCase();
  const ownRecs = (role === "STAFF" && myNameNorm)
    ? monthRecs.filter((r) => removeAccents(r.name || "").toLowerCase().includes(myNameNorm))
    : monthRecs;

  const mNum = getCurrentMonthNum();
  const totalRecs = ownRecs.length;
  const lateRecs = ownRecs.filter((r) => (r.lateMins || 0) > 10).length;
  const onTimeRecs = Math.max(0, totalRecs - lateRecs);
  const disciplinePct = totalRecs > 0 ? Math.round((onTimeRecs / totalRecs) * 100) : 100;
  const totalHours = (ownRecs.reduce((s, r) => s + (r.mins || 0), 0) / 60).toFixed(1);
  const otHours = (ownRecs.reduce((s, r) => s + (r.otMins || 0), 0) / 60).toFixed(1);

  const today = new Date();
  const todayLabel = `${getDayLabel(getTodayMonIdx())}, ${String(today.getDate()).padStart(2, "0")}/${String(today.getMonth() + 1).padStart(2, "0")}`;
  const todayVN = `${String(today.getDate()).padStart(2, "0")}/${String(today.getMonth() + 1).padStart(2, "0")}`;
  const todayList = [];
  const todaySeenNorm = new Set();
  const pushTodayName = (rawName) => {
    const clean = String(rawName || "").trim();
    if (!clean) return;
    const norm = removeAccents(clean).toLowerCase();
    if (todaySeenNorm.has(norm)) return;
    todaySeenNorm.add(norm);
    todayList.push(clean);
  };
  if (isWorking) {
    pushTodayName(active.display_name || active.name || getAuthName() || active.username);
  }
  monthRecs.filter((r) => String(r.date || "").startsWith(todayVN)).forEach((r) => pushTodayName(r.name));
  const todayStaff = todayList.slice(0, 4);

  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const vn = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
    return ownRecs.filter((r) => String(r.date || "").startsWith(vn)).reduce((a, r) => a + (r.mins || 0), 0) / 60;
  });
  const max7 = Math.max(6, ...last7);
  const pts = last7.map((val, idx) => {
    const x = Math.round(4 + (idx / 6) * 132);
    const y = Math.round(24 - (val / max7) * 20);
    return `${x} ${y}`;
  });
  const linePath = `M ${pts.join(" L ")}`;
  const tipParts = pts[pts.length - 1].split(" ");

  const shiftState = (statusData && statusData.shift_state) || "";
  const isNetworkAllowed = statusData
    ? Boolean(statusData.is_network_allowed || statusData.is_cafe_wifi || state.simulatedWifiMode)
    : true;
  const canMgrAdhoc = Boolean(statusData && statusData.can_manager_adhoc_checkin);
  const lastClosed = (statusData && statusData.last_closed_record) || null;
  const isAdhocPending = Boolean(statusData && statusData.active_shift && statusData.active_shift.is_adhoc_manager);
  const wifiLabel = getWifiDisplayLabel();

  const sig = [
    lang,
    isWorking,
    active?.id || "",
    pct,
    mNum,
    totalRecs,
    lateRecs,
    todayStaff.join(","),
    wifiLabel,
    shiftState,
    isNetworkAllowed,
    canMgrAdhoc,
    lastClosed ? `${lastClosed.checkin_time}_${lastClosed.checkout_time}` : "",
    Boolean(state.simulatedWifiMode),
    role,
    isAdhocPending
  ].join("|");
  if (!force && _lastHashes.attendance === sig) return;
  _lastHashes.attendance = sig;

  const arcTotal = 345;
  const arcOffset = Math.round(arcTotal - (Math.max(isWorking ? pct : 12, 8) / 100) * arcTotal);
  const ringCirc = 264;
  const ringOffset = Math.round(ringCirc - (disciplinePct / 100) * ringCirc);

  let heroMetaLeft = t("l26.att_hero_meta_default", "Ca Sáng 06:00 • Ca Tối 17:00");
  let heroSubText = isNetworkAllowed
    ? t("l26.att_wifi_ready", "Sẵn sàng điểm danh WiFi quán")
    : t("l26.att_wifi_outside", "Ngoài phạm vi WiFi quán");
  let actionHtml = "";

  if (isWorking) {
    const workingShiftTitle = active.is_adhoc_manager || String(active.shift_key || "").startsWith("phat_sinh")
      ? t("l26.att_adhoc_title", "Ca Phát Sinh (Quản Lý)")
      : (active.shift_name || t("l26.att_in_shift", "Đang trong ca"));
    heroMetaLeft = `${workingShiftTitle} • ${t("l26.in_prefix", "Vào")} ${active.checkin_time}`;
    heroSubText = t("l26.att_working_sub", "Đã vào {time} • {pct}% ca", { time: active.checkin_time, pct });
    actionHtml = `
      <div class="l26-slide-track" id="l26CheckoutSlider">
        <div class="l26-slide-fill" id="l26SlideFill"></div>
        <span class="l26-slide-label" id="l26SlideLabel">${escapeHtml(t("l26.slide_checkout", "Trượt sang phải để Kết Thúc Ca"))}</span>
        <div class="l26-slide-thumb" id="l26SlideThumb">&rarr;</div>
      </div>
    `;
  } else if (shiftState === "COMPLETED" && lastClosed) {
    heroMetaLeft = t("l26.att_completed_meta", "Đã hoàn tất ca trực");
    heroSubText = t("l26.att_completed_sub", "Vào {in} • Ra {out} ({mins} phút)", {
      in: lastClosed.checkin_time,
      out: lastClosed.checkout_time,
      mins: lastClosed.total_mins || 0
    });
    const nextShiftName = lastClosed.shift_key === "sang"
      ? t("l26.next_evening_shift", "Ca Tối")
      : t("l26.next_morning_shift", "Ca Sáng ngày mai");
    const isMgrOrAdmin = ["MANAGER", "ADMIN"].includes(role);
    const mgrActionsHtml = isMgrOrAdmin
      ? `
        <div class="l26-inline-actions">
          <button type="button" class="l26-mini-btn emerald l26-tap" id="l26BtnReopenShift">${escapeHtml(t("l26.btn_reopen_shift", "Mở Lại Ca"))}</button>
          <button type="button" class="l26-mini-btn danger l26-tap" id="l26BtnDeleteShift">${escapeHtml(t("l26.btn_delete_shift", "Xóa Ca Lỗi"))}</button>
        </div>
      `
      : `
        <div class="l26-inline-actions">
          <button type="button" class="l26-mini-btn ghost l26-tap" id="l26BtnAskManagerUnlock">${escapeHtml(t("l26.btn_ask_unlock", "Quản lý mở lại ca"))}</button>
        </div>
      `;
    const adhocCtaHtml = canMgrAdhoc
      ? `
        <button type="button" class="l26-cta" id="l26DelegateCheckinBtn" style="margin-top:10px;">
          <span>${escapeHtml(t("l26.att_adhoc_title", "Vào Ca Phát Sinh (Quản Lý)"))}</span>
          <span class="l26-cta-circle">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
          </span>
        </button>
      `
      : "";
    actionHtml = `
      <div class="l26-completed-box">
        <div class="l26-completed-title">${escapeHtml(t("l26.att_done_today", "ĐÃ HOÀN TẤT CA HÔM NAY"))}</div>
        <div class="l26-completed-sub">${escapeHtml(t("l26.att_next_shift", "Ca tiếp theo: {next}", { next: nextShiftName }))}</div>
        ${mgrActionsHtml}
      </div>
      ${adhocCtaHtml}
    `;
  } else if (role === "ADMIN") {
    heroMetaLeft = t("l26.att_admin_meta", "Giám sát vận hành quán");
    heroSubText = t("l26.att_admin_sub", "Chế độ Chủ quán — Theo dõi ca trực bên dưới");
    actionHtml = `
      <div class="l26-completed-box">
        <div class="l26-completed-title" style="color:var(--l26-text);">${escapeHtml(t("l26.att_admin_mode", "Chế độ Chủ quán"))}</div>
        <div class="l26-completed-sub">${escapeHtml(t("l26.att_admin_mode_desc", "Xem trạng thái check-in/out & ca treo của nhân sự ngay bên dưới"))}</div>
      </div>
    `;
  } else if (shiftState === "OUTSIDE_SHIFT_HOURS") {
    const canOverrideLocal = Boolean(state.simulatedWifiMode);
    heroMetaLeft = t("l26.att_outside_hours", "Ngoài khung giờ ca trực");
    heroSubText = t("l26.att_outside_hours_sub", "Cổng check-in mở trước ca 30 phút.");
    actionHtml = `
      <button type="button" class="l26-cta muted" id="l26DelegateCheckinBtn" ${canOverrideLocal ? "" : "disabled"}>
        <span>${escapeHtml(canOverrideLocal ? t("l26.att_test_checkin", "Vào Ca (Chế độ Kiểm thử)") : t("l26.att_outside_hours", "Ngoài khung giờ ca trực"))}</span>
        <span class="l26-cta-circle">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6v6l4 2"/><circle cx="12" cy="12" r="9"/></svg>
        </span>
      </button>
    `;
  } else {
    const ctaLabel = isAdhocPending
      ? t("l26.att_adhoc_title", "Vào Ca Phát Sinh (Quản Lý)")
      : t("l26.att_checkin_cta", "Vào Ca Ngay");
    if (isAdhocPending) {
      heroMetaLeft = t("l26.att_adhoc_meta", "Ca Phát Sinh • Quản Lý");
      heroSubText = t("l26.att_adhoc_sub", "Tính công theo phút thực tế, trượt tan ca khi xong");
    }
    actionHtml = `
      <button type="button" class="l26-cta" id="l26DelegateCheckinBtn">
        <span>${escapeHtml(ctaLabel)}</span>
        <span class="l26-cta-circle">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
        </span>
      </button>
    `;
  }

  let heroHintHtml = "";
  if (!isNetworkAllowed && role !== "ADMIN") {
    const rawNet = (document.getElementById("netStatusTitle")?.textContent || "").trim();
    const netMsg = rawNet && !rawNet.includes("Đang kiểm tra")
      ? rawNet
      : t("l26.att_need_wifi", "Vui lòng kết nối WiFi quán để chấm công.");
    heroHintHtml = `<div class="l26-hero-hint warn">${escapeHtml(netMsg)}</div>`;
  } else if (!isWorking && role !== "ADMIN" && shiftState !== "COMPLETED") {
    heroHintHtml = `<div class="l26-hero-hint">${escapeHtml(t("l26.att_late_rule", "Đi trễ sau 10 phút đầu ca sẽ được ghi nhận vào bảng công."))}</div>`;
  }

  mount.innerHTML = `
    <div class="l26-large-row">
      <h2 class="l26-large-title">${escapeHtml(t("l26.att_title", "Chấm công"))}</h2>
      <span class="l26-pill l26-num">${escapeHtml(todayLabel)}</span>
    </div>

    <div class="l26-bezel">
      <div class="l26-core l26-core-pad">
        <div class="l26-meta-row">
          <span class="l26-meta-sub">${escapeHtml(heroMetaLeft)}</span>
          <span class="l26-wifi-pill ${isNetworkAllowed ? "" : "warn"}">
            <span style="width:6px;height:6px;border-radius:50%;background:currentColor;"></span>
            ${escapeHtml(isNetworkAllowed ? wifiLabel : t("l26.att_outside_wifi", "Ngoài WiFi quán"))}
          </span>
        </div>

        <div class="l26-arc-wrap">
          <svg width="268" height="118" viewBox="0 0 268 118" style="overflow:visible;">
            <defs>
              <linearGradient id="l26ArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#FF6B3D"/>
                <stop offset="100%" stop-color="#34D399"/>
              </linearGradient>
            </defs>
            <path d="M 24 108 A 110 110 0 0 1 244 108" fill="none" stroke="rgba(128,128,136,0.22)" stroke-width="11" stroke-linecap="round"/>
            <path d="M 24 108 A 110 110 0 0 1 244 108" fill="none" stroke="url(#l26ArcGrad)" stroke-width="11" stroke-linecap="round" stroke-dasharray="${arcTotal}" stroke-dashoffset="${arcOffset}"/>
          </svg>
          <div class="l26-arc-center">
            <div class="l26-hero-clock l26-num" id="l26LiveClockVal">${formatClockHMS()}</div>
            <div class="l26-hero-sub">${escapeHtml(heroSubText)}</div>
          </div>
        </div>

        ${actionHtml}
        ${heroHintHtml}
      </div>
    </div>

    <div class="l26-bento-asym">
      <div class="l26-widget" style="display:flex;flex-direction:column;justify-content:space-between;">
        <div class="l26-meta-sub">${escapeHtml(t("l26.att_ontime_month", "Đúng giờ T{m}", { m: mNum }))}</div>
        <div style="display:flex;align-items:center;justify-content:center;position:relative;margin:10px 0;">
          <svg width="102" height="102" viewBox="0 0 104 104">
            <circle cx="52" cy="52" r="42" fill="none" stroke="rgba(128,128,136,0.22)" stroke-width="9.5"/>
            <circle cx="52" cy="52" r="42" fill="none" stroke="var(--l26-emerald)" stroke-width="9.5" stroke-linecap="round" stroke-dasharray="${ringCirc}" stroke-dashoffset="${ringOffset}" transform="rotate(-90 52 52)"/>
          </svg>
          <div style="position:absolute;text-align:center;">
            <div class="l26-num l26-t-kpi l26-c-text" style="font-weight:800;">${disciplinePct}%</div>
            <div class="l26-t-micro l26-c-sub">${escapeHtml(t("l26.att_late_count", "{n} lần trễ", { n: lateRecs }))}</div>
          </div>
        </div>
        <div class="l26-num l26-t-cap l26-w-600 l26-c-text">${escapeHtml(t("l26.att_std_shifts", "{ok} / {total} ca chuẩn", { ok: onTimeRecs, total: totalRecs }))}</div>
      </div>

      <div class="l26-col-stack">
        <div class="l26-widget" style="display:flex;flex-direction:column;justify-content:space-between;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <span class="l26-meta-sub">${escapeHtml(t("l26.att_total_hours_month", "Tổng giờ T{m}", { m: mNum }))}</span>
            <span class="l26-num l26-t-micro l26-w-600 l26-c-or">+${otHours}h OT</span>
          </div>
          <div class="l26-num l26-t-kpi l26-c-text" style="font-weight:800;margin:2px 0;">${escapeHtml(t("l26.hours_value", "{h} giờ", { h: totalHours }))}</div>
          <svg width="100%" height="26" viewBox="0 0 140 26">
            <path d="${linePath}" fill="none" stroke="#FF6B3D" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="${tipParts[0]}" cy="${tipParts[1]}" r="3.2" fill="#34D399"/>
          </svg>
        </div>

        <div class="l26-widget l26-tap" id="l26GoRosterBtn" style="display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="l26-meta-sub">${escapeHtml(t("l26.att_today", "Hôm nay"))}</span>
            <span class="l26-num l26-t-micro l26-w-600 l26-c-em">${escapeHtml(t("l26.shifts_count", "{n} ca", { n: todayStaff.length }))}</span>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;margin-top:4px;">
            <div class="l26-av-pile">
              ${todayStaff.length
                ? todayStaff.map((n, idx) => `<span class="l26-av-circle" style="background:${AVATAR_PALETTE[idx % AVATAR_PALETTE.length]};">${escapeHtml(initialsOf(n))}</span>`).join("")
                : `<span class="l26-t-micro l26-c-sub">${escapeHtml(t("l26.att_none_checkedin", "Chưa check-in"))}</span>`}
            </div>
            <span class="l26-t-cap l26-w-600 l26-c-or">${escapeHtml(t("l26.att_schedule_link", "Lịch"))} &rsaquo;</span>
          </div>
        </div>
      </div>
    </div>
  `;

  mount.querySelector("#l26DelegateCheckinBtn")?.addEventListener("click", () => {
    triggerHaptic("tap");
    delegateClick("#btnCheckinPrimary");
  });
  mount.querySelector("#l26BtnReopenShift")?.addEventListener("click", () => {
    triggerHaptic("tap");
    if (typeof window.executeReopenShift === "function") window.executeReopenShift();
  });
  mount.querySelector("#l26BtnDeleteShift")?.addEventListener("click", () => {
    triggerHaptic("tap");
    if (typeof window.executeDeleteShift === "function") window.executeDeleteShift();
  });
  mount.querySelector("#l26BtnAskManagerUnlock")?.addEventListener("click", () => {
    triggerHaptic("tap");
    if (typeof window.promptManagerUnlockShift === "function") window.promptManagerUnlockShift();
  });
  mount.querySelector("#l26GoRosterBtn")?.addEventListener("click", () => {
    triggerHaptic("tap");
    if (typeof window.switchTab === "function") window.switchTab("roster");
  });
  bindCheckoutSlider(mount);
}

function bindCheckoutSlider(mount) {
  const slider = mount.querySelector("#l26CheckoutSlider");
  const thumb = mount.querySelector("#l26SlideThumb");
  const fill = mount.querySelector("#l26SlideFill");
  if (!slider || !thumb || !fill) return;

  let dragging = false;
  let startX = 0;
  let maxDist = 1;

  const setOffset = (dx) => {
    const clamped = Math.max(0, Math.min(maxDist, dx));
    thumb.style.transform = `translate3d(${clamped}px, 0, 0)`;
    fill.style.width = `${52 + clamped}px`;
    return clamped / maxDist;
  };

  thumb.addEventListener("pointerdown", (e) => {
    dragging = true;
    startX = e.clientX;
    maxDist = Math.max(40, slider.clientWidth - 52);
    thumb.setPointerCapture?.(e.pointerId);
  });

  thumb.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    setOffset(e.clientX - startX);
  });

  const endDrag = async (e) => {
    if (!dragging) return;
    dragging = false;
    const ratio = setOffset(e.clientX - startX);
    if (ratio >= 0.8) {
      triggerHaptic("success");
      setOffset(maxDist);
      await triggerLiquid26Checkout(() => resetSliderVisual(thumb, fill));
    } else {
      resetSliderVisual(thumb, fill);
    }
  };
  thumb.addEventListener("pointerup", endDrag);
  thumb.addEventListener("pointercancel", () => {
    dragging = false;
    resetSliderVisual(thumb, fill);
  });
}

// ==========================================================================
// 3. TAB: LỊCH CA (SEGMENT + 7-DAY CALENDAR STRIP + REAL SHIFT CARDS)
// ==========================================================================
function resolveRosterDisplayName(val, staffDirectory = {}) {
  if (!val) return { username: "", name: "" };
  const rawKey = typeof val === "string" ? val : (val.username || val.full_name || val.name || "");
  const dirInfo = (rawKey && staffDirectory && staffDirectory[rawKey]) || null;
  const label = (dirInfo && dirInfo.full_name) || (typeof val === "string" ? val : (val.full_name || val.name || val.username || ""));
  return { username: rawKey, name: label };
}

function buildShiftSlots(periodObj, periodKey, staffDirectory = {}, includeEmpty = false) {
  const obj = periodObj && typeof periodObj === "object" ? periodObj : {};
  const out = [];

  const addFixed = (val, roleLabel, slotType, isBarista = false) => {
    const { username, name } = resolveRosterDisplayName(val, staffDirectory);
    if (name) {
      out.push({ name, username, role: roleLabel, slotType, isBarista, isEmpty: false, isReinforcement: false });
    } else if (includeEmpty) {
      out.push({
        name: t("l26.roster_unassigned", "Chưa phân công"),
        username: "",
        role: roleLabel,
        slotType,
        isBarista,
        isEmpty: true,
        isReinforcement: false
      });
    }
  };

  addFixed(obj.manager, t("l26.role_manager", "Quản lý"), "manager", false);
  addFixed(obj.barista, t("l26.role_barista", "Pha chế"), "barista", true);

  const svcList = Array.isArray(obj.service) ? obj.service : [];
  if (periodKey === "evening") {
    addFixed(obj.service_17 || svcList[0], t("l26.role_service_17", "Phục vụ 17h"), "service_17", false);
    addFixed(obj.service_18 || svcList[1], t("l26.role_service_18", "Phục vụ 18h"), "service_18", false);
  } else {
    addFixed(svcList[0], t("l26.role_service_n", "Phục vụ {n}", { n: 1 }), "service_1", false);
    addFixed(svcList[1], t("l26.role_service_n", "Phục vụ {n}", { n: 2 }), "service_2", false);
  }

  for (let idx = 2; idx < svcList.length; idx++) {
    if (svcList[idx]) {
      addFixed(svcList[idx], t("l26.role_service_n", "Phục vụ {n}", { n: idx + 1 }), `service_${idx + 1}`, false);
    }
  }

  const reinfs = Array.isArray(obj.reinforcements) ? obj.reinforcements : [];
  reinfs.forEach((rf) => {
    const { username, name } = resolveRosterDisplayName(rf, staffDirectory);
    if (name) {
      out.push({
        name,
        username,
        role: t("l26.role_reinf_short", "T.Cường"),
        slotType: "reinforcement",
        isBarista: false,
        isEmpty: false,
        isReinforcement: true
      });
    }
  });

  return out;
}

function renderRosterWidget(force = false) {
  const mount = document.getElementById("l26RosterMount");
  if (!mount) return;

  const lang = getLanguage();
  if (state.currentWeekPage === -1 && _rosterSegIdx !== 1) {
    _rosterSegIdx = 1;
  } else if (state.currentWeekPage === 0 && _rosterSegIdx !== 0) {
    _rosterSegIdx = 0;
  }

  const weekKey = _rosterSegIdx === 1 ? "next" : "current";
  const cache = state.currentRosterWeeksCache || {};
  const payload = cache[weekKey] || (weekKey === "next" ? state.currentNextWeekRosterData : null);

  if (!payload && !_rosterFetchedKeys.has(weekKey) && typeof window.fetchRosterWeekData === "function") {
    _rosterFetchedKeys.add(weekKey);
    Promise.resolve(window.fetchRosterWeekData(weekKey, false)).then(() => {
      refreshLiquid26Widgets("roster", true);
    }).catch(() => {});
  }

  const weekObj = (payload && payload.week) || {};
  const weekId = weekObj.week_id || (weekKey === "next" ? t("l26.roster_next_week", "Tuần tới") : t("l26.roster_this_week", "Tuần này"));
  const days = (payload && Array.isArray(payload.days) && payload.days.length === 7)
    ? payload.days
    : buildWeekDaysFallback(weekKey === "next");
  const safeDayIdx = Math.max(0, Math.min(6, _selectedDayIdx));
  const selectedIso = days[safeDayIdx];
  const dayShifts = (weekObj.shifts && weekObj.shifts[selectedIso]) || {};
  const staffDirectory = (payload && payload.staff_directory) || {};

  const role = String(getAuthRole() || "STAFF").toUpperCase();
  const canEditSlots = role !== "STAFF";
  const morningSlots = buildShiftSlots(dayShifts.morning, "morning", staffDirectory, canEditSlots);
  const eveningSlots = buildShiftSlots(dayShifts.evening, "evening", staffDirectory, canEditSlots);

  const mAssigned = morningSlots.filter((s) => !s.isEmpty && !s.isReinforcement).length;
  const mRequired = Math.max(morningSlots.filter((s) => !s.isReinforcement).length, 4);
  const mReinfCount = morningSlots.filter((s) => s.isReinforcement).length;
  const eAssigned = eveningSlots.filter((s) => !s.isEmpty && !s.isReinforcement).length;
  const eRequired = Math.max(eveningSlots.filter((s) => !s.isReinforcement).length, 4);
  const eReinfCount = eveningSlots.filter((s) => s.isReinforcement).length;

  const sigSlotsKey = [...morningSlots, ...eveningSlots].map((s) => `${s.slotType}:${s.username || (s.isEmpty ? "_" : s.name)}`).join(",");
  const sig = `${lang}|${_rosterSegIdx}|${safeDayIdx}|${weekId}|${selectedIso}|${role}|${sigSlotsKey}`;
  if (!force && _lastHashes.roster === sig) return;
  _lastHashes.roster = sig;

  const renderSlotRows = (slots, period, emptyText) => {
    if (!slots.length) {
      return `<div class="l26-row"><span class="l26-t-cap l26-c-sub">${escapeHtml(emptyText)}</span></div>`;
    }
    const rowsHtml = slots.map((p) => {
      const avClass = p.isEmpty ? "l26-staff-av empty" : "l26-staff-av";
      const avText = p.isEmpty ? "+" : initialsOf(p.name);
      const nameClass = p.isEmpty ? "l26-row-empty-name l26-w-500" : "l26-w-600";
      const badgeClass = p.isReinforcement ? "reinf" : (p.isBarista ? "barista" : "");
      const rowClickable = canEditSlots && !p.isReinforcement;
      const rightHint = rowClickable
        ? `<span class="l26-row-edit-hint">${escapeHtml(p.isEmpty ? t("l26.roster_assign", "Gán") : t("l26.roster_swap", "Đổi"))} &rsaquo;</span>`
        : (canEditSlots && p.isReinforcement
          ? `<button type="button" class="l26-reinf-del-btn" data-l26-del-reinf="true" data-l26-period="${escapeHtml(period)}" data-l26-user="${escapeHtml(p.username || "")}" data-l26-name="${escapeHtml(p.name)}" title="${escapeHtml(t("l26.roster_remove_reinf", "Gỡ tăng cường"))}">&times;</button>`
          : "");
      return `
        <div class="l26-row ${rowClickable ? "clickable" : ""}" ${rowClickable ? `data-l26-edit-period="${escapeHtml(period)}" data-l26-slot-type="${escapeHtml(p.slotType)}" data-l26-slot-user="${escapeHtml(p.username || "")}" data-l26-slot-label="${escapeHtml(p.role)}"` : ""}>
          <div class="l26-staff-left">
            <span class="${avClass}">${escapeHtml(avText)}</span>
            <span class="l26-t-card ${nameClass}" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(p.name)}</span>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
            <span class="l26-role-badge ${badgeClass}">${escapeHtml(p.role)}</span>
            ${rightHint}
          </div>
        </div>
      `;
    }).join("");

    const addReinfHtml = canEditSlots
      ? `
        <button type="button" class="l26-add-reinf-btn l26-tap" data-l26-add-reinf="${escapeHtml(period)}">
          ${escapeHtml(t("l26.roster_add_reinf", "+ Thêm nhân sự tăng cường"))}
        </button>
      `
      : "";
    return rowsHtml + addReinfHtml;
  };

  mount.innerHTML = `
    <div class="l26-large-row">
      <h2 class="l26-large-title">${escapeHtml(t("l26.roster_title", "Lịch ca"))}</h2>
      <span class="l26-pill orange">${escapeHtml(weekId)}</span>
    </div>

    <div class="l26-seg">
      <div class="l26-seg-thumb" style="transform:translate3d(${_rosterSegIdx * 100}%,0,0);"></div>
      <button type="button" class="l26-seg-btn" data-l26-rseg="0">${escapeHtml(t("l26.roster_this_week", "Tuần này"))}</button>
      <button type="button" class="l26-seg-btn" data-l26-rseg="1">${escapeHtml(t("l26.roster_next_week", "Tuần tới"))}</button>
      <button type="button" class="l26-seg-btn" data-l26-rseg="2">${escapeHtml(t("l26.roster_register", "Đăng ký ca"))}</button>
    </div>

    <div class="l26-week-strip">
      ${days.map((iso, idx) => {
        const dayNum = iso.slice(8, 10).replace(/^0/, "") || String(idx + 1);
        return `
          <button type="button" class="l26-day-pill ${idx === safeDayIdx ? "active" : ""}" data-l26-day="${idx}">
            <span class="l26-day-lbl">${escapeHtml(getDayLabel(idx))}</span>
            <span class="l26-day-num">${escapeHtml(dayNum)}</span>
          </button>
        `;
      }).join("")}
    </div>

    <div class="l26-section-cap">
      <span>${escapeHtml(t("l26.roster_morning_cap", "Ca Sáng • 06:00 - 11:30"))}</span>
      <span class="l26-pill ${mAssigned >= mRequired ? "emerald" : ""}">${escapeHtml(t("l26.roster_slots_count", "{a}/{r} vị trí", { a: mAssigned, r: mRequired }))}${mReinfCount ? ` +${mReinfCount} TC` : ""}</span>
    </div>
    <div class="l26-bezel">
      <div class="l26-core">
        ${renderSlotRows(morningSlots, "morning", t("l26.roster_morning_empty", "Chưa phân ca sáng ngày này"))}
      </div>
    </div>

    <div class="l26-section-cap">
      <span>${escapeHtml(t("l26.roster_evening_cap", "Ca Tối • 17:00 - 23:00"))}</span>
      <div style="display:flex;align-items:center;gap:6px;">
        <span class="l26-pill ${eAssigned >= eRequired ? "emerald" : ""}">${escapeHtml(t("l26.roster_slots_count", "{a}/{r} vị trí", { a: eAssigned, r: eRequired }))}${eReinfCount ? ` +${eReinfCount} TC` : ""}</span>
        ${role === "STAFF" ? `<button type="button" class="l26-pill l26-pill-btn orange" id="l26RosterActionPill">${escapeHtml(t("l26.roster_ask_swap", "Xin đổi ca"))}</button>` : ""}
      </div>
    </div>
    <div class="l26-bezel">
      <div class="l26-core">
        ${renderSlotRows(eveningSlots, "evening", t("l26.roster_evening_empty", "Chưa phân ca tối ngày này"))}
      </div>
    </div>
  `;

  mount.querySelectorAll("[data-l26-rseg]").forEach((btn) => {
    btn.addEventListener("click", () => {
      triggerHaptic("tap");
      const idx = parseInt(btn.getAttribute("data-l26-rseg") || "0", 10);
      if (idx === 2) {
        if (typeof window.openShiftRegistrationModal === "function") window.openShiftRegistrationModal();
        else delegateClick("#btnOpenShiftRegistration");
        return;
      }
      _rosterSegIdx = idx;
      state.currentWeekPage = idx === 1 ? -1 : 0;
      const targetWeekKey = idx === 1 ? "next" : "current";
      if (typeof window.fetchRosterWeekData === "function") {
        Promise.resolve(window.fetchRosterWeekData(targetWeekKey, false))
          .then(() => {
            if (typeof window.renderTabRoster === "function") window.renderTabRoster();
            renderRosterWidget(true);
          })
          .catch(() => {
            if (typeof window.renderTabRoster === "function") window.renderTabRoster();
            renderRosterWidget(true);
          });
      } else {
        if (typeof window.renderTabRoster === "function") window.renderTabRoster();
        renderRosterWidget(true);
      }
    });
  });

  mount.querySelectorAll("[data-l26-day]").forEach((btn) => {
    btn.addEventListener("click", () => {
      triggerHaptic("tap");
      _selectedDayIdx = parseInt(btn.getAttribute("data-l26-day") || "0", 10);
      renderRosterWidget(true);
    });
  });

  mount.querySelectorAll("[data-l26-edit-period]").forEach((rowEl) => {
    rowEl.addEventListener("click", () => {
      if (!canEditSlots || typeof window.openUpdateShiftModal !== "function") return;
      triggerHaptic("tap");
      const period = rowEl.getAttribute("data-l26-edit-period") || "morning";
      const slotType = rowEl.getAttribute("data-l26-slot-type") || "service_1";
      const slotUser = rowEl.getAttribute("data-l26-slot-user") || "";
      const slotLabel = rowEl.getAttribute("data-l26-slot-label") || t("l26.role_staff", "Nhân sự");
      window.openUpdateShiftModal(weekId, selectedIso, period, slotType, slotUser || null, slotLabel);
    });
  });

  mount.querySelectorAll("[data-l26-add-reinf]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!canEditSlots || typeof window.openUpdateShiftModal !== "function") return;
      triggerHaptic("tap");
      const period = btn.getAttribute("data-l26-add-reinf") || "morning";
      window.openUpdateShiftModal(weekId, selectedIso, period, "reinforcement", null, t("l26.role_reinf_full", "Tăng Cường"));
    });
  });

  mount.querySelectorAll("[data-l26-del-reinf]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!canEditSlots || typeof window.handleRemoveReinforcement !== "function") return;
      triggerHaptic("tap");
      const period = btn.getAttribute("data-l26-period") || "morning";
      const rUser = btn.getAttribute("data-l26-user") || "";
      const rName = btn.getAttribute("data-l26-name") || rUser;
      window.handleRemoveReinforcement(weekId, selectedIso, period, rUser, rName);
    });
  });

  mount.querySelector("#l26RosterActionPill")?.addEventListener("click", () => {
    triggerHaptic("tap");
    if (role === "STAFF") {
      if (typeof window.openShiftRegistrationModal === "function") window.openShiftRegistrationModal();
      else delegateClick("#btnOpenShiftRegistration");
    } else {
      if (!delegateClick("#btnRosterPublish") && typeof window.handleRosterPublish === "function") {
        window.handleRosterPublish();
      }
    }
  });
}

// ==========================================================================
// 4. TAB: PHIẾU LƯƠNG (BURNT TERRACOTTA WALLET + DONUT + OSS ACTIONS)
// ==========================================================================
function matchesCurrentUserRecord(recName, myName, myUsername) {
  const recNorm = removeAccents(recName || "").trim().toLowerCase();
  if (!recNorm) return false;
  const candidates = new Set();
  const pushCand = (v) => {
    const n = removeAccents(String(v || "")).trim().toLowerCase();
    if (n) candidates.add(n);
  };
  pushCand(myName);
  pushCand(myUsername);
  const canonFn = typeof window !== "undefined" && typeof window.getCanonicalStaffName === "function"
    ? window.getCanonicalStaffName
    : null;
  if (canonFn) {
    if (myName) pushCand(canonFn(myName));
    if (myUsername) pushCand(canonFn(myUsername));
  }
  try {
    const rawSN = typeof localStorage !== "undefined"
      ? (localStorage.getItem("fnbops_sheet_names") || localStorage.getItem("vnaigc_sheet_names"))
      : null;
    if (rawSN) {
      const arr = JSON.parse(rawSN);
      if (Array.isArray(arr)) arr.forEach(pushCand);
    }
  } catch (_) {}
  if (candidates.has(recNorm)) return true;
  if (canonFn) {
    const recCanon = removeAccents(canonFn(recName) || "").trim().toLowerCase();
    if (recCanon && candidates.has(recCanon)) return true;
  }
  return false;
}

function renderPayslipWidgets(force = false) {
  const mount = document.getElementById("l26PayslipMount");
  if (!mount) return;

  const lang = getLanguage();
  const m = state.currentMonth || currentRealtimeMonth;
  const mNum = getCurrentMonthNum();
  const recs = getMonthRecords();
  const role = String(getAuthRole() || "STAFF").toUpperCase();
  const isAdmin = role === "ADMIN";
  const isManager = role === "MANAGER";
  const mgrMode = isManager ? (state.managerPayslipMode || "self") : "";
  const myName = getAuthName() || getAuthUsername() || "";
  const myUsername = getAuthUsername() || "";

  if (isManager && mgrMode === "staff") {
    const staffCount = new Set(recs.map((r) => r.name).filter(Boolean)).size;
    const sig = `${lang}|${mNum}|${role}|staff|${staffCount}`;
    if (!force && _lastHashes.payslip === sig) return;
    _lastHashes.payslip = sig;

    mount.innerHTML = `
      <div class="l26-large-row">
        <h2 class="l26-large-title">${escapeHtml(t("l26.payslip_title", "Phiếu lương"))}</h2>
        <button type="button" class="l26-pill l26-pill-btn orange l26-tap" id="l26PayslipMonthBtn">${escapeHtml(t("l26.month_n", "Tháng {m}", { m: mNum }))} &#9662;</button>
      </div>
      <div class="l26-widget" style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:4px;">
        <span class="l26-t-body l26-w-600 l26-c-text">${escapeHtml(t("l26.payslip_staff_mode", "Lương nhân viên"))}</span>
        <span class="l26-pill emerald">${escapeHtml(t("l26.staff_count", "{n} nhân sự", { n: staffCount }))}</span>
      </div>
    `;
    mount.querySelector("#l26PayslipMonthBtn")?.addEventListener("click", () => {
      triggerHaptic("tap");
      delegateClick("#monthFilterBtn");
    });
    return;
  }

  let targetRecs = recs;
  let targetBadge = t("l26.payslip_store_month", "Toàn quán • Tháng {m}", { m: mNum });
  let bonus = 0;
  let advance = 0;
  let deduction = 0;
  let lookupName = myName;
  const cache = state.serverPayrollSummaryCache || {};
  const canonFn = typeof window !== "undefined" && typeof window.getCanonicalStaffName === "function"
    ? window.getCanonicalStaffName
    : null;

  let basePay = 0;
  let netPay = 0;
  let totalHours = "0.0";
  let shiftCount = 0;
  let rateSample = 0;
  let serverMatched = false;

  if (!isAdmin) {
    targetRecs = recs.filter((r) => matchesCurrentUserRecord(r.name, myName, myUsername));
    lookupName = (targetRecs[0] && targetRecs[0].name) || (canonFn ? canonFn(myName) : myName) || myName;
    const canonLookup = canonFn ? canonFn(lookupName) : lookupName;
    const canonMyName = canonFn ? canonFn(myName) : myName;
    const canonUser = canonFn ? canonFn(myUsername) : myUsername;

    bonus = getStaffBonusSummary(m, lookupName).total || getStaffBonusSummary(m, myName).total || 0;
    advance = getStaffAdvanceSummary(m, lookupName) || getStaffAdvanceSummary(m, myName) || 0;
    deduction = getStaffDeductionSummary(m, lookupName).total || getStaffDeductionSummary(m, myName).total || 0;

    basePay = targetRecs.reduce((s, r) => s + (r.totalCost || 0), 0);
    shiftCount = targetRecs.length;
    totalHours = (targetRecs.reduce((s, r) => s + (r.mins || 0), 0) / 60).toFixed(1);
    const recWithRate = targetRecs.find((r) => (r.hourlyRate || r.wage || r.rate) > 0);
    rateSample = recWithRate ? (recWithRate.hourlyRate || recWithRate.wage || recWithRate.rate || 0) : 0;

    let sB = [lookupName, canonLookup, myName, canonMyName, myUsername, canonUser]
      .filter(Boolean)
      .map((k) => cache[`${m}_${k}`])
      .find(Boolean) || null;
    if (!sB && Array.isArray(cache[`${m}_all`])) {
      sB = cache[`${m}_all`].find((item) => matchesCurrentUserRecord(item.staff_name, myName, myUsername)) || null;
    }

    if (sB) {
      serverMatched = true;
      if (sB.standard_pay != null) basePay = Number(sB.standard_pay);
      if (sB.eval_bonus != null) bonus = Number(sB.eval_bonus);
      if (sB.advance_amount != null) advance = Math.max(Number(sB.advance_amount), advance);
      if (sB.late_penalty_total != null || sB.eval_deductions != null) {
        deduction = Number(sB.late_penalty_total || 0) + Number(sB.eval_deductions || 0);
      } else if (sB.total_deductions != null) {
        deduction = Math.max(0, Number(sB.total_deductions) - advance);
      }
      netPay = sB.net_pay != null
        ? Number(sB.net_pay)
        : Math.max(0, Math.round(basePay + bonus - advance - deduction));
      if (sB.total_shifts != null) shiftCount = Number(sB.total_shifts);
      if (sB.total_hours != null) totalHours = Number(sB.total_hours).toFixed(1);
      if (sB.base_wage) rateSample = Number(sB.base_wage);
    } else {
      netPay = Math.max(0, basePay + bonus - (advance + deduction));
      const fetchName = canonLookup || lookupName || myName;
      const fk = `${m}_${fetchName}`;
      if (m !== "all" && fetchName && typeof window.fetchServerPayrollSummary === "function" && !_payrollFetchedKeys.has(fk)) {
        _payrollFetchedKeys.add(fk);
        window.fetchServerPayrollSummary(m, fetchName).catch(() => {});
      }
    }
    const syncState = serverMatched
      ? t("l26.reconciled", "Đã đối soát")
      : t("l26.reconciling", "Đang đối soát");
    targetBadge = `${syncState} • ${myName || t("l26.scope_personal", "Cá nhân")}`;
  } else {
    const serverAll = cache[`${m}_all`];
    if (Array.isArray(serverAll) && serverAll.length) {
      serverMatched = true;
      let sumHours = 0;
      serverAll.forEach((row) => {
        const sName = row.staff_name || "";
        const bVal = row.eval_bonus != null ? Number(row.eval_bonus) : (getStaffBonusSummary(m, sName).total || 0);
        const aLocal = m === "8" ? 0 : (getStaffAdvanceSummary(m, sName) || 0);
        const aVal = row.advance_amount != null ? Math.max(Number(row.advance_amount), aLocal) : aLocal;
        const dVal = (row.late_penalty_total != null || row.eval_deductions != null)
          ? Number(row.late_penalty_total || 0) + Number(row.eval_deductions || 0)
          : (row.total_deductions != null ? Math.max(0, Number(row.total_deductions) - aVal) : (getStaffDeductionSummary(m, sName).total || 0));
        const stPay = row.standard_pay != null ? Number(row.standard_pay) : 0;
        const rNet = row.net_pay != null ? Number(row.net_pay) : Math.max(0, Math.round(stPay + bVal - aVal - dVal));
        basePay += stPay;
        bonus += bVal;
        advance += aVal;
        deduction += dVal;
        netPay += rNet;
        shiftCount += Number(row.total_shifts || 0);
        sumHours += Number(row.total_hours || 0);
      });
      totalHours = sumHours.toFixed(1);
    } else {
      Array.from(new Set(recs.map((r) => r.name).filter(Boolean))).forEach((n) => {
        bonus += getStaffBonusSummary(m, n).total || 0;
        advance += (m === "8" ? 0 : getStaffAdvanceSummary(m, n)) || 0;
        deduction += getStaffDeductionSummary(m, n).total || 0;
      });
      basePay = targetRecs.reduce((s, r) => s + (r.totalCost || 0), 0);
      shiftCount = targetRecs.length;
      totalHours = (targetRecs.reduce((s, r) => s + (r.mins || 0), 0) / 60).toFixed(1);
      netPay = Math.max(0, basePay + bonus - (advance + deduction));
      if (m !== "all" && typeof window.fetchServerPayrollSummary === "function" && !_payrollFetchedKeys.has(`${m}_all`)) {
        _payrollFetchedKeys.add(`${m}_all`);
        window.fetchServerPayrollSummary(m).catch(() => {});
      }
    }
  }

  const brandLabel = getStoreBrandLabel();
  const minusTotal = advance + deduction;
  const thirdLabel = rateSample
    ? t("l26.payslip_rate_label", "Đơn giá/h")
    : t("l26.payslip_scope_label", "Phạm vi");
  const thirdVal = rateSample
    ? formatVnd(rateSample)
    : (isAdmin ? t("l26.scope_store", "Toàn quán") : t("l26.scope_personal", "Cá nhân"));

  const sig = `${lang}|${brandLabel}|${mNum}|${role}|${mgrMode}|${shiftCount}|${netPay}|${bonus}|${minusTotal}|${serverMatched}|${rateSample || 0}`;
  if (!force && _lastHashes.payslip === sig) return;
  _lastHashes.payslip = sig;

  const circ = 239;
  const sumAll = Math.max(1, basePay + bonus + minusTotal);
  const sBase = Math.max(4, Math.round((basePay / sumAll) * circ));
  const sBonus = bonus > 0 ? Math.max(6, Math.round((bonus / sumAll) * circ)) : 0;
  const sMinus = minusTotal > 0 ? Math.max(6, Math.round((minusTotal / sumAll) * circ)) : 0;

  mount.innerHTML = `
    <div class="l26-large-row">
      <h2 class="l26-large-title">${escapeHtml(t("l26.payslip_title", "Phiếu lương"))}</h2>
      <button type="button" class="l26-pill l26-pill-btn orange l26-tap" id="l26PayslipMonthBtn">${escapeHtml(t("l26.month_n", "Tháng {m}", { m: mNum }))} &#9662;</button>
    </div>

    <div class="l26-wallet">
      <div class="l26-wallet-top">
        <span class="l26-wallet-label">${escapeHtml(serverMatched ? t("l26.wallet_verified", "THỰC NHẬN ĐÃ ĐỐI SOÁT") : t("l26.wallet_estimated", "THỰC NHẬN TẠM TÍNH"))}</span>
        <span class="l26-wallet-brand">
          <img class="l26-logo-img" src="/icons/favicon.svg?v=20261104_fnbops_kv" alt="${escapeHtml(brandLabel)}" width="22" height="22">
          <span>${escapeHtml(brandLabel)}</span>
        </span>
      </div>
      <div class="l26-wallet-amount l26-num">${escapeHtml(formatVnd(netPay))}</div>
      <div class="l26-wallet-badge">${serverMatched ? `<span class="l26-wallet-dot" aria-hidden="true"></span>` : ""}<span>${escapeHtml(targetBadge)}</span></div>
      <div class="l26-wallet-grid">
        <div>
          <div class="l26-wallet-val l26-num">${escapeHtml(t("l26.shifts_count", "{n} ca", { n: shiftCount }))}</div>
          <div class="l26-wallet-lbl">${escapeHtml(t("l26.payslip_shifts_lbl", "Số ca"))}</div>
        </div>
        <div>
          <div class="l26-wallet-val l26-num">${escapeHtml(t("l26.hours_value", "{h} giờ", { h: totalHours }))}</div>
          <div class="l26-wallet-lbl">${escapeHtml(t("l26.payslip_hours_lbl", "Giờ công"))}</div>
        </div>
        <div>
          <div class="l26-wallet-val l26-num">${escapeHtml(thirdVal)}</div>
          <div class="l26-wallet-lbl">${escapeHtml(thirdLabel)}</div>
        </div>
      </div>
    </div>

    <div class="l26-bento-asym">
      <div class="l26-widget" style="display:flex;flex-direction:column;justify-content:space-between;align-items:center;">
        <div class="l26-meta-sub" style="width:100%;">${escapeHtml(t("l26.payslip_breakdown", "Cơ cấu thu nhập"))}</div>
        <div style="position:relative;display:flex;align-items:center;justify-content:center;margin:8px 0;">
          <svg width="102" height="102" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="38" fill="none" stroke="rgba(128,128,136,0.22)" stroke-width="11"/>
            <circle cx="50" cy="50" r="38" fill="none" stroke="#E05A33" stroke-width="11" stroke-linecap="round"
              stroke-dasharray="${sBase} ${circ}" transform="rotate(-90 50 50)"/>
            ${sBonus ? `<circle cx="50" cy="50" r="38" fill="none" stroke="#34D399" stroke-width="11" stroke-linecap="round"
              stroke-dasharray="${sBonus} ${circ}" stroke-dashoffset="${-sBase}" transform="rotate(-90 50 50)"/>` : ""}
            ${sMinus ? `<circle cx="50" cy="50" r="38" fill="none" stroke="#FBBF24" stroke-width="11" stroke-linecap="round"
              stroke-dasharray="${sMinus} ${circ}" stroke-dashoffset="${-(sBase + sBonus)}" transform="rotate(-90 50 50)"/>` : ""}
          </svg>
          <span class="l26-num l26-t-cap l26-w-700 l26-c-text" style="position:absolute;">${escapeHtml(t("l26.month_n", "Tháng {m}", { m: mNum }))}</span>
        </div>
        <div class="l26-num l26-t-micro l26-c-sub">${escapeHtml(t("l26.payslip_base_pay", "Cơ bản: {amt}", { amt: formatVnd(basePay) }))}</div>
      </div>

      <div class="l26-col-stack">
        <div class="l26-widget" style="display:flex;flex-direction:column;justify-content:space-between;">
          <span class="l26-meta-sub">${escapeHtml(t("l26.payslip_bonus", "Thưởng nóng"))}</span>
          <span class="l26-num l26-t-kpi l26-c-em">+${escapeHtml(formatVnd(bonus))}</span>
        </div>
        <div class="l26-widget" style="display:flex;flex-direction:column;justify-content:space-between;">
          <span class="l26-meta-sub">${escapeHtml(t("l26.payslip_deductions", "Ứng & Khấu trừ"))}</span>
          <span class="l26-num l26-t-kpi l26-c-am">-${escapeHtml(formatVnd(minusTotal))}</span>
        </div>
      </div>
    </div>

    <div class="l26-bezel">
      <div class="l26-core">
        <div class="l26-row clickable" id="l26OpenLedgerRow">
          <div>
            <div class="l26-t-card l26-c-or">${escapeHtml(isAdmin ? t("l26.payslip_export_title", "Xuất bảng lương Excel & Sổ cái") : t("l26.payslip_detail_title", "Xem Bảng Công 31 Ngày"))}</div>
            <div class="l26-t-cap l26-c-sub" style="margin-top:2px;">${escapeHtml(isAdmin ? t("l26.payslip_export_sub", "Tổng hợp công, thưởng/phạt & tải file Excel") : t("l26.payslip_detail_sub", "Kiểm tra chi tiết giờ vào/ra từng ca"))}</div>
          </div>
          <span class="l26-row-chev">&rsaquo;</span>
        </div>
      </div>
    </div>
  `;

  mount.querySelector("#l26PayslipMonthBtn")?.addEventListener("click", () => {
    triggerHaptic("tap");
    delegateClick("#monthFilterBtn");
  });
  mount.querySelector("#l26OpenLedgerRow")?.addEventListener("click", () => {
    triggerHaptic("tap");
    if (isAdmin) {
      if (!delegateClick("#btnExportPayrollExcelMobile")) {
        document.getElementById("staffPortalContainer")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } else if (typeof window.openStaffShiftsDetailModal === "function") {
      window.openStaffShiftsDetailModal(lookupName);
    } else {
      document.getElementById("staffPortalContainer")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
}

// ==========================================================================
// 5. TAB: QUẢN TRỊ (LIVE RADAR + 2x2 TILES + MULTI-CHANNEL SUMMARY)
// ==========================================================================
function ensureStoreConfigLoaded() {
  if ((typeof window !== "undefined" && window.currentStoreConfig) || _storeConfigLoading || _storeConfigFailed) return;
  _storeConfigLoading = true;
  Promise.resolve(fetchStoreConfigApi())
    .then(async (res) => {
      if (res && res.config) return res;
      if (res && res.ok && typeof res.json === "function") return await res.json();
      return null;
    })
    .then((data) => {
      if (data && data.config) {
        window.currentStoreConfig = data.config;
        refreshLiquid26Widgets("ops", true);
        refreshLiquid26Widgets("attendance", true);
        refreshLiquid26Widgets("payslip", true);
      } else {
        _storeConfigFailed = true;
      }
    })
    .catch(() => { _storeConfigFailed = true; })
    .finally(() => { _storeConfigLoading = false; });
}

function getChannelSwitchesState() {
  const cfg = (typeof window !== "undefined" && window.currentStoreConfig) || {};
  const tgToken = cfg.telegram_notifications?.bot_token || cfg.telegram_token || "";
  const tgChat = cfg.telegram_notifications?.chat_id || cfg.telegram_chat_id || "";
  const telegramOn = Boolean(String(tgToken).trim() && String(tgChat).trim());
  const zaloOn = Boolean(cfg.zalo_notifications?.enabled ?? cfg.zalo_enabled);
  const autoRemindOn = state.autoRemindShifts !== false;
  return {
    telegramOn,
    zaloOn,
    autoRemindOn,
    activeCount: [telegramOn, zaloOn, autoRemindOn].filter(Boolean).length
  };
}

function renderOpsWidgets(force = false) {
  const mount = document.getElementById("l26OpsMount");
  if (!mount) return;
  const role = String(getAuthRole() || "STAFF").toUpperCase();
  if (role === "STAFF") {
    mount.innerHTML = "";
    return;
  }

  const lang = getLanguage();
  const isAdmin = role === "ADMIN";
  ensureStoreConfigLoaded();
  const monthRecs = getMonthRecords();
  const mNum = getCurrentMonthNum();
  const uniqueStaff = new Set(monthRecs.map((r) => r.name).filter(Boolean)).size;
  const otPendingCount = monthRecs.filter((r) => r.otStatus === "PENDING").length;
  const hangingCount = Array.isArray(state.pendingHangingShifts) ? state.pendingHangingShifts.length : 0;
  const pendingAlerts = otPendingCount + hangingCount;
  const weekId = (state.currentRosterWeeksCache?.current?.week?.week_id) || t("l26.ops_current_week", "hiện tại");
  const ch = getChannelSwitchesState();
  const isEmergencyOn = Boolean(state.emergencyRemoteCheckin);

  const sig = `${lang}|${role}|${mNum}|${uniqueStaff}|${monthRecs.length}|${pendingAlerts}|${weekId}|${ch.activeCount}|${isEmergencyOn}`;
  if (!force && _lastHashes.ops === sig) return;
  _lastHashes.ops = sig;

  const thirdTileHtml = isAdmin
    ? `
      <button type="button" class="l26-widget l26-action-tile l26-tap" data-l26-flow="export">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="var(--l26-text-2)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><polyline points="9 15 12 18 15 15"/></svg>
        <div class="l26-tile-title">${escapeHtml(t("l26.tile_export_title", "Xuất Excel & Lương"))}</div>
        <div class="l26-tile-sub">${escapeHtml(t("l26.tile_export_sub", "Bảng công & Chốt ca"))}</div>
      </button>
    `
    : `
      <button type="button" class="l26-widget l26-action-tile l26-tap" data-l26-flow="attendance">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="var(--l26-emerald)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
        <div class="l26-tile-title">${escapeHtml(t("l26.tile_att_title", "Theo dõi ca"))}</div>
        <div class="l26-tile-sub">${escapeHtml(t("l26.tile_att_sub", "Chấm công & Ca treo"))}</div>
      </button>
    `;

  const emergencyBannerHtml = isEmergencyOn
    ? `
    <div class="l26-emergency-banner" id="l26EmergencyBanner">
      <div class="l26-emergency-text">
        <strong>${escapeHtml(t("l26.emergency_title", "Đang bật Check-in Khẩn Cấp"))}</strong>
        <span>${escapeHtml(t("l26.emergency_desc", "Cho phép chấm công ngoài WiFi quán. Nhớ tắt sau khi xử lý xong."))}</span>
      </div>
      ${isAdmin ? `<button type="button" class="l26-emergency-off-btn" id="l26BtnEmergencyJump">${escapeHtml(t("l26.emergency_off", "Tắt ngay"))}</button>` : ""}
    </div>
    `
    : "";

  const channelSummaryHtml = isAdmin
    ? `
    <button type="button" class="l26-widget l26-tap l26-zalo-summary-row" id="l26OpenChannelSettingsRow">
      <div class="l26-zalo-summary-left">
        <div class="l26-zalo-summary-title">${escapeHtml(t("l26.channels_title", "Thông báo kênh vận hành"))}</div>
        <div class="l26-zalo-summary-sub">${escapeHtml(t("l26.channels_sub", "Telegram • Zalo • Web Push ({n}/3 đang bật) — Chạm để cấu hình", { n: ch.activeCount }))}</div>
      </div>
      <span class="l26-row-chev">&rsaquo;</span>
    </button>
    `
    : "";

  mount.innerHTML = `
    <div class="l26-large-row">
      <h2 class="l26-large-title">${escapeHtml(t("l26.ops_title", "Quản trị"))}</h2>
      <span class="l26-pill emerald">${escapeHtml(isAdmin ? t("l26.ops_badge_admin", "Admin • Vận hành") : t("l26.ops_badge_mgr", "Quản lý • Vận hành"))}</span>
    </div>

    ${emergencyBannerHtml}

    <div class="l26-widget" style="margin-bottom:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;">
      <div style="display:flex;align-items:center;gap:10px;min-width:0;">
        <span class="l26-pulse-dot" style="width:10px;height:10px;"></span>
        <div style="min-width:0;">
          <div class="l26-t-body l26-w-700 l26-c-text">${escapeHtml(t("l26.ops_overview_month", "Tổng quan vận hành T{m}", { m: mNum }))}</div>
          <div class="l26-num l26-t-cap l26-c-sub" style="margin-top:2px;">${escapeHtml(t("l26.ops_overview_stats", "{staff} nhân sự có ca • {shifts} ca • {pending} chờ duyệt", { staff: uniqueStaff, shifts: monthRecs.length, pending: pendingAlerts }))}</div>
        </div>
      </div>
      <span class="l26-pill l26-num">T${mNum}</span>
    </div>

    <div class="l26-tile-grid">
      <button type="button" class="l26-widget l26-action-tile l26-tap" data-l26-flow="reward">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="var(--l26-emerald)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9z"/><path d="M5 19h14"/></svg>
        <div class="l26-tile-title">${escapeHtml(t("l26.tile_reward_title", "Thưởng / Phạt"))}</div>
        <div class="l26-tile-sub">${escapeHtml(t("l26.tile_reward_sub", "Ghi Sổ cái & Thông báo"))}</div>
      </button>

      <button type="button" class="l26-widget l26-action-tile l26-tap" data-l26-flow="approve">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="var(--l26-orange)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
        <div class="l26-tile-title">${escapeHtml(t("l26.tile_approve_title", "Duyệt gấp ({n})", { n: pendingAlerts }))}</div>
        <div class="l26-tile-sub">${escapeHtml(t("l26.tile_approve_sub", "Giải trình & Tăng ca"))}</div>
      </button>

      ${thirdTileHtml}

      <button type="button" class="l26-widget l26-action-tile l26-tap" data-l26-flow="roster">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="var(--l26-amber)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
        <div class="l26-tile-title">${escapeHtml(t("l26.tile_roster_title", "Lịch tuần {w}", { w: weekId }))}</div>
        <div class="l26-tile-sub">${escapeHtml(t("l26.tile_roster_sub", "Phân bổ & Công bố"))}</div>
      </button>
    </div>

    ${channelSummaryHtml}
  `;

  mount.querySelectorAll("[data-l26-flow]").forEach((btn) => {
    btn.addEventListener("click", () => {
      triggerHaptic("tap");
      const flow = btn.getAttribute("data-l26-flow");
      if (flow === "reward") {
        if (!delegateClick("#btnOpenEval")) {
          if (typeof window.openLedgerEntryModal === "function") window.openLedgerEntryModal();
          else delegateClick("#btnOpenToolbarAdvance");
        }
      } else if (flow === "approve") {
        const target = document.getElementById("aggAlertBox") || document.getElementById("aggAlertList");
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (flow === "export") {
        if (!delegateClick("#btnExportPayrollExcelMobile")) {
          if (typeof window.switchTab === "function") window.switchTab("payslip");
          setTimeout(() => {
            const exp = document.getElementById("btnExportPayrollExcelMobile");
            if (exp) exp.scrollIntoView({ behavior: "smooth", block: "center" });
          }, 180);
        }
      } else if (flow === "attendance") {
        if (typeof window.switchTab === "function") window.switchTab("attendance");
      } else if (flow === "roster") {
        if (typeof window.switchTab === "function") window.switchTab("roster");
      }
    });
  });

  mount.querySelector("#l26OpenChannelSettingsRow")?.addEventListener("click", () => {
    triggerHaptic("tap");
    if (typeof window.openStoreConfigModal === "function") {
      window.openStoreConfigModal();
    } else {
      delegateClick("#btnStoreConfigSheet");
    }
    setTimeout(() => {
      const target = document.getElementById("cfgTelegramToken") || document.getElementById("cfgZaloEnabled");
      target?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 260);
  });

  mount.querySelector("#l26BtnEmergencyJump")?.addEventListener("click", () => {
    triggerHaptic("tap");
    const row = document.getElementById("toggleRow_emergency_remote_checkin") || document.getElementById("quickOpsTogglesCard");
    if (row) {
      row.scrollIntoView({ behavior: "smooth", block: "center" });
      document.getElementById("switch_emergency_remote_checkin")?.focus();
    } else if (typeof window.openStoreConfigModal === "function") {
      window.openStoreConfigModal();
    }
  });
}

// ==========================================================================
// 6. ORCHESTRATION (ACTIVE TAB ONLY — ZERO IDLE OVERHEAD)
// ==========================================================================
export function refreshLiquid26Widgets(onlyTab = null, force = false) {
  if (!isLiquid26Active()) return;
  syncCleanBrandTitle();

  if (force) _lastHashes = {};

  try {
    renderTopDynamicPill();
  } catch (err) {
    console.warn("Liquid26 pill warning:", err);
  }

  const target = onlyTab || state.currentTabKey || "attendance";
  const runners = {
    attendance: renderAttendanceWidgets,
    roster: renderRosterWidget,
    payslip: renderPayslipWidgets,
    ops: renderOpsWidgets
  };
  const fn = runners[target];
  if (fn) {
    try {
      fn(force);
    } catch (err) {
      console.warn(`Liquid26 render warning (${target}):`, err);
    }
  }
}

export function initLiquid26Widgets() {
  if (typeof document === "undefined") return;
  if (!_widgetsInitialized) {
    _widgetsInitialized = true;
    if (typeof onLanguageChanged === "function") {
      onLanguageChanged(() => refreshLiquid26Widgets(null, true));
    }
    if (_liveTicker) clearInterval(_liveTicker);
    _liveTicker = setInterval(() => {
      if (document.visibilityState !== "visible" || !isLiquid26Active()) return;
      if ((state.currentTabKey || "attendance") === "attendance") {
        const clk = document.getElementById("l26LiveClockVal");
        if (clk) clk.textContent = formatClockHMS();
      }
      const isl = document.getElementById("l26IslandTime");
      if (isl && state.currentActiveAttendance && !state.currentActiveAttendance.checkout_time) {
        const elapsedFn = typeof window.getActiveShiftElapsedMinutes === "function" ? window.getActiveShiftElapsedMinutes : null;
        if (elapsedFn) isl.textContent = formatShortElapsed(elapsedFn(state.currentActiveAttendance));
      }
    }, 1000);
  }
  if (typeof window !== "undefined") {
    window.refreshLiquid26Widgets = refreshLiquid26Widgets;
    window.syncCleanBrandTitle = syncCleanBrandTitle;
  }
  refreshLiquid26Widgets(null, true);
}

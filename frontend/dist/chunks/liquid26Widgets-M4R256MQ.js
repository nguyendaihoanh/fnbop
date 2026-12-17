/*! FnBOps WFM — Copyright (C) 2026 Nguyen Dai Hoanh (VNAIGC <hoanh@vnaigc.com>). Licensed under GNU AGPL-3.0-only. Source: https://github.com/nguyendaihoanh/fnbop */
import{B as rt,D as ct,G as it,H as t,I as _t,K as dt,L as mt,M as gt,Y as E,aa as Et,d as n,e as At,g as Z,r as ht,s as p,z as ot}from"./chunk-4GE6SGQJ.js";import"./chunk-JPXAOBL7.js";import"./chunk-IJK7KUWR.js";import"./chunk-LGW2HA46.js";import"./chunk-2DKIM3HX.js";import"./chunk-IXMSQ5JJ.js";var ut=e=>At.format(Math.round(Number(e)||0)).replace("\u20AB","\u0111"),zt=["day_mon","day_tue","day_wed","day_thu","day_fri","day_sat","day_sun"],Gt=["T2","T3","T4","T5","T6","T7","CN"],Bt=["#E05A33","#1B6B4D","#3F3F46","#B45309","#0F766E"],Lt=!1,ft=!1,bt=null,tt=0,Rt=It(),$t=!1,kt=!1,D={},Nt=new Set,vt=new Set;function xt(){return typeof document<"u"&&document.documentElement.getAttribute("data-skin")==="liquid26"}function It(){let e=new Date().getDay();return e===0?6:e-1}function qt(e){let l=zt[e]||"day_mon",a=Gt[e]||"T2";return t(`l26.${l}`,a)}function Mt(){let e=p.currentMonth||ht;return!e||e==="all"?new Date().getMonth()+1:parseInt(e,10)||new Date().getMonth()+1}function Ct(){let e=p.currentMonth||ht,l=Array.isArray(p.records)?p.records:[];return e==="all"?l:l.filter(a=>String(a.month)===String(e))}function Wt(){return new Date().toTimeString().split(" ")[0]}function Ht(e){let l=Math.max(0,Math.round(Number(e)||0)),a=Math.floor(l/60),i=l%60;return`${String(a).padStart(2,"0")}:${String(i).padStart(2,"0")}`}function Ot(e){let a=Z(String(e||"FO")).trim().split(/\s+/).filter(Boolean);return a.length===0?"FO":a.length===1?a[0].slice(0,2).toUpperCase():(a[a.length-2][0]+a[a.length-1][0]).toUpperCase()}function U(e){let l=document.querySelector(e);return l&&typeof l.click=="function"?(l.click(),!0):!1}function Tt(){let e=typeof window<"u"&&window.currentStoreConfig||null,l=e&&(e.store_name||e.brand_name)||"";return String(l).trim()||t("l26.brand_fallback","FnBOps")}function jt(){if(typeof document>"u")return;let e=document.getElementById("brandTitle");if(!e)return;let l=Tt(),a=(e.textContent||"").trim();a&&a!==l&&(e.dataset.rawTitle=a),xt()?a!==l&&(e.title=e.dataset.rawTitle||a||l,e.textContent=l):e.dataset.rawTitle&&(e.textContent=e.dataset.rawTitle)}function Vt(){let e=typeof window<"u"&&window.currentStoreConfig||null,l=p.lastAttendanceStatus&&(p.lastAttendanceStatus.wifi_ssid||p.lastAttendanceStatus.wifi_name);return e&&(e.wifi_ssid||e.wifi_name)||l||t("l26.wifi_fallback","WFM_Store_WiFi")}function Kt(e){let l=new Date,a=new Date(l),i=l.getDay()===0?-6:1-l.getDay();return a.setDate(l.getDate()+i+(e?7:0)),Array.from({length:7},(s,o)=>{let d=new Date(a);d.setDate(a.getDate()+o);let c=d.getFullYear(),S=String(d.getMonth()+1).padStart(2,"0"),f=String(d.getDate()).padStart(2,"0");return`${c}-${S}-${f}`})}function St(e,l){e&&(e.style.transform="translate3d(0px, 0, 0)"),l&&(l.style.width="52px")}async function Xt(e){let l=p.currentActiveAttendance,a=!!(l&&(l.is_adhoc_manager||String(l.shift_key||"").startsWith("phat_sinh"))),i=typeof window.getActiveShiftElapsedMinutes=="function"?window.getActiveShiftElapsedMinutes:null,s=i?i(l):60;if(s<60&&!a&&typeof window.openEarlyCheckoutModal=="function"){window.openEarlyCheckoutModal(s),e();return}typeof window.executeStaffCheckout=="function"?(await window.executeStaffCheckout(a),p.currentActiveAttendance&&!p.currentActiveAttendance.checkout_time&&e()):e()}function Qt(){let e=document.getElementById("l26TopPill");if(!e)return;let l=p.currentActiveAttendance;if(!!!(l&&l.checkin_time&&!l.checkout_time)){D.pill!=="idle"&&(D.pill="idle",e.innerHTML="");return}let i=typeof window.getActiveShiftElapsedMinutes=="function"?window.getActiveShiftElapsedMinutes:null,s=i?i(l):0,o=Ht(s),d=it(),c=Tt(),S=`${d}|${c}|${l.shift_name||""}|${l.checkin_time}|${ft}`;if(D.pill===S&&document.getElementById("l26IslandTime")){document.getElementById("l26IslandTime").textContent=o;return}D.pill=S;let f=l.shift_name||t("l26.island_working","\u0110ang tr\u1EF1c"),u=t("l26.in_prefix","V\xE0o");e.innerHTML=`
    <div class="l26-island l26-tap ${ft?"expanded":""}" id="l26IslandPill" role="button" tabindex="0">
      <div class="l26-island-row">
        <div class="l26-island-left">
          <img class="l26-island-mini-logo" src="/icons/favicon.svg?v=20261104_fnbops_kv" alt="${n(c)}" width="18" height="18">
          <span class="l26-pulse-dot"></span>
          <span>${n(f)} \u2022 ${n(u)} ${n(l.checkin_time)}</span>
        </div>
        <span class="l26-island-time l26-num" id="l26IslandTime">${n(o)}</span>
      </div>
      <div class="l26-island-drawer">
        <span>WiFi ${n(Vt())}</span>
        <button type="button" class="l26-island-btn" id="l26IslandOpenAtt">${n(t("l26.island_open_att","Xem ca"))}</button>
      </div>
    </div>
  `;let $=e.querySelector("#l26IslandPill");$?.addEventListener("click",()=>{ft=!ft,E("tap"),$.classList.toggle("expanded",ft)}),e.querySelector("#l26IslandOpenAtt")?.addEventListener("click",y=>{y.stopPropagation(),E("tap"),typeof window.switchTab=="function"&&window.switchTab("attendance")})}function Yt(e=!1){let l=document.getElementById("l26AttendanceMount");if(!l)return;let a=it(),i=p.lastAttendanceStatus||null,s=p.currentActiveAttendance,o=!!(s&&s.checkin_time&&!s.checkout_time),d=typeof window.getActiveShiftElapsedMinutes=="function"?window.getActiveShiftElapsedMinutes:null,c=o&&d?d(s):0,S=s&&s.shift_key==="sang"?330:360,f=o?Math.min(100,Math.round(c/S*100)):0,u=Z(mt()||gt()||"").toLowerCase(),$=Ct(),y=String(dt()||"STAFF").toUpperCase(),L=y==="STAFF"&&u?$.filter(v=>Z(v.name||"").toLowerCase().includes(u)):$,h=Mt(),k=L.length,C=L.filter(v=>(v.lateMins||0)>10).length,R=Math.max(0,k-C),T=k>0?Math.round(R/k*100):100,B=(L.reduce((v,N)=>v+(N.mins||0),0)/60).toFixed(1),A=(L.reduce((v,N)=>v+(N.otMins||0),0)/60).toFixed(1),P=new Date,z=`${qt(It())}, ${String(P.getDate()).padStart(2,"0")}/${String(P.getMonth()+1).padStart(2,"0")}`,G=`${String(P.getDate()).padStart(2,"0")}/${String(P.getMonth()+1).padStart(2,"0")}`,I=[],q=new Set,r=v=>{let N=String(v||"").trim();if(!N)return;let V=Z(N).toLowerCase();q.has(V)||(q.add(V),I.push(N))};o&&r(s.display_name||s.name||mt()||s.username),$.filter(v=>String(v.date||"").startsWith(G)).forEach(v=>r(v.name));let m=I.slice(0,4),F=Array.from({length:7},(v,N)=>{let V=new Date;V.setDate(V.getDate()-(6-N));let st=`${String(V.getDate()).padStart(2,"0")}/${String(V.getMonth()+1).padStart(2,"0")}`;return L.filter(wt=>String(wt.date||"").startsWith(st)).reduce((wt,Ut)=>wt+(Ut.mins||0),0)/60}),K=Math.max(6,...F),W=F.map((v,N)=>{let V=Math.round(4+N/6*132),st=Math.round(24-v/K*20);return`${V} ${st}`}),_=`M ${W.join(" L ")}`,Y=W[W.length-1].split(" "),X=i&&i.shift_state||"",H=i?!!(i.is_network_allowed||i.is_cafe_wifi||p.simulatedWifiMode):!0,et=!!(i&&i.can_manager_adhoc_checkin),M=i&&i.last_closed_record||null,x=!!(i&&i.active_shift&&i.active_shift.is_adhoc_manager),w=Vt(),O=[a,o,s?.id||"",f,h,k,C,m.join(","),w,X,H,et,M?`${M.checkin_time}_${M.checkout_time}`:"",!!p.simulatedWifiMode,y,x].join("|");if(!e&&D.attendance===O)return;D.attendance=O;let g=345,at=Math.round(g-Math.max(o?f:12,8)/100*g),b=264,j=Math.round(b-T/100*b),Q=t("l26.att_hero_meta_default","Ca S\xE1ng 06:00 \u2022 Ca T\u1ED1i 17:00"),J=H?t("l26.att_wifi_ready","S\u1EB5n s\xE0ng \u0111i\u1EC3m danh WiFi qu\xE1n"):t("l26.att_wifi_outside","Ngo\xE0i ph\u1EA1m vi WiFi qu\xE1n"),lt="";if(o)Q=`${s.is_adhoc_manager||String(s.shift_key||"").startsWith("phat_sinh")?t("l26.att_adhoc_title","Ca Ph\xE1t Sinh (Qu\u1EA3n L\xFD)"):s.shift_name||t("l26.att_in_shift","\u0110ang trong ca")} \u2022 ${t("l26.in_prefix","V\xE0o")} ${s.checkin_time}`,J=t("l26.att_working_sub","\u0110\xE3 v\xE0o {time} \u2022 {pct}% ca",{time:s.checkin_time,pct:f}),lt=`
      <div class="l26-slide-track" id="l26CheckoutSlider">
        <div class="l26-slide-fill" id="l26SlideFill"></div>
        <span class="l26-slide-label" id="l26SlideLabel">${n(t("l26.slide_checkout","Tr\u01B0\u1EE3t sang ph\u1EA3i \u0111\u1EC3 K\u1EBFt Th\xFAc Ca"))}</span>
        <div class="l26-slide-thumb" id="l26SlideThumb">&rarr;</div>
      </div>
    `;else if(X==="COMPLETED"&&M){Q=t("l26.att_completed_meta","\u0110\xE3 ho\xE0n t\u1EA5t ca tr\u1EF1c"),J=t("l26.att_completed_sub","V\xE0o {in} \u2022 Ra {out} ({mins} ph\xFAt)",{in:M.checkin_time,out:M.checkout_time,mins:M.total_mins||0});let v=M.shift_key==="sang"?t("l26.next_evening_shift","Ca T\u1ED1i"):t("l26.next_morning_shift","Ca S\xE1ng ng\xE0y mai"),V=["MANAGER","ADMIN"].includes(y)?`
        <div class="l26-inline-actions">
          <button type="button" class="l26-mini-btn emerald l26-tap" id="l26BtnReopenShift">${n(t("l26.btn_reopen_shift","M\u1EDF L\u1EA1i Ca"))}</button>
          <button type="button" class="l26-mini-btn danger l26-tap" id="l26BtnDeleteShift">${n(t("l26.btn_delete_shift","X\xF3a Ca L\u1ED7i"))}</button>
        </div>
      `:`
        <div class="l26-inline-actions">
          <button type="button" class="l26-mini-btn ghost l26-tap" id="l26BtnAskManagerUnlock">${n(t("l26.btn_ask_unlock","Qu\u1EA3n l\xFD m\u1EDF l\u1EA1i ca"))}</button>
        </div>
      `,st=et?`
        <button type="button" class="l26-cta" id="l26DelegateCheckinBtn" style="margin-top:10px;">
          <span>${n(t("l26.att_adhoc_title","V\xE0o Ca Ph\xE1t Sinh (Qu\u1EA3n L\xFD)"))}</span>
          <span class="l26-cta-circle">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
          </span>
        </button>
      `:"";lt=`
      <div class="l26-completed-box">
        <div class="l26-completed-title">${n(t("l26.att_done_today","\u0110\xC3 HO\xC0N T\u1EA4T CA H\xD4M NAY"))}</div>
        <div class="l26-completed-sub">${n(t("l26.att_next_shift","Ca ti\u1EBFp theo: {next}",{next:v}))}</div>
        ${V}
      </div>
      ${st}
    `}else if(y==="ADMIN")Q=t("l26.att_admin_meta","Gi\xE1m s\xE1t v\u1EADn h\xE0nh qu\xE1n"),J=t("l26.att_admin_sub","Ch\u1EBF \u0111\u1ED9 Ch\u1EE7 qu\xE1n \u2014 Theo d\xF5i ca tr\u1EF1c b\xEAn d\u01B0\u1EDBi"),lt=`
      <div class="l26-completed-box">
        <div class="l26-completed-title" style="color:var(--l26-text);">${n(t("l26.att_admin_mode","Ch\u1EBF \u0111\u1ED9 Ch\u1EE7 qu\xE1n"))}</div>
        <div class="l26-completed-sub">${n(t("l26.att_admin_mode_desc","Xem tr\u1EA1ng th\xE1i check-in/out & ca treo c\u1EE7a nh\xE2n s\u1EF1 ngay b\xEAn d\u01B0\u1EDBi"))}</div>
      </div>
    `;else if(X==="OUTSIDE_SHIFT_HOURS"){let v=!!p.simulatedWifiMode;Q=t("l26.att_outside_hours","Ngo\xE0i khung gi\u1EDD ca tr\u1EF1c"),J=t("l26.att_outside_hours_sub","C\u1ED5ng check-in m\u1EDF tr\u01B0\u1EDBc ca 30 ph\xFAt."),lt=`
      <button type="button" class="l26-cta muted" id="l26DelegateCheckinBtn" ${v?"":"disabled"}>
        <span>${n(v?t("l26.att_test_checkin","V\xE0o Ca (Ch\u1EBF \u0111\u1ED9 Ki\u1EC3m th\u1EED)"):t("l26.att_outside_hours","Ngo\xE0i khung gi\u1EDD ca tr\u1EF1c"))}</span>
        <span class="l26-cta-circle">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6v6l4 2"/><circle cx="12" cy="12" r="9"/></svg>
        </span>
      </button>
    `}else{let v=x?t("l26.att_adhoc_title","V\xE0o Ca Ph\xE1t Sinh (Qu\u1EA3n L\xFD)"):t("l26.att_checkin_cta","V\xE0o Ca Ngay");x&&(Q=t("l26.att_adhoc_meta","Ca Ph\xE1t Sinh \u2022 Qu\u1EA3n L\xFD"),J=t("l26.att_adhoc_sub","T\xEDnh c\xF4ng theo ph\xFAt th\u1EF1c t\u1EBF, tr\u01B0\u1EE3t tan ca khi xong")),lt=`
      <button type="button" class="l26-cta" id="l26DelegateCheckinBtn">
        <span>${n(v)}</span>
        <span class="l26-cta-circle">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
        </span>
      </button>
    `}let yt="";if(!H&&y!=="ADMIN"){let v=(document.getElementById("netStatusTitle")?.textContent||"").trim(),N=v&&!v.includes("\u0110ang ki\u1EC3m tra")?v:t("l26.att_need_wifi","Vui l\xF2ng k\u1EBFt n\u1ED1i WiFi qu\xE1n \u0111\u1EC3 ch\u1EA5m c\xF4ng.");yt=`<div class="l26-hero-hint warn">${n(N)}</div>`}else!o&&y!=="ADMIN"&&X!=="COMPLETED"&&(yt=`<div class="l26-hero-hint">${n(t("l26.att_late_rule","\u0110i tr\u1EC5 sau 10 ph\xFAt \u0111\u1EA7u ca s\u1EBD \u0111\u01B0\u1EE3c ghi nh\u1EADn v\xE0o b\u1EA3ng c\xF4ng."))}</div>`);l.innerHTML=`
    <div class="l26-large-row">
      <h2 class="l26-large-title">${n(t("l26.att_title","Ch\u1EA5m c\xF4ng"))}</h2>
      <span class="l26-pill l26-num">${n(z)}</span>
    </div>

    <div class="l26-bezel">
      <div class="l26-core l26-core-pad">
        <div class="l26-meta-row">
          <span class="l26-meta-sub">${n(Q)}</span>
          <span class="l26-wifi-pill ${H?"":"warn"}">
            <span style="width:6px;height:6px;border-radius:50%;background:currentColor;"></span>
            ${n(H?w:t("l26.att_outside_wifi","Ngo\xE0i WiFi qu\xE1n"))}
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
            <path d="M 24 108 A 110 110 0 0 1 244 108" fill="none" stroke="url(#l26ArcGrad)" stroke-width="11" stroke-linecap="round" stroke-dasharray="${g}" stroke-dashoffset="${at}"/>
          </svg>
          <div class="l26-arc-center">
            <div class="l26-hero-clock l26-num" id="l26LiveClockVal">${Wt()}</div>
            <div class="l26-hero-sub">${n(J)}</div>
          </div>
        </div>

        ${lt}
        ${yt}
      </div>
    </div>

    <div class="l26-bento-asym">
      <div class="l26-widget" style="display:flex;flex-direction:column;justify-content:space-between;">
        <div class="l26-meta-sub">${n(t("l26.att_ontime_month","\u0110\xFAng gi\u1EDD T{m}",{m:h}))}</div>
        <div style="display:flex;align-items:center;justify-content:center;position:relative;margin:10px 0;">
          <svg width="102" height="102" viewBox="0 0 104 104">
            <circle cx="52" cy="52" r="42" fill="none" stroke="rgba(128,128,136,0.22)" stroke-width="9.5"/>
            <circle cx="52" cy="52" r="42" fill="none" stroke="var(--l26-emerald)" stroke-width="9.5" stroke-linecap="round" stroke-dasharray="${b}" stroke-dashoffset="${j}" transform="rotate(-90 52 52)"/>
          </svg>
          <div style="position:absolute;text-align:center;">
            <div class="l26-num l26-t-kpi l26-c-text" style="font-weight:800;">${T}%</div>
            <div class="l26-t-micro l26-c-sub">${n(t("l26.att_late_count","{n} l\u1EA7n tr\u1EC5",{n:C}))}</div>
          </div>
        </div>
        <div class="l26-num l26-t-cap l26-w-600 l26-c-text">${n(t("l26.att_std_shifts","{ok} / {total} ca chu\u1EA9n",{ok:R,total:k}))}</div>
      </div>

      <div class="l26-col-stack">
        <div class="l26-widget" style="display:flex;flex-direction:column;justify-content:space-between;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <span class="l26-meta-sub">${n(t("l26.att_total_hours_month","T\u1ED5ng gi\u1EDD T{m}",{m:h}))}</span>
            <span class="l26-num l26-t-micro l26-w-600 l26-c-or">+${A}h OT</span>
          </div>
          <div class="l26-num l26-t-kpi l26-c-text" style="font-weight:800;margin:2px 0;">${n(t("l26.hours_value","{h} gi\u1EDD",{h:B}))}</div>
          <svg width="100%" height="26" viewBox="0 0 140 26">
            <path d="${_}" fill="none" stroke="#FF6B3D" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="${Y[0]}" cy="${Y[1]}" r="3.2" fill="#34D399"/>
          </svg>
        </div>

        <div class="l26-widget l26-tap" id="l26GoRosterBtn" style="display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="l26-meta-sub">${n(t("l26.att_today","H\xF4m nay"))}</span>
            <span class="l26-num l26-t-micro l26-w-600 l26-c-em">${n(t("l26.shifts_count","{n} ca",{n:m.length}))}</span>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;margin-top:4px;">
            <div class="l26-av-pile">
              ${m.length?m.map((v,N)=>`<span class="l26-av-circle" style="background:${Bt[N%Bt.length]};">${n(Ot(v))}</span>`).join(""):`<span class="l26-t-micro l26-c-sub">${n(t("l26.att_none_checkedin","Ch\u01B0a check-in"))}</span>`}
            </div>
            <span class="l26-t-cap l26-w-600 l26-c-or">${n(t("l26.att_schedule_link","L\u1ECBch"))} &rsaquo;</span>
          </div>
        </div>
      </div>
    </div>
  `,l.querySelector("#l26DelegateCheckinBtn")?.addEventListener("click",()=>{E("tap"),U("#btnCheckinPrimary")}),l.querySelector("#l26BtnReopenShift")?.addEventListener("click",()=>{E("tap"),typeof window.executeReopenShift=="function"&&window.executeReopenShift()}),l.querySelector("#l26BtnDeleteShift")?.addEventListener("click",()=>{E("tap"),typeof window.executeDeleteShift=="function"&&window.executeDeleteShift()}),l.querySelector("#l26BtnAskManagerUnlock")?.addEventListener("click",()=>{E("tap"),typeof window.promptManagerUnlockShift=="function"&&window.promptManagerUnlockShift()}),l.querySelector("#l26GoRosterBtn")?.addEventListener("click",()=>{E("tap"),typeof window.switchTab=="function"&&window.switchTab("roster")}),Jt(l)}function Jt(e){let l=e.querySelector("#l26CheckoutSlider"),a=e.querySelector("#l26SlideThumb"),i=e.querySelector("#l26SlideFill");if(!l||!a||!i)return;let s=!1,o=0,d=1,c=f=>{let u=Math.max(0,Math.min(d,f));return a.style.transform=`translate3d(${u}px, 0, 0)`,i.style.width=`${52+u}px`,u/d};a.addEventListener("pointerdown",f=>{s=!0,o=f.clientX,d=Math.max(40,l.clientWidth-52),a.setPointerCapture?.(f.pointerId)}),a.addEventListener("pointermove",f=>{s&&c(f.clientX-o)});let S=async f=>{if(!s)return;s=!1,c(f.clientX-o)>=.8?(E("success"),c(d),await Xt(()=>St(a,i))):St(a,i)};a.addEventListener("pointerup",S),a.addEventListener("pointercancel",()=>{s=!1,St(a,i)})}function Dt(e,l={}){if(!e)return{username:"",name:""};let a=typeof e=="string"?e:e.username||e.full_name||e.name||"",i=a&&l&&l[a]||null,s=i&&i.full_name||(typeof e=="string"?e:e.full_name||e.name||e.username||"");return{username:a,name:s}}function Pt(e,l,a={},i=!1){let s=e&&typeof e=="object"?e:{},o=[],d=(f,u,$,y=!1)=>{let{username:L,name:h}=Dt(f,a);h?o.push({name:h,username:L,role:u,slotType:$,isBarista:y,isEmpty:!1,isReinforcement:!1}):i&&o.push({name:t("l26.roster_unassigned","Ch\u01B0a ph\xE2n c\xF4ng"),username:"",role:u,slotType:$,isBarista:y,isEmpty:!0,isReinforcement:!1})};d(s.manager,t("l26.role_manager","Qu\u1EA3n l\xFD"),"manager",!1),d(s.barista,t("l26.role_barista","Pha ch\u1EBF"),"barista",!0);let c=Array.isArray(s.service)?s.service:[];l==="evening"?(d(s.service_17||c[0],t("l26.role_service_17","Ph\u1EE5c v\u1EE5 17h"),"service_17",!1),d(s.service_18||c[1],t("l26.role_service_18","Ph\u1EE5c v\u1EE5 18h"),"service_18",!1)):(d(c[0],t("l26.role_service_n","Ph\u1EE5c v\u1EE5 {n}",{n:1}),"service_1",!1),d(c[1],t("l26.role_service_n","Ph\u1EE5c v\u1EE5 {n}",{n:2}),"service_2",!1));for(let f=2;f<c.length;f++)c[f]&&d(c[f],t("l26.role_service_n","Ph\u1EE5c v\u1EE5 {n}",{n:f+1}),`service_${f+1}`,!1);return(Array.isArray(s.reinforcements)?s.reinforcements:[]).forEach(f=>{let{username:u,name:$}=Dt(f,a);$&&o.push({name:$,username:u,role:t("l26.role_reinf_short","T.C\u01B0\u1EDDng"),slotType:"reinforcement",isBarista:!1,isEmpty:!1,isReinforcement:!0})}),o}function pt(e=!1){let l=document.getElementById("l26RosterMount");if(!l)return;let a=it();p.currentWeekPage===-1&&tt!==1?tt=1:p.currentWeekPage===0&&tt!==0&&(tt=0);let i=tt===1?"next":"current",o=(p.currentRosterWeeksCache||{})[i]||(i==="next"?p.currentNextWeekRosterData:null);!o&&!Nt.has(i)&&typeof window.fetchRosterWeekData=="function"&&(Nt.add(i),Promise.resolve(window.fetchRosterWeekData(i,!1)).then(()=>{nt("roster",!0)}).catch(()=>{}));let d=o&&o.week||{},c=d.week_id||(i==="next"?t("l26.roster_next_week","Tu\u1EA7n t\u1EDBi"):t("l26.roster_this_week","Tu\u1EA7n n\xE0y")),S=o&&Array.isArray(o.days)&&o.days.length===7?o.days:Kt(i==="next"),f=Math.max(0,Math.min(6,Rt)),u=S[f],$=d.shifts&&d.shifts[u]||{},y=o&&o.staff_directory||{},L=String(dt()||"STAFF").toUpperCase(),h=L!=="STAFF",k=Pt($.morning,"morning",y,h),C=Pt($.evening,"evening",y,h),R=k.filter(r=>!r.isEmpty&&!r.isReinforcement).length,T=Math.max(k.filter(r=>!r.isReinforcement).length,4),B=k.filter(r=>r.isReinforcement).length,A=C.filter(r=>!r.isEmpty&&!r.isReinforcement).length,P=Math.max(C.filter(r=>!r.isReinforcement).length,4),z=C.filter(r=>r.isReinforcement).length,G=[...k,...C].map(r=>`${r.slotType}:${r.username||(r.isEmpty?"_":r.name)}`).join(","),I=`${a}|${tt}|${f}|${c}|${u}|${L}|${G}`;if(!e&&D.roster===I)return;D.roster=I;let q=(r,m,F)=>{if(!r.length)return`<div class="l26-row"><span class="l26-t-cap l26-c-sub">${n(F)}</span></div>`;let K=r.map(_=>{let Y=_.isEmpty?"l26-staff-av empty":"l26-staff-av",X=_.isEmpty?"+":Ot(_.name),H=_.isEmpty?"l26-row-empty-name l26-w-500":"l26-w-600",et=_.isReinforcement?"reinf":_.isBarista?"barista":"",M=h&&!_.isReinforcement,x=M?`<span class="l26-row-edit-hint">${n(_.isEmpty?t("l26.roster_assign","G\xE1n"):t("l26.roster_swap","\u0110\u1ED5i"))} &rsaquo;</span>`:h&&_.isReinforcement?`<button type="button" class="l26-reinf-del-btn" data-l26-del-reinf="true" data-l26-period="${n(m)}" data-l26-user="${n(_.username||"")}" data-l26-name="${n(_.name)}" title="${n(t("l26.roster_remove_reinf","G\u1EE1 t\u0103ng c\u01B0\u1EDDng"))}">&times;</button>`:"";return`
        <div class="l26-row ${M?"clickable":""}" ${M?`data-l26-edit-period="${n(m)}" data-l26-slot-type="${n(_.slotType)}" data-l26-slot-user="${n(_.username||"")}" data-l26-slot-label="${n(_.role)}"`:""}>
          <div class="l26-staff-left">
            <span class="${Y}">${n(X)}</span>
            <span class="l26-t-card ${H}" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${n(_.name)}</span>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
            <span class="l26-role-badge ${et}">${n(_.role)}</span>
            ${x}
          </div>
        </div>
      `}).join(""),W=h?`
        <button type="button" class="l26-add-reinf-btn l26-tap" data-l26-add-reinf="${n(m)}">
          ${n(t("l26.roster_add_reinf","+ Th\xEAm nh\xE2n s\u1EF1 t\u0103ng c\u01B0\u1EDDng"))}
        </button>
      `:"";return K+W};l.innerHTML=`
    <div class="l26-large-row">
      <h2 class="l26-large-title">${n(t("l26.roster_title","L\u1ECBch ca"))}</h2>
      <span class="l26-pill orange">${n(c)}</span>
    </div>

    <div class="l26-seg">
      <div class="l26-seg-thumb" style="transform:translate3d(${tt*100}%,0,0);"></div>
      <button type="button" class="l26-seg-btn" data-l26-rseg="0">${n(t("l26.roster_this_week","Tu\u1EA7n n\xE0y"))}</button>
      <button type="button" class="l26-seg-btn" data-l26-rseg="1">${n(t("l26.roster_next_week","Tu\u1EA7n t\u1EDBi"))}</button>
      <button type="button" class="l26-seg-btn" data-l26-rseg="2">${n(t("l26.roster_register","\u0110\u0103ng k\xFD ca"))}</button>
    </div>

    <div class="l26-week-strip">
      ${S.map((r,m)=>{let F=r.slice(8,10).replace(/^0/,"")||String(m+1);return`
          <button type="button" class="l26-day-pill ${m===f?"active":""}" data-l26-day="${m}">
            <span class="l26-day-lbl">${n(qt(m))}</span>
            <span class="l26-day-num">${n(F)}</span>
          </button>
        `}).join("")}
    </div>

    <div class="l26-section-cap">
      <span>${n(t("l26.roster_morning_cap","Ca S\xE1ng \u2022 06:00 - 11:30"))}</span>
      <span class="l26-pill ${R>=T?"emerald":""}">${n(t("l26.roster_slots_count","{a}/{r} v\u1ECB tr\xED",{a:R,r:T}))}${B?` +${B} TC`:""}</span>
    </div>
    <div class="l26-bezel">
      <div class="l26-core">
        ${q(k,"morning",t("l26.roster_morning_empty","Ch\u01B0a ph\xE2n ca s\xE1ng ng\xE0y n\xE0y"))}
      </div>
    </div>

    <div class="l26-section-cap">
      <span>${n(t("l26.roster_evening_cap","Ca T\u1ED1i \u2022 17:00 - 23:00"))}</span>
      <div style="display:flex;align-items:center;gap:6px;">
        <span class="l26-pill ${A>=P?"emerald":""}">${n(t("l26.roster_slots_count","{a}/{r} v\u1ECB tr\xED",{a:A,r:P}))}${z?` +${z} TC`:""}</span>
        ${L==="STAFF"?`<button type="button" class="l26-pill l26-pill-btn orange" id="l26RosterActionPill">${n(t("l26.roster_ask_swap","Xin \u0111\u1ED5i ca"))}</button>`:""}
      </div>
    </div>
    <div class="l26-bezel">
      <div class="l26-core">
        ${q(C,"evening",t("l26.roster_evening_empty","Ch\u01B0a ph\xE2n ca t\u1ED1i ng\xE0y n\xE0y"))}
      </div>
    </div>
  `,l.querySelectorAll("[data-l26-rseg]").forEach(r=>{r.addEventListener("click",()=>{E("tap");let m=parseInt(r.getAttribute("data-l26-rseg")||"0",10);if(m===2){typeof window.openShiftRegistrationModal=="function"?window.openShiftRegistrationModal():U("#btnOpenShiftRegistration");return}tt=m,p.currentWeekPage=m===1?-1:0;let F=m===1?"next":"current";typeof window.fetchRosterWeekData=="function"?Promise.resolve(window.fetchRosterWeekData(F,!1)).then(()=>{typeof window.renderTabRoster=="function"&&window.renderTabRoster(),pt(!0)}).catch(()=>{typeof window.renderTabRoster=="function"&&window.renderTabRoster(),pt(!0)}):(typeof window.renderTabRoster=="function"&&window.renderTabRoster(),pt(!0))})}),l.querySelectorAll("[data-l26-day]").forEach(r=>{r.addEventListener("click",()=>{E("tap"),Rt=parseInt(r.getAttribute("data-l26-day")||"0",10),pt(!0)})}),l.querySelectorAll("[data-l26-edit-period]").forEach(r=>{r.addEventListener("click",()=>{if(!h||typeof window.openUpdateShiftModal!="function")return;E("tap");let m=r.getAttribute("data-l26-edit-period")||"morning",F=r.getAttribute("data-l26-slot-type")||"service_1",K=r.getAttribute("data-l26-slot-user")||"",W=r.getAttribute("data-l26-slot-label")||t("l26.role_staff","Nh\xE2n s\u1EF1");window.openUpdateShiftModal(c,u,m,F,K||null,W)})}),l.querySelectorAll("[data-l26-add-reinf]").forEach(r=>{r.addEventListener("click",()=>{if(!h||typeof window.openUpdateShiftModal!="function")return;E("tap");let m=r.getAttribute("data-l26-add-reinf")||"morning";window.openUpdateShiftModal(c,u,m,"reinforcement",null,t("l26.role_reinf_full","T\u0103ng C\u01B0\u1EDDng"))})}),l.querySelectorAll("[data-l26-del-reinf]").forEach(r=>{r.addEventListener("click",m=>{if(m.stopPropagation(),!h||typeof window.handleRemoveReinforcement!="function")return;E("tap");let F=r.getAttribute("data-l26-period")||"morning",K=r.getAttribute("data-l26-user")||"",W=r.getAttribute("data-l26-name")||K;window.handleRemoveReinforcement(c,u,F,K,W)})}),l.querySelector("#l26RosterActionPill")?.addEventListener("click",()=>{E("tap"),L==="STAFF"?typeof window.openShiftRegistrationModal=="function"?window.openShiftRegistrationModal():U("#btnOpenShiftRegistration"):!U("#btnRosterPublish")&&typeof window.handleRosterPublish=="function"&&window.handleRosterPublish()})}function Ft(e,l,a){let i=Z(e||"").trim().toLowerCase();if(!i)return!1;let s=new Set,o=c=>{let S=Z(String(c||"")).trim().toLowerCase();S&&s.add(S)};o(l),o(a);let d=typeof window<"u"&&typeof window.getCanonicalStaffName=="function"?window.getCanonicalStaffName:null;d&&(l&&o(d(l)),a&&o(d(a)));try{let c=typeof localStorage<"u"?localStorage.getItem("fnbops_sheet_names")||localStorage.getItem("vnaigc_sheet_names"):null;if(c){let S=JSON.parse(c);Array.isArray(S)&&S.forEach(o)}}catch{}if(s.has(i))return!0;if(d){let c=Z(d(e)||"").trim().toLowerCase();if(c&&s.has(c))return!0}return!1}function Zt(e=!1){let l=document.getElementById("l26PayslipMount");if(!l)return;let a=it(),i=p.currentMonth||ht,s=Mt(),o=Ct(),d=String(dt()||"STAFF").toUpperCase(),c=d==="ADMIN",S=d==="MANAGER",f=S?p.managerPayslipMode||"self":"",u=mt()||gt()||"",$=gt()||"";if(S&&f==="staff"){let M=new Set(o.map(w=>w.name).filter(Boolean)).size,x=`${a}|${s}|${d}|staff|${M}`;if(!e&&D.payslip===x)return;D.payslip=x,l.innerHTML=`
      <div class="l26-large-row">
        <h2 class="l26-large-title">${n(t("l26.payslip_title","Phi\u1EBFu l\u01B0\u01A1ng"))}</h2>
        <button type="button" class="l26-pill l26-pill-btn orange l26-tap" id="l26PayslipMonthBtn">${n(t("l26.month_n","Th\xE1ng {m}",{m:s}))} &#9662;</button>
      </div>
      <div class="l26-widget" style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:4px;">
        <span class="l26-t-body l26-w-600 l26-c-text">${n(t("l26.payslip_staff_mode","L\u01B0\u01A1ng nh\xE2n vi\xEAn"))}</span>
        <span class="l26-pill emerald">${n(t("l26.staff_count","{n} nh\xE2n s\u1EF1",{n:M}))}</span>
      </div>
    `,l.querySelector("#l26PayslipMonthBtn")?.addEventListener("click",()=>{E("tap"),U("#monthFilterBtn")});return}let y=o,L=t("l26.payslip_store_month","To\xE0n qu\xE1n \u2022 Th\xE1ng {m}",{m:s}),h=0,k=0,C=0,R=u,T=p.serverPayrollSummaryCache||{},B=typeof window<"u"&&typeof window.getCanonicalStaffName=="function"?window.getCanonicalStaffName:null,A=0,P=0,z="0.0",G=0,I=0,q=!1;if(c){let M=T[`${i}_all`];if(Array.isArray(M)&&M.length){q=!0;let x=0;M.forEach(w=>{let O=w.staff_name||"",g=w.eval_bonus!=null?Number(w.eval_bonus):ot(i,O).total||0,at=i==="8"?0:rt(i,O)||0,b=w.advance_amount!=null?Math.max(Number(w.advance_amount),at):at,j=w.late_penalty_total!=null||w.eval_deductions!=null?Number(w.late_penalty_total||0)+Number(w.eval_deductions||0):w.total_deductions!=null?Math.max(0,Number(w.total_deductions)-b):ct(i,O).total||0,Q=w.standard_pay!=null?Number(w.standard_pay):0,J=w.net_pay!=null?Number(w.net_pay):Math.max(0,Math.round(Q+g-b-j));A+=Q,h+=g,k+=b,C+=j,P+=J,G+=Number(w.total_shifts||0),x+=Number(w.total_hours||0)}),z=x.toFixed(1)}else Array.from(new Set(o.map(x=>x.name).filter(Boolean))).forEach(x=>{h+=ot(i,x).total||0,k+=(i==="8"?0:rt(i,x))||0,C+=ct(i,x).total||0}),A=y.reduce((x,w)=>x+(w.totalCost||0),0),G=y.length,z=(y.reduce((x,w)=>x+(w.mins||0),0)/60).toFixed(1),P=Math.max(0,A+h-(k+C)),i!=="all"&&typeof window.fetchServerPayrollSummary=="function"&&!vt.has(`${i}_all`)&&(vt.add(`${i}_all`),window.fetchServerPayrollSummary(i).catch(()=>{}))}else{y=o.filter(b=>Ft(b.name,u,$)),R=y[0]&&y[0].name||(B?B(u):u)||u;let M=B?B(R):R,x=B?B(u):u,w=B?B($):$;h=ot(i,R).total||ot(i,u).total||0,k=rt(i,R)||rt(i,u)||0,C=ct(i,R).total||ct(i,u).total||0,A=y.reduce((b,j)=>b+(j.totalCost||0),0),G=y.length,z=(y.reduce((b,j)=>b+(j.mins||0),0)/60).toFixed(1);let O=y.find(b=>(b.hourlyRate||b.wage||b.rate)>0);I=O&&(O.hourlyRate||O.wage||O.rate)||0;let g=[R,M,u,x,$,w].filter(Boolean).map(b=>T[`${i}_${b}`]).find(Boolean)||null;if(!g&&Array.isArray(T[`${i}_all`])&&(g=T[`${i}_all`].find(b=>Ft(b.staff_name,u,$))||null),g)q=!0,g.standard_pay!=null&&(A=Number(g.standard_pay)),g.eval_bonus!=null&&(h=Number(g.eval_bonus)),g.advance_amount!=null&&(k=Math.max(Number(g.advance_amount),k)),g.late_penalty_total!=null||g.eval_deductions!=null?C=Number(g.late_penalty_total||0)+Number(g.eval_deductions||0):g.total_deductions!=null&&(C=Math.max(0,Number(g.total_deductions)-k)),P=g.net_pay!=null?Number(g.net_pay):Math.max(0,Math.round(A+h-k-C)),g.total_shifts!=null&&(G=Number(g.total_shifts)),g.total_hours!=null&&(z=Number(g.total_hours).toFixed(1)),g.base_wage&&(I=Number(g.base_wage));else{P=Math.max(0,A+h-(k+C));let b=M||R||u,j=`${i}_${b}`;i!=="all"&&b&&typeof window.fetchServerPayrollSummary=="function"&&!vt.has(j)&&(vt.add(j),window.fetchServerPayrollSummary(i,b).catch(()=>{}))}L=`${q?t("l26.reconciled","\u0110\xE3 \u0111\u1ED1i so\xE1t"):t("l26.reconciling","\u0110ang \u0111\u1ED1i so\xE1t")} \u2022 ${u||t("l26.scope_personal","C\xE1 nh\xE2n")}`}let r=Tt(),m=k+C,F=I?t("l26.payslip_rate_label","\u0110\u01A1n gi\xE1/h"):t("l26.payslip_scope_label","Ph\u1EA1m vi"),K=I?ut(I):c?t("l26.scope_store","To\xE0n qu\xE1n"):t("l26.scope_personal","C\xE1 nh\xE2n"),W=`${a}|${r}|${s}|${d}|${f}|${G}|${P}|${h}|${m}|${q}|${I||0}`;if(!e&&D.payslip===W)return;D.payslip=W;let _=239,Y=Math.max(1,A+h+m),X=Math.max(4,Math.round(A/Y*_)),H=h>0?Math.max(6,Math.round(h/Y*_)):0,et=m>0?Math.max(6,Math.round(m/Y*_)):0;l.innerHTML=`
    <div class="l26-large-row">
      <h2 class="l26-large-title">${n(t("l26.payslip_title","Phi\u1EBFu l\u01B0\u01A1ng"))}</h2>
      <button type="button" class="l26-pill l26-pill-btn orange l26-tap" id="l26PayslipMonthBtn">${n(t("l26.month_n","Th\xE1ng {m}",{m:s}))} &#9662;</button>
    </div>

    <div class="l26-wallet">
      <div class="l26-wallet-top">
        <span class="l26-wallet-label">${n(q?t("l26.wallet_verified","TH\u1EF0C NH\u1EACN \u0110\xC3 \u0110\u1ED0I SO\xC1T"):t("l26.wallet_estimated","TH\u1EF0C NH\u1EACN T\u1EA0M T\xCDNH"))}</span>
        <span class="l26-wallet-brand">
          <img class="l26-logo-img" src="/icons/favicon.svg?v=20261104_fnbops_kv" alt="${n(r)}" width="22" height="22">
          <span>${n(r)}</span>
        </span>
      </div>
      <div class="l26-wallet-amount l26-num">${n(ut(P))}</div>
      <div class="l26-wallet-badge">${q?'<span class="l26-wallet-dot" aria-hidden="true"></span>':""}<span>${n(L)}</span></div>
      <div class="l26-wallet-grid">
        <div>
          <div class="l26-wallet-val l26-num">${n(t("l26.shifts_count","{n} ca",{n:G}))}</div>
          <div class="l26-wallet-lbl">${n(t("l26.payslip_shifts_lbl","S\u1ED1 ca"))}</div>
        </div>
        <div>
          <div class="l26-wallet-val l26-num">${n(t("l26.hours_value","{h} gi\u1EDD",{h:z}))}</div>
          <div class="l26-wallet-lbl">${n(t("l26.payslip_hours_lbl","Gi\u1EDD c\xF4ng"))}</div>
        </div>
        <div>
          <div class="l26-wallet-val l26-num">${n(K)}</div>
          <div class="l26-wallet-lbl">${n(F)}</div>
        </div>
      </div>
    </div>

    <div class="l26-bento-asym">
      <div class="l26-widget" style="display:flex;flex-direction:column;justify-content:space-between;align-items:center;">
        <div class="l26-meta-sub" style="width:100%;">${n(t("l26.payslip_breakdown","C\u01A1 c\u1EA5u thu nh\u1EADp"))}</div>
        <div style="position:relative;display:flex;align-items:center;justify-content:center;margin:8px 0;">
          <svg width="102" height="102" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="38" fill="none" stroke="rgba(128,128,136,0.22)" stroke-width="11"/>
            <circle cx="50" cy="50" r="38" fill="none" stroke="#E05A33" stroke-width="11" stroke-linecap="round"
              stroke-dasharray="${X} ${_}" transform="rotate(-90 50 50)"/>
            ${H?`<circle cx="50" cy="50" r="38" fill="none" stroke="#34D399" stroke-width="11" stroke-linecap="round"
              stroke-dasharray="${H} ${_}" stroke-dashoffset="${-X}" transform="rotate(-90 50 50)"/>`:""}
            ${et?`<circle cx="50" cy="50" r="38" fill="none" stroke="#FBBF24" stroke-width="11" stroke-linecap="round"
              stroke-dasharray="${et} ${_}" stroke-dashoffset="${-(X+H)}" transform="rotate(-90 50 50)"/>`:""}
          </svg>
          <span class="l26-num l26-t-cap l26-w-700 l26-c-text" style="position:absolute;">${n(t("l26.month_n","Th\xE1ng {m}",{m:s}))}</span>
        </div>
        <div class="l26-num l26-t-micro l26-c-sub">${n(t("l26.payslip_base_pay","C\u01A1 b\u1EA3n: {amt}",{amt:ut(A)}))}</div>
      </div>

      <div class="l26-col-stack">
        <div class="l26-widget" style="display:flex;flex-direction:column;justify-content:space-between;">
          <span class="l26-meta-sub">${n(t("l26.payslip_bonus","Th\u01B0\u1EDFng n\xF3ng"))}</span>
          <span class="l26-num l26-t-kpi l26-c-em">+${n(ut(h))}</span>
        </div>
        <div class="l26-widget" style="display:flex;flex-direction:column;justify-content:space-between;">
          <span class="l26-meta-sub">${n(t("l26.payslip_deductions","\u1EE8ng & Kh\u1EA5u tr\u1EEB"))}</span>
          <span class="l26-num l26-t-kpi l26-c-am">-${n(ut(m))}</span>
        </div>
      </div>
    </div>

    <div class="l26-bezel">
      <div class="l26-core">
        <div class="l26-row clickable" id="l26OpenLedgerRow">
          <div>
            <div class="l26-t-card l26-c-or">${n(c?t("l26.payslip_export_title","Xu\u1EA5t b\u1EA3ng l\u01B0\u01A1ng Excel & S\u1ED5 c\xE1i"):t("l26.payslip_detail_title","Xem B\u1EA3ng C\xF4ng 31 Ng\xE0y"))}</div>
            <div class="l26-t-cap l26-c-sub" style="margin-top:2px;">${n(c?t("l26.payslip_export_sub","T\u1ED5ng h\u1EE3p c\xF4ng, th\u01B0\u1EDFng/ph\u1EA1t & t\u1EA3i file Excel"):t("l26.payslip_detail_sub","Ki\u1EC3m tra chi ti\u1EBFt gi\u1EDD v\xE0o/ra t\u1EEBng ca"))}</div>
          </div>
          <span class="l26-row-chev">&rsaquo;</span>
        </div>
      </div>
    </div>
  `,l.querySelector("#l26PayslipMonthBtn")?.addEventListener("click",()=>{E("tap"),U("#monthFilterBtn")}),l.querySelector("#l26OpenLedgerRow")?.addEventListener("click",()=>{E("tap"),c?U("#btnExportPayrollExcelMobile")||document.getElementById("staffPortalContainer")?.scrollIntoView({behavior:"smooth",block:"start"}):typeof window.openStaffShiftsDetailModal=="function"?window.openStaffShiftsDetailModal(R):document.getElementById("staffPortalContainer")?.scrollIntoView({behavior:"smooth",block:"start"})})}function te(){typeof window<"u"&&window.currentStoreConfig||$t||kt||($t=!0,Promise.resolve(Et()).then(async e=>e&&e.config?e:e&&e.ok&&typeof e.json=="function"?await e.json():null).then(e=>{e&&e.config?(window.currentStoreConfig=e.config,nt("ops",!0),nt("attendance",!0),nt("payslip",!0)):kt=!0}).catch(()=>{kt=!0}).finally(()=>{$t=!1}))}function ee(){let e=typeof window<"u"&&window.currentStoreConfig||{},l=e.telegram_notifications?.bot_token||e.telegram_token||"",a=e.telegram_notifications?.chat_id||e.telegram_chat_id||"",i=!!(String(l).trim()&&String(a).trim()),s=!!(e.zalo_notifications?.enabled??e.zalo_enabled),o=p.autoRemindShifts!==!1;return{telegramOn:i,zaloOn:s,autoRemindOn:o,activeCount:[i,s,o].filter(Boolean).length}}function ne(e=!1){let l=document.getElementById("l26OpsMount");if(!l)return;let a=String(dt()||"STAFF").toUpperCase();if(a==="STAFF"){l.innerHTML="";return}let i=it(),s=a==="ADMIN";te();let o=Ct(),d=Mt(),c=new Set(o.map(T=>T.name).filter(Boolean)).size,S=o.filter(T=>T.otStatus==="PENDING").length,f=Array.isArray(p.pendingHangingShifts)?p.pendingHangingShifts.length:0,u=S+f,$=p.currentRosterWeeksCache?.current?.week?.week_id||t("l26.ops_current_week","hi\u1EC7n t\u1EA1i"),y=ee(),L=!!p.emergencyRemoteCheckin,h=`${i}|${a}|${d}|${c}|${o.length}|${u}|${$}|${y.activeCount}|${L}`;if(!e&&D.ops===h)return;D.ops=h;let k=s?`
      <button type="button" class="l26-widget l26-action-tile l26-tap" data-l26-flow="export">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="var(--l26-text-2)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><polyline points="9 15 12 18 15 15"/></svg>
        <div class="l26-tile-title">${n(t("l26.tile_export_title","Xu\u1EA5t Excel & L\u01B0\u01A1ng"))}</div>
        <div class="l26-tile-sub">${n(t("l26.tile_export_sub","B\u1EA3ng c\xF4ng & Ch\u1ED1t ca"))}</div>
      </button>
    `:`
      <button type="button" class="l26-widget l26-action-tile l26-tap" data-l26-flow="attendance">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="var(--l26-emerald)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
        <div class="l26-tile-title">${n(t("l26.tile_att_title","Theo d\xF5i ca"))}</div>
        <div class="l26-tile-sub">${n(t("l26.tile_att_sub","Ch\u1EA5m c\xF4ng & Ca treo"))}</div>
      </button>
    `,C=L?`
    <div class="l26-emergency-banner" id="l26EmergencyBanner">
      <div class="l26-emergency-text">
        <strong>${n(t("l26.emergency_title","\u0110ang b\u1EADt Check-in Kh\u1EA9n C\u1EA5p"))}</strong>
        <span>${n(t("l26.emergency_desc","Cho ph\xE9p ch\u1EA5m c\xF4ng ngo\xE0i WiFi qu\xE1n. Nh\u1EDB t\u1EAFt sau khi x\u1EED l\xFD xong."))}</span>
      </div>
      ${s?`<button type="button" class="l26-emergency-off-btn" id="l26BtnEmergencyJump">${n(t("l26.emergency_off","T\u1EAFt ngay"))}</button>`:""}
    </div>
    `:"",R=s?`
    <button type="button" class="l26-widget l26-tap l26-zalo-summary-row" id="l26OpenChannelSettingsRow">
      <div class="l26-zalo-summary-left">
        <div class="l26-zalo-summary-title">${n(t("l26.channels_title","Th\xF4ng b\xE1o k\xEAnh v\u1EADn h\xE0nh"))}</div>
        <div class="l26-zalo-summary-sub">${n(t("l26.channels_sub","Telegram \u2022 Zalo \u2022 Web Push ({n}/3 \u0111ang b\u1EADt) \u2014 Ch\u1EA1m \u0111\u1EC3 c\u1EA5u h\xECnh",{n:y.activeCount}))}</div>
      </div>
      <span class="l26-row-chev">&rsaquo;</span>
    </button>
    `:"";l.innerHTML=`
    <div class="l26-large-row">
      <h2 class="l26-large-title">${n(t("l26.ops_title","Qu\u1EA3n tr\u1ECB"))}</h2>
      <span class="l26-pill emerald">${n(s?t("l26.ops_badge_admin","Admin \u2022 V\u1EADn h\xE0nh"):t("l26.ops_badge_mgr","Qu\u1EA3n l\xFD \u2022 V\u1EADn h\xE0nh"))}</span>
    </div>

    ${C}

    <div class="l26-widget" style="margin-bottom:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;">
      <div style="display:flex;align-items:center;gap:10px;min-width:0;">
        <span class="l26-pulse-dot" style="width:10px;height:10px;"></span>
        <div style="min-width:0;">
          <div class="l26-t-body l26-w-700 l26-c-text">${n(t("l26.ops_overview_month","T\u1ED5ng quan v\u1EADn h\xE0nh T{m}",{m:d}))}</div>
          <div class="l26-num l26-t-cap l26-c-sub" style="margin-top:2px;">${n(t("l26.ops_overview_stats","{staff} nh\xE2n s\u1EF1 c\xF3 ca \u2022 {shifts} ca \u2022 {pending} ch\u1EDD duy\u1EC7t",{staff:c,shifts:o.length,pending:u}))}</div>
        </div>
      </div>
      <span class="l26-pill l26-num">T${d}</span>
    </div>

    <div class="l26-tile-grid">
      <button type="button" class="l26-widget l26-action-tile l26-tap" data-l26-flow="reward">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="var(--l26-emerald)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9z"/><path d="M5 19h14"/></svg>
        <div class="l26-tile-title">${n(t("l26.tile_reward_title","Th\u01B0\u1EDFng / Ph\u1EA1t"))}</div>
        <div class="l26-tile-sub">${n(t("l26.tile_reward_sub","Ghi S\u1ED5 c\xE1i & Th\xF4ng b\xE1o"))}</div>
      </button>

      <button type="button" class="l26-widget l26-action-tile l26-tap" data-l26-flow="approve">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="var(--l26-orange)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
        <div class="l26-tile-title">${n(t("l26.tile_approve_title","Duy\u1EC7t g\u1EA5p ({n})",{n:u}))}</div>
        <div class="l26-tile-sub">${n(t("l26.tile_approve_sub","Gi\u1EA3i tr\xECnh & T\u0103ng ca"))}</div>
      </button>

      ${k}

      <button type="button" class="l26-widget l26-action-tile l26-tap" data-l26-flow="roster">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="var(--l26-amber)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
        <div class="l26-tile-title">${n(t("l26.tile_roster_title","L\u1ECBch tu\u1EA7n {w}",{w:$}))}</div>
        <div class="l26-tile-sub">${n(t("l26.tile_roster_sub","Ph\xE2n b\u1ED5 & C\xF4ng b\u1ED1"))}</div>
      </button>
    </div>

    ${R}
  `,l.querySelectorAll("[data-l26-flow]").forEach(T=>{T.addEventListener("click",()=>{E("tap");let B=T.getAttribute("data-l26-flow");if(B==="reward")U("#btnOpenEval")||(typeof window.openLedgerEntryModal=="function"?window.openLedgerEntryModal():U("#btnOpenToolbarAdvance"));else if(B==="approve"){let A=document.getElementById("aggAlertBox")||document.getElementById("aggAlertList");A&&A.scrollIntoView({behavior:"smooth",block:"start"})}else B==="export"?U("#btnExportPayrollExcelMobile")||(typeof window.switchTab=="function"&&window.switchTab("payslip"),setTimeout(()=>{let A=document.getElementById("btnExportPayrollExcelMobile");A&&A.scrollIntoView({behavior:"smooth",block:"center"})},180)):B==="attendance"?typeof window.switchTab=="function"&&window.switchTab("attendance"):B==="roster"&&typeof window.switchTab=="function"&&window.switchTab("roster")})}),l.querySelector("#l26OpenChannelSettingsRow")?.addEventListener("click",()=>{E("tap"),typeof window.openStoreConfigModal=="function"?window.openStoreConfigModal():U("#btnStoreConfigSheet"),setTimeout(()=>{(document.getElementById("cfgTelegramToken")||document.getElementById("cfgZaloEnabled"))?.scrollIntoView({behavior:"smooth",block:"center"})},260)}),l.querySelector("#l26BtnEmergencyJump")?.addEventListener("click",()=>{E("tap");let T=document.getElementById("toggleRow_emergency_remote_checkin")||document.getElementById("quickOpsTogglesCard");T?(T.scrollIntoView({behavior:"smooth",block:"center"}),document.getElementById("switch_emergency_remote_checkin")?.focus()):typeof window.openStoreConfigModal=="function"&&window.openStoreConfigModal()})}function nt(e=null,l=!1){if(!xt())return;jt(),l&&(D={});try{Qt()}catch(o){console.warn("Liquid26 pill warning:",o)}let a=e||p.currentTabKey||"attendance",s={attendance:Yt,roster:pt,payslip:Zt,ops:ne}[a];if(s)try{s(l)}catch(o){console.warn(`Liquid26 render warning (${a}):`,o)}}function ce(){typeof document>"u"||(Lt||(Lt=!0,typeof _t=="function"&&_t(()=>nt(null,!0)),bt&&clearInterval(bt),bt=setInterval(()=>{if(document.visibilityState!=="visible"||!xt())return;if((p.currentTabKey||"attendance")==="attendance"){let l=document.getElementById("l26LiveClockVal");l&&(l.textContent=Wt())}let e=document.getElementById("l26IslandTime");if(e&&p.currentActiveAttendance&&!p.currentActiveAttendance.checkout_time){let l=typeof window.getActiveShiftElapsedMinutes=="function"?window.getActiveShiftElapsedMinutes:null;l&&(e.textContent=Ht(l(p.currentActiveAttendance)))}},1e3)),typeof window<"u"&&(window.refreshLiquid26Widgets=nt,window.syncCleanBrandTitle=jt),nt(null,!0))}export{ce as initLiquid26Widgets,nt as refreshLiquid26Widgets,jt as syncCleanBrandTitle};

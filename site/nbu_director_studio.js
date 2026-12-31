/**
 * 宁波大学 3D 校园 · 抖音爆款导演工坊（纯净/极简HUD、安全构图框、线框变身、平滑四季天气、4套爆款剧本与内置全音轨直录）
 */
(function () {
  const CLEAN_SEL = "#hud-top,#zone-dock,#minimap-wrap,#walk-hint,#drone-hud,#drive-hud,#missile-hud,#missile-crosshair,#fpv-dot,#interior-hud,#nbu-xp-badge,#nbu-weapon-pill,#nbu-touch-ctl,#nbu-joy-base,#nbu-act-pad,#nbu-mob-utils,#nbu-touch-tip,#nbu-wanted-strip,#npc-prompt,#nbu-nr-prompt,#nbu-arcade-dock,#nbu-chaos-ticker,#nbu-arrest-bar,#nbu-pa-banner,#nbu-chal-hud,#nbu-social-bar,#nbu-metro-hud,#nbu-metro-prompt,#npc-dialog,#nbu-nai-dlg,.nbu-bubble,.nbu-nr-bub,#nbu-nr-toast,#nbu-mini-toast,#nbu-xp-toast,#stamp-toast,#passed";
  const MINIMAL_SEL = "#hud-top,#zone-dock,#walk-hint,#drone-hud,#drive-hud,#missile-hud,#nbu-xp-badge,#nbu-arcade-dock,#nbu-touch-ctl,#nbu-joy-base,#nbu-act-pad,#nbu-mob-utils,#nbu-touch-tip,#nbu-social-bar,#nbu-metro-prompt,#npc-prompt,#nbu-nr-prompt,#passed,#stamp-toast,#nbu-xp-toast,#nbu-nr-toast,#nbu-mini-toast,.nbu-bubble,.nbu-nr-bub";
  const W_RGB = [[0x24, 0x72, 0xd4], [0xd9, 0x8a, 0x56], [0x64, 0x78, 0x8c], [0x05, 0x0b, 0x18]];
  const W_UNIF = [[0, 0, 0, 1.0], [0, 1, 0, 1.15], [0, 0, 1, 1.85], [1, 0, 0, 0.9]];
  let uiReady = false, panelOpen = false, guideMode = "off", wireOn = false, hudPreset = "full";
  let panelEl = null, guideEl = null, wechatEl = null, pinEl = null, dramaEl = null, discEl = null, recBadgeEl = null, clearEl = null;
  let scriptToken = 0, shotRaf = 0, weatherRaf = 0, shotResolve = null, weatherResolve = null, weatherSweeping = false;
  let recorder = null, recVStream = null, recChunks = [], recTimer = null, recStartMs = 0, recPrevGuide = "off";
  const origWire = new WeakMap(), sweepBg = typeof THREE !== "undefined" ? new THREE.Color() : null;
  const byId = (id) => document.getElementById(id);
  const esc = (s) => String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  function ensureUI() {
    if (uiReady || typeof document === "undefined" || !document.head) return;
    uiReady = true;
    const st = document.createElement("style");
    st.textContent = [
      `body.nbu-clean-hud :is(${CLEAN_SEL}){opacity:0!important;visibility:hidden!important;pointer-events:none!important}`,
      `body.nbu-minimal-hud :is(${MINIMAL_SEL}){opacity:0!important;visibility:hidden!important;pointer-events:none!important}`,
      "body.nbu-minimal-hud #minimap-wrap{bottom:16px!important;left:16px!important;transform:scale(0.92);transform-origin:bottom left}",
      "body.nbu-minimal-hud #nbu-wanted-strip{top:16px!important;right:16px!important}",
      "body.nbu-minimal-hud #nbu-chaos-ticker{top:64px!important;right:16px!important;left:auto!important;align-items:flex-end!important}",
      "body.nbu-minimal-hud #nbu-pa-banner{top:16px!important}",
      "#nbu-dir-panel{position:fixed;top:64px;right:14px;z-index:54;width:min(336px,92vw);max-height:80dvh;overflow-y:auto;display:none;flex-direction:column;gap:8px;padding:12px;border-radius:16px;background:rgba(12,14,30,.95);border:1px solid rgba(251,191,36,.45);color:#f8fafc;font-family:-apple-system,'Microsoft YaHei',sans-serif;box-shadow:0 18px 50px rgba(0,0,0,.6)}",
      "#nbu-dir-panel.open{display:flex}.dp-hd{display:flex;justify-content:space-between;align-items:center;font:900 14px/1.2 'Microsoft YaHei',sans-serif;color:#fde68a}.dp-sec{font:800 11px/1.2 'Microsoft YaHei',sans-serif;color:#94a3b8;margin-top:4px;letter-spacing:.06em}",
      ".dp-row{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}.dp-row2{display:grid;grid-template-columns:1fr 1fr;gap:6px}",
      ".dp-btn{cursor:pointer;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);color:#f8fafc;padding:7px 8px;border-radius:9px;font:700 11.5px/1.25 'Microsoft YaHei',sans-serif;text-align:center}.dp-btn:hover{background:rgba(167,32,44,.75)}.dp-btn.on{background:#a7202c;border-color:#fbbf24;color:#fff}",
      ".dp-card{cursor:pointer;display:flex;flex-direction:column;gap:2px;text-align:left;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.05);color:#fff;padding:8px 10px;border-radius:10px}.dp-card:hover{border-color:#fbbf24;background:rgba(251,191,36,.12)}.dp-card b{font:800 12.5px/1.25 'Microsoft YaHei',sans-serif;color:#fef3c7}.dp-card span{font:600 11px/1.35 'Microsoft YaHei',sans-serif;color:#cbd5e1}",
      ".dp-rec{border:none;border-radius:10px;padding:10px;font:900 13px/1 'Microsoft YaHei',sans-serif;color:#fff;background:linear-gradient(115deg,#dc2626,#ea580c);box-shadow:0 6px 18px rgba(220,38,38,.4)}.dp-rec.live{background:#16a34a}",
      "#nbu-dir-guide{position:fixed;inset:0;z-index:44;pointer-events:none;display:none}#nbu-dir-guide.show{display:block}",
      ".dg-box{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);border:2px dashed rgba(251,191,36,.8);box-shadow:0 0 0 9999px rgba(4,6,16,.55)}.dg-danger{position:absolute;background:rgba(239,68,68,.22);border:1px dashed rgba(248,113,113,.65);color:#fecaca;font:700 10px/1 'Microsoft YaHei',sans-serif;display:flex;align-items:center;justify-content:center}",
      "#nbu-dir-wechat{position:fixed;inset:0;z-index:55;display:none;align-items:center;justify-content:center;background:rgba(8,10,18,.90);pointer-events:none;font-family:-apple-system,'PingFang SC','Microsoft YaHei',sans-serif}#nbu-dir-wechat.show{display:flex}",
      ".wc-phone{width:min(360px,88vw);border-radius:26px;background:#ededed;color:#111;overflow:hidden;box-shadow:0 24px 70px rgba(0,0,0,.7);border:4px solid #1f2937}.wc-top{background:#ededed;border-bottom:1px solid #d4d4d8;padding:12px 16px;text-align:center;font:800 15px/1.2 sans-serif}.wc-time{text-align:center;font:600 11px/1 sans-serif;color:#71717a;margin:10px 0 8px}.wc-chat{padding:6px 14px 20px;display:flex;flex-direction:column;gap:10px}.wc-msg{display:flex;gap:8px;align-items:flex-start}.wc-msg.me{flex-direction:row-reverse}.wc-av{width:34px;height:34px;border-radius:6px;background:#2563eb;color:#fff;font:900 13px/34px sans-serif;text-align:center;flex-shrink:0}.wc-msg.me .wc-av{background:#a7202c}.wc-bub{max-width:74%;padding:9px 12px;border-radius:8px;background:#fff;font:600 14px/1.4 sans-serif;box-shadow:0 1px 2px rgba(0,0,0,.08)}.wc-msg.me .wc-bub{background:#95ec69}",
      "#nbu-dir-pin{position:fixed;left:18px;top:18px;z-index:46;display:none;align-items:center;gap:12px;padding:9px 15px;border-radius:10px;background:rgba(10,14,28,.84);border-left:4px solid #fbbf24;color:#fff;font-family:-apple-system,'Microsoft YaHei',sans-serif;pointer-events:none;box-shadow:0 10px 30px rgba(0,0,0,.45)}#nbu-dir-pin.show{display:flex}.dp-num{font:900 24px/1 Arial,sans-serif;color:#fbbf24}.dp-pt b{display:block;font:900 16px/1.2 'Microsoft YaHei',sans-serif}.dp-pt small{font:700 11px/1.2 Arial,sans-serif;color:#cbd5e1;letter-spacing:.08em}",
      "#nbu-dir-drama{position:fixed;top:18px;left:18px;z-index:46;display:none;align-items:center;gap:10px;padding:8px 15px;border-radius:999px;background:rgba(10,14,28,.88);border:1.5px solid rgba(251,191,36,.72);color:#fff;font:800 13.5px/1.2 'Microsoft YaHei',sans-serif;pointer-events:none;box-shadow:0 8px 26px rgba(0,0,0,.45)}#nbu-dir-drama.show{display:flex}#nbu-dir-drama b{color:#fbbf24;font-family:monospace;font-size:15px}",
      "#nbu-dir-disc{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:47;display:none;padding:9px 18px;border-radius:999px;background:rgba(15,23,42,.90);border:1.5px solid #fbbf24;color:#fef08a;font:800 13.5px/1.3 'Microsoft YaHei',sans-serif;pointer-events:none;white-space:nowrap;box-shadow:0 10px 28px rgba(0,0,0,.5)}#nbu-dir-disc.show{display:block}",
      "#nbu-dir-clear{position:fixed;inset:0;z-index:56;display:none;align-items:center;justify-content:center;background:rgba(8,10,20,.62);pointer-events:none;font-family:-apple-system,'Microsoft YaHei',sans-serif}#nbu-dir-clear.show{display:flex}.dc-card{width:min(380px,90vw);padding:22px 24px;border-radius:20px;background:rgba(15,23,42,.96);border:2px solid #fbbf24;text-align:center;color:#fff;box-shadow:0 24px 64px rgba(0,0,0,.65)}.dc-card h3{font:900 26px/1.2 'Microsoft YaHei',sans-serif;color:#fde047;margin-bottom:8px}.dc-card p{font:700 14px/1.6 'Microsoft YaHei',sans-serif;color:#e2e8f0;margin-bottom:14px}.dc-btns{display:grid;grid-template-columns:1fr 1fr;gap:10px}.dc-btns span{padding:9px 0;border-radius:10px;font:800 13px/1 'Microsoft YaHei',sans-serif;background:#a7202c;color:#fff}.dc-btns span:last-child{background:#334155}",
      "#nbu-dir-recbadge{position:fixed;top:14px;right:14px;z-index:60;display:none;align-items:center;gap:8px;padding:6px 12px;border-radius:999px;background:rgba(185,28,28,.95);color:#fff;font:800 12px/1 monospace;border:1px solid #fecaca;cursor:pointer}#nbu-dir-recbadge.show{display:flex}.dg-dot{width:8px;height:8px;border-radius:50%;background:#fff;animation:dgBlink 1s infinite}@keyframes dgBlink{0%,100%{opacity:1}50%{opacity:.2}}"
    ].join("");
    document.head.appendChild(st);

    panelEl = document.createElement("div"); panelEl.id = "nbu-dir-panel";
    panelEl.innerHTML =
      `<div class="dp-hd"><span>🎬 宁大抖音爆款导演工坊</span><button type="button" class="dp-btn" id="dp-close" style="padding:3px 9px">✕</button></div>` +
      `<div class="dp-sec">画面模式（拍片零遮挡）</div>` +
      `<div class="dp-row"><button type="button" class="dp-btn on" data-hud="full">完整HUD</button><button type="button" class="dp-btn" data-hud="minimal">极简爆款</button><button type="button" class="dp-btn" data-hud="clean">0 UI纯净</button></div>` +
      `<div class="dp-row"><button type="button" class="dp-btn on" data-guide="off">关参考框</button><button type="button" class="dp-btn" data-guide="16x9">16:9宽屏</button><button type="button" class="dp-btn" data-guide="9x16">9:16安全区</button></div>` +
      `<div class="dp-row2"><button type="button" class="dp-btn" id="dp-wire">🧱 线框建校切换</button><button type="button" class="dp-btn" id="dp-sweep">🌅 一键四季渐变</button></div>` +
      `<div class="dp-sec">4 套抖音真实爆款剧本（一键自动演播）</div>` +
      `<button type="button" class="dp-card" data-sc="morning8_drama"><b>① GTA6宁大 · 40秒骑小电驴赶早八</b><span>对标3010转发：逼真微信“老师点名了”开场→小电驴穿越校园+极简计时条</span></button>` +
      `<button type="button" class="dp-card" data-sc="vibe_loop"><b>② 万物皆可Vibe · 宁大12大特色建筑FPV大片（42s）</b><span>对标1.3万赞：南门/图书馆/南天门/龙赛/绣山/校史馆/安中/钟楼/会堂/潘天寿/体育场/北门大石</span></button>` +
      `<button type="button" class="dp-card" data-sc="gta_cruise"><b>③ GTA6 校园生活 · 跑车穿越宁大核心建筑群</b><span>第三人称沉浸漫游：开跑车穿越中轴→南天门→包玉刚红砖钟楼→潘天寿艺术学院</span></button>` +
      `<button type="button" class="dp-card" data-sc="wireframe_reveal"><b>④ 代码线框 1秒变 3D 宁大（22s）</b><span>对标6789赞：建筑线框+编号地标牌→扫屏点亮实景校园</span></button>` +
      `<div class="dp-row2"><button type="button" class="dp-rec" id="dp-rec">● 开始录成视频</button><button type="button" class="dp-btn" id="dp-stop">⏹ 停止演播</button></div>`;

    guideEl = document.createElement("div"); guideEl.id = "nbu-dir-guide";
    wechatEl = document.createElement("div"); wechatEl.id = "nbu-dir-wechat";
    wechatEl.innerHTML = `<div class="wc-phone"><div class="wc-top">东区宿舍 404 (4)</div><div class="wc-time">上午 07:58</div><div class="wc-chat"><div class="wc-msg"><div class="wc-av">室友</div><div class="wc-bub">老师刚刚在曹光彪楼点名了！！</div></div><div class="wc-msg"><div class="wc-av">室友</div><div class="wc-bub">还有40秒点到你，你人呢？？</div></div><div class="wc-msg me"><div class="wc-av">我</div><div class="wc-bub">我刚出东区宿舍楼下😭 马上骑小电驴冲过来！</div></div></div></div>`;
    pinEl = document.createElement("div"); pinEl.id = "nbu-dir-pin";
    dramaEl = document.createElement("div"); dramaEl.id = "nbu-dir-drama";
    discEl = document.createElement("div"); discEl.id = "nbu-dir-disc";
    clearEl = document.createElement("div"); clearEl.id = "nbu-dir-clear";
    recBadgeEl = document.createElement("button"); recBadgeEl.id = "nbu-dir-recbadge"; recBadgeEl.type = "button";
    recBadgeEl.innerHTML = `<i class="dg-dot"></i><span id="dp-rectime">REC 00:00</span><span>点击停止并下载</span>`;
    recBadgeEl.onclick = stopRecord;

    document.body.append(panelEl, guideEl, wechatEl, pinEl, dramaEl, discEl, clearEl, recBadgeEl);
    byId("dp-close").onclick = () => togglePanel(false);
    panelEl.querySelectorAll("[data-hud]").forEach((b) => { b.onclick = () => setHudPreset(b.dataset.hud); });
    panelEl.querySelectorAll("[data-guide]").forEach((b) => { b.onclick = () => toggleGuide(b.dataset.guide); });
    byId("dp-wire").onclick = () => setWireframe(!wireOn);
    byId("dp-sweep").onclick = () => sweepWeather((window._nbuLookdevRefs?.getWeather?.() || 0), ((window._nbuLookdevRefs?.getWeather?.() || 0) + 1) % 4, 3.2);
    panelEl.querySelectorAll("[data-sc]").forEach((b) => { b.onclick = () => playScript(b.dataset.sc); });
    byId("dp-rec").onclick = () => (recorder ? stopRecord() : startRecord());
    byId("dp-stop").onclick = () => stopScript();
    window.addEventListener("resize", () => { if (guideMode !== "off") renderGuide(); });
  }

  function syncPanelBtns() {
    if (!panelEl) return;
    panelEl.querySelectorAll("[data-hud]").forEach((b) => b.classList.toggle("on", b.dataset.hud === hudPreset));
    panelEl.querySelectorAll("[data-guide]").forEach((b) => b.classList.toggle("on", b.dataset.guide === guideMode));
    const wb = byId("dp-wire"); if (wb) wb.classList.toggle("on", wireOn);
    const rb = byId("dp-rec"); if (rb) { rb.classList.toggle("live", !!recorder); rb.textContent = recorder ? "■ 停止并下载视频" : "● 开始录成视频"; }
  }

  function togglePanel(force) {
    ensureUI();
    panelOpen = typeof force === "boolean" ? force : !panelOpen;
    panelEl.classList.toggle("open", panelOpen);
    syncPanelBtns();
    return panelOpen;
  }

  function setHudPreset(mode) {
    ensureUI();
    hudPreset = ["full", "minimal", "clean"].includes(mode) ? mode : "full";
    if (typeof window.toggleUI === "function") window.toggleUI(hudPreset === "clean");
    document.body.classList.toggle("nbu-clean-hud", hudPreset === "clean");
    document.body.classList.toggle("nbu-minimal-hud", hudPreset === "minimal");
    document.body.classList.toggle("nbu-director-clean", hudPreset !== "full");
    window.NBUMobileControls?.syncMode?.();
    syncPanelBtns();
    return hudPreset;
  }

  function renderGuide() {
    ensureUI();
    guideEl.classList.toggle("show", guideMode !== "off");
    if (guideMode === "off") { guideEl.innerHTML = ""; return; }
    const vw = window.innerWidth, vh = window.innerHeight, ratio = guideMode === "9x16" ? 9 / 16 : 16 / 9;
    let w = vw * 0.94, h = w / ratio;
    if (h > vh * 0.94) { h = vh * 0.94; w = h * ratio; }
    const danger916 = guideMode === "9x16"
      ? `<div class="dg-danger" style="top:0;left:0;right:0;height:11%">抖音顶部搜索栏</div><div class="dg-danger" style="right:0;bottom:22%;width:16%;height:36%">点赞评论区</div><div class="dg-danger" style="bottom:0;left:0;right:0;height:22%">抖音文案/话题区</div>`
      : `<div class="dg-danger" style="bottom:0;left:0;right:0;height:10%">安全字幕底边</div>`;
    guideEl.innerHTML = `<div class="dg-box" style="width:${Math.round(w)}px;height:${Math.round(h)}px">${danger916}</div>`;
  }
  function toggleGuide(mode) { guideMode = mode || (guideMode === "off" ? "16x9" : "off"); renderGuide(); syncPanelBtns(); }

  function setWireframe(flag) {
    ensureUI(); wireOn = !!flag;
    const sc = window._nbuScene; if (!sc) return wireOn;
    const applyMat = (m) => {
      if (!m || typeof m.wireframe !== "boolean") return;
      if (!origWire.has(m)) origWire.set(m, m.wireframe);
      m.wireframe = wireOn ? true : !!origWire.get(m);
    };
    sc.traverse((o) => {
      if (!o.isMesh || !o.material) return;
      if (/sky|star|water|flag|ground|road|lawn|grass/i.test(o.name || "")) return;
      if (Array.isArray(o.material)) o.material.forEach(applyMat); else applyMat(o.material);
    });
    window._nbuLookdevRefs?.markDirty?.();
    syncPanelBtns();
    return wireOn;
  }

  function showWechatHook(show, customMsgs) {
    ensureUI();
    if (customMsgs && Array.isArray(customMsgs)) {
      const chat = wechatEl.querySelector(".wc-chat");
      if (chat) chat.innerHTML = customMsgs.map((m) => `<div class="wc-msg${m.me ? " me" : ""}"><div class="wc-av">${esc(m.av || (m.me ? "我" : "室友"))}</div><div class="wc-bub">${esc(m.text)}</div></div>`).join("");
    }
    wechatEl.classList.toggle("show", !!show);
  }
  function showLandmarkPin(num, title, sub) {
    ensureUI();
    if (!title) { pinEl.classList.remove("show"); return; }
    pinEl.innerHTML = `<div class="dp-num">${esc(num || "01")}</div><div class="dp-pt"><b>${esc(title)}</b><small>${esc(sub || "NINGBO UNIVERSITY · 3D")}</small></div>`;
    pinEl.classList.add("show");
  }
  function showDramaPill(html) { ensureUI(); if (!html) { dramaEl.classList.remove("show"); return; } dramaEl.innerHTML = html; dramaEl.classList.add("show"); }
  function showDisclaimer(txt) { ensureUI(); if (!txt) { discEl.classList.remove("show"); return; } discEl.textContent = txt; discEl.classList.add("show"); }
  function showClearModal(title, desc) {
    ensureUI();
    if (!title) { clearEl.classList.remove("show"); return; }
    clearEl.innerHTML = `<div class="dc-card"><h3>${esc(title)}</h3><p>${esc(desc || "").replace(/&lt;br&gt;/gi, "<br>")}</p><div class="dc-btns"><span>再跑一次</span><span>继续逛宁大</span></div></div>`;
    clearEl.classList.add("show");
  }
  function hideOverlays() { showWechatHook(false); showLandmarkPin(null); showDramaPill(null); showDisclaimer(null); showClearModal(null); }

  function resetCamPose() {
    const cam = window._nbuLookdevRefs?.camera;
    if (!cam) return;
    cam.up.set(0, 1, 0);
    const defFov = window._nbuIsMobile ? 52 : 45;
    if (Math.abs(cam.fov - defFov) > 0.05) { cam.fov = defFov; cam.updateProjectionMatrix(); }
  }

  function sweepWeather(fromIdx, toIdx, durationSec = 3.0) {
    cancelAnimationFrame(weatherRaf);
    if (weatherResolve) { const r = weatherResolve; weatherResolve = null; r(); }
    const refs = window._nbuLookdevRefs;
    if (!refs || !refs.SH) { window.setWeather?.(toIdx); return Promise.resolve(); }
    const f = Math.max(0, Math.min(3, fromIdx | 0)), t = Math.max(0, Math.min(3, toIdx | 0));
    if (f === t || durationSec <= 0.05) { window.setWeather?.(t); return Promise.resolve(); }
    const uA = W_UNIF[f], uB = W_UNIF[t], cA = W_RGB[f], cB = W_RGB[t];
    const shU = refs.SH.atmoUniforms, durMs = durationSec * 1000, t0 = performance.now();
    let midSwitched = false, stepIdx = 0;
    weatherSweeping = true;
    return new Promise((resolve) => {
      weatherResolve = resolve;
      function step(now) {
        const k = Math.min(1, (now - t0) / durMs), e = easeIO(k);
        if (shU) {
          shU.uNight.value = lerp(uA[0], uB[0], e);
          shU.uSunset.value = lerp(uA[1], uB[1], e);
          shU.uRain.value = lerp(uA[2], uB[2], e);
          shU.uCloudCov.value = lerp(uA[3], uB[3], e);
        }
        if (refs.scene && sweepBg) {
          sweepBg.setRGB(lerp(cA[0], cB[0], e) / 255, lerp(cA[1], cB[1], e) / 255, lerp(cA[2], cB[2], e) / 255);
          refs.scene.background = sweepBg;
        }
        if (k >= 0.5 && !midSwitched) {
          midSwitched = true;
          if (t === 2) { window.NBULivingWorld?.setRain?.(true); window.NBUAudioFX?.setRain?.(true); }
          if (t === 3) { window.NBURealFacades?.setNight?.(true); window.NBULivingWorld?.setNight?.(true); }
        }
        refs.markDirty?.();
        if (refs.SH.updateSkyRT && ((stepIdx++ & 3) === 0 || k >= 1)) refs.SH.updateSkyRT(refs.renderer, true);
        if (k < 1) weatherRaf = requestAnimationFrame(step);
        else { weatherSweeping = false; weatherResolve = null; window.setWeather?.(t); resolve(); }
      }
      weatherRaf = requestAnimationFrame(step);
    });
  }

  function flyShot(p0, t0, p1, t1, durationSec = 4.0, bankDeg = 0) {
    cancelAnimationFrame(shotRaf);
    if (shotResolve) { const r = shotResolve; shotResolve = null; r(false); }
    const durMs = Math.max(100, durationSec * 1000), start = performance.now(), myTok = scriptToken;
    const refs = window._nbuLookdevRefs, cam = refs?.camera, bankRad = (Number(bankDeg) || 0) * Math.PI / 180;
    return new Promise((resolve) => {
      shotResolve = resolve;
      function tick(now) {
        if (myTok !== scriptToken) { resetCamPose(); shotResolve = null; resolve(false); return; }
        const k = Math.min(1, (now - start) / durMs), e = easeIO(k);
        window._nbuSetShotCam?.(
          [lerp(p0[0], p1[0], e), lerp(p0[1], p1[1], e), lerp(p0[2], p1[2], e)],
          [lerp(t0[0], t1[0], e), lerp(t0[1], t1[1], e), lerp(t0[2], t1[2], e)]
        );
        if (cam && Math.abs(bankRad) > 0.001) {
          const r = Math.sin(k * Math.PI) * bankRad;
          cam.up.set(Math.sin(r), Math.cos(r), 0).normalize();
        } else if (cam) cam.up.set(0, 1, 0);
        if (k < 1) shotRaf = requestAnimationFrame(tick);
        else { resetCamPose(); shotResolve = null; resolve(true); }
      }
      shotRaf = requestAnimationFrame(tick);
    });
  }

  function flyFpvCurve(posArr, tgtArr, durationSec = 10.0, opts = {}) {
    cancelAnimationFrame(shotRaf);
    if (shotResolve) { const r = shotResolve; shotResolve = null; r(false); }
    if (!Array.isArray(posArr) || posArr.length < 2 || typeof THREE === "undefined") return Promise.resolve(false);
    const pCurve = new THREE.CatmullRomCurve3(posArr.map((p) => new THREE.Vector3(p[0], p[1], p[2])), !!opts.closed, "centripetal", 0.5);
    const tCurve = new THREE.CatmullRomCurve3(tgtArr.map((t) => new THREE.Vector3(t[0], t[1], t[2])), !!opts.closed, "centripetal", 0.5);
    pCurve.arcLengthDivisions = 320; tCurve.arcLengthDivisions = 320;
    const refs = window._nbuLookdevRefs, cam = refs?.camera, myTok = scriptToken;
    const durMs = Math.max(400, durationSec * 1000), start = performance.now();
    const maxBank = (Number(opts.maxBankDeg) || 14) * Math.PI / 180, baseFov = Number(opts.baseFov) || (window._nbuIsMobile ? 52 : 45);
    const pulses = Math.max(1, Number(opts.pulses) || 2), p0 = new THREE.Vector3(), p1 = new THREE.Vector3(), p2 = new THREE.Vector3(), tg = new THREE.Vector3();
    const f1 = new THREE.Vector3(), f2 = new THREE.Vector3(), cr = new THREE.Vector3();
    let curRoll = 0, curFov = baseFov, lastNow = start;
    return new Promise((resolve) => {
      shotResolve = resolve;
      function tick(now) {
        if (myTok !== scriptToken) { resetCamPose(); shotResolve = null; resolve(false); return; }
        const dt = Math.min(0.05, Math.max(0.004, (now - lastNow) * 0.001)); lastNow = now;
        const k = Math.min(1, (now - start) / durMs);
        const u = Math.max(0, Math.min(0.999, k - 0.032 * Math.sin(k * Math.PI * 2 * pulses)));
        const speedSig = 1 - 0.20 * Math.cos(k * Math.PI * 2 * pulses);
        pCurve.getPointAt(u, p0); tCurve.getPointAt(u, tg);
        pCurve.getPointAt(Math.min(0.999, u + 0.012), p1); pCurve.getPointAt(Math.min(0.999, u + 0.028), p2);
        f1.subVectors(p1, p0).normalize(); f2.subVectors(p2, p1).normalize(); cr.crossVectors(f1, f2);
        const bankTgt = Math.max(-maxBank, Math.min(maxBank, -cr.y * 5.2 + (Number(opts.biasDeg) || 0) * Math.PI / 180 * Math.sin(k * Math.PI)));
        curRoll += (bankTgt - curRoll) * (1 - Math.exp(-5.5 * dt));
        const fovTgt = baseFov + Math.max(0, speedSig - 0.85) * 14 + Math.abs(curRoll) * 12;
        curFov += (fovTgt - curFov) * (1 - Math.exp(-4.5 * dt));
        window._nbuSetShotCam?.([p0.x, p0.y, p0.z], [tg.x, tg.y, tg.z]);
        if (cam) {
          cam.up.set(Math.sin(curRoll), Math.cos(curRoll), 0).normalize();
          if (Math.abs(cam.fov - curFov) > 0.05) { cam.fov = curFov; cam.updateProjectionMatrix(); }
        }
        if (k < 1) shotRaf = requestAnimationFrame(tick);
        else { resetCamPose(); shotResolve = null; resolve(true); }
      }
      shotRaf = requestAnimationFrame(tick);
    });
  }

  function stopScript() {
    scriptToken++; cancelAnimationFrame(shotRaf); cancelAnimationFrame(weatherRaf);
    if (shotResolve) { const r = shotResolve; shotResolve = null; r(false); }
    if (weatherResolve) { const r = weatherResolve; weatherResolve = null; r(); }
    if (weatherSweeping) { weatherSweeping = false; window.setWeather?.(window._nbuLookdevRefs?.getWeather?.() ?? 0); }
    resetCamPose();
    window._nbuSetShotCam?.(null, null);
    window.NBUCombatFeel?.setCinemaDamageMul?.(1.0);
    setWireframe(false); hideOverlays();
  }

  async function playScript(name) {
    stopScript(); togglePanel(false);
    const tok = ++scriptToken, alive = () => tok === scriptToken;
    if (name === "gta_cruise") {
      setHudPreset("minimal"); window.setWeather?.(1); window.setMode?.("walk"); window.goZone?.(0);
      showLandmarkPin("GTA", "宁波大学 · 1:1 开放世界", "NBU OPEN WORLD · 校园建筑巡游");
      const near = window.NBUVehicles?.findNearestCar?.(window._nbuPlayerPos);
      if (near) window.NBUVehicles.enterCar(near);
      window.NBUAudioFX?.setRadioMode?.(1);
      await wait(5000); if (!alive()) return;
      window.exitCampusCar?.(); window.setMode?.("3d"); window.setWeather?.(3);
      showLandmarkPin("02", "潘天寿艺术学院 · 璀璨夜景", "PAN TIANSHOU COLLEGE · NEON NIGHT");
      await flyFpvCurve([[-796, 30, -304], [-768, 22, -326], [-718, 26, -342]], [[-738, 9, -396], [-738, 9, -396], [-738, 9, -396]], 5.0, { maxBankDeg: 12, pulses: 1 }); if (!alive()) return;
      showLandmarkPin("03", "包玉刚红砖钟楼 · 林杏琴会堂", "CLOCK TOWER & AUDITORIUM");
      await flyFpvCurve([[-205, 26, -432], [-255, 20, -456], [-340, 20, -545]], [[-255, 13, -520], [-255, 13, -520], [-373, 9, -618]], 5.0, { maxBankDeg: 13, pulses: 1 }); if (!alive()) return;
      window._nbuSetShotCam?.(null, null); showLandmarkPin(null);
    } else if (name === "vibe_loop") {
      setHudPreset("clean"); window.setMode?.("3d"); window.setWeather?.(0);
      const shots = [
        ["01", "南门大石 · 礼仪门中轴", "SOUTH GATE · NINGBO UNIVERSITY", [[0, 12, 134], [-18, 16, 98], [10, 20, 62]], [[0, 6, 56], [0, 7, 36], [8, 11, -72]], 4.0, 12, null],
        ["02", "真诚图书馆 · 双中庭光井", "ZHENCHENG LIBRARY", [[-22, 34, 52], [-4, 32, 36], [34, 34, 18]], [[16, 12, -76], [19, 12, -76], [19, 12, -76]], 3.8, 13, null],
        ["03", "南天门 · 包玉书科学楼", "BAO YUSHU SCIENCE HALL", [[-225, 28, -142], [-265, 24, -154], [-305, 26, -152]], [[-265, 10, -210], [-265, 10, -210], [-265, 10, -210]], 3.8, 14, null],
        ["04", "龙赛理科楼 · 绣山工程楼", "LONGSAI & XIUSHAN HALLS", [[-362, 24, -84], [-395, 22, -96], [-348, 26, -312]], [[-395, 10, -152], [-395, 10, -152], [-330, 11, -388]], 4.0, 14, [0, 1, 3.6]],
        ["05", "宁大校史馆 · 安中大楼", "HISTORY HALL & ANZHONG HALL · 黄金黄昏", [[-84, 22, -386], [-102, 20, -396], [18, 36, -388]], [[-103, 8, -452], [-103, 8, -452], [93, 21, -462]], 4.0, 13, null],
        ["06", "包玉刚红砖钟楼 · 宁波烟雨", "CLOCK TOWER · MONSOON RAIN", [[-216, 26, -448], [-255, 20, -458], [-294, 24, -462]], [[-255, 13, -520], [-255, 13, -520], [-255, 13, -520]], 4.0, 14, [1, 2, 3.4]],
        ["07", "林杏琴会堂 · 赤陶门框", "LIN XINGQIN AUDITORIUM", [[-334, 18, -552], [-372, 14, -562], [-410, 20, -564]], [[-373, 9, -618], [-373, 9, -618], [-373, 9, -618]], 3.8, 13, null],
        ["08", "潘天寿建筑与艺术设计学院", "PAN TIANSHOU COLLEGE · 璀璨夜景", [[-806, 36, -306], [-776, 30, -318], [-730, 34, -326]], [[-738, 9, -396], [-738, 9, -396], [-738, 9, -396]], 4.2, 14, [2, 3, 3.6]],
        ["09", "北区体育场张拉膜 · 周亦卿体育馆", "STADIUM & GYM · NEON NIGHT", [[286, 86, -492], [238, 66, -540], [182, 54, -586]], [[110, 8, -720], [110, 8, -720], [110, 8, -720]], 3.8, 12, null],
        ["10", "风华路 818 号 · 北门大石", "NORTH GATE BOULDER · 818 FENGHUA RD", [[-196, 12, -820], [-220, 9, -814], [-244, 12, -818]], [[-220, 5, -784], [-220, 5, -784], [-220, 5, -784]], 3.8, 10, null],
        ["NBU", "实事求是 · 经世致用", "1986 → 2026 · 宁波大学 3D", [[26, 36, 166], [14, 24, 150], [0, 12, 134]], [[0, 8, 40], [0, 7, 48], [0, 6, 56]], 3.8, 10, [3, 0, 3.4]]
      ];
      for (const [num, title, sub, pPts, tPts, sec, bank, sw] of shots) {
        showLandmarkPin(num, title, sub);
        const jobs = [flyFpvCurve(pPts, tPts, sec, { maxBankDeg: bank, pulses: 1 })];
        if (sw) jobs.push(sweepWeather(sw[0], sw[1], sw[2]));
        await Promise.all(jobs); if (!alive()) return;
      }
      window._nbuSetShotCam?.(null, null); showLandmarkPin(null);
    } else if (name === "morning8_drama") {
      setHudPreset("minimal"); window.setWeather?.(0);
      showWechatHook(true);
      await wait(3000); if (!alive()) return;
      showWechatHook(false);
      window.NBUArcade?.startChallenge?.("morning8");
      await wait(250); if (!alive()) return;
      const near = window.NBUVehicles?.findNearestCar?.(window._nbuPlayerPos);
      if (near) window.NBUVehicles.enterCar(near);
      window.NBUAudioFX?.setRadioMode?.(2);
      showDramaPill(`早八极限点名 <b>东区宿舍 → 曹光彪楼</b> · 按 W+Shift 狂飙！`);
      await wait(5000); if (!alive()) return;
      showDramaPill(null);
    } else if (name === "wireframe_reveal") {
      setHudPreset("clean"); window.setMode?.("3d"); window.setWeather?.(3); setWireframe(true);
      showLandmarkPin("CODE", "210 栋建筑 · 纯代码三维重建", "WIREFRAME MESH · NBU 3D");
      await flyShot([-36, 26, 134], [0, 8, 40], [0, 20, 108], [0, 8, 20], 4.0, 10); if (!alive()) return;
      setWireframe(false);
      await Promise.all([sweepWeather(3, 0, 2.0), flyShot([0, 20, 108], [0, 8, 20], [0, 14, 60], [0, 10, -72], 4.2, -10)]); if (!alive()) return;
      showLandmarkPin("02", "宁波大学 · 真诚图书馆", "REAL-TIME WEBGL · 60 FPS");
      await flyShot([0, 14, 60], [0, 10, -72], [45, 28, -25], [0, 10, -72], 4.0, 12); if (!alive()) return;
      window._nbuSetShotCam?.(null, null); showLandmarkPin(null);
    }
  }

  function cleanupRec() {
    if (recVStream) { recVStream.getVideoTracks().forEach((t) => t.stop()); recVStream = null; }
    recorder = null; clearInterval(recTimer); recTimer = null;
    recBadgeEl?.classList.remove("show");
    if (recPrevGuide !== "off") { const g = recPrevGuide; recPrevGuide = "off"; toggleGuide(g); }
    syncPanelBtns();
  }

  function startRecord(fps = 30) {
    ensureUI();
    if (recorder && recorder.state !== "inactive") return false;
    const cv = document.querySelector("#canvas-wrap canvas");
    if (!cv || typeof cv.captureStream !== "function" || typeof MediaRecorder === "undefined") {
      window.NBUArcade?.showMiniToast?.("当前浏览器不支持直接录屏，建议使用 OBS 录制"); return false;
    }
    togglePanel(false);
    recPrevGuide = guideMode; if (guideMode !== "off") toggleGuide("off");
    try {
      recVStream = cv.captureStream(fps);
      const aStream = window.NBUAudioFX?.getRecordStream?.();
      const tracks = [...recVStream.getVideoTracks(), ...(aStream ? aStream.getAudioTracks() : [])];
      const mime = ["video/mp4;codecs=avc1", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"].find((m) => MediaRecorder.isTypeSupported(m)) || "";
      recChunks = [];
      recorder = new MediaRecorder(new MediaStream(tracks), mime ? { mimeType: mime, videoBitsPerSecond: 8000000 } : { videoBitsPerSecond: 8000000 });
      recorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) recChunks.push(e.data); };
      recorder.onerror = () => { cleanupRec(); window.NBUArcade?.showMiniToast?.("录制异常中断，已自动清理"); };
      recorder.onstop = () => {
        const blob = new Blob(recChunks, { type: mime || "video/webm" });
        const ext = (mime || "").includes("mp4") ? "mp4" : "webm";
        const url = URL.createObjectURL(blob), a = document.createElement("a");
        a.href = url; a.download = `nbu_douyin_${Date.now()}.${ext}`; document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 60000);
        cleanupRec();
        window.NBUArcade?.showMiniToast?.(`视频已导出为 .${ext}，可直接导入剪映发抖音！`);
      };
      recorder.start(250); recStartMs = Date.now();
      recBadgeEl.classList.add("show");
      recTimer = setInterval(() => {
        const s = Math.floor((Date.now() - recStartMs) / 1000);
        const el = byId("dp-rectime"); if (el) el.textContent = `REC ${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
      }, 300);
      syncPanelBtns(); return true;
    } catch (_) {
      cleanupRec();
      window.NBUArcade?.showMiniToast?.("录制启动失败，请重试或改用 OBS"); return false;
    }
  }

  function stopRecord() { if (recorder && recorder.state !== "inactive") recorder.stop(); }

  window.NBUKernel?.scope?.("director")?.defer?.(window.NBUKernel?.input?.bind?.({
    id: "director_panel", code: "KeyD", priority: 600, allowModified: true, allowInModal: true, preventDefault: true,
    run: (e) => (e.ctrlKey && e.shiftKey ? (togglePanel(), true) : false)
  }));
  window.setHudPreset = setHudPreset;
  window.NBUDirector = {
    togglePanel, setHudPreset, toggleGuide, setWireframe, sweepWeather, flyShot, flyFpvCurve,
    playScript, stopScript, startRecord, stopRecord,
    showWechatHook, showLandmarkPin, showDramaPill, showDisclaimer, showClearModal, hideOverlays,
    isRecording: () => !!recorder
  };
  if (typeof window !== "undefined") {
    const qp = new URLSearchParams(window.location.search);
    if (qp.get("director") === "1") window.addEventListener("nbu:ready", () => togglePanel(true), { once: true });
    if (qp.get("hud") === "clean" || qp.get("hud") === "minimal") window.addEventListener("nbu:ready", () => setHudPreset(qp.get("hud")), { once: true });
  }
})();

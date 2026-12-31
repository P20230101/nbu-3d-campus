/**
 * 宁波大学 3D 校园 · 整活街机中心（8大奶娃技能表、财产损失账单+连击、保卫处广播、喝茶战绩海报、3大限时挑战与黑市小卖部）
 */
(function () {
  const STORE_KEY = "nbu_arcade_v1";
  const ARCHETYPES = {
    laugh_king: { id: "laugh_king", name: "大笑教主", badge: "2×合唱·保安笑停3s", color: "#f59e0b", desc: "按G大笑半径翻倍(52m)，附近保卫处保安会笑停3秒！", laughR: 2.0, guardStun: 3.0 },
    speed_warrior: { id: "speed_warrior", name: "极速武士", badge: "+30%冲刺·震波胶棍", color: "#ef4444", desc: "奔跑速度+30%，巡逻胶棍挥击附带冲击波震飞周围目标！", sprintMul: 1.30, shockBaton: true },
    sky_glide: { id: "sky_glide", name: "圣翼滑翔", badge: "低重力漂浮滑翔", color: "#38bdf8", desc: "跳跃获得低重力滑翔浮空，轻松越过广场与矮墙！", gravMul: 0.44, jumpMul: 1.15 },
    bouncy_egg: { id: "bouncy_egg", name: "弹力圆滚", badge: "超级弹跳·难被抓", color: "#fbbf24", desc: "超级高弹跳(+45%)，且保卫处抓捕判定半径缩小！", jumpMul: 1.45, arrestR: 2.5 },
    beast_bark: { id: "beast_bark", name: "猛兽威慑", badge: "吼退保安·瘫痪无人机", color: "#fb923c", desc: "按G吠叫/大笑可震退附近保安并短暂EMP瘫痪警戒无人机4.5s！", scareGuards: true, barkEmp: 4.5 },
    foodie_boost: { id: "foodie_boost", name: "干饭满能", badge: "体力氮气瞬充·快装填", color: "#10b981", desc: "体力与氮气恢复翻倍(大笑瞬充)，全武器换弹加速35%！", energyMul: 2.0, reloadMul: 0.65 },
    stealth_cat: { id: "stealth_cat", name: "灵巧潜行", badge: "通缉冷却2×加速", color: "#ec4899", desc: "脱离视野后通缉搜索倒计时以2×速度消退！", decayMul: 2.0 },
    chaos_legend: { id: "chaos_legend", name: "整活传奇", badge: "1.5×账单与现金", color: "#a855f7", desc: "宁大财产损失账单与$Cash赏金全部×1.5倍！", chaosMul: 1.5 }
  };
  const CHAR_ARCH = {
    founder: "laugh_king", god: "laugh_king", little: "laugh_king", jumper: "laugh_king", spirit: "laugh_king",
    sigma: "speed_warrior", scorpion: "speed_warrior", serpent: "speed_warrior", many_hands: "speed_warrior", handle_creature: "speed_warrior",
    angel: "sky_glide", bird: "sky_glide", naixian: "sky_glide", lamp: "sky_glide",
    egg: "bouncy_egg", hen: "bouncy_egg", bean: "bouncy_egg", penguin: "bouncy_egg", capybara: "bouncy_egg", turtle: "bouncy_egg", crab: "bouncy_egg",
    dog: "beast_bark", elephant: "beast_bark", fish: "beast_bark", big_ears: "beast_bark",
    burger: "foodie_boost", sushi: "foodie_boost", omurice: "foodie_boost", tart: "foodie_boost", banana: "foodie_boost",
    tea: "foodie_boost", teabag: "foodie_boost", soy: "foodie_boost", bottle: "foodie_boost", mug: "foodie_boost", shrimp: "foodie_boost",
    cat: "stealth_cat", pink: "stealth_cat", rabbit: "stealth_cat", mouse: "stealth_cat", long_tail: "stealth_cat",
    poo: "chaos_legend", wheelchair: "chaos_legend", nai_foot: "chaos_legend"
  };
  const scope = window.NBUKernel.scope('arcade');
  const CHALLENGES = [
    { id: "morning8", name: "早八极限打卡", dur: 85, desc: "85秒内从东区宿舍狂飙到曹光彪信息楼签到！", gold: "≤52s", reward: "$1,500" },
    { id: "escape4", name: "保卫处大逃亡", dur: 90, desc: "真诚图书馆起步直接★4通缉，室外极限存活90秒！", gold: "存活+¥20万", reward: "$2,000" },
    { id: "chorus10", name: "百蛙大合唱", dur: 120, desc: "120秒内跨5大地标按G大笑，凑齐10+次NPC合唱！", gold: "≤60s", reward: "$1,800" }
  ];
  const SHOP_ITEMS = [
    { id: "milktea", price: 500, name: "请保安喝全糖奶茶", desc: "立刻清空当前所有通缉星级，保卫处全员满意撤退！" },
    { id: "squad5", price: 1200, name: "召唤5只奶蛙跟班小队", desc: "5只3D奶蛙列队跟随，按G大笑全队同步蹦跳大合唱！" },
    { id: "goldride", price: 1500, name: "黄金超跑 & 爆改小电驴", desc: "永久解锁黄金涂装超跑与满电爆改小电驴(+25%极速)并空投！" },
    { id: "fireworks60", price: 2000, name: "60秒无限烟花狂欢", desc: "切出校庆礼花炮，60秒无限弹药+3倍射速漫天烟花！" }
  ];

  let store = { best: {}, goldRides: false };
  try { const r = JSON.parse(localStorage.getItem(STORE_KEY) || "null"); if (r && typeof r === "object") store = Object.assign(store, r); } catch (_) {}
  const saveStore = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (_) {} };
  const esc = (s) => String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));

  let chaosBill = 0, dispBill = 0, combo = 0, maxCombo = 0, comboTimer = 0, chaosTime = 0, maxStarsRun = 0, lastReason = "";
  let busted = false, fireworksPartyT = 0, paCooldown = 0, uiReady = false, coreBound = false, modalTab = "shop", lastWaterChaosMs = 0;
  let modalOpen = false;
  let tickerEl = null, paEl = null, paTimer = null, arrestEl = null, bustedEl = null, modalEl = null, chalHudEl = null, chalTitleEl = null, chalTimeEl = null, chalStatEl = null, skillEl = null, radioBtnEl = null, miniToastEl = null, miniToastT = null;
  let activeChal = null, chalBeacon = null, squad = [];

  const getArchetype = (charId) => ARCHETYPES[CHAR_ARCH[String(charId || "founder").toLowerCase()] || "laugh_king"];
  function getActiveChar() {
    const cid = window._nbuActiveCharId, rCh = window.NBUNaiFamilyRoster?.getActiveCharacter?.();
    if (cid) {
      if (rCh && rCh.id === cid) return rCh;
      return { id: cid, name: (typeof document !== "undefined" && document.getElementById("skin-lbl")?.innerText) || cid, img_path: rCh?.img_path || "assets/nai_official/founder.png" };
    }
    return rCh || { id: "founder", name: "奶蛙", img_path: "assets/nai_official/founder.png" };
  }
  const getActiveSkill = () => getArchetype(getActiveChar().id);
  function getNearestLandmark(pos) {
    const p = pos || window._nbuPlayerPos; if (!p) return "宁大南门";
    const LANDMARKS = window.NBUWorld?.arcadeLandmarks?.() || [];
    let best = LANDMARKS[0]?.[0] || "宁大南门", bd = 1e9;
    for (let i = 0; i < LANDMARKS.length; i++) { const d = Math.hypot(p.x - LANDMARKS[i][1], p.z - LANDMARKS[i][2]); if (d < bd) { bd = d; best = LANDMARKS[i][0]; } }
    return best;
  }

  function ensureUI() {
    if (uiReady || typeof document === "undefined") return;
    uiReady = true;
    const st = document.createElement("style");
    st.textContent =
      "#nbu-chaos-ticker{position:fixed;top:96px;right:14px;z-index:24;display:none;flex-direction:column;align-items:flex-end;gap:3px;padding:8px 12px;border-radius:13px;background:rgba(15,23,42,.88);border:1.5px solid rgba(251,191,36,.52);color:#fff;font-family:'Microsoft YaHei',sans-serif;box-shadow:0 10px 26px rgba(0,0,0,.38);pointer-events:none}" +
      "#nbu-chaos-ticker .ct-bill{font:900 18px/1.1 monospace;color:#fbbf24;text-shadow:0 2px 8px rgba(245,158,11,.45)}#nbu-chaos-ticker .ct-row{display:flex;align-items:center;gap:6px;font-size:11px;font-weight:800}#nbu-chaos-ticker .ct-combo{padding:1px 7px;border-radius:99px;background:linear-gradient(135deg,#ef4444,#f59e0b);color:#fff}#nbu-chaos-ticker .ct-bar{width:140px;height:3px;background:rgba(255,255,255,.16);border-radius:99px;overflow:hidden}#nbu-chaos-ticker .ct-bar i{display:block;height:100%;background:#fbbf24;width:0%}" +
      "#nbu-pa-banner{position:fixed;top:64px;left:50%;transform:translateX(-50%) translateY(-10px);z-index:38;max-width:min(640px,94vw);padding:8px 16px;border-radius:14px;background:linear-gradient(90deg,rgba(167,32,44,.95),rgba(124,45,18,.95));border:1.5px solid #fde047;color:#fffbeb;font:800 13px/1.4 'Microsoft YaHei',sans-serif;box-shadow:0 12px 30px rgba(0,0,0,.45);opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;text-align:center}#nbu-pa-banner.show{opacity:1;transform:translateX(-50%) translateY(0)}" +
      "#nbu-arrest-bar{position:fixed;top:42%;left:50%;transform:translate(-50%,-50%);z-index:37;display:none;flex-direction:column;align-items:center;gap:6px;padding:10px 18px;border-radius:14px;background:rgba(15,23,42,.92);border:2px solid #ef4444;color:#fecaca;font:900 14px/1.2 'Microsoft YaHei',sans-serif;pointer-events:none;box-shadow:0 10px 30px rgba(239,68,68,.45)}#nbu-arrest-bar .ab-trk{width:190px;height:8px;border-radius:99px;background:rgba(255,255,255,.16);overflow:hidden}#nbu-arrest-bar .ab-fill{height:100%;width:0%;background:linear-gradient(90deg,#f59e0b,#ef4444)}" +
      "#nbu-busted-card{position:fixed;inset:0;z-index:52;display:none;align-items:center;justify-content:center;background:rgba(8,10,22,.84);padding:16px}#nbu-busted-card.open{display:flex}.bc-paper{width:min(460px,95vw);border-radius:20px;background:linear-gradient(160deg,#18182f,#0f172a);border:2px solid #fbbf24;box-shadow:0 24px 70px rgba(0,0,0,.65);overflow:hidden;color:#fff;font-family:'Microsoft YaHei',sans-serif}.bc-head{background:linear-gradient(90deg,#dc2626,#b91c1c);padding:12px 16px;font:900 16px/1.25 'Microsoft YaHei',sans-serif;display:flex;justify-content:space-between;align-items:center}.bc-body{padding:16px;display:flex;flex-direction:column;gap:12px}.bc-mug{display:flex;gap:12px;align-items:center;background:rgba(255,255,255,.06);padding:10px;border-radius:14px}.bc-mug img{width:76px;height:76px;border-radius:12px;object-fit:contain;background:#fef3c7;padding:4px}.bc-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.bc-stat{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:11px;padding:8px 10px}.bc-stat b{display:block;font:900 16px/1.2 monospace;color:#fbbf24;margin-top:2px}.bc-acts{display:grid;grid-template-columns:1fr 1fr;gap:8px}.bc-btn{cursor:pointer;border:none;border-radius:11px;padding:11px;font:800 13px/1 'Microsoft YaHei',sans-serif;color:#fff;background:#a7202c}.bc-btn.sec{background:#2563eb}" +
      "#nbu-chal-hud{position:fixed;top:100px;left:50%;transform:translateX(-50%);z-index:24;display:none;align-items:center;gap:10px;padding:6px 14px;border-radius:13px;background:rgba(15,23,42,.90);border:1.5px solid #38bdf8;color:#fff;font:800 12.5px/1.2 'Microsoft YaHei',sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.38)}#nbu-chal-hud b{color:#fbbf24;font-family:monospace}" +
      "#nbu-arcade-dock{position:fixed;right:14px;bottom:52px;z-index:21;display:none;align-items:center;gap:6px;font-family:'Microsoft YaHei',sans-serif}.ad-pill{cursor:pointer;border:1px solid rgba(255,255,255,.2);background:rgba(15,23,42,.90);color:#f8fafc;padding:5px 10px;border-radius:11px;font:700 11.5px/1.2 'Microsoft YaHei',sans-serif;box-shadow:0 6px 16px rgba(0,0,0,.28)}.ad-pill:hover{background:rgba(167,32,44,.9)}.ad-skill{border-color:rgba(251,191,36,.45);color:#fde68a}@media(max-width:760px){#nbu-arcade-dock{display:none!important}#nbu-chaos-ticker{top:152px;left:8px;right:auto;align-items:flex-start}#nbu-pa-banner{top:114px}#nbu-chal-hud{top:150px}}" +
      "#nbu-arcade-modal{position:fixed;inset:0;z-index:50;display:none;align-items:center;justify-content:center;background:rgba(8,10,22,.72);padding:14px}#nbu-arcade-modal.open{display:flex}.am-box{width:min(680px,95vw);max-height:86vh;display:flex;flex-direction:column;border-radius:18px;background:#14152b;color:#fff;border:1px solid rgba(255,255,255,.18);box-shadow:0 24px 64px rgba(0,0,0,.55);overflow:hidden}.am-head{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-bottom:1px solid rgba(255,255,255,.12);font:900 15px/1.2 'Microsoft YaHei',sans-serif}.am-tabs{display:flex;gap:6px;padding:10px 16px 0}.am-tab{cursor:pointer;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.06);color:#cbd5e1;padding:6px 12px;border-radius:9px;font:800 12px/1 'Microsoft YaHei',sans-serif}.am-tab.on{background:#a7202c;border-color:transparent;color:#fff}.am-body{padding:12px 16px 16px;overflow-y:auto;display:grid;gap:9px}.am-card{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1)}.am-card h4{font:800 13.5px/1.25 'Microsoft YaHei',sans-serif;margin:0 0 3px;color:#fef3c7}.am-card p{font-size:11.5px;color:#cbd5e1;margin:0;line-height:1.4}.am-go{cursor:pointer;border:none;border-radius:9px;padding:8px 12px;background:#f59e0b;color:#111827;font:900 12px/1 'Microsoft YaHei',sans-serif;white-space:nowrap}.am-go:hover{background:#fde047}" +
      "#nbu-mini-toast{position:fixed;top:144px;left:50%;transform:translateX(-50%);z-index:58;display:none;pointer-events:none;padding:6px 14px;border-radius:99px;background:rgba(15,23,42,.94);border:1px solid #fbbf24;color:#fef08a;font:800 12px/1.3 'Microsoft YaHei',sans-serif}";
    document.head.appendChild(st);

    tickerEl = document.createElement("div"); tickerEl.id = "nbu-chaos-ticker";
    tickerEl.innerHTML = `<div class="ct-row"><span>宁大财产损失</span><span class="ct-combo" id="ct-combo">x1</span></div><div class="ct-bill" id="ct-bill">¥0</div><div class="ct-bar"><i id="ct-bar-i"></i></div><div style="font-size:10.5px;opacity:.85" id="ct-sub"></div>`;
    paEl = document.createElement("div"); paEl.id = "nbu-pa-banner";
    arrestEl = document.createElement("div"); arrestEl.id = "nbu-arrest-bar";
    arrestEl.innerHTML = `<div>保卫处正在抓捕！快跑或大笑反制</div><div class="ab-trk"><div class="ab-fill" id="ab-fill"></div></div>`;
    bustedEl = document.createElement("div"); bustedEl.id = "nbu-busted-card";
    chalHudEl = document.createElement("div"); chalHudEl.id = "nbu-chal-hud";
    chalTitleEl = document.createElement("span"); chalTitleEl.className = "ch-t";
    chalTimeEl = document.createElement("b"); chalTimeEl.className = "ch-tm";
    chalStatEl = document.createElement("span"); chalStatEl.className = "ch-s";
    const stopBtn = document.createElement("button"); stopBtn.type = "button"; stopBtn.className = "pill-ctl"; stopBtn.id = "ch-stop"; stopBtn.textContent = "放弃";
    stopBtn.onclick = () => finishChallenge(false, "已放弃挑战");
    chalHudEl.append(chalTitleEl, chalTimeEl, chalStatEl, stopBtn);
    modalEl = document.createElement("div"); modalEl.id = "nbu-arcade-modal";
    modalEl.onclick = (e) => { if (e.target === modalEl) closeModal(); };
    miniToastEl = document.createElement("div"); miniToastEl.id = "nbu-mini-toast";

    const dock = document.createElement("div"); dock.id = "nbu-arcade-dock";
    skillEl = document.createElement("button"); skillEl.className = "ad-pill ad-skill"; skillEl.onclick = () => openModal("skills");
    const shopBtn = document.createElement("button"); shopBtn.className = "ad-pill"; shopBtn.textContent = "黑市·挑战"; shopBtn.onclick = () => openModal("shop");
    radioBtnEl = document.createElement("button"); radioBtnEl.className = "ad-pill"; radioBtnEl.textContent = "电台:静音"; radioBtnEl.onclick = () => window.NBUAudioFX?.cycleRadio?.();
    dock.append(skillEl, shopBtn, radioBtnEl);
    document.body.append(tickerEl, paEl, arrestEl, bustedEl, chalHudEl, modalEl, miniToastEl, dock);
    refreshSkillBadge();
  }

  function showMiniToast(msg) {
    ensureUI(); if (!miniToastEl) return;
    miniToastEl.textContent = msg; miniToastEl.style.display = "block";
    miniToastT?.(); miniToastT = scope.timeout(() => { miniToastEl.style.display = "none"; }, 2600);
  }
  function refreshSkillBadge() {
    ensureUI(); if (!skillEl) return;
    const sk = getActiveSkill();
    skillEl.textContent = `技能·${sk.name}`; skillEl.title = `${sk.name}：${sk.desc}`; skillEl.style.borderColor = sk.color;
  }
  function syncRadioUI(mode, name) {
    ensureUI(); if (!radioBtnEl) return;
    const muted = window.NBUAudioFX?.isMuted?.();
    radioBtnEl.textContent = muted ? "音频:静音" : `电台:${name || "静音"}`;
  }

  function addChaos(baseYuan, reason) {
    if (busted || !(baseYuan > 0)) return;
    ensureUI();
    const sk = getActiveSkill(), mult = sk.chaosMul || 1.0;
    combo = Math.min(12, comboTimer > 0 ? combo + 1 : 1);
    maxCombo = Math.max(maxCombo, combo); comboTimer = 5.5;
    const raw = baseYuan * (1 + (combo - 1) * 0.25), add = Math.round(raw * mult);
    chaosBill += add; lastReason = `${reason || "校园整活"} +¥${add.toLocaleString("en-US")}`;
    const cashAdd = Math.round(Math.max(20, Math.round(raw * 0.015)) * mult);
    window.NBUMissions?.addCash?.(cashAdd);
    if (tickerEl) {
      tickerEl.style.display = "flex";
      const ce = document.getElementById("ct-combo"), se = document.getElementById("ct-sub");
      if (ce) ce.textContent = `COMBO x${combo}`;
      if (se) se.textContent = lastReason;
    }
  }

  function broadcastPA(stars, customMsg) {
    ensureUI(); if (!paEl) return;
    const ch = getActiveChar(), lm = getNearestLandmark();
    const vType = window.NBUVehicles?.isDriving?.() ? (window.NBUVehicles.getVehicleType?.() || "car") : "foot";
    const act = vType === "car" ? "开跑车飙车" : (vType === "scooter" ? "骑小电驴狂飙" : (vType === "bike" ? "狂蹬共享单车" : "扛火箭筒整活"));
    const lines = {
      2: `【保卫处广播】请正在${lm}${act}的「${ch.name}」同学立刻停止！校门闸机已落杆！`,
      3: `【保卫处紧急广播】请轰炸${lm}的「${ch.name}」同学速去教务处喝茶，警戒无人机已升空！`,
      4: `【保卫处全校通告】「${ch.name}」在${lm}已造成 ¥${chaosBill.toLocaleString("en-US")} 财产损失，路障与巡逻车已合围！`,
      5: `【宁大最高警戒】头号整活王「${ch.name}」已突破五星！请${lm}附近同学保护好早饭并拍抖音！`
    };
    paEl.textContent = customMsg || lines[Math.max(2, Math.min(5, stars | 0))] || lines[2];
    paEl.classList.add("show"); paCooldown = 20;
    paTimer?.(); paTimer = scope.timeout(() => paEl.classList.remove("show"), 4600);
  }

  function updateArrestMeter(p) {
    ensureUI(); if (!arrestEl) return;
    const v = Math.max(0, Math.min(1, p || 0));
    arrestEl.style.display = (v > 0.02 && !busted) ? "flex" : "none";
    const f = document.getElementById("ab-fill"); if (f) f.style.width = `${(v * 100).toFixed(1)}%`;
  }

  function downloadPoster(info) {
    const c = document.createElement("canvas"); c.width = 900; c.height = 1120;
    const g = c.getContext("2d");
    const bg = g.createLinearGradient(0, 0, 0, 1120); bg.addColorStop(0, "#18182f"); bg.addColorStop(1, "#0b1120");
    g.fillStyle = bg; g.fillRect(0, 0, 900, 1120);
    g.fillStyle = "#dc2626"; g.fillRect(0, 0, 900, 148);
    g.fillStyle = "#fff"; g.font = "900 44px 'Microsoft YaHei',sans-serif"; g.fillText("宁大校园墙 · 紧急快讯", 48, 76);
    g.font = "700 26px 'Microsoft YaHei',sans-serif"; g.fillStyle = "#fef08a"; g.fillText("被保卫处请去喝茶 · NBU 1:1 开放世界", 48, 122);
    g.fillStyle = "#fff"; g.font = "900 40px 'Microsoft YaHei',sans-serif"; g.fillText(`头号嫌疑蛙：${info.charName}`, 48, 240);
    g.fillStyle = "#94a3b8"; g.font = "700 26px 'Microsoft YaHei',sans-serif"; g.fillText(`案发地标：${info.landmark} · 流派：${info.skillName}`, 48, 286);
    const rows = [["财产损失账单", `¥${info.bill.toLocaleString("en-US")}`], ["最高通缉星级", "★".repeat(info.stars) + "☆".repeat(5 - info.stars)], ["大逃亡存活时长", info.survText], ["最高整活连击", `COMBO x${info.maxCombo}`]];
    rows.forEach(([k, v], i) => {
      const rx = 48 + (i % 2) * 415, ry = 360 + Math.floor(i / 2) * 190;
      g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(rx, ry, 385, 155);
      g.strokeStyle = "#fbbf24"; g.lineWidth = 3; g.strokeRect(rx, ry, 385, 155);
      g.fillStyle = "#cbd5e1"; g.font = "700 24px 'Microsoft YaHei',sans-serif"; g.fillText(k, rx + 24, ry + 52);
      g.fillStyle = "#fbbf24"; g.font = "900 40px monospace"; g.fillText(v, rx + 24, ry + 118);
    });
    g.fillStyle = "#e2e8f0"; g.font = "700 24px 'Microsoft YaHei',sans-serif";
    g.fillText("“下次还敢！交完珍珠奶茶保释继续逛宁大！”", 48, 860);
    g.fillStyle = "#64748b"; g.font = "700 22px monospace"; g.fillText("NINGBO UNIVERSITY 3D OPEN WORLD · #宁大3D #奶蛙一家", 48, 1060);
    const a = document.createElement("a"); a.download = `nbu_busted_${Date.now()}.png`; a.href = c.toDataURL("image/png"); a.click();
    showMiniToast("战绩海报已保存为 PNG！");
  }

  function triggerBusted(wantedInfo) {
    if (busted) return;
    busted = true; ensureUI(); updateArrestMeter(0);
    if (activeChal && activeChal.id === "escape4") finishChallenge(false, "被保卫处请去喝茶了！");
    window.NBURageCore?.setWheelSlowMo?.(true);
    window.NBUAudioFX?.playWhistle?.();
    const ch = getActiveChar(), sk = getActiveSkill(), lm = getNearestLandmark();
    const sec = Math.max(1, Math.round(chaosTime)), survText = `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
    const info = { charName: ch.name, img: ch.img_path, landmark: lm, skillName: sk.name, bill: chaosBill, stars: Math.max(maxStarsRun, wantedInfo?.stars || 2), survText, maxCombo: Math.max(1, maxCombo) };
    bustedEl.innerHTML =
      `<div class="bc-paper"><div class="bc-head"><span>宁大校园墙 · 紧急快讯</span><span style="font-size:12px;color:#fef08a">被保卫处请去喝茶</span></div><div class="bc-body">` +
      `<div class="bc-mug"><img src="${esc(info.img)}" alt=""><div><div style="font:900 17px/1.2 'Microsoft YaHei'">${esc(info.charName)} ·「${esc(info.landmark)}头号整活王」</div><div style="font-size:12px;color:#cbd5e1;margin-top:4px">流派：${esc(info.skillName)} · ${esc(sk.badge)}</div></div></div>` +
      `<div class="bc-grid"><div class="bc-stat">宁大财产损失<b>¥${info.bill.toLocaleString("en-US")}</b></div><div class="bc-stat">最高通缉<b>${"★".repeat(info.stars)}${"☆".repeat(5 - info.stars)}</b></div><div class="bc-stat">存活时长<b>${info.survText}</b></div><div class="bc-stat">最高连击<b>COMBO x${info.maxCombo}</b></div></div>` +
      `<div class="bc-acts"><button type="button" class="bc-btn" id="bc-bail">交奶茶保释重来</button><button type="button" class="bc-btn sec" id="bc-save">保存战绩海报</button></div></div></div>`;
    bustedEl.classList.add("open");
    window.NBUKernel?.modal?.push?.({ id: 'busted', blocking: true, dismissible: false });
    bustedEl.querySelector("#bc-bail").onclick = () => {
      busted = false; bustedEl.classList.remove("open");
      window.NBUKernel?.modal?.pop?.('busted');
      window.NBURageCore?.setWheelSlowMo?.(false);
      window.NBUWantedProgression?.clearWanted?.();
      window.exitCampusCar?.(); window.goZone?.(0);
      chaosBill = dispBill = combo = maxCombo = comboTimer = chaosTime = maxStarsRun = 0;
      if (tickerEl) tickerEl.style.display = "none";
      broadcastPA(2, "【保卫处广播】奶茶已签收，同学下次请文明逛校！");
    };
    bustedEl.querySelector("#bc-save").onclick = () => {
      if (window.NBUPhotoShare?.renderChaosCard) {
        window.NBUPhotoShare.renderChaosCard({
          stars: info.stars,
          landmark: info.landmark,
          headline: `${info.charName}大闹${info.landmark}！损失¥${info.bill.toLocaleString("en-US")}`,
          subline: `流派·${info.skillName} · 存活 ${info.survText} · 最高连击 x${info.maxCombo}`,
          bill: info.bill,
          xp: window.NBUWantedProgression?.getProfile?.()?.xp ?? 0
        });
      } else downloadPoster(info);
    };
  }

  function ensureChalBeacon(x, z) {
    if (!window._nbuScene || typeof THREE === "undefined") return;
    if (!chalBeacon) {
      chalBeacon = new THREE.Group(); chalBeacon.name = "Arcade_Chal_Beacon";
      const m = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.2, 18, 20, 1, true), m); cyl.position.y = 9; chalBeacon.add(cyl);
      const rg = new THREE.Mesh(new THREE.RingGeometry(2.8, 3.4, 32), new THREE.MeshBasicMaterial({ color: 0xfbbf24, side: THREE.DoubleSide, transparent: true, opacity: 0.9, depthWrite: false }));
      rg.rotation.x = -Math.PI * 0.5; rg.position.y = 0.25; chalBeacon.add(rg);
      window._nbuScene.add(chalBeacon);
    }
    const gy = window._nbuGroundY ? window._nbuGroundY(x, z, 0.14) : 0.14;
    chalBeacon.position.set(x, gy, z); chalBeacon.visible = true;
  }

  function finishChallenge(win, msg, medal, rewardCash) {
    if (chalBeacon) chalBeacon.visible = false;
    const ch = activeChal; activeChal = null;
    if (chalHudEl) chalHudEl.style.display = "none";
    if (!ch) return;
    if (win) {
      if (rewardCash > 0) window.NBUMissions?.addCash?.(rewardCash);
      const prev = store.best[ch.id];
      const rank = { 金牌: 3, 银牌: 2, 铜牌: 1 };
      if (!prev || (rank[medal] || 0) >= (rank[prev.medal] || 0)) { store.best[ch.id] = { medal, sec: Math.round(ch.elapsed) }; saveStore(); }
      window.NBUAudioFX?.playLevelUp?.();
      showMiniToast(`★ 挑战成功「${ch.name}」[${medal}] +$${rewardCash}！${msg}`);
    } else showMiniToast(`挑战失败「${ch.name}」：${msg}`);
  }

  function startChallenge(id) {
    const def = CHALLENGES.find((c) => c.id === id); if (!def) return;
    closeModal(); window.exitCampusCar?.(); window.standUpFromBench?.();
    if (window.isInsideBuilding?.()) window.exitBuilding?.(window._nbuPlayerPos);
    window.setMode?.("walk");
    activeChal = { id: def.id, name: def.name, left: def.dur, dur: def.dur, elapsed: 0, lms: new Set(), chorus: 0 };
    if (id === "morning8") {
      const ride = window.NBUVehicles?.spawnSpecialRide?.("scooter", 566, -160, Math.PI, store.goldRides);
      if (!ride) { activeChal = null; showMiniToast("附近无安全车位，挑战未开始"); return; }
      const { x, y, z } = ride.holder.position;
      const spot = window.NBUCollision.findSafeSpot(x + 1.8, z, y, 0.5, 127, 2);
      if (!spot.found) { window.NBUVehicles.cancelDrop(ride); activeChal = null; showMiniToast("出发点被占用，请重试"); return; }
      window._nbuPlayerPos?.set?.(spot.x, window._nbuGroundY?.(spot.x, spot.z, y) ?? y, spot.z);
      window._nbuWalkYaw = Math.atan2(spot.x - x, spot.z - z);
      ensureChalBeacon(-373.6, -256.6);
      showMiniToast("早八冲刺开始！门口有小电驴，85秒飙到曹光彪信息楼！");
    } else if (id === "escape4") {
      const gy = window._nbuGroundY ? window._nbuGroundY(0, 12, 0.14) : 0.14;
      window._nbuPlayerPos?.set?.(0, gy, 12); window._nbuWalkYaw = 0;
      window.NBUWantedProgression?.clearWanted?.();
      window.NBUWantedProgression?.reportCrime?.(330, { x: 0, y: gy, z: 12 });
      showMiniToast("★4 保卫处大逃亡开始！室外存活90秒！");
    } else if (id === "chorus10") {
      window.goZone?.(0);
      showMiniToast("百蛙大合唱开始！跨5大地标按G大笑凑10+合唱！");
    }
    ensureUI(); if (chalHudEl) chalHudEl.style.display = "flex";
  }

  function spawnSquad() {
    if (!window._nbuScene || !window._nbuPlayerPos) return;
    squad.forEach((s) => s.grp.parent && s.grp.parent.remove(s.grp)); squad.length = 0;
    const species = ["founder", "pink", "egg", "dog", "sigma"], pp = window._nbuPlayerPos;
    species.forEach((sp, i) => {
      const grp = new THREE.Group(); grp.position.set(pp.x + (i - 2) * 1.4, pp.y, pp.z + 2.5);
      window._nbuScene.add(grp);
      const item = { id: sp, grp, hopT: 0, phase: i * 1.1 }; squad.push(item);
      window._nbuGetNaiTemplate?.(sp)?.then?.((tmpl) => {
        if (!tmpl || !window._nbuCloneNaiTemplate) return;
        const cl = window._nbuCloneNaiTemplate(tmpl).scene;
        const getBox = window._nbuSkinnedBox || ((o) => new THREE.Box3().setFromObject(o));
        const box = getBox(cl), sz = new THREE.Vector3(), ctr = new THREE.Vector3();
        box.getSize(sz); cl.scale.setScalar(1.15 / Math.max(0.01, sz.y));
        const b2 = getBox(cl); b2.getCenter(ctr);
        cl.position.set(cl.position.x - ctr.x, cl.position.y - b2.min.y, cl.position.z - ctr.z); grp.add(cl);
      });
    });
  }

  function buyItem(id) {
    const it = SHOP_ITEMS.find((x) => x.id === id); if (!it) return;
    const ok = window.NBUMissions?.spendCash?.(it.price);
    if (!ok) { showMiniToast(`现金不足！需要 $${it.price}（整活破坏或做挑战可赚现金）`); return; }
    if (id === "milktea") { window.NBUWantedProgression?.clearWanted?.(); broadcastPA(2, "【保卫处广播】收到全糖珍珠奶茶，五星通缉已瞬间撤销！"); }
    else if (id === "squad5") { spawnSquad(); showMiniToast("5只奶蛙跟班小队已就位！按G同步蹦跳大合唱！"); }
    else if (id === "goldride") {
      const pp = window._nbuPlayerPos || { x: 0, z: 85 }, yaw = window._nbuWalkYaw || 0;
      const car = window.NBUVehicles?.spawnSpecialRide?.("car", pp.x - Math.sin(yaw) * 6, pp.z - Math.cos(yaw) * 6, yaw, true);
      const scooter = car && window.NBUVehicles?.spawnSpecialRide?.("scooter", pp.x - Math.sin(yaw) * 4 + Math.cos(yaw) * 2.4, pp.z - Math.cos(yaw) * 4 - Math.sin(yaw) * 2.4, yaw, true);
      if (!car || !scooter) {
        if (car) window.NBUVehicles.cancelDrop(car);
        window.NBUMissions.addCash(it.price);
        showMiniToast("空投失败，已退还 " + it.price + " 币"); return;
      }
      store.goldRides = true; saveStore();
      const p = car.holder.position;
      showMiniToast("黄金载具已空投至附近车道，超跑距你 " + Math.round(Math.hypot(p.x - pp.x, p.z - pp.z)) + " 米");
    } else if (id === "fireworks60") {
      fireworksPartyT = 60; window.NBUWeaponWheel?.selectSlot?.(3);
      showMiniToast("60秒无限烟花狂欢开启！疯狂点击左键放烟花！");
    }
    window.NBUAudioFX?.playLevelUp?.(); renderModal();
  }

  function renderModal() {
    if (!modalEl) return;
    const cash = window.NBUMissions?.getCash?.() ?? 0, curSk = getActiveSkill();
    let body = "";
    if (modalTab === "shop") {
      body = SHOP_ITEMS.map((it) => `<div class="am-card"><div><h4>${it.name} <span style="color:#fbbf24">$${it.price}</span></h4><p>${it.desc}</p></div><button class="am-go" data-buy="${it.id}">购买</button></div>`).join("");
    } else if (modalTab === "chal") {
      body = CHALLENGES.map((c) => {
        const b = store.best[c.id], rec = b ? `最佳：${b.medal} (${b.sec}s)` : "未挑战";
        return `<div class="am-card"><div><h4>${c.name} <span style="color:#38bdf8">${c.dur}s · ${c.reward}</span></h4><p>${c.desc}（金牌:${c.gold} · ${rec}）</p></div><button class="am-go" data-chal="${c.id}">开冲</button></div>`;
      }).join("");
    } else {
      body = Object.values(ARCHETYPES).map((a) => `<div class="am-card" style="border-color:${a.id === curSk.id ? a.color : "rgba(255,255,255,.1)"}"><div><h4 style="color:${a.color}">${a.name} · ${a.badge}${a.id === curSk.id ? " [当前生效]" : ""}</h4><p>${a.desc}</p></div></div>`).join("");
    }
    modalEl.innerHTML =
      `<div class="am-box"><div class="am-head"><span>宁大整活街机 · 黑市与挑战</span><div style="display:flex;align-items:center;gap:10px"><span style="color:#fbbf24;font-family:monospace">$${cash.toLocaleString("en-US")}</span><button class="am-tab" id="am-close">×</button></div></div>` +
      `<div class="am-tabs"><button class="am-tab${modalTab === "shop" ? " on" : ""}" data-t="shop">黑市小卖部</button><button class="am-tab${modalTab === "chal" ? " on" : ""}" data-t="chal">3大限时挑战</button><button class="am-tab${modalTab === "skills" ? " on" : ""}" data-t="skills">8大奶娃技能</button></div>` +
      `<div class="am-body">${body}</div></div>`;
    modalEl.querySelector("#am-close").onclick = closeModal;
    modalEl.querySelectorAll("[data-t]").forEach((b) => { b.onclick = () => { modalTab = b.dataset.t; renderModal(); }; });
    modalEl.querySelectorAll("[data-buy]").forEach((b) => { b.onclick = () => buyItem(b.dataset.buy); });
    modalEl.querySelectorAll("[data-chal]").forEach((b) => { b.onclick = () => startChallenge(b.dataset.chal); });
  }
  function openModal(tab) {
    ensureUI(); if (tab) modalTab = tab; renderModal();
    if (!modalOpen) window.NBUKernel?.modal?.push?.({ id: 'arcade', onEscape: closeModal });
    modalOpen = true; modalEl.classList.add('open');
  }
  function closeModal() {
    modalOpen = false; modalEl?.classList.remove('open');
    window.NBUKernel?.modal?.pop?.('arcade');
  }
  function grantMealBuff() { window.NBUMissions?.refillEnergy?.(100, 100); }

  function bindCore() {
    if (coreBound || !window.NBURageCore?.on) return;
    coreBound = true;
    const on = window.NBURageCore.on.bind(window.NBURageCore);
    on("combat:hit", (p) => {
      if (p?.weaponId === "water_cannon") {
        if (!p.hitEntity && !p.hitBuilding) return;
        const now = performance.now(); if (now - lastWaterChaosMs < 650) return;
        lastWaterChaosMs = now;
        addChaos(600, p.hitEntity ? "高压水枪滋人" : "高压水枪冲墙");
        return;
      }
      addChaos(p?.weaponId === "tactical_rpg" ? 28000 : (p?.weaponId === "fireworks_mortar" ? 16000 : 4500), p?.weaponId === "tactical_rpg" ? "火箭弹轰击校园" : "武器命中目标");
    });
    on("destruction:stage", (p) => addChaos(p?.stage >= 3 ? 120000 : (p?.stage === 2 ? 48000 : 22000), p?.stage >= 3 ? "建筑轰然坍塌" : "外墙结构破损"));
    on("emp:pulse", () => addChaos(65000, "全校EMP电磁脉冲"));
    on("vehicle:drift", () => addChaos(3200, "校园极限漂移"));
    on("nai:launched", (p) => addChaos(8500, `炸飞${p?.name || "奶蛙"}起飞`));
    on("campus:reset", () => { chaosBill = dispBill = combo = maxCombo = comboTimer = chaosTime = maxStarsRun = 0; if (tickerEl) tickerEl.style.display = "none"; });
  }

  function update(simDt, realDt, ctx) {
    ensureUI(); bindCore();
    const dt = Math.min(0.05, Math.max(0.001, realDt || 0.016)), pPos = ctx?.playerPos || window._nbuPlayerPos;
    const wState = window.NBUWantedProgression?.getState?.() || { stars: 0 };
    if (wState.stars > 0 && !busted) { chaosTime += dt; maxStarsRun = Math.max(maxStarsRun, wState.stars); }
    if (paCooldown > 0) paCooldown -= dt;
    if (wState.stars >= 2 && !busted && paCooldown <= 0 && !ctx?.inside) broadcastPA(wState.stars);
    if (fireworksPartyT > 0) fireworksPartyT = Math.max(0, fireworksPartyT - dt);
    if (comboTimer > 0) {
      comboTimer = Math.max(0, comboTimer - dt);
      const bi = document.getElementById("ct-bar-i"); if (bi) bi.style.width = `${(comboTimer / 5.5) * 100}%`;
      if (comboTimer <= 0) combo = 0;
    }
    if (dispBill < chaosBill) {
      dispBill = Math.min(chaosBill, dispBill + Math.max(500, (chaosBill - dispBill) * Math.min(1, dt * 10)));
      const be = document.getElementById("ct-bill"); if (be) be.textContent = `¥${Math.round(dispBill).toLocaleString("en-US")}`;
    }
    if (squad.length) {
      const showSq = !ctx?.inside;
      for (let i = 0; i < squad.length; i++) squad[i].grp.visible = showSq;
      if (pPos && showSq) {
        const yaw = window._nbuWalkYaw || 0;
        for (let i = 0; i < squad.length; i++) {
          const s = squad[i], ang = yaw + (i - 2) * 0.55, tx = pPos.x + Math.sin(ang) * 2.8, tz = pPos.z + Math.cos(ang) * 2.8;
          s.grp.position.x += (tx - s.grp.position.x) * Math.min(1, dt * 4.5);
          s.grp.position.z += (tz - s.grp.position.z) * Math.min(1, dt * 4.5);
          const gy = window._nbuGroundY ? window._nbuGroundY(s.grp.position.x, s.grp.position.z, pPos.y) : pPos.y;
          if (s.hopT > 0) s.hopT = Math.max(0, s.hopT - dt);
          s.grp.position.y = gy + (s.hopT > 0 ? Math.abs(Math.sin(s.hopT * 14)) * 0.5 : 0);
          s.grp.rotation.y = Math.atan2(pPos.x - s.grp.position.x, pPos.z - s.grp.position.z);
        }
      }
    }
    if (activeChal && pPos) {
      const pausedIndoor = (activeChal.id === "escape4" && !!ctx?.inside) || !!window.NBUPhotoShare?.isOpen?.();
      if (!pausedIndoor) { activeChal.elapsed += dt; activeChal.left = Math.max(0, activeChal.left - dt); }
      let progTxt = "";
      if (activeChal.id === "morning8") {
        if (activeChal._px !== undefined && Math.hypot(pPos.x - activeChal._px, pPos.z - activeChal._pz) > 45) { finishChallenge(false, "禁止瞬移作弊！"); return; }
        activeChal._px = pPos.x; activeChal._pz = pPos.z;
        const d = Math.hypot(pPos.x + 373.6, pPos.z + 256.6);
        progTxt = `距曹光彪楼 ${Math.round(d)}m`;
        if (d <= 24) finishChallenge(true, `用时 ${activeChal.elapsed.toFixed(1)}s`, activeChal.elapsed <= 52 ? "金牌" : (activeChal.elapsed <= 70 ? "银牌" : "铜牌"), activeChal.elapsed <= 52 ? 1500 : (activeChal.elapsed <= 70 ? 900 : 500));
        else if (activeChal.left <= 0) finishChallenge(false, "早八迟到了！");
      } else if (activeChal.id === "escape4") {
        progTxt = pausedIndoor ? "室内暂停 · 快回室外！" : `账单 ¥${chaosBill.toLocaleString("en-US")}`;
        if (!pausedIndoor && activeChal.left <= 0) finishChallenge(true, "成功熬过保卫处合围！", chaosBill >= 200000 ? "金牌" : "银牌", chaosBill >= 200000 ? 2000 : 1200);
      } else if (activeChal.id === "chorus10") {
        progTxt = `地标 ${activeChal.lms.size}/5 · 合唱 ${activeChal.chorus}/10`;
        if (activeChal.lms.size >= 5 && activeChal.chorus >= 10) finishChallenge(true, `用时 ${activeChal.elapsed.toFixed(1)}s`, activeChal.elapsed <= 60 ? "金牌" : (activeChal.elapsed <= 90 ? "银牌" : "铜牌"), activeChal.elapsed <= 60 ? 1800 : 1000);
        else if (activeChal.left <= 0) finishChallenge(false, "时间到，差一点凑齐百蛙合唱！");
      }
      if (activeChal && chalTitleEl && chalTimeEl && chalStatEl) {
        const tm = `${activeChal.left.toFixed(1)}s`;
        if (chalTitleEl.textContent !== activeChal.name) chalTitleEl.textContent = activeChal.name;
        if (chalTimeEl.textContent !== tm) chalTimeEl.textContent = tm;
        if (chalStatEl.textContent !== progTxt) chalStatEl.textContent = progTxt;
      }
    }
  }

  function onLaughChorus(chorusCount) {
    squad.forEach((s) => { s.hopT = 1.25; window.NBUAudioFX?.playNaiLaugh?.({ charId: s.id, overlap: true, volume: 0.45 }); });
    if (activeChal && activeChal.id === "chorus10") {
      activeChal.lms.add(getNearestLandmark());
      activeChal.chorus += Math.max(1, chorusCount || 1) + squad.length;
    }
  }

  window.NBUArcade = {
    ARCHETYPES, CHALLENGES, SHOP_ITEMS, getArchetype, getActiveSkill, refreshSkillBadge, syncRadioUI, showMiniToast, grantMealBuff,
    addChaos, broadcastPA, updateArrestMeter, triggerBusted, isBusted: () => busted,
    isModalOpen: () => modalOpen,
    startChallenge, openModal, closeModal, onLaughChorus, update,
    isFireworksParty: () => fireworksPartyT > 0, hasGoldRides: () => !!store.goldRides, getNearestLandmark,
    getChaosStats: () => ({ bill: chaosBill, combo, maxCombo, chaosTime })
  };
})();

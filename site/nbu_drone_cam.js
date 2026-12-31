/**
 * 宁波大学 3D 电影级无人机航拍与平滑巡航控制器（Catmull-Rom 弧长匀速样条 + 三轴云台阻尼 + 转弯自然压坡 + 空气惯性手感）
 */
(function () {
  const CRUISE_ORDER = [0, 1, 17, 16, 6, 12, 15, 10, 9, 13, 8, 7, 5, 4, 11, 18, 3, 14, 2];
  let posCurve = null, tgtCurve = null, curveLen = 1, zonesRef = null;
  let u = 0, initialized = false, paused = false, curRoll = 0, curFov = 45, curSpd = 0;
  let tgtYaw = 0, tgtPitch = -0.22, curYaw = 0, curPitch = -0.22;
  const curPos = new THREE.Vector3(), curLook = new THREE.Vector3(), vel = new THREE.Vector3();
  const _p0 = new THREE.Vector3(), _p1 = new THREE.Vector3(), _t0 = new THREE.Vector3();
  const _fwd = new THREE.Vector3(), _fwdN = new THREE.Vector3(), _cross = new THREE.Vector3();
  const _right = new THREE.Vector3(), _up = new THREE.Vector3(), _wantVel = new THREE.Vector3(), _worldUp = new THREE.Vector3(0, 1, 0);
  const waypointU = [];

  function ensureCurves(ZONES) {
    if (posCurve && zonesRef === ZONES) return;
    zonesRef = ZONES;
    const posPts = [], tgtPts = [];
    for (let i = 0; i < CRUISE_ORDER.length; i++) {
      const zi = CRUISE_ORDER[i], z = ZONES?.[zi] ?? worldZone(zi);
      if (!z) continue;
      // 抬高巡航安全高度并保留地标观赏纵深，避免撞楼与突兀俯仰
      const alt = Math.max(26, Math.min(92, z.pos[1] + 12));
      posPts.push(new THREE.Vector3(z.pos[0], alt, z.pos[2]));
      tgtPts.push(new THREE.Vector3(z.target[0], Math.max(4, z.target[1] * 0.85), z.target[2]));
    }
    posCurve = new THREE.CatmullRomCurve3(posPts, true, "centripetal", 0.5);
    tgtCurve = new THREE.CatmullRomCurve3(tgtPts, true, "centripetal", 0.5);
    posCurve.arcLengthDivisions = 400;
    tgtCurve.arcLengthDivisions = 400;
    curveLen = Math.max(100, posCurve.getLength());
    waypointU.length = 0;
    const n = posPts.length;
    for (let i = 0; i < n; i++) {
      // 采样每个地标点在弧长参数化曲线上的精确位置 u
      let bestU = i / n, bestD = 1e18;
      for (let s = 0; s < 160; s++) {
        const cand = s / 160;
        const d = posCurve.getPointAt(cand, _p0).distanceToSquared(posPts[i]);
        if (d < bestD) { bestD = d; bestU = cand; }
      }
      waypointU.push({ zi: CRUISE_ORDER[i], u: bestU });
    }
  }

  function worldZone(zoneIdx) {
    const a = window.NBUWorld?.zoneByIndex?.(zoneIdx)?.anchors;
    return a && { pos: a.camera, target: a.cameraTarget };
  }
  function startFromZone(ZONES, zoneIdx, camera) {
    const fallback = !ZONES?.[zoneIdx] && worldZone(zoneIdx);
    if (fallback) curPos.fromArray(fallback.pos);
    else curPos.copy(camera.position);
    ensureCurves(ZONES);
    const hit = waypointU.find((w) => w.zi === zoneIdx);
    if (hit) {
      u = hit.u;
    } else {
      // 从当前相机最近点平滑接入航线，绝不瞬移
      let bestU = 0, bestD = 1e18;
      for (let s = 0; s < 120; s++) {
        const cand = s / 120;
        const d = posCurve.getPointAt(cand, _p0).distanceToSquared(curPos);
        if (d < bestD) { bestD = d; bestU = cand; }
      }
      u = bestU;
    }
    if (fallback) curLook.fromArray(fallback.target);
    else {
      camera.getWorldDirection(_fwd);
      curLook.copy(curPos).addScaledVector(_fwd, 60);
    }
    vel.set(0, 0, 0);
    curSpd = 0;
    initialized = true;
  }

  function syncManualAngles(yaw, pitch, camera) {
    tgtYaw = curYaw = yaw;
    tgtPitch = curPitch = pitch;
    vel.set(0, 0, 0);
    curRoll = 0;
    if (camera) curPos.copy(camera.position);
  }

  function setPause(flag) {
    paused = !!flag;
    if (paused) {
      taps.clear(); vel.set(0, 0, 0);
      curSpd = 0;
    }
    return paused;
  }

  function reset(camera) {
    vel.set(0, 0, 0);
    curRoll = 0;
    curSpd = 0;
    initialized = false;
    paused = false;
    if (camera) {
      camera.up.set(0, 1, 0);
      curFov = window._nbuIsMobile ? 52 : 45;
      if (Math.abs(camera.fov - curFov) > 0.05) {
        camera.fov = curFov;
        camera.updateProjectionMatrix();
      }
    }
  }

  function applyRollAndFov(camera, targetRoll, targetFov, dt) {
    const rA = 1 - Math.exp(-3.6 * dt), fA = 1 - Math.exp(-3.0 * dt);
    curRoll += (targetRoll - curRoll) * rA;
    camera.getWorldDirection(_fwd);
    _right.crossVectors(_fwd, _worldUp);
    if (_right.lengthSq() > 1e-5) {
      _right.normalize();
      _up.crossVectors(_right, _fwd).normalize();
      camera.up.copy(_up).multiplyScalar(Math.cos(curRoll)).addScaledVector(_right, Math.sin(curRoll)).normalize();
    }
    curFov += (targetFov - curFov) * fA;
    if (Math.abs(camera.fov - curFov) > 0.04) {
      camera.fov = curFov;
      camera.updateProjectionMatrix();
    }
  }

  function updateAuto(camera, ZONES, dt, tNow, speedMul, onZoneChange, curZone) {
    taps.clear(); ensureCurves(ZONES);
    if (!initialized) startFromZone(ZONES, curZone, camera);
    if (paused) {
      // 拍照悬停模式：定格机位与焦点，平滑回正地平线以获得锐利明信片成片
      camera.position.copy(curPos);
      camera.up.set(0, 1, 0);
      camera.lookAt(curLook);
      applyRollAndFov(camera, 0, window._nbuIsMobile ? 50 : 45, dt);
      return;
    }

    // 接近地标自动略微放慢欣赏，长距跨区自然加速巡航
    let nearDist = 1.0, closestZi = curZone;
    for (let i = 0; i < waypointU.length; i++) {
      const w = waypointU[i];
      let du = Math.abs(u - w.u);
      if (du > 0.5) du = 1 - du;
      if (du < nearDist) { nearDist = du; closestZi = w.zi; }
    }
    if (closestZi !== curZone && typeof onZoneChange === "function") onZoneChange(closestZi);

    const landmarkSlow = 0.72 + 0.36 * Math.min(1, nearDist / 0.028);
    const wantSpd = 28.0 * speedMul * landmarkSlow;
    curSpd += (wantSpd - curSpd) * (1 - Math.exp(-2.6 * dt));
    u = (u + (curSpd * dt) / curveLen) % 1;

    // 弧长匀速采样位置与超前云台注视点
    const uAhead = (u + 0.008) % 1;
    const uLook = (u + 0.012) % 1;
    posCurve.getPointAt(u, _p0);
    posCurve.getPointAt(uAhead, _p1);
    tgtCurve.getPointAt(uLook, _t0);

    // 极轻柔的真实海风悬浮呼吸感（不生硬贴轨道）
    const breezeY = Math.sin(tNow * 0.85) * 0.28 + Math.sin(tNow * 1.65) * 0.10;
    _p0.y += breezeY;

    // 三轴云台临界阻尼跟随：切入巡航与过弯如丝般顺滑
    const posLerp = 1 - Math.exp(-(2.4 + speedMul * 0.65) * dt);
    const lookLerp = 1 - Math.exp(-(2.2 + speedMul * 0.55) * dt);
    curPos.lerp(_p0, posLerp);
    curLook.lerp(_t0, lookLerp);

    // 根据航线曲率计算自然转弯压坡角（Cinema Drone Bank）
    _fwd.subVectors(_p1, _p0).normalize();
    posCurve.getPointAt((u + 0.022) % 1, _p1);
    _fwdN.subVectors(_p1, _p0).normalize();
    _cross.crossVectors(_fwd, _fwdN);
    const bankTarget = Math.max(-0.11, Math.min(0.11, -_cross.y * 1.45));
    const baseFov = window._nbuIsMobile ? 52 : 45;
    const fovTarget = baseFov + Math.min(4.2, (speedMul - 1) * 0.9 + Math.abs(bankTarget) * 14);

    camera.position.copy(curPos);
    camera.up.set(0, 1, 0);
    camera.lookAt(curLook);
    applyRollAndFov(camera, bankTarget, fovTarget, dt);
  }

  // Walk pulses still pass through the engine's normal collision and stamina checks.
  const taps = new Map(), input = window.NBUKernel.input;
  const axes = {KeyW:"KeyS", KeyS:"KeyW", KeyA:"KeyD", KeyD:"KeyA", KeyQ:"KeyE", KeyE:"KeyQ"};
  function tap(code) {
    const mode = window.NBUKernel.mode.current(), drone = mode === "drone", kp = window._nbuKeyPulse;
    if (!axes[code] || (drone ? paused : !["walk","interior"].includes(mode) || /Key[QE]/.test(code))) return;
    taps.delete(axes[code]);
    if (!drone && kp) kp[axes[code]] = 0;
    taps.set(code, Math.min(.16, (taps.get(code) || 0) + (drone ? .06 : .085)));
  }
  input.bind({id:"movement_step", modes:["walk","interior","drone"], codes:Object.keys(axes), repeat:true, run(e) {
    const kp = window._nbuKeyPulse;
    if (!e.repeat) tap(e.code);
    else if (!taps.has(e.code) && axes[e.code] && !/Key[QE]/.test(e.code) && kp) kp[e.code] = 0;
    return false;
  }});
  input.onClear(() => taps.clear());
  const axisCodes = Object.keys(axes);
  function down(keys, code) { return keys[code] || taps.has(code); }
  function advanceTaps(dt, walk) {
    const kp = window._nbuKeyPulse;
    for (let i = 0; i < axisCodes.length; i++) {
      const code = axisCodes[i], left = taps.get(code);
      if (left === undefined) continue;
      if (walk && kp) kp[code] = left > dt ? 1 : 0;
      if (left <= dt) taps.delete(code);
      else taps.set(code, left - dt);
    }
  }
  function advanceWalkSteps(dt) {
    if (taps.size && !window.NBUKernel.mode.is("drone")) advanceTaps(dt, true);
  }
  function updateManual(camera, keys, dt, tNow, speedMul, yaw, pitch) {
    tgtYaw = yaw; tgtPitch = pitch;
    const rotA = 1 - Math.exp(-9.5 * dt);
    curYaw += (tgtYaw - curYaw) * rotA;
    curPitch += (tgtPitch - curPitch) * rotA;

    if (paused) {
      vel.set(0, 0, 0);
      camera.up.set(0, 1, 0);
      camera.lookAt(
        camera.position.x - Math.sin(curYaw) * Math.cos(curPitch),
        camera.position.y + Math.sin(curPitch),
        camera.position.z - Math.cos(curYaw) * Math.cos(curPitch)
      );
      applyRollAndFov(camera, 0, window._nbuIsMobile ? 50 : 45, dt);
      return;
    }

    const maxSpd = ((keys["ShiftLeft"] || keys["ShiftRight"]) ? 128 : 56) * speedMul;
    _fwd.set(-Math.sin(curYaw), 0, -Math.cos(curYaw));
    _right.set(Math.cos(curYaw), 0, -Math.sin(curYaw));
    _wantVel.set(0, 0, 0);
    let strafe = 0;
    if (down(keys, "KeyW")) _wantVel.add(_fwd);
    if (down(keys, "KeyS")) _wantVel.sub(_fwd);
    if (down(keys, "KeyD")) { _wantVel.add(_right); strafe += 1; }
    if (down(keys, "KeyA")) { _wantVel.sub(_right); strafe -= 1; }
    if (_wantVel.lengthSq() > 0.001) _wantVel.normalize().multiplyScalar(maxSpd);
    // 支持虚拟触控与键盘 KeyQ 上升 / KeyE 下降
    if (down(keys, "KeyQ")) _wantVel.y += maxSpd * 0.62;
    if (down(keys, "KeyE")) _wantVel.y -= maxSpd * 0.62;

    // 真实无人机空气阻尼加减速惯性
    advanceTaps(dt, false);
    const accelA = 1 - Math.exp(-10 * dt);
    vel.lerp(_wantVel, accelA);
    const oldX = camera.position.x, oldZ = camera.position.z;
    camera.position.addScaledVector(vel, dt);
    const b = window.NBUWorld?.bounds?.();
    if (b) {
      camera.position.x = Math.max(b.minX, Math.min(b.maxX, camera.position.x));
      camera.position.z = Math.max(b.minZ, Math.min(b.maxZ, camera.position.z));
    }
    const minGround = (typeof window._nbuGroundY === "function" ? window._nbuGroundY(camera.position.x, camera.position.z, 0) : 0) + 1.8;
    camera.position.y = Math.max(Math.max(5, minGround), Math.min(260, camera.position.y + Math.sin(tNow * 1.3) * 0.008));
    if (window.NBUCollision && window.NBUCollision.resolveCircleMove) {
      const r = window.NBUCollision.resolveCircleMove(oldX, oldZ, camera.position.x, camera.position.z, camera.position.y, 1.2, 1);
      camera.position.x = r.x; camera.position.z = r.z;
    }

    const speedRatio = Math.min(1, vel.length() / Math.max(1, maxSpd));
    const bankTarget = -strafe * 0.065 * speedRatio;
    const baseFov = window._nbuIsMobile ? 52 : 45;
    const fovTarget = baseFov + speedRatio * Math.min(3.5, 1.2 + speedMul * 0.45);
    camera.up.set(0, 1, 0);
    camera.lookAt(
      camera.position.x - Math.sin(curYaw) * Math.cos(curPitch),
      camera.position.y + Math.sin(curPitch),
      camera.position.z - Math.cos(curYaw) * Math.cos(curPitch)
    );
    applyRollAndFov(camera, bankTarget, fovTarget, dt);
  }

  window.NBUDroneCam = { tap, advanceWalkSteps, startFromZone, syncManualAngles, reset, setPause, isPaused: () => paused, updateAuto, updateManual };
})();

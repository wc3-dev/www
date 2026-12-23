// The battle behind the code: guards with the visitor's values hold a moon well against growing waves.
{
  const $ = (id) => document.getElementById(id);
  const T = THREE;
  const canvas = $("scene");
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene();
  scene.background = new T.Color("#8fc0c4");
  scene.fog = new T.Fog("#8fc0c4", 34, 78);
  const camera = new T.PerspectiveCamera(32, 1, 0.1, 200);

  scene.add(new T.HemisphereLight("#d9f0ff", "#3f5a2c", 1.7));
  const sun = new T.DirectionalLight("#ffe2ae", 3.2);
  sun.position.set(-14, 22, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, far: 70 });
  sun.shadow.normalBias = 0.05;
  scene.add(sun);

  let seed = 7;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const materials = {};
  const paint = (color) =>
    (materials[color] ??= new T.MeshStandardMaterial({
      color,
      flatShading: true,
      roughness: 0.85,
    }));
  const add = (parent, geometry, color, x = 0, y = 0, z = 0) => {
    const mesh = new T.Mesh(geometry, paint(color));
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const box = (w, h, d) => new T.BoxGeometry(w, h, d);

  // The ground, flat where the fight is, with the raiders' road worn into it and hills around.
  const road = (x, z) => Math.abs(z - Math.sin(x * 0.25) * 1.3) - (x > 0 ? 1.7 : 1.7 + x * 0.3);
  const height = (x, z) => {
    const out = Math.max(0, Math.hypot(x * 0.75, z) - 10.5);
    const open = x > 0 ? Math.min(1, Math.max(0, Math.abs(z) - 2.5) / 5) : 1;
    return (
      open * Math.min(6, out * 0.55) * (0.75 + 0.35 * Math.sin(x * 0.6 + z * 0.4)) +
      0.12 * Math.sin(x * 1.7) * Math.cos(z * 1.3)
    );
  };
  {
    const ground = new T.PlaneGeometry(110, 90, 130, 108).rotateX(-Math.PI / 2).toNonIndexed();
    const at = ground.attributes.position;
    for (let i = 0; i < at.count; i++) at.setY(i, height(at.getX(i), at.getZ(i)));
    const colors = [];
    const c = new T.Color();
    for (let i = 0; i < at.count; i += 3) {
      const x = (at.getX(i) + at.getX(i + 1) + at.getX(i + 2)) / 3;
      const z = (at.getZ(i) + at.getZ(i + 1) + at.getZ(i + 2)) / 3;
      const ys = [0, 1, 2].map((k) => at.getY(i + k));
      const steep = Math.max(...ys) - Math.min(...ys) > 0.62;
      const worn = road(x, z) < random() * 0.6 || Math.hypot(x + 4, z) < 3.3 + random() * 0.5;
      c.set(steep ? "#8b8570" : worn ? "#a98654" : "#5f9a3c").offsetHSL(
        0,
        0,
        (random() - 0.5) * 0.045,
      );
      for (let k = 0; k < 3; k++) colors.push(c.r, c.g, c.b);
    }
    ground.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    ground.computeVertexNormals();
    const mesh = new T.Mesh(
      ground,
      new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 }),
    );
    mesh.receiveShadow = true;
    scene.add(mesh);
  }

  // Trees and stones.
  {
    const spots = [];
    while (spots.length < 230) {
      const x = random() * 80 - 40;
      const z = random() * 62 - 40;
      if (Math.hypot(x * 0.75, z) > 9.5 && road(x, z) > 2 && z < (Math.abs(x) > 13 ? 12 : 8))
        spots.push([x, z, 0.8 + random() * 0.8]);
    }
    const place = new T.Object3D();
    const many = (geometry, colors, y) => {
      const mesh = new T.InstancedMesh(
        geometry,
        new T.MeshStandardMaterial({ flatShading: true, roughness: 1 }),
        spots.length,
      );
      mesh.castShadow = mesh.receiveShadow = true;
      spots.forEach(([x, z, s], i) => {
        place.position.set(x, height(x, z) + y * s, z);
        place.scale.setScalar(s);
        place.rotation.y = i;
        place.updateMatrix();
        mesh.setMatrixAt(i, place.matrix);
        mesh.setColorAt(i, new T.Color(colors[i % colors.length]));
      });
      scene.add(mesh);
    };
    many(new T.CylinderGeometry(0.16, 0.24, 1.2, 6), ["#6b4a2e"], 0.5);
    many(new T.ConeGeometry(1.25, 1.9, 7), ["#2f6b39", "#3b7a3a", "#28603c"], 1.7);
    many(new T.ConeGeometry(0.95, 1.7, 7), ["#3a7c40", "#478a42", "#326e43"], 2.7);
    many(new T.ConeGeometry(0.6, 1.4, 7), ["#4a8f48", "#589a49", "#3f7f4b"], 3.7);
    for (let i = 0; i < 26; i++) {
      const x = random() * 24 - 11;
      const z = random() * 18 - 9;
      if (road(x, z) < 0.8 || Math.hypot(x + 4, z) < 4) continue;
      const stone = add(
        scene,
        new T.DodecahedronGeometry(0.2 + random() * 0.35),
        "#9b9a8c",
        x,
        height(x, z) + 0.1,
        z,
      );
      stone.rotation.set(random() * 3, random() * 3, 0);
    }
  }

  // The moon well.
  const well = new T.Group();
  well.position.set(-4, 0, 0);
  scene.add(well);
  add(well, new T.CylinderGeometry(2.3, 2.6, 0.35, 10), "#8f97a0", 0, 0.17);
  add(well, new T.CylinderGeometry(1.75, 1.95, 0.9, 10), "#c3c9cc", 0, 0.7);
  const water = new T.Mesh(
    new T.CylinderGeometry(1.45, 1.45, 0.06, 20),
    new T.MeshStandardMaterial({ color: "#7be9ff", emissive: "#32c8ff", emissiveIntensity: 1.3 }),
  );
  water.position.y = 1.17;
  well.add(water);
  const glow = new T.PointLight("#5fdcff", 26, 11);
  glow.position.y = 2.2;
  well.add(glow);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.95;
    const x = Math.cos(a) * 2.1;
    const z = Math.sin(a) * 2.1;
    add(well, new T.CylinderGeometry(0.17, 0.27, 2.6, 6), "#aeb6bd", x, 1.4, z);
    add(well, new T.OctahedronGeometry(0.3), "#4f63b8", x, 2.95, z);
  }

  // The units.
  const bars = {
    back: new T.MeshBasicMaterial({ color: "#101010" }),
    guard: new T.MeshBasicMaterial({ color: "#48d13f" }),
    raider: new T.MeshBasicMaterial({ color: "#e2382b" }),
  };
  const barShape = new T.PlaneGeometry(1.1, 0.13);
  const ringShape = new T.RingGeometry(0.62, 0.72, 28).rotateX(-Math.PI / 2);
  const ring = new T.Mesh(ringShape, new T.MeshBasicMaterial({ color: "#6dff5a" }));
  scene.add(ring);
  function model(side) {
    const g = new T.Group();
    const ours = side === "guard";
    const cloth = ours ? "#1f57c4" : "#b3261c";
    const skin = ours ? "#e2b48c" : "#6f9a3f";
    const metal = "#c9ced3";
    const legs = [-0.17, 0.17].map((x) =>
      add(g, box(0.22, 0.5, 0.26), ours ? "#6f7680" : "#5b4028", x, 0.25),
    );
    add(g, box(ours ? 0.72 : 0.86, 0.66, 0.44), cloth, 0, 0.8);
    add(g, box(0.76, 0.12, 0.48), "#d9a531", 0, 0.52);
    for (const x of [-0.46, 0.46])
      add(g, new T.IcosahedronGeometry(0.23), ours ? metal : "#6b4c30", x, 1.06);
    add(g, box(0.36, 0.36, 0.36), skin, 0, 1.36);
    if (ours) {
      add(g, new T.CylinderGeometry(0.2, 0.29, 0.28, 8), metal, 0, 1.55);
      add(g, new T.ConeGeometry(0.08, 0.32, 5), cloth, 0, 1.82);
      const shield = add(
        g,
        new T.CylinderGeometry(0.42, 0.42, 0.1, 6).rotateX(Math.PI / 2),
        cloth,
        -0.5,
        0.82,
        0.3,
      );
      add(shield, new T.CylinderGeometry(0.17, 0.17, 0.14, 6).rotateX(Math.PI / 2), "#e9bd45");
    } else {
      for (const x of [-0.1, 0.1])
        add(g, new T.ConeGeometry(0.04, 0.16, 4), "#f4ecd2", x, 1.27, 0.2);
      add(g, new T.ConeGeometry(0.1, 0.4, 5), "#241a14", 0, 1.68, -0.08);
    }
    const arm = new T.Group();
    arm.position.set(0.5, 1.02, 0.05);
    g.add(arm);
    add(arm, box(0.18, 0.5, 0.2), skin, 0, -0.18, 0.05);
    if (ours) {
      add(arm, box(0.09, 0.1, 1.05), metal, 0, -0.4, 0.62);
      add(arm, box(0.34, 0.1, 0.09), "#d9a531", 0, -0.4, 0.15);
    } else {
      add(arm, box(0.09, 0.09, 1.1), "#6b4a2e", 0, -0.4, 0.45);
      add(arm, box(0.09, 0.56, 0.36), metal, 0, -0.32, 0.85);
    }
    const bar = new T.Group();
    bar.position.y = 2.25;
    bar.add(new T.Mesh(barShape, bars.back));
    const fill = new T.Mesh(barShape, bars[side]);
    fill.position.z = 0.01;
    fill.scale.y = 0.7;
    bar.add(fill);
    g.add(bar);
    g.scale.setScalar(1.15);
    scene.add(g);
    return { g, legs, arm, bar, fill };
  }

  // The rules: the Footman's own life and damage, simple raiders, and the class's OnKill.
  let units = [];
  let sparks = [];
  let selected,
    wave,
    kills,
    rest,
    over,
    best = 0;
  function unit(side, x, z, life, damage) {
    const u = {
      side,
      x,
      z,
      life,
      most: life,
      damage,
      wait: Math.random() * 0.6,
      swing: 1,
      down: 0,
      walk: 0,
      face: side === "guard" ? Math.PI / 2 : -Math.PI / 2,
      ...model(side),
    };
    units.push(u);
    return u;
  }
  let callTimer;
  function call(text) {
    $("call").textContent = text;
    $("call").classList.add("on");
    clearTimeout(callTimer);
    callTimer = setTimeout(() => $("call").classList.remove("on"), 2200);
  }
  function restart() {
    for (const u of units) scene.remove(u.g);
    for (const s of sparks) scene.remove(s.mesh);
    units = [];
    sparks = [];
    wave = kills = over = 0;
    rest = 0.4;
    for (let i = 0; i < guard.count; i++)
      unit("guard", 0.4 - (i % 2) * 0.9, (i - (guard.count - 1) / 2) * 1.5, 420 + guard.life, 12.5);
    selected = units[Math.floor(guard.count / 2)];
    for (const u of units) [u.homeX, u.homeZ] = [u.x, u.z];
  }
  function spark(u, color, n) {
    for (let i = 0; i < n; i++) {
      const mesh = new T.Mesh(sparkShape, new T.MeshBasicMaterial({ color }));
      mesh.position.set(u.x, 1.3, u.z);
      scene.add(mesh);
      sparks.push({
        mesh,
        vx: (Math.random() - 0.5) * 3,
        vy: 2 + Math.random() * 2,
        vz: (Math.random() - 0.5) * 3,
        age: 0,
      });
    }
  }
  const sparkShape = new T.OctahedronGeometry(0.09);

  function step(dt) {
    const alive = (side) => units.filter((u) => u.side === side && u.life > 0);
    const guards = alive("guard");
    const raiders = alive("raider");
    if (over) {
      over -= dt;
      if (over <= 0) restart();
    } else if (!guards.length) {
      best = Math.max(best, wave - 1);
      call(
        wave > 1
          ? `Held ${wave - 1} ${wave === 2 ? "wave" : "waves"}. Try other values`
          : "The first wave broke through",
      );
      over = 4;
    } else if (!raiders.length && rest > 0) {
      rest -= dt;
    } else if (!raiders.length) {
      wave++;
      rest = 1.6;
      call(`Wave ${wave}`);
      const n = Math.min(12, 2 + wave);
      for (let i = 0; i < n; i++)
        unit(
          "raider",
          12 + Math.floor(i / 3) * 1.6 + Math.random(),
          ((i % 3) - 1) * 1.4,
          95 + wave * 14,
          8 + wave,
        );
    }
    for (const u of units) {
      if (u.life <= 0) {
        u.down += dt;
        continue;
      }
      u.swing += dt * 3;
      u.wait -= dt;
      const foes = u.side === "guard" ? raiders : guards;
      let foe;
      let near = u.side === "guard" ? 6.5 : 99;
      for (const f of foes) {
        const d = Math.hypot(f.x - u.x, f.z - u.z);
        if (f.life > 0 && d < near) [foe, near] = [f, d];
      }
      const tx = foe ? foe.x : (u.homeX ?? u.x);
      const tz = foe ? foe.z : (u.homeZ ?? u.z);
      const d = Math.hypot(tx - u.x, tz - u.z);
      u.moving = d > (foe ? 1.35 : 0.1);
      if (u.moving) {
        const pace = Math.min(d, dt * 2.7);
        u.x += ((tx - u.x) / d) * pace;
        u.z += ((tz - u.z) / d) * pace;
        u.walk += dt * 11;
      } else if (foe && u.wait <= 0) {
        u.wait = 1.35;
        u.swing = 0;
        foe.life -= u.damage * (0.9 + Math.random() * 0.2);
        spark(foe, "#ffe9a0", 2);
        if (foe.life <= 0) {
          foe.life = 0;
          if (u.side === "guard") {
            kills++;
            if (guard.heal) spark(u, "#7dff6b", 6);
            u.life = Math.min(u.most, u.life + u.most * guard.heal);
          }
        }
      }
      if (foe || u.moving) u.face = Math.atan2(tx - u.x, tz - u.z);
      else u.face += (Math.PI / 2 - u.face) * Math.min(1, dt * 4);
    }
    // Keep them from standing in each other.
    const standing = units.filter((u) => u.life > 0);
    for (const a of standing)
      for (const b of standing) {
        const dx = a.x - b.x;
        const dz = a.z - b.z;
        const d = Math.hypot(dx, dz);
        if (a !== b && d < 0.95 && d > 0) {
          a.x += (dx / d) * (0.95 - d) * 0.3;
          a.z += (dz / d) * (0.95 - d) * 0.3;
        }
      }
    units = units.filter((u) => u.down < 2.4 || u === selected || !scene.remove(u.g));
    sparks = sparks.filter((s) => {
      s.age += dt;
      s.vy -= 9 * dt;
      s.mesh.position.x += s.vx * dt;
      s.mesh.position.y += s.vy * dt;
      s.mesh.position.z += s.vz * dt;
      if (s.age < 0.6) return true;
      scene.remove(s.mesh);
      s.mesh.material.dispose();
      return false;
    });
    if (selected.life <= 0)
      selected = units.find((u) => u.side === "guard" && u.life > 0) ?? selected;
  }

  function draw(time) {
    for (const u of units) {
      u.g.position.set(u.x, height(u.x, u.z) - Math.max(0, u.down - 1.4) * 1.2, u.z);
      u.g.rotation.set(0, u.face, 0);
      if (u.life <= 0) u.g.rotateX(-Math.min(1, u.down * 3) * 1.5);
      const stride = u.moving && u.life > 0 ? Math.sin(u.walk) * 0.6 : 0;
      u.legs[0].rotation.x = stride;
      u.legs[1].rotation.x = -stride;
      u.arm.rotation.x = u.swing < 1 ? -Math.sin(u.swing * Math.PI) * 1.9 : -0.25;
      u.bar.visible = u.life > 0;
      u.bar.quaternion.copy(u.g.quaternion).invert().multiply(camera.quaternion);
      const part = Math.max(0.001, u.life / u.most);
      u.fill.scale.x = part * 0.96;
      u.fill.position.x = (part - 1) * 0.53;
    }
    ring.visible = selected.life > 0;
    ring.position.set(selected.x, height(selected.x, selected.z) + 0.08, selected.z);
    glow.intensity = 26 + Math.sin(time * 2) * 6;
    $("ulife").textContent = `${Math.ceil(selected.life)} / ${selected.most}`;
    $("ubar").style.transform = `scaleX(${selected.life / selected.most})`;
    $("wave").textContent = wave;
    $("kills").textContent = kills;
    $("best").textContent = best;
    renderer.render(scene, camera);
  }

  function fit() {
    const { clientWidth: w, clientHeight: h } = $("stage");
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const wide = innerWidth > 1000;
    const far = wide ? 1 : Math.max(0.85, Math.min(1.35, 1.15 / camera.aspect));
    camera.position.set(1.5, 18 * far, 27 * far);
    camera.lookAt(0.6, 0.3, 0);
    // The code covers the left of a wide stage, so the well goes in the middle of what is left. The panel has the bottom.
    camera.setViewOffset(
      w,
      h,
      wide ? -Math.min(560, w * 0.4) / 2 : 0,
      h * (wide ? 0.04 : 0.09),
      w,
      h,
    );
    camera.updateProjectionMatrix();
    draw(0);
  }

  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = still.matches;
  let fast = false;
  let seen = true;
  const label = () => ($("pause").textContent = paused ? "Play" : "Pause");
  $("pause").onclick = () => {
    paused = !paused;
    label();
  };
  still.onchange = () => {
    paused = still.matches;
    label();
  };
  $("fast").onclick = () => {
    fast = !fast;
    $("fast").ariaPressed = String(fast);
  };
  canvas.onclick = (event) => {
    const r = canvas.getBoundingClientRect();
    const ray = new T.Raycaster();
    ray.setFromCamera(
      new T.Vector2(
        ((event.clientX - r.left) / r.width) * 2 - 1,
        1 - ((event.clientY - r.top) / r.height) * 2,
      ),
      camera,
    );
    const hit = units.find(
      (u) => u.side === "guard" && u.life > 0 && ray.intersectObject(u.g).length,
    );
    if (hit) selected = hit;
  };
  addEventListener("guard", () => {
    best = 0;
    restart();
    $("uname").textContent = guard.name;
    draw(0);
  });
  addEventListener("rename", () => ($("uname").textContent = guard.name));

  restart();
  step(0.5);
  for (let i = 0; i < 100; i++) step(0.04); // Open on the first fight.
  label();
  new ResizeObserver(fit).observe($("stage"));
  new IntersectionObserver(([entry]) => (seen = entry.isIntersecting)).observe(canvas);
  let last = 0;
  renderer.setAnimationLoop((now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!seen || paused) return;
    for (let i = 0; i < (fast ? 4 : 1); i++) step(dt);
    draw(now / 1000);
  });
  // For checking the balance: how many waves a set of values holds.
  window.trial = () => {
    restart();
    for (let i = 0; i < 60000 && !over; i++) step(0.03);
    return wave - 1;
  };
}

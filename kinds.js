// Four kinds of building Perimeter fits out, in the same paper language as the first screen.
// The kinds (offices, hotels, logistics warehouses, medical facilities) and the spaces (IT floors, mechanical rooms,
// parking garages, basements and back-of-house) are from Perimeter's own pages. Which space goes with which building is illustrative.
//
// buildSite(THREE, scene, kind, x, z, m) draws one building at (x, z) and returns { top, pin }:
//   top  the height of its roof, for a line to rise from
//   pin  where its fitted floor is, for a label
// m holds the materials: paper (outside walls), plain (unpatterned), low (darker paper), lit (the fitted floor), line (copper), ink (edge colour).

// Copper is a material here, not a flat colour: it takes light from the room, and holds a little warmth of its own so it never goes dull in shade.
export function copperMetal(THREE, accent = "#B4612C", o = {}) {
  const c = new THREE.Color(accent), base = c.clone().lerp(new THREE.Color("#E39A66"), 0.28);
  return new THREE.MeshStandardMaterial({ color: base, metalness: 1, roughness: 0.3, envMapIntensity: 1.5, emissive: c, emissiveIntensity: 0.4, ...o });
}

export const KINDS = {
  office: { name: "Office tower", where: "a disused IT floor", about: "A floor of server rooms the tenants no longer use. It already has power and cooling." },
  hotel: { name: "Hotel", where: "back-of-house plant space", about: "Plant space at the service end, beside the equipment that heats and cools the rooms." },
  logistics: { name: "Logistics warehouse", where: "a mechanical room", about: "A mechanical room at the end of the shed, with the floor loading and height that racks need." },
  medical: { name: "Medical campus", where: "a parking deck", about: "One deck of the parking structure, built to carry weight and easy to reach." },
};

export function buildSite(THREE, scene, kind, x, z, m) {
  const box = (w, h, d, dx, y, dz, mat = m.paper, shadow = true, edge = 0) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    b.position.set(x + dx, y + h / 2, z + dz); b.castShadow = b.receiveShadow = shadow; scene.add(b);
    if (edge) { const l = new THREE.LineSegments(new THREE.EdgesGeometry(b.geometry), new THREE.LineBasicMaterial({ color: m.ink, transparent: true, opacity: edge })); l.position.copy(b.position); scene.add(l); }
    return b;
  };
  // the fitted floor: a lit volume with a copper line above and below it
  const fit = (w, h, d, dx, y, dz) => {
    box(w - 1.2, h, d - 1.2, dx, y, dz, m.plain, false);
    box(w, h - 0.7, d, dx, y + 0.35, dz, m.lit, false);
    for (const yy of [y, y + h]) for (const [bw, bd, ox, oz] of [[w + 0.6, 0.5, 0, d / 2 + 0.1], [w + 0.6, 0.5, 0, -d / 2 - 0.1], [0.5, d + 0.6, -w / 2 - 0.1, 0], [0.5, d + 0.6, w / 2 + 0.1, 0]]) box(bw, 0.55, bd, dx + ox, yy - 0.27, dz + oz, m.line, false);
    return [x + dx, y + h + 3, z + dz + d / 2];
  };
  const F = 4.17; // one floor
  let top = 0, pin;

  if (kind === "office") { // a tower on a podium; the fitted floor is one of the lower office floors
    box(38, 2 * F, 30, 0, 0, 0, m.paper, true, 0.3);
    box(28, 4 * F, 23, 0, 2 * F, 0, m.paper, true, 0.3);
    pin = fit(28, F, 23, 0, 6 * F, 0);
    box(28, 9 * F, 23, 0, 7 * F, 0, m.paper, true, 0.3);
    box(12, 3, 9, 4, 16 * F, -3, m.low);
    top = 16 * F;
  } else if (kind === "hotel") { // a long slab of rooms on a podium; the fitted space is plant at the service end
    box(44, 1.5 * F, 28, -10, 0, 0, m.paper, true, 0.3);
    pin = fit(20, 1.5 * F, 28, 22, 0, 0);
    box(60, 10 * F, 15, 0, 1.5 * F, -4, m.paper, true, 0.3);
    box(8, 5, 15, -22, 11.5 * F, -4, m.low); box(14, 2.4, 8, 12, 11.5 * F, -4, m.low);
    top = 11.5 * F;
  } else if (kind === "logistics") { // a long shed with roof lights and dock doors; the fitted space is a mechanical room at one end
    box(50, 13, 46, -7, 0, 0, m.plain, true, 0.3);
    for (let k = 0; k < 5; k++) box(46, 1.8, 3.4, -7, 13, -18 + k * 9, m.low);
    for (let k = 0; k < 6; k++) box(5.2, 5.4, 0.5, -26 + k * 7.4, 0, 23.1, m.low, false);
    pin = fit(13, 9, 30, 25, 0, 0);
    top = 13;
  } else { // medical: two ward blocks joined by a bridge, with a parking structure; the fitted space is one deck of the parking structure
    box(30, 7 * F, 22, -16, 0, -8, m.paper, true, 0.3);
    box(20, 5 * F, 30, -22, 0, 14, m.paper, true, 0.3);
    box(9, F, 5, -3, 2 * F, 4, m.low);
    box(10, 3, 8, -16, 7 * F, -8, m.low);
    const deck = 3.4;
    for (let k = 0; k < 5; k++) if (k !== 1) box(26, 0.7, 34, 18, k * deck + (k ? 0 : 0.1), 4, m.plain, true, 0.25);
    for (const px of [6, 18, 30]) for (const pz of [-12, 4, 20]) box(1, 4 * deck, 1, px, 0, pz, m.plain);
    pin = fit(26, deck, 34, 18, deck, 4);
    top = 7 * F;
  }
  return { top, pin };
}

// The outside-wall pattern used across the model: a slab line at each floor, a band of glass, and mullions, fading with distance.
export function facade(material) {
  material.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vP;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\n#ifdef USE_INSTANCING\nvP = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xyz;\n#else\nvP = (modelMatrix * vec4(position, 1.0)).xyz;\n#endif");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vP;")
      .replace("#include <color_fragment>", `#include <color_fragment>
        float fy = vP.y / 4.17, fw = fwidth(fy), fl = fract(fy);
        float wall = step(0.00001, fw) * step(0.6, vP.y), lod = 1.0 - smoothstep(0.22, 0.55, fw);
        float slab = 1.0 - smoothstep(0.04, 0.04 + fw * 1.5, fl);
        float glass = smoothstep(0.28, 0.28 + fw * 1.5, fl) * (1.0 - smoothstep(0.84, 0.84 + fw * 1.5, fl));
        float mx = (vP.x + vP.z) / 3.4, mw = fwidth(mx);
        float mull = (1.0 - smoothstep(0.07, 0.07 + mw * 1.5, fract(mx))) * (1.0 - smoothstep(0.18, 0.45, mw));
        diffuseColor.rgb *= 1.0 - wall * lod * (0.21 * slab + 0.125 * glass * (1.0 - mull));
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.93, 0.965, 1.0), wall * lod * glass * (1.0 - mull) * 0.7);`);
  };
  return material;
}

// ---------------------------------------------------------------------------------------------------------------
// Interiors. Each kind of building has a different kind of spare space, so the same racks sit in four different rooms.

// Textures drawn once in the browser: a cabinet face (switches and GPU servers behind a perforated door), its lights, and a floor tile.
export function makeTextures(THREE, accent, aniso = 8) {
  const w = 256, h = 640, mk = (a, b) => { const c = document.createElement("canvas"); c.width = a; c.height = b; return c; };
  const c = mk(w, h), e = mk(w, h), x = c.getContext("2d"), y = e.getContext("2d");
  y.fillStyle = "#000"; y.fillRect(0, 0, w, h); x.fillStyle = "#17191d"; x.fillRect(0, 0, w, h);
  const led = (px, py, col, sz = 3) => { x.fillStyle = col; x.fillRect(px, py, sz, sz); y.fillStyle = col; y.fillRect(px - 1, py - 1, sz + 2, sz + 2); };
  let top = 24;
  const unit = (uh, gpu, k = 0) => {
    x.fillStyle = "#30343a"; x.fillRect(20, top, w - 40, uh - 3); x.fillStyle = "#4b5058"; x.fillRect(20, top, w - 40, 2); x.fillStyle = "#22252a"; x.fillRect(20, top + uh - 5, w - 40, 2);
    if (gpu) {
      const r = Math.min((uh - 16) / 2, 15);
      for (let i = 0; i < 6; i++) { const cx = 56 + i * ((w - 112) / 5), cy = top + uh / 2 - 1;
        x.fillStyle = "#0f1114"; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.strokeStyle = "#565b63"; x.lineWidth = 1.5; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke();
        x.fillStyle = "#3a3e45"; x.beginPath(); x.arc(cx, cy, r * 0.3, 0, 7); x.fill(); }
      x.fillStyle = "#5d626a"; x.fillRect(24, top + 10, 4, uh - 24); x.fillRect(w - 28, top + 10, 4, uh - 24);
      led(32, top + 8, "#f4f6f8"); if (k % 4 !== 2) led(32, top + 15, accent);
    } else for (let i = 0; i < 26; i++) { x.fillStyle = "#0f1114"; x.fillRect(34 + i * 7.2, top + 5, 5, uh - 14); if ((i * 7 + k) % 4) led(35 + i * 7.2, top + uh - 8, (i + k) % 6 ? "#f4f6f8" : accent, 2); }
    top += uh;
  };
  unit(22, false, 1); unit(22, false, 2); for (let k = 0; k < 8; k++) unit(66, true, k); unit(22, false, 3);
  x.fillStyle = "rgba(206, 203, 195, .42)"; x.fillRect(0, 0, w, h);
  x.fillStyle = "rgba(12, 14, 17, .5)"; for (let py = 20; py < h - 16; py += 6) for (let px = (py / 6) % 2 ? 19 : 22; px < w - 18; px += 6) x.fillRect(px, py, 2.4, 2.4);
  x.fillStyle = "#cfccc4"; x.fillRect(0, 0, w, 14); x.fillRect(0, h - 12, w, 12); x.fillRect(0, 0, 13, h); x.fillRect(w - 13, 0, 13, h);
  x.fillStyle = "rgba(0, 0, 0, .4)"; x.fillRect(0, 0, 2, h); x.fillRect(w - 2, 0, 2, h); x.fillStyle = "#7f7c76"; x.fillRect(w - 36, h / 2 - 44, 7, 88);
  const t = (cv) => { const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = aniso; return tx; };
  const tc = mk(128, 128), tx2 = tc.getContext("2d");
  tx2.fillStyle = "#edeae3"; tx2.fillRect(0, 0, 128, 128); tx2.strokeStyle = "#c9c5bc"; tx2.lineWidth = 2; tx2.strokeRect(1, 1, 126, 126); tx2.fillStyle = "rgba(255,255,255,.5)"; tx2.fillRect(3, 3, 122, 1.5);
  const tile = t(tc); tile.wrapS = tile.wrapT = THREE.RepeatWrapping;
  return { face: t(c), glow: t(e), tile };
}

const ROOMS = { // width, height, depth of each space, and what its floor is
  office: { size: [30, 4.6, 24], rows: [-9, -2.7, 2.7, 9], eye: [0, 1.9, 9.2], look: [0, 1.75, -12], fov: 58,
    notes: [[0.7, 0.05, 4.2, "Raised floor, power, cooling", false], [2.1, 2.55, 1.5, "Racks and busway", true]] },
  hotel: { size: [22, 6.4, 28], rows: [3.4, 8.2], eye: [-0.2, 2.3, 12.2], look: [0.4, 2.2, -14], fov: 62,
    notes: [[-5.6, 3.2, 3.5, "The hotel's hot water plant", false], [2.8, 2.55, 4, "Racks and busway", true]] },
  logistics: { size: [15, 9.6, 30], rows: [-3.3, 3.3], eye: [0, 2.2, 12.4], look: [0, 3.6, -15], fov: 62,
    notes: [[-2.6, 7.3, -3, "The shed's roof and shutter", false], [2.7, 2.55, 3, "Racks and busway", true]] },
  medical: { size: [28, 3.5, 34], rows: [2.6, 8], eye: [-6.4, 1.75, 15.6], look: [0.6, 1.45, -17], fov: 62,
    notes: [[-1.4, 2.5, 4, "The deck's columns and bays", false], [2, 2.55, 6, "Racks and busway", true]] },
};

// buildRoom(THREE, kind, accent, tex) returns { group, eye, look, fov }. The group is self-lit; show one at a time.
export function buildRoom(THREE, kind, accent, tex) {
  const R = ROOMS[kind], [W, H, D] = R.size, g = new THREE.Group();
  // Two layers, so each can be shown alone: what the building already had, and what Perimeter adds. The lamps belong to neither, so the racks stay lit by themselves.
  const here = new THREE.Group(), ours = new THREE.Group(); g.add(here, ours);
  let into = here;
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0, envMapIntensity: 0.3, ...o });
  const flat = (color) => new THREE.MeshBasicMaterial({ color });
  const box = (w, h, d, x, y, z, mat) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); b.position.set(x, y, z); into.add(b); return b; };
  const tube = (r, len, x, y, z, mat, axis = "z") => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 20), mat); c.position.set(x, y, z); if (axis === "z") c.rotation.x = Math.PI / 2; if (axis === "x") c.rotation.z = Math.PI / 2; into.add(c); return c; };
  const light = (x, y, z, power = 9, reach = 30, color = 0xffffff) => { const l = new THREE.PointLight(color, power * 0.5, reach, 1.5); l.position.set(x, Math.min(y, H - 2.1), z); g.add(l); }; // lamps sit well below the ceiling and run at half power: no hot spots
  const fitting = (x, y, z, len, along = "z", w = 0.26) => { // a strip light in its housing
    const p = new THREE.Mesh(new THREE.PlaneGeometry(along === "z" ? w : len, along === "z" ? len : w), new THREE.MeshBasicMaterial({ color: 0xf6f1e6 }));
    p.rotation.x = Math.PI / 2; p.position.set(x, y, z); into.add(p);
    box(along === "z" ? w + 0.2 : len + 0.2, 0.09, along === "z" ? len + 0.2 : w + 0.2, x, y + 0.06, z, std(0xdedbd3));
  };
  const wall = std(0xf0ede5, { emissive: 0xfff3e2, emissiveIntensity: 0.06 }), low = std(0xd9d5cc), steel = std(0xbfbcb4, { roughness: 0.45, metalness: 0.55, envMapIntensity: 0.9 }), copper = copperMetal(THREE, accent), glowWhite = flat(0xf3eee3);
  const doorMat = std(0xffffff, { map: tex.face, emissiveMap: tex.glow, emissive: 0xffffff, emissiveIntensity: 1.5, roughness: 0.5, metalness: 0.35, envMapIntensity: 0.7 });

  // floor, ceiling, walls
  let floorMat;
  if (kind === "office") { const t = tex.tile.clone(); t.needsUpdate = true; t.repeat.set(W / 0.6, D / 0.6); floorMat = std(0xdcd9d2, { map: t, roughness: 0.42, envMapIntensity: 0.4 }); }
  else floorMat = std({ hotel: 0xd6d2c9, logistics: 0xdcd8cf, medical: 0xc8c4bb }[kind], { roughness: { hotel: 0.6, logistics: 0.5, medical: 0.8 }[kind], envMapIntensity: 0.35 });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), floorMat); fl.rotation.x = -Math.PI / 2; here.add(fl);
  const ce = new THREE.Mesh(new THREE.PlaneGeometry(W, D), std(kind === "medical" ? 0xe6e2d9 : 0xeeebe3, { emissive: 0xfff3e2, emissiveIntensity: { office: 0.24, hotel: 0.22, logistics: 0.16, medical: 0.26 }[kind] })); ce.rotation.x = Math.PI / 2; ce.position.y = H; here.add(ce);
  box(W, H, 0.3, 0, H / 2, -D / 2, wall); box(W, H, 0.3, 0, H / 2, D / 2, wall); box(0.3, H, D, -W / 2, H / 2, 0, wall);
  if (kind !== "medical") box(0.3, H, D, W / 2, H / 2, 0, wall);

  // the racks: the same cabinets in every room, with a copper busway bringing them power
  // Perimeter's parts have their own materials, so that layer can fade without touching the building's steel or the building's own copper pipes.
  const steelO = steel.clone(), copperO = copperMetal(THREE, accent);
  into = ours;
  const per = Math.floor((D - 5) / 0.92), cab = new THREE.InstancedMesh(new THREE.BoxGeometry(1.2, 2.4, 0.86), [doorMat, doorMat, steelO, steelO, steelO, steelO], R.rows.length * per), m4 = new THREE.Matrix4();
  let n = 0; for (const x of R.rows) for (let k = 0; k < per; k++) cab.setMatrixAt(n++, m4.makeTranslation(x, 1.2, -D / 2 + 2.2 + k * 0.92));
  ours.add(cab);
  for (const x of R.rows) { box(1.24, 0.1, per * 0.92, x, 2.46, -D / 2 + 1.8 + (per * 0.92) / 2, steelO); box(0.16, 0.12, per * 0.92, x, 2.72, -D / 2 + 1.8 + (per * 0.92) / 2, copperO); }
  if (kind === "logistics") for (const x of [-0.95, 0.95]) box(0.045, 0.02, D - 2, x, 0.012, 0, copperO); // the walkway Perimeter marks between the rows
  if (kind === "medical") { // the fenced enclosure Perimeter puts round its racks
    const x0 = 0.6, x1 = 10.2;
    for (let z = -D / 2 + 1; z <= D / 2 - 1.5; z += 2.4) for (const x of [x0, x1]) box(0.07, 2.9, 0.07, x, 1.45, z, steelO);
    for (const x of [x0, x1]) for (const yy of [0.12, 1.5, 2.9]) box(0.05, 0.05, D - 2.5, x, yy, -0.25, steelO);
  }
  into = here;

  if (kind === "office") { // a floor of an office tower: raised tiles, a low tiled ceiling, strip lights over each aisle
    for (const x of [-12.4, -5.85, 0, 5.85, 12.4]) for (const z of [-7.4, 0, 7.4]) fitting(x, H - 0.04, z, 5.6);
    for (const z of [-7.4, 0, 7.4]) light(0, 3.8, z, 8.5); for (const x of [-5.85, 5.85]) light(x, 3.8, 0, 7, 26);

    box(1.5, 2.5, 0.08, 0, 1.25, -D / 2 + 0.2, low);
  } else if (kind === "hotel") { // a plant room: hot water cylinders, pipe runs, a louvred wall, and racks down one side
    for (const z of [-6, 5]) { tube(1.3, 6.4, -6.6, 1.85, z, std(0xe9e6de, { roughness: 0.6 })); for (const dz of [-2.2, 2.2]) box(2.2, 0.55, 0.5, -6.6, 0.28, z + dz, low); for (const dz of [-1.1, 1.1]) tube(1.33, 0.12, -6.6, 1.85, z + dz, steel); }
    for (const [x, c] of [[-9.6, low], [-8.9, low], [-8.2, copper]]) tube(0.16, D - 1, x, H - 1.1, 0, c);
    for (const z of [-9, -2, 9]) tube(0.16, H - 1.3, -8.2, (H - 1.1) / 2, z, copper, "y");
    for (let k = 0; k < 9; k++) box(0.12, 0.22, 7.5, -W / 2 + 0.3, 1.6 + k * 0.36, -2, low);
    for (const x of [-4.2, 0.9, 5.8]) for (const z of [-9, -1, 7]) fitting(x, H - 0.3, z, 5);
    for (const z of [-9, -1, 7]) light(0.9, H - 1.4, z, 9, 30); light(5.8, 3.4, -1, 6, 20); light(-5.2, H - 1.6, 0, 7, 24);
    for (const z of [-10, -3, 4, 11]) { box(0.14, 0.5, 0.9, -W / 2 + 0.24, 3.4, z, glowWhite); } // bulkhead lamps on the pipe wall
    box(1.4, 2.4, 0.08, -2, 1.2, -D / 2 + 0.2, low);
  } else if (kind === "logistics") { // a tall mechanical room at the end of a shed: roof trusses, high lights, a shutter door
    for (let z = -D / 2 + 3; z < D / 2; z += 6) { box(W, 0.22, 0.22, 0, H - 0.6, z, steel); box(W, 0.22, 0.22, 0, H - 2.1, z, steel); for (let x = -W / 2 + 1.5; x < W / 2; x += 3) box(0.14, 1.5, 0.14, x, H - 1.35, z, steel); }
    for (const z of [-12, -6, 0, 6, 12]) { box(0.9, 0.16, 0.9, 0, H - 2.5, z, glowWhite); box(1.1, 0.5, 1.1, 0, H - 2.2, z, steel); }
    for (const z of [-12, 0, 12]) light(0, H - 3.2, z, 13, 36); for (const z of [-6, 6]) light(0, 4, z, 5, 20);
    for (const x of [-W / 2 + 0.22, W / 2 - 0.22]) for (const z of [-9, 0, 9]) box(0.1, 0.22, 6.5, x, 5.2, z, glowWhite); // long fittings down both walls
    for (let k = 0; k < 15; k++) box(6.4, 0.26, 0.12, 0, 0.2 + k * 0.3, -D / 2 + 0.25, k % 2 ? low : wall);
    box(6.8, 0.3, 0.3, 0, 4.85, -D / 2 + 0.3, steel);
  } else { // one deck of a parking structure: a low ceiling on round columns, marked bays, daylight along the open side
    for (const z of [-12, -4, 4, 12]) { box(W, 0.55, 0.7, 0, H - 0.27, z, std(0xd9d5cc)); for (const x of [-10, -1, 13.2]) tube(0.36, H, x, H / 2, z, std(0xe9e5dc), "y"); }
    for (let z = -D / 2 + 2.5; z < D / 2 - 1; z += 2.6) box(4.8, 0.02, 0.12, -11.2, 0.012, z, flat(0xf4f1ea));
    box(0.3, 1.1, D, W / 2, 0.55, 0, std(0xe4e0d7)); box(0.4, 0.5, D, W / 2, H - 0.25, 0, std(0xd4d0c7));
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(D + 30, 14), flat(0xfbf7ee)); sky.rotation.y = -Math.PI / 2; sky.position.set(W / 2 + 9, 2, 0); here.add(sky);
    for (const [bx, bh, bz] of [[5, 5.4, -10], [7, 3.6, 2], [4.5, 6.2, 11]]) box(3, bh, 5, W / 2 + bx, bh / 2 - 1.5, bz, flat(0xeae6dc)); // the town outside
    for (const z of [-16, -8, 0, 8, 16]) for (const x of [-11, -5, 5.2]) fitting(x, H - 0.06, z, 3, "x", 0.22);
    for (const z of [-10, 0, 10]) light(W / 2 - 1, 2.2, z, 30, 28, 0xfff3de); for (const z of [-8, 8]) light(-5, 2.6, z, 11, 24); light(5.2, 2.7, 0, 8, 20);
  }
  return { group: g, here, ours, eye: R.eye, look: R.look, fov: R.fov, notes: R.notes };
}

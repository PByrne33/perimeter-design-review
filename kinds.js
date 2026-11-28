// Four kinds of building Perimeter fits out, in the same paper language as the first screen.
// The kinds (offices, hotels, logistics warehouses, medical facilities) and the spaces (IT floors, mechanical rooms,
// parking garages, basements and back-of-house) are from Perimeter's own pages. Which space goes with which building is illustrative.
//
// buildSite(THREE, scene, kind, x, z, m) draws one building at (x, z) and returns { top, pin }:
//   top  the height of its roof, for a line to rise from
//   pin  where its fitted floor is, for a label
// m holds the materials: paper (outside walls), plain (unpatterned), low (darker paper), lit (the fitted floor), line (copper), ink (edge colour).

export const KINDS = {
  office: { name: "Office tower", where: "a disused IT floor" },
  hotel: { name: "Hotel", where: "back-of-house plant space" },
  logistics: { name: "Logistics warehouse", where: "a mechanical room" },
  medical: { name: "Medical campus", where: "a parking deck" },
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
        diffuseColor.rgb *= 1.0 - wall * lod * (0.14 * slab + 0.085 * glass * (1.0 - mull));
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.93, 0.965, 1.0), wall * lod * glass * (1.0 - mull) * 0.7);`);
  };
  return material;
}

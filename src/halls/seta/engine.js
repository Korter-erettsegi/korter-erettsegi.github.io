// Időutazó séta – a kamera és a kirajzolás. A csarnokban lógó kép ablak: a kamera odarepül, átmegy a kereten, és a kép
// valódi mélységű teremmé nyílik. A terem végfaláról az út a következő korszak csarnokába vezet.
import * as THREE from 'three';
import { buildGallery, FLOOR } from './gallery.js';
import { ASPECT, FOCAL, VP, ROOMS, depthAt, nearest, where, total, clamp, lerp, sstep, smooth } from './plan.js';

const EYE = new THREE.Vector3((VP[0] - 0.5) * ASPECT, 0.5 - VP[1], FOCAL); // innen nézve a mély terem pontosan a festmény
const START = 8.8;

export function createWalk({ canvas, rooms, reduced, onError }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.autoClear = false;
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  let ratio = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75);
  const cam = new THREE.PerspectiveCamera(); const loader = new THREE.TextureLoader();
  const view = { W: 1, H: 1 }; const scenes = new Map(); const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const size = new THREE.Vector2(); let snap = null; let dead = false;

  // ---------- egy korszak: csarnok + a képből nyíló terem ----------
  function roomMesh(tex, box) {
    const nx = 112; const ny = 64; const s = 1 / nearest(box); const count = (nx + 1) * (ny + 1);
    const flat = new Float32Array(count * 3); const deep = new Float32Array(count * 3); const uv = new Float32Array(count * 2); const idx = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const u = i / nx; const v = j / ny; const k = j * (nx + 1) + i; const q = s * depthAt(box, u, v);
      const p = [(u - 0.5) * ASPECT, 0.5 - v, 0];
      flat.set(p, k * 3); deep.set([EYE.x + (p[0] - EYE.x) * q, EYE.y + (p[1] - EYE.y) * q, EYE.z - EYE.z * q], k * 3); uv.set([u, 1 - v], k * 2);
      if (i < nx && j < ny) idx.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(flat, 3)); g.setAttribute('deep', new THREE.BufferAttribute(deep, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
    const m = new THREE.ShaderMaterial({ uniforms: { t: { value: tex }, uDeep: { value: 0 }, uDim: { value: 1 }, uTime: { value: 0 } }, side: THREE.DoubleSide,
      vertexShader: 'attribute vec3 deep; uniform float uDeep; varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(mix(position, deep, uDeep), 1.0); }',
      // enyhe élesítés (a kép a teremben nagyobb a saját méreténél), és lassan mozgó fény, amikor megnyílik
      fragmentShader: `uniform sampler2D t; uniform float uDim, uDeep, uTime; varying vec2 vUv;
        void main() { vec2 p = vec2(${(1 / 1672).toFixed(7)}, ${(1 / 941).toFixed(7)}); vec3 c = texture2D(t, vUv).rgb;
          vec3 n = (texture2D(t, vUv + vec2(p.x, 0.0)).rgb + texture2D(t, vUv - vec2(p.x, 0.0)).rgb + texture2D(t, vUv + vec2(0.0, p.y)).rgb + texture2D(t, vUv - vec2(0.0, p.y)).rgb) * 0.25;
          c = max(c + (c - n) * 0.45, 0.0);
          c *= 1.0 + uDeep * 0.07 * sin(vUv.x * 5.0 - uTime * 0.5) * sin(vUv.y * 3.0 + uTime * 0.31);
          gl_FragColor = vec4(c * uDim, 1.0);
          #include <colorspace_fragment>
        }` });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; return mesh;
  }
  function open(i) {
    if (scenes.has(i) || i < 0 || i >= rooms.length) return scenes.get(i);
    const def = ROOMS[rooms[i].id]; const gal = buildGallery(def.style); const scene = new THREE.Scene();
    scene.background = new THREE.Color(gal.style.air); scene.fog = new THREE.Fog(gal.style.air, 7, 17); scene.add(gal.root, gal.lights);
    const e = { scene, gal, box: def.box, s: 1 / nearest(def.box), room: null, tex: null, ready: false };
    scenes.set(i, e);
    loader.load(rooms[i].img, (tex) => {
      if (dead || scenes.get(i) !== e) { tex.dispose(); return; }
      tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; e.tex = tex; e.room = roomMesh(tex, def.box); scene.add(e.room);
      // a kép tükre a padlóban
      e.refl = new THREE.Mesh(new THREE.PlaneGeometry(ASPECT, 1).scale(1, -1, 1).translate(0, 2 * FLOOR, 0.001), new THREE.MeshBasicMaterial({ map: tex, color: 0x777777, side: THREE.DoubleSide, fog: false })); scene.add(e.refl);
      renderer.initTexture(tex); e.ready = true;
    }, undefined, () => { e.ready = true; onError?.(rooms[i]); });
    renderer.compile(scene, cam);
    return e;
  }
  function close(i) {
    const e = scenes.get(i); if (!e) return; scenes.delete(i); e.gal.dispose(); e.tex?.dispose();
    for (const m of [e.room, e.refl]) if (m) { m.geometry.dispose(); m.material.dispose(); }
  }

  // ---------- kamera ----------
  // a látómező „ablaka”: f távolságban hw × hh félméretű, középpontja (ox, oy) a szemhez képest
  function aim(x, y, z, hh, ox, oy) {
    const n = 0.02; const k = n / FOCAL; const hw = hh * view.W / view.H;
    cam.position.set(x, y, z); cam.rotation.set(0, 0, 0); cam.updateMatrixWorld();
    cam.projectionMatrix.makePerspective((ox - hw) * k, (ox + hw) * k, (oy + hh) * k, (oy - hh) * k, n, 60, cam.coordinateSystem);
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  }
  const cover = () => { const a = view.W / view.H; return a > ASPECT ? ASPECT / 2 / a : 0.5; };
  // A csarnokban (part 'csarnok') u: út a képig; a teremben d: a hátsó falig megtett út hányada.
  function pose(e, part, u, time) {
    const calm = !!e.gal.style.quiet; const h1 = cover();
    const px = reduced ? 0 : pointer.sx; const py = reduced ? 0 : pointer.sy;
    let deep; let x; let y; let z; let hh; let ox; let oy;
    if (part === 'csarnok') {
      const k = smooth(u) * 0.55 + u * u * u * 0.45;
      z = FOCAL + (START - FOCAL) * (1 - k);
      const low = calm ? 0 : sstep(0, 0.3, u) * (1 - sstep(0.42, 0.86, u));
      const free = (1 - k) * (1 - k);
      x = lerp(0, EYE.x, k) + (px * 0.5 + Math.sin(time * 0.2) * 0.05) * free; y = lerp(-0.12, EYE.y, k) - low * 0.6 - py * 0.16 * free;
      hh = lerp(Math.max(0.62, view.W < view.H ? 0.8 : 0), h1, sstep(0.25, 1, u)); ox = -EYE.x * k - px * 0.5 * free * FOCAL / z * 0.8; oy = lerp(-0.07, -EYE.y, sstep(0.1, 1, u)) + low * 0.13;
      deep = sstep(0.72, 1, u);
    } else {
      const back = FOCAL * e.s; const d = part === 'terem' ? 0.24 * (0.35 * u + 0.65 * sstep(0, 0.8, u)) : 0.24 + 0.5 * u * u + 0.05 * u;
      const cx = ((e.box[0] + e.box[2]) / 200 - 0.5) * ASPECT * e.s; const cy = (0.5 - 0.28) * e.s;
      const g = part === 'terem' ? 0 : smooth(u) * 0.5;
      x = lerp(EYE.x, cx, g) + px * 0.12; y = lerp(EYE.y, cy, g * 0.7) - py * 0.07; z = FOCAL - back * d; deep = 1; hh = h1;
      // álló képernyőn a kép közepe látszik: séta közben a tekintet balra, majd jobbra fordul
      const spare = Math.max(0, ASPECT / 2 - h1 * view.W / view.H);
      const look = part === 'terem' ? (sstep(0.06, 0.3, u) - 2 * sstep(0.42, 0.68, u) + sstep(0.8, 1, u)) : 0;
      ox = -EYE.x - look * spare * 0.8 - px * 0.05; oy = -EYE.y;
    }
    aim(x, y, z, hh, ox, oy);
    const hall = z > 0.02; e.gal.root.visible = hall; if (e.refl) e.refl.visible = hall && deep < 0.98;
    if (e.room) { e.room.material.uniforms.uDeep.value = deep; e.room.material.uniforms.uTime.value = reduced ? 0 : time; }
    if (!reduced) { e.gal.dust.position.y = Math.sin(time * 0.13) * 0.1; e.gal.dust.position.x = Math.sin(time * 0.09) * 0.12; }
  }

  // ---------- átkelés: az új csarnok szakadozott, izzó szélű foltokban nyílik meg ----------
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, toneMapped: false,
    uniforms: { t: { value: null }, uOpen: { value: 0 }, uAsp: { value: 1 }, uEdge: { value: new THREE.Color() }, uPlain: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `uniform sampler2D t; uniform float uOpen, uAsp, uPlain; uniform vec3 uEdge; varying vec2 vUv;
      float h(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      void main() { vec3 c = texture2D(t, vUv).rgb;
        if (uPlain > 0.5) { gl_FragColor = vec4(c, uOpen); return; }
        vec2 m = (vUv - vec2(0.5, 0.55)) * vec2(uAsp, 1.0); float cloud = n(m * 4.0 + 7.0) * 0.55 + n(m * 10.0) * 0.28 + n(m * 26.0) * 0.17;
        float e = length(m) / length(vec2(uAsp, 1.0) * 0.55) + (cloud - 0.5) * 0.7 - mix(-0.4, 1.5, uOpen);
        float a = 1.0 - smoothstep(0.0, 0.012, e); float rim = exp(-max(e, 0.0) / 0.035) * (1.0 - a);
        gl_FragColor = vec4(mix(uEdge, c, a), clamp(a + rim * 0.9, 0.0, 1.0)); }` }));
  quad.frustumCulled = false; const over = new THREE.Scene(); over.add(quad); const flat = new THREE.Camera();
  const draw = (e, part, u, time) => { pose(e, part, u, time); renderer.clear(); renderer.render(e.scene, cam); };

  let state = null;
  function render(t, time, dt) {
    const w = where(t, rooms.length); const k = 1 - Math.exp(-dt * 3); pointer.sx += (pointer.x - pointer.sx) * k; pointer.sy += (pointer.y - pointer.sy) * k;
    for (const i of [...scenes.keys()]) if (Math.abs(i - w.i) > 1) close(i);
    const e = open(w.i); if (w.part !== 'csarnok' || w.u > 0.3) open(w.i + 1);
    const next = w.part === 'atkeles' && w.i + 1 < rooms.length ? scenes.get(w.i + 1) : null; const o = w.part === 'atkeles' ? sstep(0.3, 1, w.u) : 0;
    if (next && o > 0) {
      draw(next, 'csarnok', 0, time); renderer.copyFramebufferToTexture(snap);
      draw(e, w.part, w.u, time);
      const q = quad.material.uniforms; q.t.value = snap; q.uOpen.value = o; q.uAsp.value = view.W / view.H; const quiet = next.gal.style.quiet || e.gal.style.quiet; q.uEdge.value.set(quiet ? 0x3a4048 : 0xffb765).convertLinearToSRGB(); q.uPlain.value = reduced || quiet ? 1 : 0;
      renderer.render(over, flat);
    } else draw(e, w.part, w.u, time);
    state = { ...w, e, open: o, ready: e.ready, last: w.i === rooms.length - 1 };
    return state;
  }

  // a teremkép egy pontja (százalékban) hol látszik most a képernyőn
  const v3 = new THREE.Vector3();
  function pin(u, v) {
    const e = state?.e; if (!e) return null; const q = e.s * depthAt(e.box, u, v);
    v3.set(EYE.x + ((u - 0.5) * ASPECT - EYE.x) * q, EYE.y + (0.5 - v - EYE.y) * q, EYE.z - EYE.z * q);
    if (v3.z > cam.position.z - 0.15) return null;
    v3.project(cam); return [(v3.x + 1) / 2 * view.W, (1 - v3.y) / 2 * view.H];
  }
  function resize() {
    view.W = canvas.clientWidth || 1; view.H = canvas.clientHeight || 1; renderer.setPixelRatio(ratio); renderer.setSize(view.W, view.H, false); renderer.getDrawingBufferSize(size);
    snap?.dispose(); snap = new THREE.FramebufferTexture(size.x, size.y); snap.minFilter = snap.magFilter = THREE.LinearFilter;
  }
  resize();
  return {
    render, pin, resize, pointer, open, total: total(rooms.length),
    slower() { if (ratio <= 0.7) return false; ratio = Math.max(0.7, ratio * 0.8); resize(); return true; }, // gyengébb gépen kevesebb képpont
    dispose() { dead = true; [...scenes.keys()].forEach(close); snap?.dispose(); quad.geometry.dispose(); quad.material.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
  };
}

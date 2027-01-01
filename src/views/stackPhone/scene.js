// Phones modelled in code. The main one turns its screen over tile by tile; the others fly out from behind it.
import * as THREE from 'three';
import { createStage, scrollProgress } from '@/lib/stage';
import portrait3x4 from '@/assets/Portfolio/picture.png';
import { chapters, pose, visibility } from './story';
import { NEWS_URL, SCREEN, drawScreen, hitTest, icons, setNews, views } from './screens';

const W = 2.9;
const H = 6;
const FLIP_SECONDS = 1.15;

function outline(w, h, r, path = new THREE.Shape()) {
  const x = w / 2;
  const y = h / 2;
  const k = r * 0.38; // control-point inset: a softer corner than a plain arc
  path.moveTo(-x + r, -y);
  path.lineTo(x - r, -y);
  path.bezierCurveTo(x - k, -y, x, -y + k, x, -y + r);
  path.lineTo(x, y - r);
  path.bezierCurveTo(x, y - k, x - k, y, x - r, y);
  path.lineTo(-x + r, y);
  path.bezierCurveTo(-x + k, y, -x, y - k, -x, y - r);
  path.lineTo(-x, -y + r);
  path.bezierCurveTo(-x, -y + k, -x + k, -y, -x + r, -y);
  return path;
}

// A rounded plate with overall size w × h × (depth + 2 × edge), centred.
function plate(w, h, r, depth, edge, material) {
  const geometry = new THREE.ExtrudeGeometry(outline(w - 2 * edge, h - 2 * edge, r), {
    depth, bevelThickness: edge, bevelSize: edge, bevelSegments: 8, curveSegments: 32,
  });
  geometry.translate(0, 0, -depth / 2);
  return new THREE.Mesh(geometry, material);
}

const disc = (radius, depth, material) => {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, depth, 48), material);
  mesh.rotation.x = Math.PI / 2;
  return mesh;
};

// Everything but the screen. Built once; every phone is a clone that shares its geometry and materials.
function buildBody() {
  const titanium = new THREE.MeshPhysicalMaterial({ color: 0xcfc9c3, metalness: 1, roughness: 0.26, clearcoat: 0.4 });
  const black = new THREE.MeshPhysicalMaterial({ color: 0x030304, roughness: 0.12, clearcoat: 1 });
  const backGlass = new THREE.MeshPhysicalMaterial({ color: 0x1c1c1f, roughness: 0.4, metalness: 0.5, clearcoat: 0.7 });
  const lens = new THREE.MeshPhysicalMaterial({ color: 0x05070f, roughness: 0.02, metalness: 0.9, clearcoat: 1, iridescence: 1 });
  // Only the reflections of a sheet of glass: black and additive.
  const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x000000, roughness: 0.05, envMapIntensity: 0.18,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  });

  const body = new THREE.Group();
  const add = (mesh, x = 0, y = 0, z = 0) => {
    mesh.position.set(x, y, z);
    body.add(mesh);
    return mesh;
  };
  add(plate(W, H, 0.46, 0.18, 0.07, titanium));
  add(plate(W - 0.07, H - 0.07, 0.44, 0.012, 0.006, black), 0, 0, 0.158);
  add(plate(W - 0.07, H - 0.07, 0.44, 0.012, 0.006, backGlass), 0, 0, -0.158);
  const glass = add(new THREE.Mesh(new THREE.ShapeGeometry(outline(W - 0.08, H - 0.08, 0.44), 32), glassMaterial), 0, 0, 0.176);
  glass.raycast = () => {};
  add(disc(0.045, 0.006, lens), 0.26, H / 2 - 0.23, 0.178);
  for (const [x, y, length] of [[-1, 1.75, 0.22], [-1, 1.2, 0.5], [-1, 0.6, 0.5], [1, 0.95, 0.8]]) {
    add(new THREE.Mesh(new THREE.CapsuleGeometry(0.045, length, 8, 16), titanium), x * (W / 2), y, 0);
  }
  add(plate(1.45, 1.45, 0.36, 0.05, 0.025, backGlass), 0.6, 2.15, -0.21);
  for (const [x, y] of [[0.94, 2.49], [0.94, 1.81], [0.27, 2.15]]) {
    add(disc(0.29, 0.09, titanium), x, y, -0.29);
    add(disc(0.23, 0.02, black), x, y, -0.34);
    add(disc(0.13, 0.02, lens), x, y, -0.355);
  }
  return { body, glassMaterial };
}

// The screen in small tiles. As `uT` goes 0 → 1 a wave crosses it: each tile lifts, turns
// edge-on, and comes back showing the next picture.
function flipScreen(before, after) {
  const columns = 12;
  const rows = 26;
  const geometry = new THREE.PlaneGeometry(W - 0.18, H - 0.18, columns, rows).toNonIndexed();
  const position = geometry.attributes.position;
  const tile = new Float32Array(position.count * 3); // centre x, centre y, start delay
  for (let i = 0; i < position.count; i += 6) {
    let x = 0;
    let y = 0;
    for (let v = i; v < i + 6; v++) {
      x += position.getX(v) / 6;
      y += position.getY(v) / 6;
    }
    const delay = (x / W + 0.5) * 0.45 + (0.5 - y / H) * 0.55; // top left first
    for (let v = i; v < i + 6; v++) tile.set([x, y, delay], v * 3);
  }
  geometry.setAttribute('tile', new THREE.BufferAttribute(tile, 3));
  const material = new THREE.ShaderMaterial({
    uniforms: { before: { value: before }, after: { value: after }, uT: { value: 1 } },
    transparent: true,
    vertexShader: `
      attribute vec3 tile;
      uniform float uT;
      varying vec2 vUv;
      varying float vLocal;
      void main() {
        vUv = uv;
        float local = clamp(uT * 2.8 - tile.z * 1.8, 0.0, 1.0); // a narrow band turns at a time
        local = local * local * (3.0 - 2.0 * local);
        vLocal = local;
        float angle = (local < 0.5 ? local : local - 1.0) * 3.14159;
        float lift = sin(local * 3.14159);
        vec3 p = position - vec3(tile.xy, 0.0);
        p.xz = vec2(p.x * cos(angle), p.x * sin(angle));
        p += vec3(tile.xy * (1.0 + lift * 0.09), lift * 0.7);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: `
      uniform sampler2D before;
      uniform sampler2D after;
      varying vec2 vUv;
      varying float vLocal;
      void main() {
        vec4 c = vLocal < 0.5 ? texture2D(before, vUv, -0.75) : texture2D(after, vUv, -0.75);
        if (c.a < 0.5) discard;
        float edge = sin(vLocal * 3.14159);
        gl_FragColor = vec4(c.rgb * (1.0 - edge * 0.45) + vec3(0.12) * pow(edge, 6.0), c.a);
        #include <colorspace_fragment>
      }`,
  });
  material.side = THREE.DoubleSide;
  return new THREE.Mesh(geometry, material);
}

// A few soft boxes baked into an environment map, so metal and glass have something to reflect.
function lightRoom(renderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color(0x0a0a0b);
  const panel = (colour, strength, w, h, x, y, z) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(colour).multiplyScalar(strength), side: THREE.DoubleSide }),
    );
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };
  panel(0xffffff, 5, 8, 4, -6, 7, 6);
  panel(0xffffff, 9, 1.4, 12, -8, 0, 3);
  panel(0xffffff, 3, 1, 12, 7, 0, 6);
  panel(0xff1a24, 4, 2, 9, 8, -1, -3);
  panel(0xcfd8ff, 3, 10, 1, 0, 6, -8);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const texture = pmrem.fromScene(room, 0.03).texture;
  pmrem.dispose();
  return texture;
}

const canvas2d = (scale = 1) => {
  const canvas = document.createElement('canvas');
  canvas.width = SCREEN.w * scale;
  canvas.height = SCREEN.h * scale;
  return canvas;
};

const texture = (canvas) => {
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 16;
  return map;
};

function paint(canvas, view, options) {
  const c = canvas.getContext('2d');
  const scale = canvas.width / SCREEN.w;
  c.setTransform(scale, 0, 0, scale, 0, 0);
  c.clearRect(0, 0, SCREEN.w, SCREEN.h);
  c.save();
  c.beginPath();
  c.roundRect(0, 0, SCREEN.w, SCREEN.h, 130);
  c.clip();
  drawScreen(c, view, options);
  c.restore();
}

/** The live screen: taps zoom apps out of their icons; chapters flip it over. */
function createDisplay(photo) {
  const shown = canvas2d();
  const previous = canvas2d();
  const scratch = canvas2d();
  const map = texture(shown);
  const previousMap = texture(previous);
  const clock = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

  let view = 'home';
  let from = 'home';
  let t = 1;
  let flip = false;
  let pressed = null;
  let drawn = '';

  return {
    map,
    previousMap,
    get view() { return view; },
    get progress() { return flip ? t : 1; },
    redraw() { drawn = ''; },
    open(next, flipping = false) {
      if (next === view) return;
      from = view;
      view = next;
      t = 0;
      flip = flipping;
      if (flip) {
        paint(previous, from, { time: clock(), photo });
        previousMap.needsUpdate = true;
      }
    },
    press(target) { pressed = target; },
    update(dt) {
      const time = clock();
      t = Math.min(1, t + dt / (flip ? FLIP_SECONDS : 0.4));
      const zooming = !flip && t < 1;
      const state = `${view} ${zooming ? t : 1} ${time} ${pressed?.label}`;
      if (state === drawn) return;
      drawn = state;

      if (!zooming) {
        paint(shown, view, { time, pressed, photo });
      } else {
        const closing = view === 'home';
        const eased = 1 - (1 - t) ** 4;
        const grow = closing ? 1 - eased : eased; // 0 = at its icon, 1 = full screen
        const top = closing ? from : view;
        paint(shown, closing ? 'home' : from, { time, photo });
        paint(scratch, top, { time, photo });
        const icon = icons.find((i) => i.app === top) ?? icons[0];
        const mix = (a, b) => a + (b - a) * grow;
        const [x, y, w, h] = [mix(icon.x, 0), mix(icon.y, 0), mix(icon.w, SCREEN.w), mix(icon.h, SCREEN.h)];
        const out = shown.getContext('2d');
        out.save();
        out.beginPath();
        out.roundRect(x, y, w, h, mix(36, 130));
        out.clip();
        out.globalAlpha = Math.min(1, grow * 4);
        out.drawImage(scratch, x, y, w, h);
        out.restore();
      }
      map.needsUpdate = true;
    },
  };
}

// Side positions, relative to the main phone. The last chapter curves them all into a gallery behind it.
function place(index, count, upright) {
  if (index < 0) return { x: 0, y: 0, z: -1.2, ry: Math.PI * 0.6, s: 0.01, dim: 1 };
  if (count > 2) {
    const side = index % 2 ? 1 : -1;
    if (upright) {
      return { x: side * 2.1, y: 3.6 - Math.floor(index / 2) * 2.4, z: -6, ry: -side * 0.35, s: 0.45, dim: 0.45 };
    }
    // Two tiers, two columns each side, curving towards the middle. Nothing hides behind the main phone.
    const outer = index % 4 > 1;
    const top = index < 4;
    return {
      x: side * (outer ? 4.25 : 2.4) + 0.1,
      y: (top ? 1.75 : -1.75) + (outer ? -0.3 : 0.3),
      z: outer ? -2 : -3,
      ry: -side * (outer ? 0.45 : 0.25),
      s: 0.52,
      dim: 0.8,
    };
  }
  const side = index === 0 ? -1 : 1;
  return upright
    ? { x: side * 1.8, y: 0.5, z: -2.6, ry: -side * 0.55, s: 0.78, dim: 0.8 }
    : { x: side * 3.05 + 0.25, y: side * 0.35, z: -1.8, ry: -side * 0.5, s: 0.82, dim: 0.85 };
}

// A spring with a little overshoot, stable at any frame rate.
function spring(state, key, target, dt) {
  const speed = `${key}V`;
  state[speed] = (state[speed] ?? 0) + ((target - state[key]) * 55 - (state[speed] ?? 0) * 11.5) * dt;
  state[key] += state[speed] * dt;
}

/** `texts` are the chapter elements, in the order of `chapters`. Returns { stop }. */
export async function createPhoneScene({ canvas, section, texts, onChapter }) {
  const photo = new Image();
  photo.src = portrait3x4;
  await photo.decode().catch(() => {});
  const picture = photo.naturalWidth ? photo : null;

  const display = createDisplay(picture);
  display.update(0);
  const { body, glassMaterial } = buildBody();

  const phone = new THREE.Group();
  const screen = flipScreen(display.previousMap, display.map);
  screen.position.z = 0.1735;
  phone.add(body, screen);

  const plane = new THREE.PlaneGeometry(W - 0.18, H - 0.18);
  const others = views.filter((view) => view !== 'home').map((name, i) => {
    const face = canvas2d(innerWidth < 768 ? 0.5 : 1); // side phones are tiny on a narrow screen
    paint(face, name, { time: '9:41', photo: picture });
    const material = new THREE.MeshBasicMaterial({ map: texture(face), transparent: true, toneMapped: false });
    // Sample one mip level sharper, so small text stays readable.
    material.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', 'diffuseColor *= texture2D(map, vMapUv, -0.75);');
    };
    const front = new THREE.Mesh(plane, material);
    front.position.z = 0.1735;
    const group = new THREE.Group();
    group.add(body.clone(), front);
    group.userData.app = name;
    group.visible = false;
    return { group, material, order: i, now: { ...place(-1) } };
  });

  const rig = new THREE.Group();
  rig.add(phone, ...others.map((o) => o.group));

  // Headlines arrive after the scene is up; until then the news screen shows its skeleton.
  fetch(NEWS_URL)
    .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`News: ${response.status}`))))
    .then(({ articles }) => {
      setNews(articles);
      const { material } = others.find((o) => o.group.userData.app === 'news');
      paint(material.map.image, 'news', { time: '9:41' });
      material.map.needsUpdate = true;
      display.redraw();
    })
    .catch(() => {});

  const scroll = scrollProgress(section, 5);
  let upright = false;
  let camera3d = null;
  let chapter = 0;
  let since = 0;

  // Drag spins the phone; a short press without movement is a tap.
  const spin = { x: 0, y: 0, vx: 0, vy: 0 };
  let drag = null;
  let idle = 0;
  const ray = new THREE.Raycaster();
  const point = new THREE.Vector2();

  // The screen target under the pointer, or null.
  function targetAt(event) {
    const rect = canvas.getBoundingClientRect();
    point.set(((event.clientX - rect.left) / rect.width) * 2 - 1, 1 - ((event.clientY - rect.top) / rect.height) * 2);
    ray.setFromCamera(point, camera3d);
    const [hit] = ray.intersectObjects([phone, ...others.map((o) => o.group).filter((g) => g.visible)], true);
    if (!hit) return null;
    if (hit.object === screen) return hitTest(display.view, hit.uv.x * SCREEN.w, (1 - hit.uv.y) * SCREEN.h);
    const app = hit.object.parent?.userData.app ?? hit.object.parent?.parent?.userData.app;
    return app ? { app } : null;
  }

  function down(event) {
    if (!event.isPrimary || event.button > 0) return;
    const target = targetAt(event);
    drag = { x: event.clientX, y: event.clientY, moved: 0, target };
    display.press(target);
    spin.vx = spin.vy = 0;
    canvas.setPointerCapture(event.pointerId);
  }
  function move(event) {
    if (!drag) {
      canvas.style.cursor = targetAt(event) ? 'pointer' : 'grab';
      return;
    }
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    drag.x = event.clientX;
    drag.y = event.clientY;
    drag.moved += Math.hypot(dx, dy);
    if (drag.moved < 8) return;
    display.press(null);
    canvas.style.cursor = 'grabbing';
    spin.vy = dx * 0.008;
    spin.vx = dy * 0.004;
    spin.y += spin.vy;
    spin.x += spin.vx;
    idle = 0;
  }
  function up(event) {
    if (!drag) return;
    const { target, moved } = drag;
    drag = null;
    display.press(null);
    if (event.type !== 'pointerup' || moved >= 8 || !target) return;
    if (target.link) document.getElementById(target.link)?.scrollIntoView({ behavior: 'smooth' });
    else display.open(target.app);
  }
  const events = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up };
  for (const [name, handler] of Object.entries(events)) canvas.addEventListener(name, handler);

  const stage = await createStage(THREE, {
    canvas,
    fov: 26,
    // Never trade sharpness for speed: the screens are mostly small text.
    maxRatio: 2,
    minRatio: Math.min(2, Math.max(1.5, devicePixelRatio)),
    setup({ scene, camera, renderer }) {
      camera3d = camera;
      camera.position.z = 21.66; // 10 world units fill the height
      scene.environment = lightRoom(renderer);
      const key = new THREE.DirectionalLight(0xffffff, 1.4);
      key.position.set(-4, 6, 7);
      const rim = new THREE.DirectionalLight(0xff1a24, 1.8);
      rim.position.set(8, 2, -3);
      scene.add(key, rim, rig);
    },
    resize({ portrait }) {
      upright = portrait;
    },
    frame({ dt, time, pointer, camera }) {
      const p = scroll.update(dt);
      const { rise, turn, tilt, zoom } = pose(p);
      const viewWidth = 10 * camera.aspect;
      // The last chapter's text is the tallest, so a narrow screen shrinks and lifts the phone to clear it.
      const lift = upright ? Math.min(1, Math.max(0, (p - 0.81) / 0.12)) : 0;
      const size = (upright ? Math.min(0.85, viewWidth / 5.2) : Math.min(1.08, viewWidth / 14.5)) * zoom * (1 - 0.2 * lift);

      // Let go and it coasts, then settles back facing the visitor.
      if (!drag) {
        idle += dt;
        spin.y += spin.vy;
        spin.x += spin.vx;
        const decay = Math.exp(-dt * 5);
        spin.vx *= decay;
        spin.vy *= decay;
        if (idle > 2.5) {
          const back = 1 - Math.exp(-dt * 3);
          spin.y += (Math.round(spin.y / (Math.PI * 2)) * Math.PI * 2 - spin.y) * back;
          spin.x -= spin.x * back;
        }
      }
      spin.x = Math.max(-0.7, Math.min(0.7, spin.x));

      rig.scale.setScalar(size);
      rig.position.set(upright ? 0 : viewWidth * 0.17, (upright ? 1.35 + 0.9 * lift : 0) - (1 - rise) * 9, 0);
      rig.rotation.y = pointer.x * 0.07;
      rig.rotation.x = pointer.y * 0.04;
      phone.position.y = Math.sin(time * 0.9) * 0.07;
      phone.rotation.set(-0.04 + spin.x, turn + spin.y, tilt);

      let current = chapter;
      chapters.forEach((item, i) => {
        const seen = visibility(item.at, p) > 0.5;
        if (seen) current = i;
        texts[i].dataset.active = seen;
      });
      since += dt;
      if (current !== chapter) {
        chapter = current;
        since = 0;
        display.open(chapters[current].app, true);
        onChapter(current);
      }
      display.update(dt);
      screen.material.uniforms.uT.value = display.progress;
      glassMaterial.envMapIntensity = 0.18;

      const { side } = chapters[chapter];
      for (const other of others) {
        const index = side.indexOf(other.group.userData.app);
        const to = place(index, side.length, upright);
        // One after another, not all at once.
        if (index < 0 || since > 0.12 + index * 0.07) {
          for (const key of ['x', 'y', 'z', 'ry', 's', 'dim']) spring(other.now, key, to[key], dt);
        }
        const { x, y, z, ry, s, dim } = other.now;
        other.group.visible = s > 0.05;
        other.group.position.set(x, y + Math.sin(time * 0.7 + other.order * 1.7) * 0.08, z);
        other.group.rotation.y = ry;
        other.group.scale.setScalar(Math.max(0.01, s));
        other.material.color.setScalar(Math.min(1, dim));
      }
    },
  });

  const unlisten = () => {
    for (const [name, handler] of Object.entries(events)) canvas.removeEventListener(name, handler);
  };
  if (!stage) {
    unlisten();
    return null;
  }
  return {
    stop() {
      unlisten();
      stage.stop();
      stage.scene.environment?.dispose();
      display.previousMap.dispose();
      display.map.dispose();
      rig.traverse((node) => {
        node.geometry?.dispose();
        node.material?.map?.dispose();
        node.material?.dispose();
      });
    },
  };
}

/* ═══════════════════════════════════════════════════════════
   SHOCK & SKANDAL — wirtualny butik 3D
   Three.js (scena, wieszaki, kamera) + GSAP ScrollTrigger (scroll)
   ─────────────────────────────────────────────────────────══ */
import * as THREE from "three";

const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
gsap.registerPlugin(ScrollTrigger);

const PRODUCTS = window.SHOCK_PRODUCTS;
const N = PRODUCTS.length;
const IS_TOUCH = window.matchMedia("(pointer: coarse)").matches;

/* ───────────────────────── renderer / scena ──────── */
const canvas = document.getElementById("scene");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0b0d);
scene.fog = new THREE.FogExp2(0x0b0b0d, 0.052);

const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 120);
camera.position.set(0, 1.35, 6);

/* ───────────────────────── światła ───────────────── */
scene.add(new THREE.AmbientLight(0xfff1e0, 0.5));
const key = new THREE.DirectionalLight(0xffe6c4, 1.1);
key.position.set(2, 6, 3);
scene.add(key);

/* ───────────────────────── tekstury ──────────────── */
const manager = new THREE.LoadingManager();
const loader = new THREE.TextureLoader(manager);
loader.setCrossOrigin("anonymous");
PRODUCTS.forEach((p) => {
  p.tex = loader.load(p.img);
  p.tex.colorSpace = THREE.SRGBColorSpace;
});

/* ───────────────────────── korytarz butika ──────── */
const SPACING = 5.2;          // odległość między wieszakami (w głąb)
const END_Z = -4 - (N - 1) * SPACING - 4;

const matte = (color, rough = 0.9, metal = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });

/* podłoga z lekkim połyskiem */
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(60, 400),
  new THREE.MeshStandardMaterial({ color: 0x131215, roughness: 0.32, metalness: 0.55 })
);
floor.rotation.x = -Math.PI / 2;
floor.position.set(0, -0.02, -140);
scene.add(floor);

/* sufit */
const ceil = new THREE.Mesh(new THREE.PlaneGeometry(60, 400), matte(0x0d0c0f));
ceil.rotation.x = Math.PI / 2;
ceil.position.set(0, 5.4, -140);
scene.add(ceil);

/* listwy świetlne nad wieszakami */
const stripGeo = new THREE.BoxGeometry(0.18, 0.04, 3.4);
const stripMat = new THREE.MeshBasicMaterial({ color: 0xffd9a8 });
const strips = new THREE.InstancedMesh(stripGeo, stripMat, N);
const dummy = new THREE.Object3D();
for (let i = 0; i < N; i++) {
  dummy.position.set(0, 5.1, -4 - i * SPACING);
  dummy.updateMatrix();
  strips.setMatrixAt(i, dummy.matrix);
}
scene.add(strips);

/* pionowe świetlne linie po bokach */
const sideGeo = new THREE.BoxGeometry(0.03, 4.6, 0.03);
const sideMat = new THREE.MeshBasicMaterial({ color: 0xd9b08c });
for (let i = 0; i < 26; i++) {
  const x = i % 2 === 0 ? -3.4 : 3.4;
  const z = -i * 4.4 - 2;
  const bar = new THREE.Mesh(sideGeo, sideMat);
  bar.position.set(x, 2.4, z);
  scene.add(bar);
}

/* punktowe światełka przy każdym wieszaku */
for (let i = 0; i < N; i++) {
  const pl = new THREE.PointLight(0xffdcae, 12, 9, 2);
  pl.position.set(0, 4.6, -4 - i * SPACING + 1.2);
  scene.add(pl);
}

/* kurz w powietrzu */
{
  const cnt = 420;
  const pos = new Float32Array(cnt * 3);
  for (let i = 0; i < cnt; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 10;
    pos[i * 3 + 1] = Math.random() * 4.4;
    pos[i * 3 + 2] = 4 - Math.random() * (N * SPACING + 20);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(
    g,
    new THREE.PointsMaterial({ color: 0xd9b08c, size: 0.02, transparent: true, opacity: 0.5, depthWrite: false })
  );
  scene.add(dust);
}

/* ───────────────────────── wieszaki z produktami ── */
const goldMetal = new THREE.MeshStandardMaterial({ color: 0xcfa678, roughness: 0.25, metalness: 0.9 });

function makeHanger() {
  const g = new THREE.Group();
  // haczyk
  const hook = new THREE.Mesh(
    new THREE.TorusGeometry(0.09, 0.014, 10, 24, Math.PI * 1.45),
    goldMetal
  );
  hook.position.y = 0.32;
  hook.rotation.z = Math.PI;
  g.add(hook);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.16, 8), goldMetal);
  neck.position.y = 0.18;
  g.add(neck);
  // ramiona
  for (const s of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.62, 8), goldMetal);
    arm.position.set(s * 0.27, 0.04, 0);
    arm.rotation.z = s * 0.42;
    g.add(arm);
  }
  // poprzeczka
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.94, 8), goldMetal);
  bar.rotation.z = Math.PI / 2;
  bar.position.y = 0.1;
  g.add(bar);
  return g;
}

const CARD_W = 1.5, CARD_H = 1.9;
const cards = [];
const hangers = [];

PRODUCTS.forEach((p, i) => {
  const side = i % 2 === 0 ? -1 : 1;           // na przemian lewo / prawo
  const group = new THREE.Group();
  group.position.set(side * 2.15, 2.35, -4 - i * SPACING);
  group.rotation.y = -side * 0.5;              // zwrócone ku centrum

  // rama obrazu (karta produktu)
  const tex = p.tex;
  const cardMat = new THREE.MeshStandardMaterial({
    map: tex, roughness: 0.55, metalness: 0.05,
    emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.14
  });
  const card = new THREE.Mesh(new THREE.BoxGeometry(CARD_W, CARD_H, 0.05), cardMat);
  card.position.y = -0.95;
  card.userData.idx = i;
  group.add(card);

  // ramka
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(CARD_W + 0.07, CARD_H + 0.07, 0.03),
    matte(0x1c1a1e, 0.5, 0.4)
  );
  frame.position.set(0, -0.95, -0.02);
  group.add(frame);

  // wieszak nad kartą
  const hanger = makeHanger();
  hanger.position.y = 0.03;
  group.add(hanger);

  // etykieta z ceną (sprite)
  const cv = document.createElement("canvas");
  cv.width = 512; cv.height = 160;
  const ctx = cv.getContext("2d");
  ctx.fillStyle = "rgba(15,14,17,0.92)";
  ctx.roundRect ? ctx.roundRect(0, 0, 512, 160, 26) : ctx.rect(0, 0, 512, 160);
  ctx.fill();
  ctx.strokeStyle = "#d9b08c"; ctx.lineWidth = 4;
  ctx.roundRect ? ctx.roundRect(3, 3, 506, 154, 24) : ctx.strokeRect(3, 3, 506, 154);
  ctx.stroke();
  ctx.fillStyle = "#f0d3ae";
  ctx.font = "600 74px 'Space Grotesk', sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(p.price, 256, 84);
  const lblTex = new THREE.CanvasTexture(cv);
  lblTex.colorSpace = THREE.SRGBColorSpace;
  const lbl = new THREE.Mesh(
    new THREE.PlaneGeometry(0.9, 0.28),
    new THREE.MeshBasicMaterial({ map: lblTex, transparent: true })
  );
  lbl.position.set(0, -2.12, 0.04);
  group.add(lbl);

  scene.add(group);
  cards.push(card);
  hangers.push({ group, phase: i * 1.7, lbl });
});

/* ───────────────────────── kamera + scroll ──────── */
const camState = { z: 6, x: 0, y: 1.35 };
const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
const rail = document.querySelector(".rail");
const railFill = document.querySelector(".rail-fill");
const railNow = document.getElementById("railNow");
document.getElementById("railAll").textContent = String(N).padStart(2, "0");

gsap.to(camState, {
  z: END_Z, ease: "none",
  scrollTrigger: {
    trigger: "#galSpace",
    start: "top top",
    end: "bottom bottom",
    scrub: 0.6,
    onUpdate(self) {
      const prog = self.progress;
      railFill.style.height = (prog * 100).toFixed(1) + "%";
      railNow.textContent = String(Math.min(N, 1 + Math.floor(prog * N + 0.0001))).padStart(2, "0");
    },
    onToggle(self) { rail.classList.toggle("on", self.isActive); }
  }
});

/* hero znika przy wejściu do galerii */
gsap.to(".hero", {
  opacity: 0, y: -90, ease: "none",
  scrollTrigger: { trigger: "#galSpace", start: "top top", end: "22% top", scrub: true }
});

/* ───────────────────────── hover / raycast ──────── */
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2(-10, -10);
const peek = document.getElementById("peek");
const peekTag = document.getElementById("peekTag");
const peekName = document.getElementById("peekName");
const peekPrice = document.getElementById("peekPrice");
const peekDesc = document.getElementById("peekDesc");
const cursorEl = document.querySelector(".cursor");
let hovered = -1;
let downAt = 0;

window.addEventListener("pointermove", (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  mouse.tx = pointer.x;
  mouse.ty = pointer.y;
  cursorEl.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%,-50%)`;
});
window.addEventListener("pointerdown", () => { downAt = performance.now(); });

function setHover(idx) {
  if (idx === hovered) return;
  if (hovered >= 0) {
    const prev = cards[hovered];
    gsap.to(prev.scale, { x: 1, y: 1, z: 1, duration: 0.45, ease: "power3.out" });
    gsap.to(prev.position, { z: 0.0, duration: 0.45, ease: "power3.out" });
    gsap.to(hangers[hovered].group.rotation, { x: 0, duration: 0.5, ease: "power3.out" });
  }
  hovered = idx;
  if (idx >= 0) {
    const p = PRODUCTS[idx];
    const card = cards[idx];
    gsap.to(card.scale, { x: 1.16, y: 1.16, z: 1.16, duration: 0.5, ease: "back.out(1.6)" });
    gsap.to(card.position, { z: 0.3, duration: 0.5, ease: "power3.out" });
    gsap.to(hangers[idx].group.rotation, { x: 0.06, duration: 0.5, ease: "power3.out" });
    peekTag.textContent = p.tag;
    peekName.textContent = p.name;
    peekPrice.textContent = p.price;
    peekDesc.textContent = p.desc;
    peek.classList.add("on");
    cursorEl.classList.add("big");
  } else {
    peek.classList.remove("on");
    cursorEl.classList.remove("big");
  }
}

/* ───────────────────────── modal ────────────────── */
const modal = document.getElementById("modal");
const mImg = document.getElementById("mImg");
const mName = document.getElementById("mName");
const mPrice = document.getElementById("mPrice");
const mDesc = document.getElementById("mDesc");
const mSizes = document.getElementById("mSizes");
const mMat = document.getElementById("mMat");
const mLink = document.getElementById("mLink");

function openModal(i) {
  const p = PRODUCTS[i];
  mImg.src = p.img; mImg.alt = p.name;
  mName.textContent = p.name;
  mPrice.textContent = p.price;
  mDesc.textContent = p.desc;
  mSizes.textContent = p.sizes;
  mMat.textContent = p.mat;
  mLink.href = p.url;
  modal.classList.add("open");
  document.body.classList.add("no-scroll");
  gsap.fromTo(".modal-card", { y: 40, opacity: 0, scale: 0.96 }, { y: 0, opacity: 1, scale: 1, duration: 0.55, ease: "power3.out" });
  setHover(-1);
}
function closeModal() {
  modal.classList.remove("open");
  document.body.classList.remove("no-scroll");
}
modal.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", closeModal));
window.addEventListener("keydown", (e) => e.key === "Escape" && closeModal());

/* klik w produkt w 3D */
window.addEventListener("click", () => {
  if (performance.now() - downAt > 350) return;      // pomijamy drag/scroll
  if (hovered >= 0) openModal(hovered);
});
/* na dotyku: tap = raycast + modal */
if (IS_TOUCH) {
  window.addEventListener("touchend", (e) => {
    const t = e.changedTouches[0];
    pointer.x = (t.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(t.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(cards, false)[0];
    if (hit) openModal(hit.object.userData.idx);
  });
}

/* ───────────────────────── pętla renderowania ───── */
const clock = new THREE.Clock();
function tick() {
  const t = clock.getElapsedTime();

  // parallax myszy
  mouse.x += (mouse.tx - mouse.x) * 0.045;
  mouse.y += (mouse.ty - mouse.y) * 0.045;

  camera.position.z = camState.z;
  camera.position.x = camState.x + mouse.x * 0.45;
  camera.position.y = camState.y - mouse.y * 0.25;
  camera.lookAt(mouse.x * 0.6, 1.5 - mouse.y * 0.3, camera.position.z - 9);

  // kołysanie wieszaków
  hangers.forEach((h, i) => {
    h.group.rotation.z = Math.sin(t * 0.9 + h.phase) * 0.035;
    h.lbl.material.opacity = 0.85 + Math.sin(t * 1.3 + h.phase) * 0.15;
  });

  // hover raycast (desktop)
  if (!IS_TOUCH) {
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(cards, false)[0];
    setHover(hit ? hit.object.userData.idx : -1);
  }

  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}

/* ───────────────────────── resize ───────────────── */
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

/* ───────────────────────── preloader + intro ────── */
manager.onLoad = () => {
  document.getElementById("preloader").classList.add("done");
  tick();
  gsap.fromTo(
    ".hero-title .line",
    { y: "110%" },
    { y: "0%", duration: 1.1, stagger: 0.12, ease: "power4.out", delay: 0.15 }
  );
  gsap.fromTo(
    ".hero-kicker, .hero-sub, .hero-cue, .site-head, .ticker",
    { opacity: 0, y: 24 },
    { opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: "power3.out", delay: 0.4, clearProps: "opacity,transform" }
  );
};
/* fallback gdyby manager nie odpalił (cache) */
setTimeout(() => {
  if (!document.getElementById("preloader").classList.contains("done")) {
    document.getElementById("preloader").classList.add("done");
    tick();
  }
}, 6000);

/* ───────────────────────── sekcje: reveal ───────── */
gsap.utils.toArray(".reveal").forEach((el) => {
  gsap.fromTo(el,
    { opacity: 0, y: 46 },
    {
      opacity: 1, y: 0, duration: 0.9, ease: "power3.out",
      delay: parseFloat(getComputedStyle(el).getPropertyValue("--d")) || 0,
      scrollTrigger: { trigger: el, start: "top 88%" }
    }
  );
});
gsap.utils.toArray(".sec-head").forEach((el) => {
  gsap.fromTo(el,
    { opacity: 0, y: 60 },
    { opacity: 1, y: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 85%" } }
  );
});

/* aktywny link w nawigacji */
document.querySelectorAll('.nav-link').forEach((a) => {
  a.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach((x) => x.classList.remove("is-active"));
    a.classList.add("is-active");
  });
});

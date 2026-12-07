/* ═══════════════════════════════════════════════════════════
   SHOCK & SKANDAL — wirtualny butik 3D (wersja jasna)
   Poziome wieszaki po szerokości ekranu · hover = zdjęcie na modelce
   Three.js + GSAP ScrollTrigger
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
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf3f0ea);
scene.fog = new THREE.FogExp2(0xf3f0ea, 0.038);

const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 120);
camera.position.set(0, 1.6, 5.5);

/* ───────────────────────── światła ───────────────── */
scene.add(new THREE.AmbientLight(0xffffff, 0.9));
const key = new THREE.DirectionalLight(0xffffff, 1.5);
key.position.set(2, 7, 4);
scene.add(key);
const fill = new THREE.DirectionalLight(0xfff3e2, 0.5);
fill.position.set(-3, 4, 2);
scene.add(fill);

/* ───────────────────────── tekstury ──────────────── */
const manager = new THREE.LoadingManager();
const loader = new THREE.TextureLoader(manager);
loader.setCrossOrigin("anonymous");
PRODUCTS.forEach((p) => {
  p.tex = loader.load(p.img);                // produkt (rzeczywista forma)
  p.tex.colorSpace = THREE.SRGBColorSpace;
  p.texModel = loader.load(p.img2 || p.img); // zdjęcie na modelce
  p.texModel.colorSpace = THREE.SRGBColorSpace;
});

/* ───────────────────────── wnętrze butika ────────── */
const matte = (color, rough = 0.9, metal = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });

/* podłoga — jasna, delikatny połysk */
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(60, 400),
  new THREE.MeshStandardMaterial({ color: 0xe9e4db, roughness: 0.35, metalness: 0.15 })
);
floor.rotation.x = -Math.PI / 2;
floor.position.set(0, -0.02, -140);
scene.add(floor);

/* sufit */
const ceil = new THREE.Mesh(new THREE.PlaneGeometry(60, 400), matte(0xf7f5f0));
ceil.rotation.x = Math.PI / 2;
ceil.position.set(0, 5.6, -140);
scene.add(ceil);

/* ───────────────────────── wieszaki (3 rzędy po 4) ── */
const PER_RACK = 4;
const RACKS = Math.ceil(N / PER_RACK);
const RACK_GAP = 7;
const RAIL_Y = 3.0;
const XS = [-3.15, -1.05, 1.05, 3.15]; // poziomo, po szerokości ekranu

const goldMetal = new THREE.MeshStandardMaterial({ color: 0xd9bd93, roughness: 0.25, metalness: 0.85 });
const railMetal = new THREE.MeshStandardMaterial({ color: 0xd8d2c6, roughness: 0.3, metalness: 0.8 });

const CARD_W = 1.35, CARD_H = 1.7;
const cards = [];
const hangers = [];

/* listwy świetlne nad rzędami */
const stripGeo = new THREE.BoxGeometry(9.8, 0.05, 0.3);
const stripMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
for (let r = 0; r < RACKS; r++) {
  const strip = new THREE.Mesh(stripGeo, stripMat);
  strip.position.set(0, 4.9, -2 - r * RACK_GAP);
  scene.add(strip);
}

for (let i = 0; i < N; i++) {
  const rack = Math.floor(i / PER_RACK);
  const slot = i % PER_RACK;
  const rackZ = -2 - rack * RACK_GAP;
  const x = XS[slot];

  /* belka wieszaka — po szerokości ekranu */
  if (slot === 0) {
    const railBar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 9.6, 12), railMetal);
    railBar.rotation.z = Math.PI / 2;
    railBar.position.set(0, RAIL_Y, rackZ);
    scene.add(railBar);
    for (const s of [-1, 1]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, RAIL_Y, 12), railMetal);
      pole.position.set(s * 4.75, RAIL_Y / 2, rackZ);
      scene.add(pole);
    }
    const pl = new THREE.PointLight(0xffffff, 16, 11, 2);
    pl.position.set(0, 4.5, rackZ + 1.4);
    scene.add(pl);
  }

  const group = new THREE.Group();
  group.position.set(x, RAIL_Y, rackZ);

  /* wieszak nad kartą */
  const hanger = new THREE.Group();
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.013, 10, 24, Math.PI * 1.45), goldMetal);
  hook.position.y = 0.05;
  hook.rotation.z = Math.PI;
  hanger.add(hook);
  for (const s of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.6, 8), goldMetal);
    arm.position.set(s * 0.26, -0.2, 0);
    arm.rotation.z = s * 0.42;
    hanger.add(arm);
  }
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.92, 8), goldMetal);
  bar.rotation.z = Math.PI / 2;
  bar.position.y = -0.14;
  hanger.add(bar);
  group.add(hanger);

  /* karta produktu (rzeczywista forma) */
  const cardMat = new THREE.MeshStandardMaterial({
    map: PRODUCTS[i].tex, roughness: 0.5, metalness: 0.03,
    emissive: 0xffffff, emissiveMap: PRODUCTS[i].tex, emissiveIntensity: 0.1
  });
  const card = new THREE.Mesh(new THREE.BoxGeometry(CARD_W, CARD_H, 0.05), cardMat);
  card.position.y = -0.2 - CARD_H / 2 - 0.06;
  card.userData.idx = i;
  group.add(card);

  /* cienka ramka */
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(CARD_W + 0.06, CARD_H + 0.06, 0.03),
    matte(0xffffff, 0.4, 0.1)
  );
  frame.position.set(0, card.position.y, -0.02);
  group.add(frame);

  /* etykieta z ceną */
  const cv = document.createElement("canvas");
  cv.width = 512; cv.height = 150;
  const ctx = cv.getContext("2d");
  ctx.fillStyle = "rgba(255,255,255,0.94)";
  ctx.roundRect ? ctx.roundRect(0, 0, 512, 150, 30) : ctx.rect(0, 0, 512, 150);
  ctx.fill();
  ctx.strokeStyle = "#c8a877"; ctx.lineWidth = 5;
  ctx.roundRect ? ctx.roundRect(4, 4, 504, 142, 27) : ctx.strokeRect(4, 4, 504, 142);
  ctx.stroke();
  ctx.fillStyle = "#4a4238";
  ctx.font = "600 72px 'Space Grotesk', sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(PRODUCTS[i].price, 256, 78);
  const lblTex = new THREE.CanvasTexture(cv);
  lblTex.colorSpace = THREE.SRGBColorSpace;
  const lbl = new THREE.Mesh(
    new THREE.PlaneGeometry(0.8, 0.235),
    new THREE.MeshBasicMaterial({ map: lblTex, transparent: true })
  );
  lbl.position.set(0, card.position.y - CARD_H / 2 - 0.22, 0.04);
  group.add(lbl);

  scene.add(group);
  cards.push(card);
  hangers.push({ group, phase: i * 1.7, card, lbl });
}

/* kurz w powietrzu — subtelny */
{
  const cnt = 320;
  const pos = new Float32Array(cnt * 3);
  for (let i = 0; i < cnt; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 11;
    pos[i * 3 + 1] = Math.random() * 4.6;
    pos[i * 3 + 2] = 5 - Math.random() * (RACKS * RACK_GAP + 18);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(
    g,
    new THREE.PointsMaterial({ color: 0xcbb794, size: 0.018, transparent: true, opacity: 0.4, depthWrite: false })
  );
  scene.add(dust);
}

/* ───────────────────────── kamera + scroll ──────── */
const camState = { z: 5.5, x: 0, y: 1.6 };
const END_Z = -2 - (RACKS - 1) * RACK_GAP - 6;
const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
const railEl = document.querySelector(".rail");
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
    onToggle(self) { railEl.classList.toggle("on", self.isActive); }
  }
});

/* hero znika przy wejściu w głąb */
gsap.to(".hero", {
  opacity: 0, y: -90, ease: "none",
  scrollTrigger: { trigger: "#galSpace", start: "top top", end: "18% top", scrub: true }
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
    prev.material.map = PRODUCTS[hovered].tex;       // powrót: rzecz, nie modelka
    prev.material.needsUpdate = true;
    gsap.to(prev.scale, { x: 1, y: 1, z: 1, duration: 0.45, ease: "power3.out" });
    gsap.to(prev.position, { z: 0, duration: 0.45, ease: "power3.out" });
  }
  hovered = idx;
  if (idx >= 0) {
    const p = PRODUCTS[idx];
    const card = cards[idx];
    if (p.img2) {                                    // po najechaniu: zdjęcie na modelce
      card.material.map = p.texModel;
      card.material.needsUpdate = true;
    }
    gsap.to(card.scale, { x: 1.18, y: 1.18, z: 1.18, duration: 0.5, ease: "back.out(1.6)" });
    gsap.to(card.position, { z: 0.35, duration: 0.5, ease: "power3.out" });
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
  mImg.src = p.img2 || p.img;            // w karcie: zdjęcie na modelce
  mImg.alt = p.name;
  mName.textContent = p.name;
  mPrice.textContent = p.price;
  mDesc.textContent = p.desc;
  mSizes.textContent = p.sizes;
  mMat.textContent = p.mat;
  mLink.href = "mailto:info@shock-skandal.com?subject=" +
    encodeURIComponent("Pytanie o produkt: " + p.name);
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

/* klik w produkt w 3D — bez odsyłania do sklepu */
window.addEventListener("click", () => {
  if (performance.now() - downAt > 350) return;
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

  mouse.x += (mouse.tx - mouse.x) * 0.045;
  mouse.y += (mouse.ty - mouse.y) * 0.045;

  camera.position.z = camState.z;
  camera.position.x = camState.x + mouse.x * 0.4;
  camera.position.y = camState.y - mouse.y * 0.22;
  camera.lookAt(mouse.x * 0.5, 1.7 - mouse.y * 0.25, camera.position.z - 8);

  hangers.forEach((h) => {
    h.group.rotation.z = Math.sin(t * 0.9 + h.phase) * 0.03;
    h.lbl.material.opacity = 0.9 + Math.sin(t * 1.3 + h.phase) * 0.1;
  });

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
  gsap.fromTo(".hero-title .line", { y: "110%" },
    { y: "0%", duration: 1.1, stagger: 0.12, ease: "power4.out", delay: 0.15 });
  gsap.fromTo(".hero-kicker, .hero-sub, .hero-cue, .site-head, .ticker",
    { opacity: 0, y: 24 },
    { opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: "power3.out", delay: 0.4, clearProps: "opacity,transform" });
};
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

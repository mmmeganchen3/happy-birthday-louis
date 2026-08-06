const PHOTO_COUNT = 57;
const SLIDE_MS = 5400;
const PASS_HASH = "39daaeb23485a5173185e2486c37feea";

const lock = document.getElementById("lock");
const card = document.getElementById("card");
const dotsEl = document.getElementById("dots");
const dots = [...dotsEl.querySelectorAll(".dot")];
const errEl = document.getElementById("lockError");
const bgm = document.getElementById("bgm");
const musicBtn = document.getElementById("musicBtn");

let entry = "";

function paintDots() {
  dots.forEach((d, i) => d.classList.toggle("on", i < entry.length));
}

async function digest(str) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str + "::lc0806"));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

async function submit() {
  if (await digest(entry) === PASS_HASH) {
    unlock();
  } else {
    dotsEl.classList.add("shake");
    errEl.textContent = "再想一下 :)";
    setTimeout(() => {
      dotsEl.classList.remove("shake");
      entry = "";
      paintDots();
    }, 480);
  }
}

document.getElementById("keypad").addEventListener("click", e => {
  const k = e.target.dataset.k;
  if (!k) return;
  errEl.innerHTML = "&nbsp;";
  if (k === "del") {
    entry = entry.slice(0, -1);
  } else if (entry.length < 4) {
    entry += k;
  }
  paintDots();
  if (entry.length === 4) setTimeout(submit, 220);
});

document.addEventListener("keydown", e => {
  if (!lock.classList.contains("active")) return;
  if (/^[0-9]$/.test(e.key) && entry.length < 4) {
    entry += e.key;
    paintDots();
    if (entry.length === 4) setTimeout(submit, 220);
  } else if (e.key === "Backspace") {
    entry = entry.slice(0, -1);
    paintDots();
  }
});

function unlock() {
  lock.classList.remove("active");
  card.classList.add("active");
  window.scrollTo(0, 0);
  startReel();
  bgm.volume = 0;
  bgm.play().then(() => {
    fadeIn();
    musicBtn.classList.add("playing");
  }).catch(() => {
    musicBtn.classList.remove("playing");
  });
}

function fadeIn() {
  const target = 0.55;
  const step = () => {
    if (bgm.volume < target - 0.02) {
      bgm.volume = Math.min(target, bgm.volume + 0.02);
      setTimeout(step, 120);
    }
  };
  step();
}

musicBtn.addEventListener("click", () => {
  if (bgm.paused) {
    bgm.play();
    musicBtn.classList.add("playing");
  } else {
    bgm.pause();
    musicBtn.classList.remove("playing");
  }
});

function startReel() {
  const reel = document.getElementById("reel");
  const bar = document.getElementById("reelBar");
  const imgs = [];

  for (let i = 1; i <= PHOTO_COUNT; i++) {
    const img = document.createElement("img");
    img.src = `assets/photos/photo${String(i).padStart(3, "0")}.jpg`;
    img.alt = "";
    img.loading = i <= 3 ? "eager" : "lazy";
    reel.appendChild(img);
    imgs.push(img);
  }

  let idx = 0;
  const show = () => {
    imgs.forEach(im => im.classList.remove("show"));
    void imgs[idx].offsetWidth;
    imgs[idx].classList.add("show");
    bar.style.width = ((idx + 1) / PHOTO_COUNT * 100) + "%";
    idx = (idx + 1) % PHOTO_COUNT;
  };
  show();
  setInterval(show, SLIDE_MS);
}

const envelope = document.getElementById("envelope");
const letter = document.getElementById("letter");
const envHint = document.getElementById("envHint");

function openEnvelope() {
  if (envelope.classList.contains("open")) return;
  envelope.classList.add("open");
  envHint.classList.add("gone");
  setTimeout(() => {
    letter.classList.add("open");
    letter.setAttribute("aria-hidden", "false");
    letter.scrollIntoView({ behavior: "smooth", block: "start" });
  }, 900);
}

envelope.addEventListener("click", openEnvelope);
envelope.addEventListener("keydown", e => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    openEnvelope();
  }
});


/* ==========================================
   SOMYA — CINEMATIC 3D BIRTHDAY EXPERIENCE
   Three.js + GSAP + Vanilla JavaScript
========================================== */

/*
  PREVIEW OPTIONS:
  null  = Automatic date-based website
  "all" = Show all sections for testing
  "mystery" = Preview 13 December
  "memories" = Preview 14 December
  "birthday" = Preview 15 December

  Keep null when publishing.
*/

const PREVIEW_STAGE = null;

const BIRTHDAY_DATE = new Date("2026-12-15T00:00:00+05:30");

document.addEventListener("DOMContentLoaded", () => {
  setupLoader();
  setupDateStage();
  setupCountdown();
  setupNavigation();
  setupMusic();
  setupGallery();
  setupCakeExperience();
  setupRevealAnimations();
  setup3DScene();
  setupMagneticEffects();
});


/* ==========================================
   1. LOADER
========================================== */

function setupLoader() {
  const loader = document.getElementById("loader");

  const hideLoader = () => {
    if (loader) loader.classList.add("hidden");
  };

  window.addEventListener("load", hideLoader, { once: true });

  // Fallback in case an external asset is slow.
  setTimeout(hideLoader, 2200);
}


/* ==========================================
   2. DATE-BASED STAGES
========================================== */

function getIndiaDate() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date());

  const year = Number(parts.find(p => p.type === "year").value);
  const month = Number(parts.find(p => p.type === "month").value);
  const day = Number(parts.find(p => p.type === "day").value);

  return { year, month, day };
}

function setupDateStage() {
  const requestedPreview = new URLSearchParams(window.location.search).get("preview");
  let stage = PREVIEW_STAGE || (["mystery", "memories", "birthday", "all"].includes(requestedPreview) ? requestedPreview : null);

  if (!stage) {
    const { year, month, day } = getIndiaDate();

    if (year < 2026 || (year === 2026 && month < 12)) {
      stage = "mystery";
    } else if (year === 2026 && month === 12 && day < 14) {
      stage = "mystery";
    } else if (year === 2026 && month === 12 && day === 14) {
      stage = "memories";
    } else {
      stage = "birthday";
    }
  }

  document.body.dataset.stage = stage;

  // The "all" preview deliberately keeps every section visible.
  if (stage === "all") {
    document.body.dataset.stage = "all";
  }
}


/* ==========================================
   3. COUNTDOWN
========================================== */

function setupCountdown() {
  const daysEl = document.getElementById("days");
  const hoursEl = document.getElementById("hours");
  const minutesEl = document.getElementById("minutes");
  const secondsEl = document.getElementById("seconds");

  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

  function updateCountdown() {
    const now = Date.now();
    const difference = BIRTHDAY_DATE.getTime() - now;

    if (difference <= 0) {
      daysEl.textContent = "00";
      hoursEl.textContent = "00";
      minutesEl.textContent = "00";
      secondsEl.textContent = "00";
      return;
    }

    const days = Math.floor(difference / 86400000);
    const hours = Math.floor((difference % 86400000) / 3600000);
    const minutes = Math.floor((difference % 3600000) / 60000);
    const seconds = Math.floor((difference % 60000) / 1000);

    daysEl.textContent = String(days).padStart(2, "0");
    hoursEl.textContent = String(hours).padStart(2, "0");
    minutesEl.textContent = String(minutes).padStart(2, "0");
    secondsEl.textContent = String(seconds).padStart(2, "0");
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);
}


/* ==========================================
   4. NAVIGATION
========================================== */

function setupNavigation() {
  const links = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("main section[id]");

  links.forEach(link => {
    link.addEventListener("click", () => {
      links.forEach(item => item.classList.remove("active"));
      link.classList.add("active");
    });
  });

  if (!("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      const currentId = entry.target.id;

      links.forEach(link => {
        link.classList.toggle(
          "active",
          link.getAttribute("href") === `#${currentId}`
        );
      });
    });
  }, {
    threshold: 0.35
  });

  sections.forEach(section => observer.observe(section));
}


/* ==========================================
   5. MUSIC PLAYER
========================================== */

function setupMusic() {
  const audio = document.getElementById("bgMusic");
  const enterBtn = document.getElementById("enterBtn");
  const tapScreen = document.getElementById("tapScreen");
  const musicToggle = document.getElementById("musicToggle");
  const volumeToggle = document.getElementById("volumeToggle");

  if (!audio) return;

  let isPlaying = false;

  function updateMusicUI() {
    if (musicToggle) {
      musicToggle.textContent = isPlaying ? "Ⅱ" : "▶";
    }
  }

  async function playMusic() {
    try {
      await audio.play();
      isPlaying = true;
      updateMusicUI();

      if (tapScreen) {
        tapScreen.classList.remove("show");
      }
    } catch (error) {
      isPlaying = false;
      updateMusicUI();

      if (tapScreen) {
        tapScreen.classList.add("show");
      }
    }
  }

  function pauseMusic() {
    audio.pause();
    isPlaying = false;
    updateMusicUI();
  }

  // Attempt autoplay. Browsers may block it until a user interacts.
  playMusic();

  if (enterBtn) {
    enterBtn.addEventListener("click", () => {
      playMusic();
    });
  }

  if (musicToggle) {
    musicToggle.addEventListener("click", () => {
      if (audio.paused) {
        playMusic();
      } else {
        pauseMusic();
      }
    });
  }

  if (volumeToggle) {
    volumeToggle.addEventListener("click", () => {
      audio.muted = !audio.muted;
      volumeToggle.textContent = audio.muted ? "×" : "♫";
    });
  }

  audio.addEventListener("play", () => {
    isPlaying = true;
    updateMusicUI();
  });

  audio.addEventListener("pause", () => {
    isPlaying = false;
    updateMusicUI();
  });

  audio.addEventListener("error", () => {
    console.warn("Music file could not be loaded. Check the audio file path.");
  });
}


/* ==========================================
   6. MEMORIES GALLERY + LIGHTBOX
========================================== */

function setupGallery() {
  const images = document.querySelectorAll(".memory-card img");
  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightboxImage");
  const closeBtn = document.getElementById("lightboxClose");

  images.forEach(img => {
    img.addEventListener("error", () => {
      img.classList.add("image-error");
      img.alt = "Add your photo to this memory slot";
    });

    img.addEventListener("click", () => {
      if (!lightbox || !lightboxImage || !img.complete || img.naturalWidth === 0) {
        return;
      }

      lightboxImage.src = img.src;
      lightbox.classList.add("show");
      document.body.classList.add("no-scroll");
    });
  });

  function closeLightbox() {
    if (!lightbox) return;

    lightbox.classList.remove("show");
    document.body.classList.remove("no-scroll");
  }

  if (closeBtn) {
    closeBtn.addEventListener("click", closeLightbox);
  }

  if (lightbox) {
    lightbox.addEventListener("click", event => {
      if (event.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeLightbox();
  });
}


/* ==========================================
   7. BIRTHDAY WISH + CONFETTI
========================================== */

function setupWishButton() {
  const button = document.getElementById("celebrateBtn");
  const message = document.getElementById("wishMessage");

  if (!button) return;

  button.addEventListener("click", () => {
    createConfetti();

    if (message) {
      message.classList.add("show");

      setTimeout(() => {
        message.classList.remove("show");
      }, 3500);
    }

    if (window.gsap) {
      gsap.fromTo(
        ".birthday-title",
        { scale: 0.96, rotation: -1 },
        {
          scale: 1,
          rotation: 0,
          duration: 0.8,
          ease: "elastic.out(1, 0.5)"
        }
      );
    }
  });
}

function createConfetti() {
  const colors = ["#d6b879", "#d9a6a0", "#a66f68", "#fffaf2", "#c58d79"];
  const total = window.innerWidth < 600 ? 55 : 100;

  for (let i = 0; i < total; i++) {
    const piece = document.createElement("span");

    piece.style.position = "fixed";
    piece.style.left = `${Math.random() * 100}vw`;
    piece.style.top = "-15px";
    piece.style.width = `${5 + Math.random() * 7}px`;
    piece.style.height = `${8 + Math.random() * 9}px`;
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.borderRadius = Math.random() > 0.5 ? "50%" : "2px";
    piece.style.zIndex = "250";
    piece.style.pointerEvents = "none";

    document.body.appendChild(piece);

    const duration = 2.5 + Math.random() * 2.5;
    const drift = (Math.random() - 0.5) * 300;
    const rotation = Math.random() * 900;

    if (window.gsap) {
      gsap.to(piece, {
        y: window.innerHeight + 60,
        x: drift,
        rotation,
        duration,
        ease: "power1.in",
        onComplete: () => piece.remove()
      });
    } else {
      piece.animate([
        { transform: "translateY(0) rotate(0deg)", opacity: 1 },
        {
          transform: `translate(${drift}px, ${window.innerHeight + 60}px) rotate(${rotation}deg)`,
          opacity: 0.3
        }
      ], {
        duration: duration * 1000,
        easing: "ease-in",
        fill: "forwards"
      }).onfinish = () => piece.remove();
    }
  }
}


/* ==========================================
   8. SCROLL REVEAL + GSAP
========================================== */

function setupRevealAnimations() {
  const revealTargets = document.querySelectorAll(
    ".section-heading, .memory-card, .thing-card, .little-note, .countdown, .birthday-content"
  );

  revealTargets.forEach(element => element.classList.add("reveal"));

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12
    });

    revealTargets.forEach(element => observer.observe(element));
  } else {
    revealTargets.forEach(element => element.classList.add("visible"));
  }

  // GSAP enhancement, when the CDN library is available.
  if (!window.gsap) return;

  gsap.from(".hero-eyebrow", {
    opacity: 0,
    y: 20,
    duration: 1,
    delay: 0.2,
    ease: "power3.out"
  });

  gsap.from(".hero-title", {
    opacity: 0,
    y: 55,
    duration: 1.3,
    delay: 0.35,
    ease: "power4.out"
  });

  gsap.from(".hero-description", {
    opacity: 0,
    y: 25,
    duration: 1,
    delay: 0.7,
    ease: "power3.out"
  });

  gsap.from(".hero-actions", {
    opacity: 0,
    y: 20,
    duration: 1,
    delay: 0.9,
    ease: "power3.out"
  });

  gsap.from(".visual-label", {
    opacity: 0,
    scale: 0.8,
    duration: 1,
    delay: 1,
    stagger: 0.2,
    ease: "back.out(1.7)"
  });

  if (window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    gsap.utils.toArray(".memory-card").forEach((card, index) => {
      gsap.fromTo(card,
        { y: 55, opacity: 0, rotateX: 5 },
        {
          y: 0,
          opacity: 1,
          rotateX: 0,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 88%",
            once: true
          },
          delay: (index % 4) * 0.08
        }
      );
    });

    gsap.utils.toArray(".thing-card").forEach((card, index) => {
      gsap.fromTo(card,
        { y: 45, opacity: 0, rotateY: -8 },
        {
          y: 0,
          opacity: 1,
          rotateY: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 90%",
            once: true
          },
          delay: index * 0.1
        }
      );
    });
  }
}


/* ==========================================
   9. THREE.JS CINEMATIC 3D SCENE
========================================== */

function setup3DScene() {
  const canvas = document.getElementById("threeCanvas");

  if (!canvas || !window.THREE) {
    console.warn("Three.js is unavailable. The rest of the website will still work.");
    return;
  }

  const THREE = window.THREE;
  const container = canvas.parentElement;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    42,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );

  camera.position.set(0, 0, 8);

  let renderer;

  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance"
    });
  } catch (error) {
    console.warn("WebGL could not start on this device.", error);
    return;
  }

  const isMobile = window.matchMedia("(max-width: 650px)").matches;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, isMobile ? 1.35 : 1.8);

  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.setClearColor(0x000000, 0);

  // Lighting
  const ambientLight = new THREE.AmbientLight(0xffe9d4, 1.2);
  scene.add(ambientLight);

  const warmLight = new THREE.PointLight(0xd6b879, 2.2, 30);
  warmLight.position.set(3, 3, 5);
  scene.add(warmLight);

  const roseLight = new THREE.PointLight(0xd9a6a0, 1.8, 25);
  roseLight.position.set(-4, -2, 3);
  scene.add(roseLight);

  // Central 3D glass-like crystal
  const crystalGeometry = new THREE.IcosahedronGeometry(1.45, 2);

  const crystalMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xd9a6a0,
    metalness: 0.18,
    roughness: 0.2,
    transmission: 0.25,
    transparent: true,
    opacity: 0.86,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
    flatShading: false
  });

  const crystal = new THREE.Mesh(crystalGeometry, crystalMaterial);
  scene.add(crystal);

  // Inner golden object
  const innerGeometry = new THREE.OctahedronGeometry(0.58, 1);
  const innerMaterial = new THREE.MeshStandardMaterial({
    color: 0xd6b879,
    metalness: 0.72,
    roughness: 0.23,
    emissive: 0x6d4930,
    emissiveIntensity: 0.22
  });

  const innerShape = new THREE.Mesh(innerGeometry, innerMaterial);
  scene.add(innerShape);

  // Outer orbital rings
  const ringMaterial = new THREE.MeshStandardMaterial({
    color: 0xd6b879,
    metalness: 0.75,
    roughness: 0.3
  });

  const ringOne = new THREE.Mesh(
    new THREE.TorusGeometry(2.05, 0.012, 12, 140),
    ringMaterial
  );

  ringOne.rotation.x = 1.1;
  ringOne.rotation.y = 0.35;
  scene.add(ringOne);

  const ringTwo = new THREE.Mesh(
    new THREE.TorusGeometry(2.35, 0.008, 10, 140),
    new THREE.MeshStandardMaterial({
      color: 0xa66f68,
      metalness: 0.6,
      roughness: 0.35
    })
  );

  ringTwo.rotation.x = -0.7;
  ringTwo.rotation.y = 0.8;
  scene.add(ringTwo);

  // Floating mini glass spheres
  const floatingObjects = [];

  const sphereGeometry = new THREE.SphereGeometry(0.11, 24, 24);

  const sphereMaterials = [
    new THREE.MeshPhysicalMaterial({
      color: 0xffe4d5,
      metalness: 0.15,
      roughness: 0.12,
      transmission: 0.35,
      transparent: true,
      opacity: 0.9
    }),
    new THREE.MeshStandardMaterial({
      color: 0xd6b879,
      metalness: 0.75,
      roughness: 0.25
    }),
    new THREE.MeshStandardMaterial({
      color: 0xa66f68,
      metalness: 0.45,
      roughness: 0.3
    })
  ];

  const objectCount = isMobile ? 9 : 16;

  for (let i = 0; i < objectCount; i++) {
    const material = sphereMaterials[i % sphereMaterials.length];
    const sphere = new THREE.Mesh(sphereGeometry, material);

    const angle = (i / objectCount) * Math.PI * 2;
    const radius = 2.4 + Math.random() * 1.15;

    sphere.position.set(
      Math.cos(angle) * radius,
      Math.sin(angle) * radius,
      (Math.random() - 0.5) * 2.5
    );

    sphere.scale.setScalar(0.55 + Math.random() * 1.4);
    scene.add(sphere);

    floatingObjects.push({
      mesh: sphere,
      baseY: sphere.position.y,
      phase: Math.random() * Math.PI * 2,
      speed: 0.5 + Math.random()
    });
  }

  // Particle field
  const particleCount = isMobile ? 350 : 750;
  const particlePositions = new Float32Array(particleCount * 3);

  for (let i = 0; i < particleCount; i++) {
    particlePositions[i * 3] = (Math.random() - 0.5) * 12;
    particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 10;
    particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 7;
  }

  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(particlePositions, 3)
  );

  const particleMaterial = new THREE.PointsMaterial({
    color: 0xc49b83,
    size: isMobile ? 0.025 : 0.035,
    transparent: true,
    opacity: 0.72,
    sizeAttenuation: true
  });

  const particles = new THREE.Points(particleGeometry, particleMaterial);
  scene.add(particles);

  // Mouse movement
  let pointerX = 0;
  let pointerY = 0;
  let targetX = 0;
  let targetY = 0;

  const canUsePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (canUsePointer) {
    container.addEventListener("pointermove", event => {
      const rect = container.getBoundingClientRect();

      targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 0.8;
      targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 0.6;
    });

    container.addEventListener("pointerleave", () => {
      targetX = 0;
      targetY = 0;
    });
  }

  const clock = new THREE.Clock();

  let animationFrame;
  let isVisible = true;
  let isReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function animate() {
    animationFrame = requestAnimationFrame(animate);

    if (!isVisible) return;

    const time = clock.getElapsedTime();

    pointerX += (targetX - pointerX) * 0.035;
    pointerY += (targetY - pointerY) * 0.035;

    if (!isReducedMotion) {
      crystal.rotation.x = time * 0.16 + pointerY;
      crystal.rotation.y = time * 0.23 + pointerX;

      innerShape.rotation.x = -time * 0.3;
      innerShape.rotation.y = time * 0.42;

      ringOne.rotation.z = time * 0.12;
      ringTwo.rotation.z = -time * 0.09;

      particles.rotation.y = time * 0.018;
      particles.rotation.x = Math.sin(time * 0.12) * 0.08;

      floatingObjects.forEach((item, index) => {
        item.mesh.position.y =
          item.baseY + Math.sin(time * item.speed + item.phase) * 0.16;

        item.mesh.rotation.x = time * 0.35 + index;
        item.mesh.rotation.y = time * 0.25;
      });

      camera.position.x += (pointerX * 0.55 - camera.position.x) * 0.025;
      camera.position.y += (-pointerY * 0.45 - camera.position.y) * 0.025;
    }

    renderer.render(scene, camera);
  }

  animate();

  // Pause rendering when the hero is outside the viewport.
  if ("IntersectionObserver" in window) {
    const visibilityObserver = new IntersectionObserver(entries => {
      isVisible = entries[0].isIntersecting;
    });

    visibilityObserver.observe(container);
  }

  // Responsive canvas sizing.
  function resizeScene() {
    const width = container.clientWidth;
    const height = container.clientHeight;

    if (!width || !height) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
  }

  window.addEventListener("resize", resizeScene);

  // Stop animation when the tab is hidden.
  document.addEventListener("visibilitychange", () => {
    isVisible = !document.hidden;
  });

  // Clean up if the page is being unloaded.
  window.addEventListener("pagehide", () => {
    cancelAnimationFrame(animationFrame);
    renderer.dispose();
    crystalGeometry.dispose();
    innerGeometry.dispose();
    particleGeometry.dispose();
    particleMaterial.dispose();
  }, { once: true });
}


/* ==========================================
   10. 3D TILT EFFECT FOR CARDS
========================================== */

function setupMagneticEffects() {
  const cards = document.querySelectorAll(".memory-card, .thing-card");

  const supportsHover = window.matchMedia(
    "(hover: hover) and (pointer: fine)"
  ).matches;

  if (!supportsHover) return;

  cards.forEach(card => {
    card.addEventListener("pointermove", event => {
      const rect = card.getBoundingClientRect();

      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;

      const rotateY = (x - 0.5) * 7;
      const rotateX = (0.5 - y) * 7;

      card.style.transform =
        `translateY(-7px) perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });

    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });
}


/* ==========================================
   10. INTERACTIVE PINK BIRTHDAY CAKE
========================================== */

function setupCakeExperience() {
  const openButton = document.getElementById("celebrateBtn");
  const modal = document.getElementById("cakeExperience");
  const closeButton = document.getElementById("cakeClose");
  const actionButton = document.getElementById("cakeActionBtn");
  const title = document.getElementById("cakeStepTitle");
  const copy = document.getElementById("cakeStepCopy");
  const candles = document.getElementById("cakeCandles");
  const cake = document.getElementById("pinkCake");
  const knife = document.getElementById("cakeKnife");
  const dragHint = document.getElementById("cakeDragHint");
  const tapCut = document.getElementById("cakeTapCut");
  const finalNote = document.getElementById("cakeFinalNote");

  if (!openButton || !modal || !actionButton || !cake) return;

  let step = 0;
  let dragging = false;
  let dragStartX = 0;
  let dragged = false;

  function openExperience() {
    step = 0;
    resetCake();
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    updateStep();
  }

  function closeExperience() {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
  }

  function resetCake() {
    candles.classList.remove("candles-out");
    cake.classList.remove("is-cut");
    knife.classList.remove("knife-ready", "knife-done");
    knife.style.left = "8%";
    knife.style.top = "65%";
    knife.hidden = true;
    dragHint.hidden = true;
    tapCut.hidden = true;
    finalNote.classList.remove("show");
  }

  function updateStep() {
    if (step === 0) {
      title.textContent = "Something sweet is waiting...";
      copy.textContent = "A little pink cake, made just for your special day.";
      actionButton.innerHTML = 'Let’s make a wish <span>✦</span>';
      actionButton.hidden = false;
      knife.hidden = true;
      dragHint.hidden = true;
      tapCut.hidden = true;
    } else if (step === 1) {
      title.textContent = "Close your eyes. Make a wish.";
      copy.textContent = "Take a little moment for yourself. Your wish is yours to keep.";
      actionButton.innerHTML = 'Blow out the candles <span>♡</span>';
    } else if (step === 2) {
      title.textContent = "Your wish is sent into the universe.";
      copy.textContent = "Now comes the sweetest part...";
      actionButton.innerHTML = 'Let’s cut the cake <span>✦</span>';
    } else if (step === 3) {
      title.textContent = "Cake time, birthday girl!";
      copy.textContent = "Drag the little knife across the cake to take the first slice.";
      actionButton.hidden = true;
      knife.hidden = false;
      knife.classList.add("knife-ready");
      dragHint.hidden = false;
      tapCut.hidden = false;
    } else {
      title.textContent = "HAPPY BIRTHDAY, SOMYA!";
      copy.textContent = "A little cake, a little happiness, and a whole lot of wishes for you.";
      actionButton.hidden = true;
      knife.hidden = true;
      dragHint.hidden = true;
      tapCut.hidden = true;
      finalNote.classList.add("show");
      createConfetti();
      createConfetti();
    }
  }

  function finishCut() {
    if (step !== 3) return;
    step = 4;
    cake.classList.add("is-cut");
    knife.classList.remove("knife-ready");
    knife.classList.add("knife-done");
    if (window.gsap) {
      gsap.fromTo(".cake-slice",
        { y: 0, x: 0, rotation: 0 },
        { y: -18, x: 35, rotation: 12, duration: 0.8, ease: "back.out(1.7)" }
      );
    }
    updateStep();
  }

  openButton.addEventListener("click", openExperience);
  closeButton.addEventListener("click", closeExperience);
  modal.addEventListener("click", event => {
    if (event.target === modal) closeExperience();
  });

  actionButton.addEventListener("click", () => {
    if (step === 0) {
      step = 1;
    } else if (step === 1) {
      candles.classList.add("candles-out");
      step = 2;
    } else if (step === 2) {
      step = 3;
    }
    updateStep();
  });

  tapCut.addEventListener("click", finishCut);

  knife.addEventListener("pointerdown", event => {
    if (step !== 3) return;
    dragging = true;
    dragged = false;
    dragStartX = event.clientX;
    knife.setPointerCapture(event.pointerId);
    knife.classList.add("is-dragging");
    event.preventDefault();
  });

  knife.addEventListener("pointermove", event => {
    if (!dragging) return;
    const deltaX = event.clientX - dragStartX;
    if (Math.abs(deltaX) > 12) dragged = true;
    const stageRect = document.getElementById("interactiveCakeStage").getBoundingClientRect();
    const nextLeft = Math.max(2, Math.min(82, ((event.clientX - stageRect.left) / stageRect.width) * 100 - 5));
    knife.style.left = `${nextLeft}%`;
    knife.style.top = `${Math.max(38, Math.min(76, ((event.clientY - stageRect.top) / stageRect.height) * 100 - 8))}%`;
  });

  knife.addEventListener("pointerup", event => {
    if (!dragging) return;
    dragging = false;
    knife.classList.remove("is-dragging");
    if (dragged && Math.abs(event.clientX - dragStartX) > 65) {
      finishCut();
    }
  });

  knife.addEventListener("pointercancel", () => {
    dragging = false;
    knife.classList.remove("is-dragging");
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && modal.classList.contains("is-open")) closeExperience();
  });
}

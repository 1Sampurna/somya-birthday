// SOMYA Birthday Website — vanilla JavaScript
// Countdown uses Asia/Kolkata (IST), independent of the visitor's device timezone.

const TIME_ZONE = "Asia/Kolkata";
const BIRTHDAY_MONTH = 12; // December
const BIRTHDAY_DAY = 15;
const REVEAL_HOUR = 0; // Midnight IST

const $ = (selector) => document.querySelector(selector);

function istParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
    hourCycle: "h23"
  }).formatToParts(date);
  return Object.fromEntries(parts.filter(p => p.type !== "literal").map(p => [p.type, Number(p.value)]));
}

// Convert the next birthday's midnight in IST to a UTC timestamp.
// This also handles the year changing after 15 December.
function nextBirthdayIST(now = new Date()) {
  const p = istParts(now);
  let year = p.year;
  if (p.month > BIRTHDAY_MONTH || (p.month === BIRTHDAY_MONTH && p.day >= BIRTHDAY_DAY)) {
    year += 1;
  }
  // India is UTC+05:30. 18:30 UTC on Dec 14 is midnight IST on Dec 15.
  return Date.UTC(year, BIRTHDAY_MONTH - 1, BIRTHDAY_DAY, REVEAL_HOUR - 5, 30, 0);
}

function currentStage() {
  const p = istParts();
  if (p.month === BIRTHDAY_MONTH && p.day === 13) return 1;
  if (p.month === BIRTHDAY_MONTH && p.day === 14) return 2;
  if (p.month === BIRTHDAY_MONTH && p.day === 15) return 3;
  if (p.month === BIRTHDAY_MONTH && p.day < 13) return 0;
  return 0; // Outside the three-day window, show the pre-countdown state.
}

function updateCountdown() {
  const now = new Date();
  const p = istParts(now);
  const birthday = nextBirthdayIST(now);
  const diff = Math.max(0, birthday - now.getTime());
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  $("#days").textContent = String(days).padStart(2, "0");
  $("#hours").textContent = String(hours).padStart(2, "0");
  $("#minutes").textContent = String(minutes).padStart(2, "0");
  $("#seconds").textContent = String(seconds).padStart(2, "0");

  const stage = currentStage();
  const title = $("#countdownTitle");
  const description = $("#countdownDescription");
  const dayTitle = $("#dayTitle");
  const dayMessage = $("#dayMessage");
  const dayKicker = $("#dayKicker");
  const dayNumber = $("#dayNumber");
  const heroButtonText = $("#heroButtonText");
  const birthdayTitle = $("#birthdayTitle");
  const birthdayCopy = $("#birthdayCopy");

  const stages = {
    0: {
      title: "Something lovely is on its way.",
      description: "The little countdown will begin on 13 December.",
      kicker: "GET READY FOR A LITTLE SURPRISE",
      dayTitle: "Coming soon...",
      message: "A little mystery, a few memories, and a day to celebrate.",
      number: "SOON",
      button: "Explore your little universe"
    },
    1: {
      title: "The surprise begins.",
      description: "Today is just the beginning. Come back tomorrow for another little reveal.",
      kicker: "DAY 01 · THE TEASER",
      dayTitle: "Something is coming...",
      message: "ଏକ ଛୋଟ ଆଶ୍ଚର୍ଯ୍ୟ ତୁମ ପାଇଁ ଅପେକ୍ଷା କରୁଛି।",
      number: "01 / 03",
      button: "See today's surprise"
    },
    2: {
      title: "One day to go!",
      description: "A few memories today. The main celebration is almost here.",
      kicker: "DAY 02 · THE MEMORIES",
      dayTitle: "A little closer...",
      message: "କିଛି ମୁହୂର୍ତ୍ତ ସବୁବେଳେ ମନେ ରହିଯାଏ।",
      number: "02 / 03",
      button: "See today's memories"
    },
    3: {
      title: "Today is your day, Somya!",
      description: "The birthday surprise is now unlocked. Wishing you the happiest birthday!",
      kicker: "DAY 03 · THE BIG REVEAL",
      dayTitle: "It's your day!",
      message: "ଜନ୍ମଦିନର ଅନେକ ଅନେକ ଶୁଭେଚ୍ଛା! ❤️",
      number: "03 / 03",
      button: "Celebrate your day",
      birthdayTitle: "A very happy birthday, Somya!",
      birthdayCopy: "ଖୁସିରେ ରୁହ, ହସୁଥାଅ, ଆଉ ତୁମର ସବୁ ସ୍ୱପ୍ନ ପୂରଣ ହେଉ। Keep being wonderfully you."
    }
  };

  const s = stages[stage];
  title.textContent = s.title;
  description.textContent = s.description;
  dayKicker.textContent = s.kicker;
  dayTitle.textContent = s.dayTitle;
  dayMessage.textContent = s.message;
  dayNumber.textContent = s.number;
  heroButtonText.textContent = s.button;
  if (s.birthdayTitle) birthdayTitle.textContent = s.birthdayTitle;
  if (s.birthdayCopy) birthdayCopy.textContent = s.birthdayCopy;

  document.querySelectorAll(".timeline-item").forEach(item => {
    const day = Number(item.dataset.day);
    item.classList.toggle("active", (stage === 1 && day === 13) || (stage === 2 && day === 14) || (stage === 3 && day === 15));
    item.classList.toggle("done", stage > 0 && day < 13 + stage - 1);
  });

  // Before birthday, keep the cake section visible as a preview. The actual birthday
  // copy changes on 15 December. No secret assets are embedded/locked client-side.
  $("#timerFootnote").textContent = `Counting down to 15 December · Indian Standard Time (${String(p.hour).padStart(2, "0")}:${String(p.minute).padStart(2, "0")} IST)`;
}

document.querySelectorAll(".wish-card").forEach(card => {
  card.addEventListener("click", () => {
    const open = card.classList.toggle("open");
    card.setAttribute("aria-expanded", String(open));
    card.querySelector(".wish-tap").textContent = open ? "TAP TO CLOSE ↑" : "TAP TO OPEN ↗";
  });
});

$("#celebrateButton").addEventListener("click", () => {
  $("#wishFeedback").textContent = "Make a wish, Somya! ✨ ତୁମର ସବୁ ସ୍ୱପ୍ନ ସତ ହେଉ।";
  $("#flame").style.display = "none";
  setTimeout(() => { $("#flame").style.display = ""; }, 1800);
});

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach(el => observer.observe(el));

updateCountdown();
setInterval(updateCountdown, 1000);

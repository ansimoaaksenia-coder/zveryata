
const $ = (id) => document.getElementById(id);
const state = { profile: null, page: null, countIndex: 0, letterIndex: 0 };

const questions = [
  { emoji: "🐥", n: 2, answers: [1, 2, 3] },
  { emoji: "🍎", n: 4, answers: [3, 4, 5] },
  { emoji: "🐰", n: 3, answers: [2, 3, 4] },
  { emoji: "⭐", n: 5, answers: [4, 5, 6] },
  { emoji: "🦋", n: 6, answers: [5, 6, 7] }
];

const letters = [
  { l: "А", word: "Арбуз", emoji: "🍉" },
  { l: "Б", word: "Барабан", emoji: "🥁" },
  { l: "В", word: "Волк", emoji: "🐺" },
  { l: "Г", word: "Гриб", emoji: "🍄" },
  { l: "Д", word: "Дом", emoji: "🏠" },
  { l: "Е", word: "Енот", emoji: "🦝" }
];

function load() {
  return JSON.parse(localStorage.getItem("zveryata") || '{"Максимка":0,"Катюша":0}');
}
function save(data) {
  localStorage.setItem("zveryata", JSON.stringify(data));
}
function show(id) {
  ["profileScreen", "homeScreen", "gameScreen"].forEach(x =>
    $(x).classList.toggle("hidden", x !== id)
  );
}
function updateStars() {
  const d = load();
  const n = d[state.profile] || 0;
  $("stars").textContent = n;
  $("profileStars").textContent = n + " ⭐";
}
function speak(text) {
  if ("speechSynthesis" in window) {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "ru-RU";
    u.rate = 0.82;
    speechSynthesis.speak(u);
  }
}

document.querySelectorAll("[data-profile]").forEach(b => {
  b.addEventListener("click", () => {
    state.profile = b.dataset.profile;
    $("welcomeTitle").textContent = "Привет, " + state.profile + "!";
    updateStars();
    show("homeScreen");
  });
});

$("switchProfile").onclick = () => show("profileScreen");
document.querySelectorAll("[data-page]").forEach(b => {
  b.addEventListener("click", () => openPage(b.dataset.page));
});
$("backHome").onclick = () => show("homeScreen");

function award() {
  const d = load();
  d[state.profile] = (d[state.profile] || 0) + 1;
  save(d);
  updateStars();
}

function openPage(page) {
  state.page = page;
  show("gameScreen");
  render();
}

function render() {
  const c = $("gameContent");

  if (state.page === "count") {
    const q = questions[state.countIndex % questions.length];
    c.innerHTML = `<h1>🔢 Считаем с Мишкой</h1>
      <p>Сколько здесь предметов?</p>
      <div class="big-emoji">${q.emoji.repeat(q.n)}</div>
      <div class="choices">${q.answers.map(n => `<button class="choice" data-answer="${n}">${n}</button>`).join("")}</div>
      <div id="feedback" aria-live="polite"></div>`;

    c.querySelectorAll("[data-answer]").forEach(b => {
      b.onclick = () => {
        const f = $("feedback");
        if (+b.dataset.answer === q.n) {
          f.textContent = "Ура! Правильно! Мишка говорит: молодец! ⭐";
          speak("Молодец! Правильно!");
          award();
          state.countIndex++;
        } else {
          f.textContent = "Попробуй ещё раз. Посчитай внимательно! 🐻";
          speak("Попробуй ещё раз");
        }
      };
    });
  }

  if (state.page === "letters") {
    const q = letters[state.letterIndex % letters.length];
    c.innerHTML = `<h1>🐰 Азбука с Зайчиком</h1>
      <p>Познакомься с буквой:</p>
      <div class="letter">${q.l} ${q.l.toLowerCase()}</div>
      <div class="big-emoji">${q.emoji}</div>
      <h2 style="text-align:center">${q.word}</h2>
      <button class="primary" id="say">🔊 Послушать</button>
      <button class="primary" id="next">Следующая буква →</button>`;
    $("say").onclick = () => speak(q.l + ". " + q.word);
    $("next").onclick = () => {
      state.letterIndex++;
      render();
    };
  }

  if (state.page === "coloring") {
    c.innerHTML = `<h1>🎨 Цветная мастерская</h1>
      <p>Выбери цвет и раскрась настроение!</p>
      <div id="picture" style="text-align:center;font-size:100px;padding:20px">🌈</div>
      <div class="paint-buttons" style="text-align:center">
      ${["#f26b6b", "#f5c84c", "#69a8ed", "#67bd83", "#bd91df"].map(x =>
        `<button style="background:${x}" data-color="${x}" aria-label="Выбрать цвет"></button>`
      ).join("")}</div>
      <p class="muted">Это простая цветовая игра; полноценная раскраска появится в следующей версии.</p>`;
    c.querySelectorAll("[data-color]").forEach(b => {
      b.onclick = () => {
        $("picture").style.filter = "saturate(1.7)";
        $("picture").style.color = b.dataset.color;
        speak("Как красиво!");
      };
    });
  }

  if (state.page === "stories") {
    c.innerHTML = `<h1>📖 Сказка про Зайчика</h1>
      <div class="big-emoji">🐰🌟🌳</div>
      <p>Жил-был маленький Зайчик. Однажды он нашёл на лесной полянке блестящую звёздочку. Зайчик позвал друзей, и вместе они помогли звёздочке найти дорогу домой. А потом все устроили весёлый праздник.</p>
      <button class="primary" id="read">🔊 Прочитать сказку</button>`;
    $("read").onclick = () => speak("Жил-был маленький Зайчик. Однажды он нашёл на лесной полянке блестящую звёздочку. Зайчик позвал друзей, и вместе они помогли звёздочке найти дорогу домой. А потом все устроили весёлый праздник.");
  }
}

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

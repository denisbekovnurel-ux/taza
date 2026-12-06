const $ = (s) => document.querySelector(s),
  keys = {
    tasks: "tk_tasks_ky_v1",
    history: "tk_history_ky_v1",
    theme: "tk_theme_ky_v1",
    goal: "tk_goal_ky_v1",
  };
const defaults = [
  "Кайра колдонулуучу баштык даярдап коюу",
  "Батарейканы атайын кабыл алуу жайына өткөрүү",
  "Үйдөгүлөргө сорттоо эрежесин түшүндүрүү",
  "Кагаз менен пластикти өзүнчө чогултуу",
];
let tasks = read(
    keys.tasks,
    defaults.map((title, i) => ({ id: i + 1, title, done: false })),
  ),
  history = read(keys.history, []);
function read(k, f) {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? f;
  } catch {
    return f;
  }
}
function persist() {
  localStorage.setItem(keys.tasks, JSON.stringify(tasks));
  localStorage.setItem(keys.history, JSON.stringify(history));
}
function toast(t) {
  const e = $("#toast");
  e.textContent = t;
  e.classList.add("show");
  setTimeout(() => e.classList.remove("show"), 2100);
}
function kg(n) {
  return `${Number(n.toFixed(1))} кг`;
}
function values() {
  const p = ["plastic", "paper", "glass", "mixed"].map((id) =>
      Math.max(0, Number($("#" + id).value) || 0),
    ),
    rec = p[0] + p[1] + p[2],
    total = rec + p[3];
  return { rec, total, share: total ? Math.round((rec / total) * 100) : 0 };
}
function updateCalc() {
  const v = values();
  $("#resultMain").textContent = `Жалпы: ${kg(v.total)}`;
  (($("#resultShare").textContent = `Кайра иштетүүгө: ${v.share}%`),
    ($("#rec").textContent = kg(v.rec)),
    ($("#week").textContent = kg(v.total * 7)),
    ($("#month").textContent = kg(v.total * 30)),
    ($("#ratio").style.width = v.share + "%"));
}
document
  .querySelectorAll("#plastic,#paper,#glass,#mixed")
  .forEach((x) => x.addEventListener("input", updateCalc));
$("#clearMeasure").onclick = () => {
  ["plastic", "paper", "glass", "mixed"].forEach(
    (id) => ($("#" + id).value = 0),
  );
  updateCalc();
};
$("#saveMeasure").onclick = () => {
  const v = values();
  if (v.total <= 0) return toast("Адегенде салмактарды киргизиңиз.");
  history.unshift({ ...v, date: new Date().toLocaleDateString("ky-KG") });
  history = history.slice(0, 20);
  localStorage.setItem(keys.history, JSON.stringify(history));
  renderHistory();
  updateGoal();
  toast("Өлчөө сакталды.");
};
function renderHistory() {
  const h = $("#history");
  if (!history.length) {
    h.innerHTML =
      '<div class="empty">Азырынча өлчөө жок. Биринчи өлчөөнү сактап көрүңүз.</div>';
  } else
    h.innerHTML = history
      .slice(0, 4)
      .map(
        (x) =>
          `<div class="history-row"><span>${x.date} · ${x.share}% кайра иштетилди</span><b>${kg(x.total)}</b></div>`,
      )
      .join("");
  const total = history.reduce((a, x) => a + x.total, 0),
    rec = history.reduce((a, x) => a + x.rec, 0);
  $("#statKg").textContent = kg(total);
  $("#statShare").textContent =
    (total ? Math.round((rec / total) * 100) : 0) + "%";
  $("#statCount").textContent = history.length;
}
const catalog = [
  [
    "бөтөлкө",
    "Пластик жана металл",
    "Бөтөлкөнү бошотуп, мүмкүн болсо эзип салыңыз. Кабыл алуу эрежесин жергиликтүү жайдан тактаңыз.",
  ],
  [
    "пластик",
    "Пластик жана металл",
    "Таза жана кургак пластикти өзүнчө чогултуңуз. Ар бир пластик түрүн бардык жайлар кабыл ала бербейт.",
  ],
  ["банка", "Пластик жана металл", "Металл банканы бошотуп, чайкап коюңуз."],
  [
    "кагаз",
    "Кагаз жана картон",
    "Кургак, таза кагазды өзүнчө сактаңыз. Майланган кагаз аралаш калдыктарга кетет.",
  ],
  ["картон", "Кагаз жана картон", "Кутуну бүктөп, кургак бойдон өткөрүңүз."],
  [
    "айнек",
    "Айнек",
    "Сындырбай чогултуңуз. Лампалар кадимки айнекке кошулбайт.",
  ],
  [
    "батарейка",
    "Кооптуу калдыктар",
    "Кадимки урнага салбаңыз. Атайын батарейка чогултуу кутусуна тапшырыңыз.",
  ],
  [
    "лампа",
    "Кооптуу калдыктар",
    "Сымап камтышы мүмкүн болгон лампаны сындырбаңыз; атайын кабыл алуу жайына өткөрүңүз.",
  ],
  [
    "дары",
    "Кооптуу калдыктар",
    "Дарыны раковинага же кадимки таштандыга төкпөңүз. Дарыкана же атайын кабыл алуу жайынан тактаңыз.",
  ],
  [
    "кийим",
    "Кайра колдонуу",
    "Жакшы абалда болсо муктаждарга бериңиз же кайра колдонуу пунктун издеңиз.",
  ],
  [
    "тамак",
    "Органикалык калдыктар",
    "Компост жасоого мүмкүн болсо өзүнчө чогултуңуз; этияттаардан мурда жергиликтүү мүмкүнчүлүктү тактаңыз.",
  ],
  [
    "электроника",
    "Электрондук калдыктар",
    "Эски телефон, зым жана кубаттагычты электрондук калдыктарды кабыл алуучу жайга тапшырыңыз.",
  ],
];
function lookup() {
  const q = $("#itemSearch").value.trim().toLocaleLowerCase("ky");
  if (!q) return toast("Издөө үчүн буюмдун атын жазыңыз.");
  const found = catalog.find((x) => x[0].includes(q) || q.includes(x[0]));
  $("#answer").classList.add("show");
  $("#answerTitle").textContent = found ? found[1] : "Так жооп табылган жок";
  $("#answerText").textContent = found
    ? found[2]
    : "Башкача атап издеп көрүңүз. Кабыл алуу мүмкүнчүлүгү аймакка жараша айырмаланат.";
}
$("#findItem").onclick = lookup;
$("#itemSearch").addEventListener("keydown", (e) => {
  if (e.key === "Enter") lookup();
});
["Бөтөлкө", "Кагаз", "Батарейка", "Кийим", "Эски телефон"].forEach((t) => {
  const b = document.createElement("button");
  b.className = "chip";
  b.textContent = t;
  b.onclick = () => {
    $("#itemSearch").value = t;
    lookup();
  };
  $("#chips").append(b);
});
function renderTasks() {
  const list = $("#tasks");
  list.innerHTML = "";
  tasks.forEach((t) => {
    const li = document.createElement("li");
    li.className = "task" + (t.done ? " done" : "");
    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = t.done;
    cb.setAttribute("aria-label", t.title);
    cb.onchange = () => {
      t.done = cb.checked;
      localStorage.setItem(keys.tasks, JSON.stringify(tasks));
      renderTasks();
    };
    const text = document.createElement("span");
    text.textContent = t.title;
    const del = document.createElement("button");
    del.className = "remove";
    del.type = "button";
    del.textContent = "×";
    del.setAttribute("aria-label", "Ишти өчүрүү");
    del.onclick = () => {
      tasks = tasks.filter((x) => x.id !== t.id);
      localStorage.setItem(keys.tasks, JSON.stringify(tasks));
      renderTasks();
    };
    li.append(cb, text, del);
    list.append(li);
  });
  const done = tasks.filter((t) => t.done).length,
    p = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  (($("#taskSummary").textContent = `${done} / ${tasks.length} иш аткарылды`),
    ($("#taskPercent").textContent = p + "%"),
    ($("#taskBar").style.width = p + "%"));
}
$("#addTask").onsubmit = (e) => {
  e.preventDefault();
  const title = $("#taskInput").value.trim();
  if (!title) return;
  tasks.push({ id: Date.now(), title, done: false });
  localStorage.setItem(keys.tasks, JSON.stringify(tasks));
  $("#taskInput").value = "";
  renderTasks();
  toast("Иш тизмеге кошулду.");
};
$("#goal").value = localStorage.getItem(keys.goal) || 20;
$("#goal").oninput = () => {
  localStorage.setItem(keys.goal, $("#goal").value);
  updateGoal();
};
function updateGoal() {
  const goal = Math.max(1, Number($("#goal").value) || 20),
    sum = history.reduce((a, x) => a + x.rec, 0),
    percent = Math.min(100, Math.round((sum / goal) * 100));
  $("#goalBar").style.width = percent + "%";
  $("#goalText").textContent =
    `Сакталган өлчөөлөр: ${kg(sum)} / ${goal} кг · ${percent}%`;
}
$("#themeBtn").onclick = () => {
  document.body.classList.toggle("dark");
  localStorage.setItem(
    keys.theme,
    document.body.classList.contains("dark") ? "dark" : "light",
  );
};
if (localStorage.getItem(keys.theme) === "dark")
  document.body.classList.add("dark");
$("#reportBtn").onclick = async () => {
  const v = values(),
    text = `Таза кадам — калдыктар боюнча жыйынтык\nЖалпы: ${kg(v.total)}\nКайра иштетүүгө ылайыктуу: ${kg(v.rec)} (${v.share}%)\nАралаш калдыктар: ${kg(v.total - v.rec)}`;
  try {
    await navigator.clipboard.writeText(text);
    toast("Жыйынтык көчүрүлдү.");
  } catch {
    toast(text);
  }
};
$("#today").textContent = new Intl.DateTimeFormat("ky-KG", {
  weekday: "long",
  day: "numeric",
  month: "long",
}).format(new Date());
updateCalc();
renderHistory();
renderTasks();
updateGoal();

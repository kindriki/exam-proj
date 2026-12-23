import { onAuthStateChanged, signOut } from "firebase/auth";
import { collection, doc, getDoc, getDocs, addDoc,
         updateDoc, deleteDoc, query, orderBy } from "firebase/firestore";
import { auth, db } from "./firebase-config.js";

const teams = collection(db, "teams");
const panel = document.querySelector("section");
const form = document.querySelector("form");
const fields = form.elements;
const body = document.querySelector("tbody");
const title = document.querySelector("#title");
const submit = form.querySelector('[type="submit"]');
const cancel = document.querySelector("#cancel");
const message = document.querySelector("#message");
let editing = null;

function edit(record) {
  editing = record ? record.ref : null;
  form.reset();
  title.textContent = editing ? "Изменение команды" : "Новая команда";
  submit.textContent = editing ? "Сохранить" : "Добавить";
  cancel.hidden = !editing;
  if (editing) {
    const team = record.data();
    fields.name.value = team.name;
    fields.city.value = team.city;
    fields.coach.value = team.coach;
    fields.points.value = team.points;
    fields.name.focus();
  }
}

cancel.onclick = () => edit(null);

function button(text, style, action) {
  const btn = document.createElement("button");
  btn.textContent = text;
  btn.className = style;
  btn.onclick = action;
  return btn;
}

async function load() {
  const snapshot = await getDocs(query(teams, orderBy("points", "desc")));
  body.replaceChildren();
  if (snapshot.empty) {
    const cell = body.insertRow().insertCell();
    cell.colSpan = 5;
    cell.textContent = "Команд пока нет";
  }
  for (const record of snapshot.docs) {
    const t = record.data();
    const row = body.insertRow();
    for (const value of [t.name, t.city, t.coach, t.points]) {
      row.insertCell().textContent = value;
    }
    const actions = row.insertCell();
    actions.append(
      button("Изменить", "link", () => edit(record)),
      button("Удалить", "danger", () => {
        if (confirm("Удалить команду «" + t.name + "»?")) {
          change(() => deleteDoc(record.ref));
        }
      })
    );
  }
}

function showError(error) {
  message.textContent = "Ошибка Firebase " + error.code;
  console.error(error);
}

async function change(operation) {
  panel.inert = true;
  message.textContent = "";
  try {
    await operation();
    edit(null);
    await load();
  } catch (error) {
    showError(error);
  } finally {
    panel.inert = false;
  }
}

form.onsubmit = event => {
  event.preventDefault();
  const team = {
    name: fields.name.value.trim(),
    city: fields.city.value.trim(),
    coach: fields.coach.value.trim(),
    points: fields.points.valueAsNumber
  };
  if (!team.name || !team.city || !team.coach) {
    message.textContent = "Заполните все поля без пустых строк";
    return;
  }
  if (editing) change(() => updateDoc(editing, team));
  else change(() => addDoc(teams, team));
};

document.querySelector("#logout").onclick = () => signOut(auth).catch(showError);

onAuthStateChanged(auth, async user => {
  panel.hidden = true;
  body.replaceChildren();
  if (!user) return location.replace("./index.html");
  try {
    const profile = await getDoc(doc(db, "users", user.uid));
    if (profile.data()?.role !== "admin") return await signOut(auth);
    await load();
    message.textContent = "";
    panel.hidden = false;
  } catch (error) {
    showError(error);
  }
});
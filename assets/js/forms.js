import { monsters, challenge, attributes, actor, creature } from "./combat.js";
import { action, button, small, closeButton, icon, portrait, sheet, conditions, esc, d20 } from "./view.js";

export function show(title, body, kind = "") {
  const el = document.getElementById("dialog");
  el.className = kind;
  const notice = document.getElementById("notice");
  if (notice) notice.hidden = true;
  el.innerHTML = `<div class="dialog-title row"><h2 id="dialog-title">${esc(title)}</h2>${closeButton()}</div>${body}`;
  if (!el.open) el.showModal();
  el.scrollTop = 0;
  (el.querySelector("[autofocus]") || el.querySelector("button")).focus({ preventScroll: true });
}
export const submit = (label, cls = "gold") => `<button class="${cls}" type="submit">${label}</button>`;
const options = (arr) => arr.map(([v, n]) => `<option value="${esc(v)}">${esc(n)}</option>`).join("");
const choices = (arr) => options(arr.map((v) => [v, v]));
const field = (label, key, value, params = 'required maxlength="60"') =>
  `<label>${label}<input name="${key}" value="${esc(value)}" ${params}></label>`;
const boxes = [...monsters.values()].sort((a, b) => a.name.localeCompare(b.name));
const types = [...new Set(boxes.map((m) => m.type))].sort();
const levels = [...new Set(boxes.map((m) => m.challenge_rating))].sort((a, b) => a - b);
const unseen = (filters) =>
  `<label class="row unseen"><input type="checkbox" id="unseen" ${filters.hidden ? "checked" : ""}>Add hidden from players</label>`;
export function bestiaryDialog(filters) {
  show(
    "Add combatant",
    `<div class="row choices">
    ${button("create", "Custom combatant", "user-round-plus", "outline accent")}
    ${button("parties", "Saved parties", "users-round")}</div>
    <div class="row subhead"><h3>Bestiary</h3><span id="count"></span></div>
    <div class="filters"><label class="search">${icon("search")}<input id="search" placeholder="Search monsters" aria-label="Search monsters" type="search" autocomplete="off" autofocus value="${esc(filters.search)}"></label>
    <select id="type" aria-label="Creature type"><option value="">All types</option>${choices(types)}</select>
    <select id="cr" aria-label="Challenge rating"><option value="">Any CR</option>${options(levels.map((v) => [v, "CR " + challenge(v)]))}</select></div>
    ${unseen(filters)}<div id="results"></div>
    <div class="row footer"><span id="feedback" role="status"></span>${button("close", "Done", "check", "gold")}</div>`,
    "library",
  );
  document.querySelector("#type").value = filters.type;
  document.querySelector("#cr").value = filters.cr;
  listMonsters(filters);
}
export function listMonsters(filters) {
  const results = boxes.filter(
    (m) =>
      (!filters.type || filters.type === m.type) &&
      (!filters.cr || +filters.cr === m.challenge_rating) &&
      m.name.toLowerCase().includes(filters.search.toLowerCase().trim()),
  );
  document.querySelector("#count").textContent = results.length + " creatures";
  document.querySelector("#results").innerHTML =
    results
      .map(
        (m) => `<div class="row monster">
      ${action("preview:" + m.index, "View " + m.name, `${portrait(creature(m.index))}<span>${esc(m.name)}<small>${esc(m.size)} ${esc(m.type)}</small></span>`, "item")}
      <span>CR ${challenge(m.challenge_rating)}</span>${small("add:" + m.index, "Add " + m.name, "plus")}
    </div>`,
      )
      .join("") || '<p class="empty">No monsters match. Try a different name, type or rating.</p>';
}
export function preview(key, filters) {
  const r = creature(key);
  show(
    "Bestiary",
    `<div class="row choices">${button("back", "Bestiary", "chevron-left")}${button("add-one:" + key, "Add to encounter", "plus", "gold")}</div>${unseen(filters)}${sheet(r, "preview")}`,
    "wide",
  );
}
export function actorForm(r = actor(), edit = false) {
  const number = (min, max) => `required type="number" min="${min}" max="${max}"`;
  show(
    edit ? "Edit combatant" : "Custom combatant",
    `<form data-form="actor" data-id="${edit ? r.id : ""}">
  <div class="fields">
    ${field("Name", "name", r.name, 'required maxlength="60" autofocus pattern=".*\\S.*"')}
    ${field("Class or type", "role", r.role, 'required maxlength="50" pattern=".*\\S.*"')}
    ${field("Current HP", "hp", r.hp, number(0, 9999))}
    ${field("Maximum HP", "max", r.max, number(1, 9999))}
    ${field("Armor class", "ac", r.ac, number(0, 100))}
    ${field("Initiative", "init", r.initiative ?? "", 'type="number" min="-99" max="999" placeholder="Auto"')}
  </div>
  <div class="scores">${attributes.map((k, i) => field(k.slice(0, 3).toUpperCase(), k, r.scores[i], number(1, 99))).join("")}</div>
  <div class="options">
    <label><input name="pc" type="checkbox" ${r.pc ? "checked" : ""}> Party member</label>
    <label><input name="hidden" type="checkbox" ${r.hidden ? "checked" : ""}> Hidden from players</label>
  </div>
  <fieldset><legend>Portrait</legend><div class="portraits">${Array.from({ length: 16 }, (_, i) => i)
    .concat(null)
    .map(
      (image) =>
        `<label><input type="radio" aria-label="${image === null ? "Default portrait" : "Portrait " + (image + 1)}" name="image" value="${image ?? ""}" ${r.image === image ? "checked" : ""}>${portrait({ image, role: r.role })}</label>`,
    )
    .join("")}</div></fieldset>
  <div class="row footer">${button("close", "Cancel")}${submit(edit ? "Save changes" : "Add combatant")}</div></form>`,
  );
}
export function hpForm(r) {
  show(
    r.name,
    `<form data-form="hp" data-id="${r.id}"><p>${r.hp} / ${r.max} hit points</p>
    ${field("Amount", "amount", "", 'required autofocus type="number" min="0" max="9999" inputmode="numeric" placeholder="0"')}
    <div class="row amounts">${[1, 5, 10, 20].map((n) => button("amount:" + n, "+" + n)).join("")}</div>
    <div class="row footer"><button name="damage" class="harm">${icon("sword")} Damage</button><button name="heal" class="heal">${icon("heart")} Heal</button><button name="set" class="outline">Set HP</button></div></form>`,
    "compact",
  );
}
export function manage(r, e) {
  const items = [
    ["edit", "Edit combatant", "pencil"],
    ["hp", "Change hit points", "heart"],
    ["conditions", "Conditions", "sparkles"],
    ["activate", "Take turn now", "swords"],
    ["hide", r.hidden ? "Reveal to players" : "Hide from players", r.hidden ? "eye" : "eye-off"],
    ["copy", "Duplicate", "copy"],
    ["remove", "Remove from encounter", "trash-2"],
  ];
  show(
    r.name,
    items
      .map(([k, label, i]) =>
        button(
          k + ":" + r.id,
          label,
          i,
          "menu " + (k === "remove" ? "danger" : ""),
          k === "activate" && r.id === e.active ? "disabled" : "",
        ),
      )
      .join(""),
    "compact",
  );
}
export function conditionForm(r) {
  show(
    "Conditions · " + r.name,
    `<form data-form="conditions" data-id="${r.id}"><div class="options checks">
    ${conditions.map((c) => `<label><input type="checkbox" name="status" value="${c}" ${r.conditions.includes(c) ? "checked" : ""}>${c}</label>`).join("")}</div>
    <div class="row footer">${button("clear", "Clear all")}${submit("Apply conditions")}</div></form>`,
  );
}
export function library(state) {
  show(
    "Encounters",
    `<p>Changes save in this browser. Switch encounters to pause the timer.</p>
    <div class="row choices">${button("new", "New encounter", "plus", "gold")}${button("rename", "Rename", "pencil")}${button("scene", "Scenery", "mountain")}${button("clone", "Duplicate", "copy")}</div>
    ${state.games.map((g) => `<div class="row monster">${action("load:" + g.id, "Open " + g.name, `${icon(g.id === state.id ? "check" : "folder-open")}<span>${esc(g.name)}<small>Round ${g.round} · ${g.rows.length} combatants</small></span>`, "item")}${small("delete:" + g.id, "Delete " + g.name, "trash-2", state.games.length === 1 ? "disabled" : "")}</div>`).join("")}
    ${button("demo", "Add a copy of the sample encounter", "refresh-cw", "menu")}`,
  );
}
export function parties(state, e) {
  const count = e.rows.filter((r) => r.pc).length;
  show(
    "Parties",
    `<p>Save the ${count} party member${count === 1 ? "" : "s"} in this encounter at full health, without conditions or initiative. Their stats and private notes come along.</p>
   ${button("save-party", "Save current party", "save", "gold", count ? "" : "disabled")}
   ${state.parties.map((p) => `<div class="row monster"><div class="item"><span>${esc(p.name)}<small>${p.members.map((r) => esc(r.name)).join(", ")}</small></span></div>${small("bring:" + p.id, "Add " + p.name, "plus")}${small("forget:" + p.id, "Delete " + p.name, "trash-2")}</div>`).join("") || "<p>No saved parties yet.</p>"}
   ${button("create", "Create a character", "user-round-plus", "menu")}`,
  );
}
export function naming(type, title, name = "") {
  show(
    title,
    `<form data-form="${type}">${field("Name", "name", name, 'required autofocus maxlength="55" pattern=".*\\S.*"')}<div class="row footer">${button("close", "Cancel")}${submit("Save")}</div></form>`,
    "compact",
  );
}
export function confirmDelete(type, item) {
  show(
    "Delete " + item.name + "?",
    `<p>This permanently deletes the saved ${type === "forget" ? "party" : "encounter"} from this browser.</p><div class="row footer">${button("close", "Cancel")}${button("confirm-" + type + ":" + item.id, "Delete", "trash-2", "harm")}</div>`,
    "compact",
  );
}
export function rollOptions() {
  show(
    "Roll initiative",
    `<p>Roll a d20 plus each combatant’s Dexterity modifier. Ties go to the higher Dexterity score.</p>
    ${button("initiative:all", "Reroll everyone", "dices", "menu")}
    ${button("initiative:monsters", "Reroll enemies only", "skull", "menu")}
    ${button("initiative:missing", "Roll only missing scores", "plus", "menu")}
    <p>Rerolling starts at the top of the order. Rolling missing scores keeps the current turn.</p>`,
    "compact",
  );
}
export function logDialog(e) {
  show(
    "Combat log",
    e.log
      .map((l) => `<div class="logline"><small>Round ${l.round}</small><span>${esc(l.text)}</span></div>`)
      .join("") || "<p>Turns, rolls and changes will appear here.</p>",
  );
}
export function diceForm() {
  show(
    "Custom roll",
    `<form data-form="roll">${field("Dice", "dice", "2d6+3", 'autofocus required maxlength="24"')}<p id="rollError" role="alert"></p><div class="row footer">${submit(d20() + " Roll dice")}</div></form>`,
    "compact",
  );
}
export function settings(state) {
  show(
    "Settings",
    `${button("theme", state.day ? "Use dark theme" : "Use light theme", state.day ? "moon" : "sun", "menu")}
    ${button("reset-time", "Reset encounter timer", "timer", "menu")}
    <h3>At the table</h3>
    <p>Pick an encounter by its name. Click a portrait to inspect, an initiative score to edit or a health bar to deal damage. Defeated enemies skip their turns. Party members keep theirs at zero HP.</p>
    <p>Player view opens a second window. Share only that window. It shows visible names, portraits, turn order, the round and whether someone is down or bloodied.</p>
    <p>Press <kbd>N</kbd> for next turn, <kbd>U</kbd> to undo, <kbd>A</kbd> to add, or <kbd>D</kbd> for dice.</p>
    <h3>Warforged 5e</h3>
    <p>Created by Cort Robinson and Jacob Scott. The sample encounter is fictional.</p>
    <details><summary>Credits and licenses</summary><p>This work includes material taken from the System Reference Document 5.1 (“SRD 5.1”) by Wizards of the Coast LLC and available at <a href="https://dnd.wizards.com/resources/systems-reference-document">https://dnd.wizards.com/resources/systems-reference-document</a>. The SRD 5.1 is licensed under the Creative Commons Attribution 4.0 International License available at <a href="https://creativecommons.org/licenses/by/4.0/legalcode">https://creativecommons.org/licenses/by/4.0/legalcode</a>.</p>
    <p>Monster data adapted from 5e-bits. <a href="./NOTICE.md" target="_blank" rel="noopener">Open source credits</a> · <a href="./about.html" target="_blank" rel="noopener">About Warforged5e</a></p></details>`,
  );
}

export function scenery(e) {
  show(
    "Encounter scenery",
    Object.entries({ keep: "Emberfall Keep", veil: "The Verdant Veil", ice: "Frostlight Fjord" })
      .map(([id, name]) =>
        action(
          "background:" + id,
          name,
          esc(name) + (e.scene === id ? icon("check") : ""),
          "landscape",
          `data-scene="${id}" aria-pressed="${e.scene === id}"`,
        ),
      )
      .join(""),
  );
}
export function targets(e, amount) {
  show(
    "Apply roll",
    `<form data-form="target"><label>Combatant<select name="target" required autofocus><option value="">Choose a target</option>${options(e.rows.map((r) => [r.id, r.name + " · " + r.hp + " HP"]))}</select></label>
  ${field("Hit points", "amount", amount, 'required type="number" min="0" max="100000"')}
  <div class="row footer"><button name="damage" class="harm">${icon("sword")} Damage</button><button name="heal" class="heal">${icon("heart")} Heal</button></div></form>`,
    "compact",
  );
}

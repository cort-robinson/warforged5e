import {
  actor,
  encounter,
  demo,
  partyFrom,
  playerData,
  saveLog,
  changeHP,
  addActor,
  removeActor,
  advance,
  eligible,
  sortOrder,
  rollInitiative,
  rollDice,
  attributes,
  creature,
  pause,
  uid,
  current,
} from "./combat.js";
import { dm, playerView, esc, time, sheet, small } from "./view.js";
import * as forms from "./forms.js";

const $ = (s) => document.querySelector(s);
const dialog = $("#dialog"),
  app = $("#app");
const origin = location.protocol === "file:" ? "null" : location.origin;
const messageOrigin = location.protocol === "file:" ? "*" : origin;
const inAudience = new URLSearchParams(location.search).has("players");

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker
    .register("./pwabuilder-sw.js")
    .catch(() => console.warn("Offline cache unavailable"));
}
if (inAudience) {
  document.title = "Warforged 5e · Player view";
  document.body.className = "audience";
  app.innerHTML = playerView({ round: 1, rows: [] });
  window.addEventListener("message", (event) => {
    if (event.source !== window.opener || event.origin !== origin || event.data?.type !== "order") return;
    app.dataset.scene = event.data.view.scene;
    app.innerHTML = playerView(event.data.view);
    const active = $(".public-row.active");
    if (active && innerWidth > 730) active.scrollIntoView({ block: "nearest" });
  });
  app.addEventListener("click", (event) => {
    if (event.target.closest('[data-do="full"]')) {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen?.();
    }
  });
  window.opener?.postMessage("ready", messageOrigin);
  // A reload drops the DM's WindowProxy. Let the projector reintroduce itself.
  setInterval(() => {
    if (window.opener && !window.opener.closed) window.opener.postMessage("connected?", messageOrigin);
  }, 2000);
} else {
  runTable();
}

function runTable() {
  const key = "warforged.table.v1";
  let state,
    stored,
    unavailable = false,
    stale = false,
    recovered = false;
  try {
    stored = localStorage.getItem(key);
    if (stored !== null) {
      try {
        state = JSON.parse(stored);
        if (
          !Array.isArray(state?.parties) ||
          !Array.isArray(state?.games) ||
          !state.games.some((g) => g.id === state.id && Array.isArray(g.rows))
        )
          throw new Error("Invalid save");
      } catch {
        state = null;
        // Preserve the raw save before allowing any write of the replacement.
        localStorage.setItem(key + ".recovery." + Date.now(), stored);
        recovered = true;
      }
    }
  } catch {
    unavailable = true;
  }
  if (!state) {
    const sample = demo();
    state = { games: [sample], id: sample.id, parties: [partyFrom(sample, "The Ember Guard")], day: false };
  }
  let e = state.games.find((g) => g.id === state.id);
  let selected = e.active,
    screen,
    noticeTimer,
    history = [];
  const filters = { search: "", type: "", cr: "", hidden: false };
  const entry = (id) => e.rows.find((r) => r.id === id);
  const tell = (msg) => {
    $("#announcement").textContent = msg;
  };
  function notice(message, result) {
    clearTimeout(noticeTimer);
    const box = $("#notice") || document.createElement("div");
    box.id = "notice";
    (dialog.open ? dialog : document.body).append(box);
    box.innerHTML = `<span>${esc(message)}</span>${small("dismiss", "Dismiss", "x")}`;
    if (result) {
      box.insertAdjacentHTML("afterbegin", `<b class="result">${result.total}</b>`);
      if (e.rows.length && result.total > 0 && (!dialog.open || dialog.querySelector(".wide [data-notes]")))
        box.insertAdjacentHTML(
          "beforeend",
          `<button class="outline" data-do="target:${result.total}">Apply</button>`,
        );
    }
    box.hidden = false;
    tell(message);
    noticeTimer = setTimeout(() => (box.hidden = true), result ? 10000 : 4500);
  }
  function publicUpdate() {
    if (screen && !screen.closed) screen.postMessage({ type: "order", view: playerData(e) }, messageOrigin);
  }
  window.addEventListener("message", (event) => {
    if (event.origin !== origin || !event.source || event.source.opener !== window) return;
    if (event.data === "connected?" && !screen) {
      screen = event.source;
      publicUpdate();
    } else if (event.data === "ready" && event.source === screen) publicUpdate();
  });
  function project() {
    if (!screen || screen.closed) {
      const url = new URL(location.href);
      url.search = "players";
      url.hash = "";
      screen = window.open(url, "warforged-players", "popup,width=1200,height=830");
    }
    if (screen) screen.focus();
    else notice("Allow pop-ups for this site to open player view.");
  }
  function render() {
    document.documentElement.dataset.theme = state.day ? "day" : "night";
    const focus = document.activeElement?.dataset.do;
    const notesOpen = $(".journal")?.open;
    dialog.dataset.scene = app.dataset.scene = e.scene;
    app.innerHTML = dm(e, selected, history.length > 0);
    $(".journal").open = !!notesOpen;
    if (focus) app.querySelector(`[data-do="${CSS.escape(focus)}"]`)?.focus({ preventScroll: true });
    if (unavailable || stale) {
      app.insertAdjacentHTML(
        "afterbegin",
        `<div class="alert" role="alert">${stale ? "Another tab changed these encounters. Reload to resume saving." : "Browser storage unavailable. Changes will only last in this tab."}</div>`,
      );
    }
    if (recovered && !unavailable && !stale) {
      app.insertAdjacentHTML(
        "afterbegin",
        '<div class="alert" role="alert">Could not read the saved table. A recovery copy was kept in local storage. Starting with the sample encounter.</div>',
      );
    }
    publicUpdate();
  }
  function persist() {
    if (stale || unavailable) return;
    try {
      if (localStorage.getItem(key) !== stored) {
        stale = true;
        render();
        return;
      }
      const value = JSON.stringify(state);
      localStorage.setItem(key, value);
      stored = value;
    } catch {
      unavailable = true;
      render();
    }
  }
  window.addEventListener("storage", (event) => {
    if ((event.key === key || event.key === null) && event.newValue !== stored) {
      stale = true;
      render();
    }
  });
  function finish(text) {
    if (text) {
      saveLog(e, text);
      tell(text);
    }
    persist();
    render();
  }
  function snapshot() {
    history.push({ game: structuredClone(e), selected });
    if (history.length > 40) history.shift();
  }
  function undo() {
    if (!history.length) return;
    const prior = history.pop();
    Object.assign(e, prior.game);
    selected = prior.selected;
    finish();
    notice("Last change undone");
  }
  function switchTo(game) {
    pause(e);
    state.id = game.id;
    e = game;
    selected = e.active;
    history = [];
    finish();
    window.scrollTo(0, 0);
  }
  function openGame(game) {
    state.games.unshift(game);
    switchTo(game);
  }
  function follow() {
    selected = e.active;
    const row = $(".fighter.active");
    if (!row) return;
    const bounds = row.getBoundingClientRect();
    if (bounds.top < 0 || bounds.bottom > innerHeight) row.scrollIntoView({ block: "center" });
  }
  function next(step) {
    if (!e.rows.some(eligible)) return;
    snapshot();
    if (!e.active) {
      rollInitiative(e, "missing");
      if (e.started === null) e.started = Date.now();
    } else advance(e, step);
    selected = e.active;
    finish("Turn · " + current(e).name);
    follow();
    const target = $(".fighter.active .portrait");
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      target?.animate(
        [
          { filter: "brightness(1.6)", outlineColor: "#fff3c6", outlineOffset: "7px" },
          { filter: "brightness(1)", outlineColor: "var(--gold)", outlineOffset: "2px" },
        ],
        { duration: 520, easing: "ease-out" },
      );
    }
    if (matchMedia("(max-width: 960px)").matches) notice("Round " + e.round + " · " + current(e).name);
  }
  function add(source) {
    snapshot();
    const r = addActor(e, source);
    selected = r.id;
    finish("Added " + r.name);
    return r;
  }
  function check(expr, label = "Quick roll") {
    const result = rollDice(expr);
    const message =
      `${label} · ${expr} → ${result.total}` +
      (result.rolls.length > 1 || result.modifier ? `   [${result.rolls.join(", ")}]` : "");
    saveLog(e, message);
    persist();
    notice(message, result);
  }
  function perform(key, el) {
    const [k, id] = key.split(":"),
      r = entry(id);
    const party = state.parties.find((p) => p.id === id),
      game = state.games.find((g) => g.id === id);
    switch (k) {
      case "home":
        window.scrollTo(0, 0);
        break;
      case "project":
        project();
        break;
      case "close":
        dialog.close();
        break;
      case "dismiss":
        $("#notice").hidden = true;
        break;
      case "settings":
        forms.settings(state);
        break;
      case "theme":
        state.day = !state.day;
        persist();
        render();
        forms.settings(state);
        break;
      case "timer":
      case "reset-time":
        snapshot();
        if (k === "reset-time") {
          pause(e);
          e.elapsed = 0;
          dialog.close();
        } else if (e.started === null) e.started = Date.now();
        else pause(e);
        finish();
        break;
      case "undo":
        undo();
        break;
      case "prev":
        next(-1);
        break;
      case "next":
        next(1);
        break;
      case "sort":
        snapshot();
        sortOrder(e);
        finish("Sorted initiative");
        notice("Sorted by initiative");
        break;
      case "roll-init":
        forms.rollOptions();
        break;
      case "initiative":
        snapshot();
        const entering = !e.active;
        rollInitiative(e, id);
        if (entering && e.active && e.started === null) e.started = Date.now();
        selected = e.active;
        dialog.close();
        finish("Initiative · " + e.rows.map((r) => r.name + " " + (r.initiative ?? "–")).join(", "));
        break;
      case "inspect":
        selected = id;
        render();
        if (matchMedia("(max-width: 960px)").matches) forms.show("Combatant", sheet(r, "wide"), "wide");
        break;
      case "expand":
        forms.show("Combatant", sheet(r, "wide"), "wide");
        break;
      case "more":
        forms.manage(r, e);
        break;
      case "edit":
        forms.actorForm(r, true);
        break;
      case "create":
        forms.actorForm();
        break;
      case "hp":
        forms.hpForm(r);
        break;
      case "amount": {
        const input = $('input[name="amount"]');
        input.value = Number(input.value) + Number(id);
        input.focus();
        break;
      }
      case "clear":
        dialog.querySelectorAll('[name="status"]').forEach((box) => (box.checked = false));
        break;
      case "conditions":
        forms.conditionForm(r);
        break;
      case "activate":
        snapshot();
        e.active = selected = id;
        dialog.close();
        finish("Turn · " + r.name);
        break;
      case "copy":
        dialog.close();
        add(r);
        break;
      case "hide":
        snapshot();
        r.hidden = !r.hidden;
        dialog.close();
        finish(r.name + (r.hidden ? " hidden from players" : " revealed to players"));
        break;
      case "remove":
        snapshot();
        removeActor(e, id);
        if (selected === id) selected = e.active;
        dialog.close();
        finish("Removed " + r.name);
        break;
      case "bestiary":
        Object.assign(filters, { search: "", type: "", cr: "", hidden: false });
        forms.bestiaryDialog(filters);
        break;
      case "preview":
        forms.preview(id, filters);
        break;
      case "back":
        forms.bestiaryDialog(filters);
        break;
      case "add":
      case "add-one": {
        const added = add({ ...creature(id), hidden: filters.hidden });
        if (k === "add-one") dialog.close();
        else $("#feedback").textContent = "Added " + added.name;
        break;
      }
      case "scene":
        forms.scenery(e);
        break;
      case "background":
        snapshot();
        e.scene = id;
        dialog.close();
        finish();
        break;
      case "library":
        forms.library(state);
        break;
      case "new":
        forms.naming("new", "New encounter");
        break;
      case "rename":
        forms.naming("rename", "Rename encounter", e.name);
        break;
      case "clone":
        forms.naming("clone", "Duplicate encounter", (e.name + " copy").slice(0, 55));
        break;
      case "demo":
        dialog.close();
        openGame(demo());
        break;
      case "load":
        dialog.close();
        if (game !== e) switchTo(game);
        break;
      case "delete":
      case "forget":
        forms.confirmDelete(k, game || party);
        break;
      case "confirm-delete":
        if (state.games.length < 2) return;
        state.games = state.games.filter((g) => g.id !== id);
        if (game === e) switchTo(state.games[0]);
        else persist();
        forms.library(state);
        break;
      case "confirm-forget":
        state.parties = state.parties.filter((p) => p.id !== id);
        persist();
        forms.parties(state, e);
        break;
      case "parties":
        forms.parties(state, e);
        break;
      case "save-party":
        forms.naming("party", "Save party");
        break;
      case "bring":
        snapshot();
        party.members.forEach((p) => addActor(e, p));
        dialog.close();
        finish("Added party · " + party.name);
        break;
      case "log":
        forms.logDialog(e);
        break;
      case "target":
        $("#notice").hidden = true;
        forms.targets(e, Number(id));
        break;
      case "custom":
        forms.diceForm();
        break;
      case "roll":
        check(id);
        break;
      case "check": {
        const name = r?.name || dialog.querySelector(".sheet-name h2")?.textContent;
        check(el.dataset.dice, name + " · " + el.dataset.label);
        break;
      }
      case "details": {
        const p = el.closest(".move").querySelector("p");
        p.hidden = !p.hidden;
        el.setAttribute("aria-expanded", String(!p.hidden));
        break;
      }
      case "tab": {
        const body = el.closest(".sheet-body");
        body.querySelectorAll(".tab").forEach((t) => t.setAttribute("aria-pressed", String(el === t)));
        body.querySelectorAll("[data-page]").forEach((p) => (p.hidden = p.dataset.page !== id));
        break;
      }
    }
  }
  document.addEventListener("click", (event) => {
    const el = event.target.closest("[data-do]");
    if (el) {
      perform(el.dataset.do, el);
      return;
    }
    const row = event.target.closest("[data-row]");
    if (row) perform("inspect:" + row.dataset.row);
    if (event.target === dialog) {
      const b = dialog.getBoundingClientRect();
      if (
        event.clientX < b.left ||
        event.clientX > b.right ||
        event.clientY < b.top ||
        event.clientY > b.bottom
      )
        dialog.close();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.repeat ||
      dialog.open ||
      event.target.matches("input,textarea,select")
    )
      return;
    const key = { n: "next", u: "undo", a: "bestiary", d: "custom" }[event.key.toLowerCase()];
    if (key) {
      event.preventDefault();
      perform(key);
    }
  });
  document.addEventListener("focusin", (event) => {
    if (event.target.matches("textarea")) event.target.dataset.fresh = "1";
  });
  document.addEventListener("input", (event) => {
    const t = event.target;
    if (t.id === "unseen") {
      filters.hidden = t.checked;
    } else if (t.matches("#search,#cr,#type")) {
      filters[t.id] = t.value;
      forms.listMonsters(filters);
    } else if (t.matches("textarea")) {
      const target = entry(t.dataset.notes) || e;
      if (t.dataset.fresh) {
        snapshot();
        delete t.dataset.fresh;
        app.querySelector("[data-do=undo]").disabled = false;
      }
      target.notes = t.value;
      persist();
      if (dialog.contains(t)) {
        const mirror = app.querySelector(`[data-notes="${target.id}"]`);
        if (mirror) mirror.value = t.value;
      }
    } else if (t.name === "max" && t.form.dataset.form === "actor") {
      const hp = t.form.elements.hp;
      if (!t.form.dataset.id && hp.value === hp.defaultValue) {
        hp.value = t.value;
        hp.defaultValue = t.value;
      }
    }
  });
  document.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.target;
    const data = new FormData(form),
      v = Object.fromEntries(data);
    const r = entry(form.dataset.id),
      name = v.name?.trim();
    switch (form.dataset.form) {
      case "target": {
        const target = entry(v.target);
        snapshot();
        const before = target.hp;
        changeHP(target, event.submitter?.name === "heal" ? +v.amount : -v.amount);
        finish(`${target.name} · ${before} → ${target.hp} HP`);
        break;
      }
      case "new":
        dialog.close();
        openGame(encounter(name));
        return;
      case "clone": {
        const copy = structuredClone(e);
        copy.id = uid();
        copy.name = name;
        pause(copy);
        dialog.close();
        openGame(copy);
        return;
      }
      case "rename":
        snapshot();
        e.name = name;
        finish();
        break;
      case "party":
        state.parties.push(partyFrom(e, name));
        persist();
        forms.parties(state, e);
        return;
      case "roll":
        try {
          rollDice(v.dice, () => 0);
        } catch (error) {
          $("#rollError").textContent = error.message;
          return;
        }
        dialog.close();
        check(v.dice);
        return;
      case "actor": {
        const values = {
          name,
          role: v.role.trim(),
          max: +v.max,
          hp: Math.min(+v.max, +v.hp),
          ac: +v.ac,
          pc: !!v.pc,
          hidden: !!v.hidden,
          scores: attributes.map((k) => +v[k]),
          initiative: v.init === "" ? null : +v.init,
          image: v.image === "" ? null : +v.image,
        };
        if (!r) add(actor(values));
        else {
          snapshot();
          Object.assign(r, values);
          sortOrder(e);
          selected = r.id;
          finish("Updated " + r.name);
        }
        break;
      }
      case "conditions":
        snapshot();
        r.conditions = data.getAll("status");
        finish(r.name + " · " + (r.conditions.join(", ") || "No conditions"));
        break;
      case "hp": {
        snapshot();
        const method = event.submitter?.name || "damage",
          before = r.hp;
        changeHP(r, method === "set" ? +v.amount - before : method === "heal" ? +v.amount : -v.amount);
        finish(`${r.name} · ${before} → ${r.hp} HP`);
        break;
      }
    }
    dialog.close();
  });
  setInterval(() => {
    if (e.started !== null) $("#clock").textContent = time(e);
  }, 1000);
  render();
}

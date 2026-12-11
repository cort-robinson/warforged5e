import { attributes, bonus, signed, challenge, monsters, current, eligible, clockTime } from "./combat.js";

export const esc = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (k) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[k],
  );
export const icon = (name, size = 18) =>
  `<svg class="icon" aria-hidden="true" width="${size}" height="${size}"><use href="./assets/art/icons.svg#i-${name}"></use></svg>`;
export const action = (key, label, body, cls = "", extra = "") =>
  `<button type="button" data-do="${esc(key)}" class="${cls}" aria-label="${esc(label)}" title="${esc(label)}" ${extra}>${body}</button>`;
export const small = (key, label, i, extra = "", size = 18) =>
  action(key, label, icon(i, size), "square", extra);
export const button = (key, label, i, cls = "outline", extra = "") =>
  action(key, label, (i ? icon(i, 17) : "") + `<span>${esc(label)}</span>`, cls, extra);
export const closeButton = () => small("close", "Close", "x");
export const d20 = (size = 22) =>
  `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 1.8 29 9v14l-13 7.2L3 23V9zM16 2l-8 19h16L16 2M3 9l26 0M3 23l5-2 8 9 8-9 5 2M3 9l5 12M29 9l-5 12" /></svg>`;
export const brand = `<span class="brand"><img alt="" src="./assets/art/crest.svg">Warforged<span>5e</span></span>`;
const symbol = {
  humanoid: "user-round",
  fiend: "flame",
  undead: "skull",
  ooze: "droplet",
  beast: "paw-print",
  monstrosity: "paw-print",
  dragon: "flame",
  construct: "shield",
  celestial: "star",
  elemental: "wind",
  fey: "feather",
  plant: "leaf",
  giant: "mountain",
  aberration: "brain",
};
export function portrait(r) {
  return r.image == null
    ? `<span class="portrait empty-art">${icon(symbol[r.role] || "ghost", 24)}</span>`
    : `<span class="portrait" style="--x:${((r.image % 4) / 3) * 100}%;--y:${(Math.floor(r.image / 4) / 3) * 100}%"></span>`;
}

export const conditions = [
  "Blinded",
  "Charmed",
  "Deafened",
  "Frightened",
  "Grappled",
  "Incapacitated",
  "Invisible",
  "Paralyzed",
  "Petrified",
  "Poisoned",
  "Prone",
  "Restrained",
  "Stunned",
  "Unconscious",
  "Exhaustion",
  "Blessed",
  "Concentrating",
  "Hexed",
  "Marked",
  "Raging",
];
export function conditionTag(c) {
  const [shape, color] = {
    Concentrating: ["focus", "violet"],
    Blessed: ["sparkles", "blue"],
    Poisoned: ["skull", "green"],
    Frightened: ["ghost", "orange"],
    Charmed: ["heart", "violet"],
    Raging: ["flame", "red"],
  }[c] || ["circle-dot", "orange"];
  return `<span class="tag ${color}">${icon(shape, 14)}${esc(c)}</span>`;
}
function turnRow(e, r, selected) {
  const on = e.active === r.id,
    ratio = r.hp / r.max;
  const nr = esc(r.name);
  const ref = (k) => k + ":" + r.id;
  const m = monsters.get(r.monster);
  const kind = m ? `${r.role} · CR ${challenge(m.challenge_rating)}` : r.role;
  const ht = ratio <= 0.25 ? "red" : ratio <= 0.5 ? "orange" : "green";
  const status = r.hp === 0 ? "Down" : r.conditions[0];
  return `<div class="line fighter ${on ? "active" : ""} ${selected === r.id ? "selected" : ""} ${r.hp ? "" : "down"}" data-row="${r.id}" ${on ? 'aria-current="step"' : ""}>
    <div class="init">${on ? icon("chevron-right", 20) : ""}${action(ref("edit"), "Edit initiative for " + r.name, r.initiative ?? "–", "value")}</div>
    ${action(ref("inspect"), "Inspect " + r.name, portrait(r) + `<span class="identity"><b>${nr}${r.hidden ? icon("eye-off", 15) : ""}</b><small>${esc(kind)}</small></span>`, "character")}
    ${action(ref("hp"), "Change hit points for " + r.name, `<span>${r.hp} <em>/ ${r.max}</em></span><span class="bar ${ht}"><i style="width:${ratio * 100}%"></i></span>`, "health")}
    ${action(ref("edit"), "Edit armor class for " + r.name, icon("shield", 17) + r.ac, "ac")}
    ${action(ref("conditions"), "Conditions for " + r.name, (status ? conditionTag(status) : "") + (r.conditions.length > (r.hp ? 1 : 0) ? `<b>+${r.conditions.length - (r.hp ? 1 : 0)}</b>` : `<span class="plus">${icon("plus", 14)}</span>`), "conditions")}
    ${small(ref("more"), "Manage " + r.name, "ellipsis-vertical")}
  </div>`;
}
export function time(e) {
  const s = Math.floor(Math.max(clockTime(e), 0) / 1000);
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]
    .map((v) => String(v).padStart(2, "0"))
    .join(":");
}
function navigation() {
  return `<header><div class="wrap top">
    ${brand}
    <nav aria-label="Table tools">
    ${[
      ["home", "Encounter", "swords"],
      ["bestiary", "Bestiary", "book-open"],
      ["parties", "Parties", "users-round"],
      ["log", "Combat log", "scroll-text"],
    ]
      .map(([key, label, i]) => button(key, label, i, "navlink", key === "home" ? 'aria-current="page"' : ""))
      .join("")}
    </nav>
    <div class="tools">${button("project", "Player view", "monitor", "outline player-link")}${small("settings", "Settings", "settings", "", "21")}</div>
  </div></header>`;
}
export function banner(e, canUndo) {
  const running = !!e.active;
  const n = e.rows.findIndex((r) => r.id === e.active) + 1;
  const prevOK = running && (e.round > 1 || e.rows.slice(0, n - 1).some(eligible));
  return `<section class="scene"><div class="wrap headline">
    <div class="titlegroup">
      <h1>${action("library", "Switch or create encounter", `<span>${esc(e.name)}</span>${icon("chevron-down", 25)}`, "encounter-title")}</h1>
      <div class="meta"><span>${icon("hourglass")} Round ${e.round}</span><i></i><span>${icon("users-round")} ${running ? `Turn ${n} of ${e.rows.length}` : `${e.rows.length} combatants`}</span><i></i>
      ${action("timer", e.started === null ? "Start timer" : "Pause timer", icon("timer") + '<span id="clock">' + time(e) + "</span>" + icon(e.started === null ? "play" : "pause", 13), "timer")}</div>
    </div>
    <div class="go">${small("undo", "Undo last change", "undo-2", canUndo ? "" : "disabled", 20)}
      ${small("prev", "Previous turn", "chevron-left", prevOK ? "" : "disabled", 22)}
      ${action("next", running ? "Next turn" : "Start combat", `${running ? "Next turn" : "Start combat"} ${icon("chevrons-right", 21)}`, "gold", e.rows.some(eligible) ? "" : "disabled")}
    </div>
  </div></section>`;
}
function diceTray() {
  const shapes = {
    4: "M16 2 30 27 12 30 2 24ZM16 2l-4 28",
    6: "M16 2 29 9v14l-13 7L3 23V9ZM3 9l13 7 13-7M16 16v14",
    8: "M16 1 29 16 16 31 3 16ZM16 1l6 18-6 12-8-18ZM8 13l14 6M3 16l5-3m14 6 7-3",
    10: "M16 2 28 12l2 7-14 11L2 19l2-7ZM16 2 9 17l7 13 7-13ZM2 19l7-2 7 4 7-4 7 2",
    12: "M16 1 28 7 31 19 23 29H9L1 19 4 7ZM16 7l9 7-4 10H11L7 14ZM16 1v6M4 7l3 7-6 5M28 7l-3 7 6 5M11 24l-2 5m12-5 2 5",
  };
  return `<div class="dicebar panel"><h3>Quick roll</h3>${[4, 6, 8, 10, 12, 20, 100].map((d) => action("roll:d" + d, "Roll d" + d, (d === 20 ? d20(26) : `<svg class="icon" width="26" height="26" viewBox="0 0 32 32" aria-hidden="true"><path d="${shapes[d] || shapes[10]}"/></svg>`) + `d${d}`, "die")).join("")}${small("custom", "Custom dice roll", "plus")}</div>`;
}
export function dm(e, selected, canUndo) {
  const inspected = e.rows.find((r) => r.id === selected) ?? current(e) ?? e.rows[0];
  return (
    navigation() +
    banner(e, canUndo) +
    `<main class="wrap table">
    <div class="left">
      <section class="panel order">
        <div class="row toolbar"><h2>Initiative</h2>
        ${action("roll-init", "Roll initiative", d20(19) + "<span>Roll initiative</span>", "outline", e.rows.length ? "" : "disabled")}
        ${button("bestiary", "Add combatant", "plus", "outline accent")}</div>
        ${
          e.rows.length
            ? `<div class="line labels">${action("sort", "Sort by initiative", "Init " + icon("arrow-down-wide-narrow", 15))}<span>Combatant</span><span>Hit points</span><span>AC</span><span>Conditions</span></div>
        <div class="fighters">${e.rows.map((r) => turnRow(e, r, inspected?.id)).join("")}</div>`
            : `<div class="empty">${icon("swords", 32)}<h3>Who’s fighting?</h3><p>Add a monster, a character or a saved party.</p>${button("parties", "Bring in a party", "users-round")}</div>`
        }
      </section>
      ${diceTray()}
      <details class="journal panel"><summary>${icon("scroll-text")} Encounter notes ${icon("chevron-down")}</summary><textarea aria-label="Private encounter notes" placeholder="Reminders for the DM" maxlength="8000">${esc(e.notes)}</textarea></details>
    </div>
    <aside id="sheet" class="panel">${inspected ? sheet(inspected) : `<div class="empty">${icon("book-open", 32)}<h3>Creature details</h3><p>Select a combatant to see stats and actions.</p>${button("bestiary", "Browse bestiary", "book-open")}</div>`}</aside>
  </main>`
  );
}

function rollButton(source, label, expr, desc) {
  return action(
    "check:" + source,
    desc + " · " + expr,
    d20(16) + esc(label),
    "check",
    `data-dice="${esc(expr)}" data-label="${esc(desc)}"`,
  );
}
function move(a, source) {
  const attack = a.attack_bonus != null && /to hit/i.test(a.desc);
  const damage = (a.damage || []).filter(([d]) => d.includes("d"));
  const dice = attack || damage.length;
  const recharge = a.recharge ? ` <small>(Recharge ${a.recharge}–6)</small>` : "";
  return `<div class="move"><div class="row">
    <h4>${esc(a.name)}${recharge}</h4>
    ${dice ? small("details", "Show " + a.name + " description", "chevron-down", 'aria-expanded="false"') : ""}</div>
    ${
      dice
        ? `<div class="row rolls">
      ${attack ? rollButton(source, signed(a.attack_bonus) + " to hit", "d20" + signed(a.attack_bonus), a.name + " attack") : ""}
      ${a.dc ? `<small>${esc(a.dc)}</small>` : ""}
      ${damage.map(([d, t]) => rollButton(source, d + " " + (t || ""), d, a.name + " " + (t || "damage"))).join("")}
    </div>`
        : ""
    }
    <p ${dice ? "hidden" : ""}>${esc(a.desc)}</p></div>`;
}
function facts(m) {
  const lines = [
    ["Armor", m.armor_class.map((a) => `${a.value} (${a.type.replaceAll("_", " ")})`).join(", ")],
    ["Hit dice", m.hit_points_roll],
    [
      "Movement",
      Object.entries(m.speed)
        .map(([k, v]) => k + " " + v)
        .join(", "),
    ],
    ["Proficiencies", m.proficiencies.map(([n, v]) => n + " " + signed(v)).join(", ")],
    ["Vulnerabilities", m.damage_vulnerabilities.join(", ")],
    ["Resistances", m.damage_resistances.join(", ")],
    ["Damage immunities", m.damage_immunities.join(", ")],
    ["Condition immunities", m.condition_immunities.join(", ")],
    [
      "Senses",
      Object.entries(m.senses)
        .map(([k, v]) => k.replaceAll("_", " ") + " " + v)
        .join(", "),
    ],
    ["Languages", m.languages],
    ["Challenge", challenge(m.challenge_rating) + " (" + m.xp.toLocaleString("en-US") + " XP)"],
  ];
  return lines
    .filter(([, val]) => val)
    .map(([k, v]) => `<p><strong>${k}</strong> ${esc(v)}</p>`)
    .join("");
}
export function sheet(r, mode = "side") {
  const m = monsters.get(r.monster),
    source = mode === "preview" ? "preview" : r.id;
  const key = (k) => k + ":" + r.id;
  const dragon = r.image === 1;
  const widgets =
    mode === "preview"
      ? ""
      : small(key("edit"), "Edit " + r.name, "pencil") +
        (mode === "side" ? small(key("expand"), "Expand stat block", "expand") : "");
  const abilities = attributes
    .map((k, i) => {
      const value = r.scores[i];
      const mod = signed(bonus(value));
      return action(
        "check:" + source,
        "Roll " + k,
        `<small>${k.slice(0, 3)}</small><b>${value}</b><span>${mod}</span>`,
        "ability",
        `data-dice="d20${mod}" data-label="${k}"`,
      );
    })
    .join("");
  const sections = [
    ["actions", "Actions"],
    ["reactions", "Reactions"],
    ["legendary_actions", "Legendary actions"],
  ];
  const moves = sections
    .filter(([k]) => m?.[k]?.length)
    .map(
      ([k, title]) =>
        (k === "actions" ? "" : `<h3>${title}</h3>`) + m[k].map((a) => move(a, source)).join(""),
    )
    .join("");
  const hp = `${icon("heart", 20)}<b>${r.hp}</b><span>/ ${r.max} HP</span>`;
  return `<div class="sheet-banner ${dragon ? "dragon" : ""}"><div class="row sheet-tools">${widgets}</div>
    <div class="sheet-name">${dragon ? "" : portrait(r)}<div><h2>${esc(r.name)}</h2><p>${esc(m ? `${m.size} ${m.type}, ${m.alignment}` : r.role)}</p></div></div>
    </div>
    <div class="sheet-body"><div class="summary">
<span>${icon("shield", 20)}<b>${r.ac}</b> AC</span>
      ${mode === "preview" ? `<span class="hearts">${hp}</span>` : action(key("hp"), "Change hit points for " + r.name, hp, "hearts")}
      ${m ? `<span title="${esc(Object.values(m.speed).join(", "))}">${icon("footprints", 20)}<b>${esc(m.speed.walk || Object.values(m.speed)[0])}</b></span>` : `<span>${d20()} ${r.initiative ?? "–"} Init</span>`}
    </div>
    <div class="abilities">${abilities}</div>
    ${
      m
        ? `<div class="tabs">
      ${moves ? button("tab:actions", "Actions", null, "tab", 'aria-pressed="true"') : ""}
      ${button("tab:traits", "Traits & stats", null, "tab", `aria-pressed="${!moves}"`)}
      ${mode === "preview" ? "" : button("tab:notes", "Notes", null, "tab", 'aria-pressed="false"')}
    </div><div data-page="actions">${moves}</div>
      <div data-page="traits" ${moves ? "hidden" : ""}>${(m.special_abilities || []).map((a) => move(a, source)).join("")}<div class="facts">${facts(m)}</div></div>`
        : `<div class="row subhead"><h3>Conditions</h3>${small(key("conditions"), "Change conditions", "plus")}</div><div class="row rolls">${r.conditions.map(conditionTag).join("") || "None"}</div><h3>Notes</h3>`
    }
    ${mode === "preview" ? "" : `<div data-page="notes" ${m ? "hidden" : ""}><textarea data-notes="${r.id}" aria-label="Notes for ${esc(r.name)}" maxlength="4000" placeholder="Private notes, abilities or reminders">${esc(r.notes)}</textarea></div>`}
    </div>`;
}

export function playerView({ rows, round }) {
  const active = rows.find((r) => r.active);
  return `<div class="theatre">
    <header class="wrap top">${brand}${small("full", "Toggle fullscreen", "maximize")}</header>
    <main class="wrap stage">
      <div class="spotlight">
        ${active ? portrait(active) : d20(76)}
        <h1>${active ? esc(active.name) : "Round " + round}</h1>
        <p>${active ? `${icon("swords", 23)} Current turn` : rows.length ? "Stand by" : "Waiting for combatants"}</p>
      </div>
      <section class="public-order">
        <h2>Round ${round}</h2>
        ${rows.map((r) => `<div class="row public-row ${r.active ? "active" : ""}">${portrait(r)}<h3>${esc(r.name)}</h3>${r.health ? `<span>${r.health}</span>` : ""}${r.active ? icon("chevron-left", 25) : ""}</div>`).join("")}
      </section>
    </main></div>`;
}

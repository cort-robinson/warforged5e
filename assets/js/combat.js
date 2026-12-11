import { bestiary } from "./bestiary.js";

export const monsters = new Map(bestiary.map((m) => [m.index, m]));
export const attributes = ["strength", "dexterity", "constitution", "intelligence", "wisdom", "charisma"];
export const bonus = (score) => Math.floor((score - 10) / 2);
export const signed = (n) => (n < 0 ? String(n) : "+" + n);
export const challenge = (n) => ({ 0.125: "1/8", 0.25: "1/4", 0.5: "1/2" })[n] ?? n;
export const uid = () => crypto.randomUUID();
export const current = (e) => e.rows.find((r) => r.id === e.active);

const images = {
  "hell-hound": 6,
  goblin: 4,
  orc: 8,
  skeleton: 9,
  "brown-bear": 13,
  mage: 11,
  archmage: 11,
  assassin: 10,
  "bandit-captain": 10,
  "red-dragon-wyrmling": 1,
  "young-red-dragon": 1,
  "adult-red-dragon": 1,
  "ancient-red-dragon": 1,
};

export function actor(props = {}) {
  return {
    id: uid(),
    monster: null,
    name: "",
    role: "Adventurer",
    image: 0,
    pc: true,
    hp: 10,
    max: 10,
    ac: 10,
    scores: [10, 10, 10, 10, 10, 10],
    initiative: null,
    conditions: [],
    hidden: false,
    notes: "",
    ...props,
  };
}
export function creature(key) {
  const m = monsters.get(key);
  return actor({
    monster: key,
    name: m.name,
    role: m.type,
    pc: false,
    image: images[key] ?? null,
    hp: m.hit_points,
    max: m.hit_points,
    ac: m.armor_class[0].value,
    scores: attributes.map((k) => m[k]),
  });
}
export function encounter(name) {
  return {
    id: uid(),
    name,
    scene: "keep",
    rows: [],
    active: null,
    round: 1,
    log: [],
    notes: "",
    elapsed: 0,
    started: null,
  };
}
export function demo() {
  const e = encounter("Emberfall Keep");
  const ranger = actor({
    name: "Lyra Windrunner",
    role: "Elf Ranger",
    image: 0,
    hp: 52,
    max: 58,
    ac: 16,
    scores: [11, 18, 14, 12, 16, 10],
    initiative: 21,
    conditions: ["Concentrating"],
  });
  const dragon = { ...creature("young-red-dragon"), hp: 124, initiative: 18 };
  const guard = actor({
    name: "Garrick Stone",
    role: "Human Paladin",
    image: 2,
    hp: 38,
    max: 72,
    ac: 19,
    scores: [18, 10, 16, 10, 12, 16],
    initiative: 16,
    conditions: ["Blessed"],
  });
  const mage = actor({
    name: "Nyx Ashborn",
    role: "Tiefling Sorcerer",
    image: 3,
    hp: 19,
    max: 44,
    ac: 13,
    scores: [8, 16, 14, 13, 10, 20],
    initiative: 14,
  });
  const beast = { ...creature("hell-hound"), hp: 10, initiative: 12, conditions: ["Frightened"] };
  const dwarf = actor({
    name: "Brom Ironhelm",
    role: "Dwarf Cleric",
    image: 5,
    hp: 63,
    max: 63,
    ac: 18,
    scores: [14, 12, 16, 10, 18, 11],
    initiative: 9,
  });
  e.rows = [ranger, dragon, guard, mage, beast, dwarf];
  e.active = dragon.id;
  e.round = 3;
  e.notes = "The ward on the gate breaks when the last of the three iron bells cracks. One bell remains.";
  return e;
}

export function sortOrder(e) {
  e.rows.sort(
    (a, b) => (b.initiative ?? -Infinity) - (a.initiative ?? -Infinity) || b.scores[1] - a.scores[1],
  );
}
export function rollDice(expression, random = Math.random) {
  const match = /^(\d{0,3})d(\d{1,4})([+-]\d{1,4})?$/.exec(expression.toLowerCase().replace(/\s/g, ""));
  if (!match) throw new Error("Use a roll like 2d6+3.");
  const count = Number(match[1] || 1),
    sides = Number(match[2]),
    modifier = Number(match[3] || 0);
  if (count < 1 || count > 100 || sides < 2 || sides > 1000)
    throw new Error("Roll 1–100 dice with 2–1000 sides.");
  const rolls = Array.from({ length: count }, () => 1 + Math.floor(random() * sides));
  return { rolls, modifier, total: rolls.reduce((sum, v) => sum + v, modifier) };
}
export function rollInitiative(e, mode = "all", random = Math.random) {
  for (const r of e.rows) {
    if (mode === "missing" && r.initiative !== null) continue;
    if (mode === "monsters" && r.pc) continue;
    r.initiative = rollDice("d20", random).total + bonus(r.scores[1]);
  }
  sortOrder(e);
  if (mode !== "missing" || !e.active) e.active = e.rows.find(eligible)?.id ?? null;
}
// Zero-HP heroes still have turns (e.g. death saves). Downed enemies are skipped.
export const eligible = (r) => r.pc || r.hp > 0;
export function advance(e, step = 1) {
  const old = e.rows.findIndex((r) => r.id === e.active);
  const next = e.rows.map((r, i) => (eligible(r) ? i : -1)).filter((i) => i >= 0);
  if (!next.length) {
    e.active = null;
    return;
  }
  let index = step > 0 ? next.find((i) => i > old) : next.findLast((i) => i < old);
  if (index === undefined) {
    if (step < 0 && e.round <= 1) return;
    if (old >= 0) e.round += step;
    index = step > 0 ? next[0] : next.at(-1);
  }
  e.active = e.rows[index].id;
}
export function removeActor(e, id) {
  if (e.active === id) {
    if (e.rows.some((r) => r.id !== id && eligible(r))) advance(e);
    else e.active = null;
  }
  e.rows = e.rows.filter((r) => r.id !== id);
}
export function addActor(e, source) {
  const r = structuredClone(source);
  r.id = uid();
  const base = r.name;
  let n = 1;
  while (e.rows.some((a) => a.name === r.name)) r.name = `${base} ${++n}`;
  if (e.active && r.initiative === null) r.initiative = rollDice("d20").total + bonus(r.scores[1]);
  e.rows.push(r);
  if (e.active) sortOrder(e);
  return r;
}
export function partyFrom(e, name) {
  return {
    name,
    id: uid(),
    members: e.rows
      .filter((r) => r.pc)
      .map((r) => ({ ...structuredClone(r), hp: r.max, conditions: [], initiative: null, hidden: false })),
  };
}
export function changeHP(r, amount) {
  r.hp = Math.max(0, Math.min(r.max, r.hp + amount));
}
export const clockTime = (e) => e.elapsed + (e.started === null ? 0 : Date.now() - e.started);
export function pause(e) {
  e.elapsed = clockTime(e);
  e.started = null;
}
export function saveLog(e, text) {
  e.log.unshift({ text, round: e.round });
  e.log.length = Math.min(e.log.length, 200);
}
// Always serialize an allowlist. Never pass a complete session to the public screen.
export function playerData(e) {
  const rows = e.rows
    .filter((r) => !r.hidden)
    .map(({ name, image, id, hp, max }) => ({
      name,
      image,
      active: id === e.active,
      health: hp === 0 ? "Down" : hp <= max / 2 ? "Bloodied" : "",
    }));
  return { round: e.round, scene: e.scene, rows };
}

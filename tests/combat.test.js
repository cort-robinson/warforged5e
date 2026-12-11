import test from "node:test";
import assert from "node:assert/strict";
import {
  encounter,
  actor,
  addActor,
  creature,
  rollInitiative,
  advance,
  removeActor,
  playerData,
  partyFrom,
  changeHP,
  rollDice,
  monsters,
  sortOrder,
  current,
} from "../assets/js/combat.js";
import { sheet } from "../assets/js/view.js";

test("manual totals survive rolling missing scores, even a zero. DEX breaks ties", () => {
  const e = encounter("Arena");
  const a = addActor(e, actor({ name: "Hero", initiative: 0 }));
  const b = addActor(e, creature("goblin"));
  const c = addActor(e, actor({ name: "Scout", initiative: 3 }));
  rollInitiative(e, "missing", () => 0);
  assert.deepEqual(
    e.rows.map((r) => [r.name, r.initiative]),
    [
      [b.name, 3],
      [c.name, 3],
      [a.name, 0],
    ],
  );
  assert.equal(e.active, b.id);
  b.initiative = 0;
  sortOrder(e);
  assert.equal(current(e), b);
});
test("odd ability scores use floor, not round up", () => {
  const e = encounter("Ruins");
  const r = addActor(e, actor({ name: "Scout", scores: [10, 9, 12, 10, 12, 15] }));
  rollInitiative(e, "all", () => 0);
  assert.equal(r.initiative, 0);
  assert.deepEqual(
    rollDice("2d6 + 4", () => 0.99),
    { rolls: [6, 6], modifier: 4, total: 16 },
  );
  assert.throws(() => rollDice("2d6+3d4"));
});
test("identical monsters have independent HP, conditions and identity", () => {
  const e = encounter("Hall");
  const first = addActor(e, creature("orc"));
  const second = addActor(e, first);
  changeHP(second, -1000);
  second.conditions.push("Prone");
  assert.notEqual(first.id, second.id);
  assert.equal(second.name, "Orc 2");
  assert.equal(second.hp, 0);
  assert.equal(first.hp, first.max);
  assert.deepEqual(first.conditions, []);
  changeHP(second, 300);
  assert.equal(second.hp, second.max);
});
test("downed enemies skip turns, downed heroes get death saves, round wrap is reversible", () => {
  const e = encounter("Hall");
  const hero = addActor(e, actor({ name: "Hero", hp: 0 }));
  addActor(e, { ...creature("orc"), hp: 0 });
  const orc = addActor(e, creature("orc"));
  advance(e);
  assert.equal(e.active, hero.id);
  advance(e);
  assert.equal(e.active, orc.id);
  advance(e);
  assert.equal(e.round, 2);
  assert.equal(e.active, hero.id);
  advance(e, -1);
  assert.equal(e.active, orc.id);
  assert.equal(e.round, 1);
  removeActor(e, orc.id);
  assert.equal(e.active, hero.id);
  assert.equal(e.round, 2);
  removeActor(e, hero.id);
  assert.equal(e.active, null);
});
test("player message cannot include secret combatants, notes, exact stats, or encounter name", () => {
  const e = encounter("Secret temple");
  addActor(e, { ...creature("orc"), hidden: true });
  const pc = addActor(e, actor({ name: "Rin", hp: 4, notes: "Cursed", conditions: ["Poisoned"] }));
  e.active = pc.id;
  assert.deepEqual(playerData(e), {
    round: 1,
    scene: "keep",
    rows: [{ name: "Rin", image: 0, active: true, health: "Bloodied" }],
  });
  const party = partyFrom(e, "Party");
  assert.equal(party.members.length, 1);
  assert.equal(party.members[0].hp, 10);
  assert.deepEqual(party.members[0].conditions, []);
  assert.equal(pc.hp, 4);
});
test("every bundled monster produces a stat block with valid roll buttons", () => {
  assert.ok(monsters.size > 300);
  for (const id of monsters.keys()) {
    const html = sheet(creature(id));
    assert.doesNotMatch(html, /undefined|NaN/, id);
    for (const [, dice] of html.matchAll(/data-dice="([^"]+)"/g)) {
      assert.doesNotThrow(() => rollDice(dice), id + " " + dice);
    }
  }
});

/*   Statgenerator for MUME (VIII)

     Based on VrAK's javascript. Modified by Jahara 10/7/2001 for an added
     age support. Practice percentage support added 4/2/2002 by Jahara from
     Mandor's Stat Generator which happens to also have code by Frn in it.

     - 07/06/2019 updated statgen computeDiff() code from Faine
     - 11/08/2009 cleaned up code, removed filter
     - 10/18/2008 fixed age
     - 10/7/2008 new track % code from Ahura
     - 5/27/2002 Added Stat List

     Rewritten 2026: const/let, addEventListener, no inline handlers.
*/
'use strict';

const MUMEVERSION      = 8;
const maxPoints        = 175;
const maxValue         = 18;
const minValue         = 8;
const statCosts        = [55, 45, 36, 28, 21, 15, 10, 6, 3, 1, 0];
const statValues       = [18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8];
const typeStats        = ['Str:', 'Int:', 'Wis:', 'Dex:', 'Con:', 'Wil:', 'Per:'];
const ageBrackets      = [0, 18, 24, 32, 40, 50, 65, 90];

let currentSelect = 'oldTmpStats';

function makeColumn() {
  return {
    stats: [8, 8, 8, 8, 8, 8, 8],
    raceModifiers: [0, 0, 0, 0, 0, 0, 0],
    ageModifiers: [0, 0, 0, 0, 0, 0, 0],
    race: 'Man',
    age: 0,
    lifeRange: 1
  };
}

const columns = {
  old: makeColumn(),
  new: makeColumn()
};

function raceModsFor(race) {
  if (race === 'Dwarf')    return [1, 0, -1, -1, 1, 1, -1];
  if (race === 'Noldo')    return [-1, 1, 0, 1, -1, -1, 1];
  if (race === 'Sinda')    return [-1, 1, 0, 1, -1, -1, 1];
  if (race === 'Silvan')   return [-1, 1, 0, 1, -1, -1, 1];
  if (race === 'Half-Elf') return [-1, 0, 1, 0, 0, 0, 0];
  if (race === 'Hobbit')   return [-2, -1, 0, 1, 1, 1, 0];
  if (race === 'Man')      return [0, 0, 0, 0, 0, 0, 0];
  if (race === 'Dunadan')  return [0, 0, 0, 0, 0, 0, 0];
  if (race === 'BN')       return [0, 0, -1, 0, 0, -2, 0];
  if (race === 'Orc')      return [2, -3, -2, 0, 2, -2, 0];
  if (race === 'Troll')    return [7, -3, -3, -3, 4, -3, -2];
  return [0, 0, 0, 0, 0, 0, 0];
}

function lifeRangeFor(race) {
  if (race === 'Dwarf')    return 2;
  if (race === 'Noldo')    return 3.5;
  if (race === 'Sinda')    return 3;
  if (race === 'Silvan')   return 2.5;
  if (race === 'Half-Elf') return 2;
  if (race === 'Hobbit')   return 1.5;
  if (race === 'Dunadan')  return 1.5;
  if (race === 'BN')       return 1.5;
  if (race === 'Orc')      return 2;
  if (race === 'Troll')    return 2;
  return 1;
}

function ageModsFor(age) {
  age = parseInt(age, 10);
  if (age === 0) return [0, 0, 0, 0, 0, 0, 0];
  if (age === 1) return [0, 1, -1, 1, 0, 1, 1];
  if (age === 2) return [1, 1, 0, 1, 1, 1, 1];
  if (age === 3) return [1, 1, 0, 0, 1, 1, 0];
  if (age === 4) return [0, 0, 1, 0, 0, 1, 0];
  if (age === 5) return [-1, 0, 1, -1, 0, 1, -1];
  if (age === 6) return [-1, 0, 2, -2, -1, 0, -2];
  if (age === 7) return [-2, -1, 2, -3, -2, 0, -3];
  return [0, 0, 0, 0, 0, 0, 0];
}

function ageRangeLabel(age, lifeRange) {
  if (age === 0 || age === '0') return 'x' + lifeRange;
  const firstAge = lifeRange * ageBrackets[age];
  if (age === 7 || age === '7') return firstAge + '+';
  const secondAge = (lifeRange * ageBrackets[parseInt(age, 10) + 1]) - 1;
  return '(' + firstAge + '-' + secondAge + ')';
}

function copyStats() {
  for (let i = 0; i < columns.new.stats.length; i++) {
    columns.new.stats[i] = columns.old.stats[i];
  }
  changeRace(columns.old.race, 'new');
  statForm.elements.new_race.value = columns.old.race;
  changeAge(columns.old.age, 'new');
  statForm.elements.new_age.value = columns.old.age;
  updateDisplay();
}

function clearStats(column) {
  columns[column].stats = [8, 8, 8, 8, 8, 8, 8];
  changeRace('Man', column);
  statForm.elements[column + '_race'].value = 'Man';
  changeAge('0', column);
  statForm.elements[column + '_age'].value = '0';
  updateDisplay();
}

function selectGroup(selection) {
  currentSelect = selection;
  updateDisplay();
}

function frnStats(column) {
  const tpl = columns[column].stats;
  const rm = columns[column].raceModifiers;
  return {
    str: tpl[0] + rm[0],
    inte: tpl[1] + rm[1],
    wis: tpl[2] + rm[2],
    dex: tpl[3] + rm[3],
    con: tpl[4] + rm[4],
    wil: tpl[5] + rm[5],
    per: tpl[6] + rm[6]
  };
}

function displayPercent() {
  const selection = (currentSelect === 'newTmpStats') ? 'new' : 'old';
  const s = frnStats(selection);
  const frn = frnForm;
  frn.elements.hps.value = (2.6 + 0.375 * s.con) * 25.1;
  frn.elements.hpsb.value = (2.6 + 0.375 * s.con) * 25.1 * 0.8495;
  const mana = 4 * s.inte + 4 * s.wis - 15;
  frn.elements.manap.value = mana;
  frn.elements.manapb.value = mana;
  frn.elements.awareness.value = 20 + 3.75 * s.per + 2.6 * s.inte;
  frn.elements.climb.value = 16 + 3 * s.dex + 2 * s.wil + 1.25 * s.str;
  frn.elements.first.value = 18 + 3.75 * s.inte + 2.5 * s.dex;
  frn.elements.leadership.value = 20 + 3.75 * s.wil + 2.5 * s.wis;
  frn.elements.ride.value = 18 + 3.75 * s.dex + 2.5 * s.wil;
  frn.elements.swim.value = 18 + 3 * s.con + 2 * s.wil + 1.33 * s.dex;
  frn.elements.track.value = Math.round(2.5 * s.inte + 3.8 * s.per + 16.9);
  frn.elements.wilderness.value = 4.2 * s.str + 5.5 * s.wil - 22.3;
  frn.elements.darkoath.value = 50 + 1.56 * s.con + s.wil + 0.67 * s.per;
  frn.elements.bash.value = 50 + 1.67 * s.str + s.dex + 0.67 * s.wil;
  frn.elements.cleaving.value = 50 + 1.56 * s.str + s.dex + 0.67 * s.wil;
  const consmi = 50 + 1.56 * s.str + s.con + 0.67 * s.wil;
  frn.elements.concussion.value = consmi;
  frn.elements.smite.value = consmi;
  frn.elements.endurance.value = 48 + 2.2 * s.con + 1.3 * s.wil;
  frn.elements.parry.value = 50 + 1.56 * s.dex + s.per + 0.67 * s.str;
  frn.elements.rescue.value = 52 + 1.4 * s.dex + s.wil + 0.67 * s.str;
  const ss = 50 + 1.56 * s.str + s.dex + 0.67 * s.per;
  frn.elements.slashing.value = ss;
  frn.elements.stabbing.value = ss;
  const bdsesh = 45 + 2 * s.dex + 1.25 * s.per;
  frn.elements.backstab.value = bdsesh;
  frn.elements.dodge.value = bdsesh;
  frn.elements.sneak.value = bdsesh;
  frn.elements.escape.value = bdsesh;
  frn.elements.intuition.value = 45 + 2 * s.per + 1.25 * s.inte;
  frn.elements.hide.value = bdsesh;
  frn.elements.attack.value = 45 + 2 * s.dex + 1.25 * s.wil;
  frn.elements.missile.value = 45 + 2 * s.per + 1.25 * s.dex;
  frn.elements.pick.value = 45 + 2 * s.inte + 1.25 * s.dex;
  frn.elements.search.value = 45 + 2 * s.inte + 1.25 * s.per;
  frn.elements.piercing.value = 46 + 1.4 * s.dex + s.per + 0.67 * s.str;
  frn.elements.envenom.value = 32 + 2 * s.dex + 1.25 * s.inte;
  const det = 50 + 1.5 * s.inte + s.wis + 0.67 * s.per;
  frn.elements.detectmagic.value = det;
  frn.elements.burninghands.value = det;
  frn.elements.burninghands2.value = det;
  frn.elements.burninghands3.value = det;
  frn.elements.lightningbolt.value = det;
  frn.elements.lightningbolt2.value = det;
  frn.elements.lightningbolt3.value = det;
  frn.elements.lightningbolt4.value = det;
  frn.elements.calllightning.value = det;
  const loc = 50 + 1.5 * s.inte + s.wis + 0.67 * s.wil;
  frn.elements.locate.value = loc;
  frn.elements.locate2.value = loc;
  frn.elements.locate3.value = loc;
  const create = 50 + 2 * s.inte + 1.25 * s.wis;
  frn.elements.createlight.value = create;
  frn.elements.armour.value = create;
  frn.elements.armour2.value = create;
  frn.elements.armour3.value = create;
  frn.elements.armour4.value = create;
  frn.elements.enchant.value = create;
  frn.elements.shroud.value = create;
  const create2 = 50 + 2 * s.inte + 1.25 * s.wil;
  frn.elements.blockdoor.value = create2;
  frn.elements.teleport.value = create2;
  frn.elements.dispelmagic.value = create2;
  frn.elements.dispelmagic2.value = create2;
  frn.elements.charm.value = create2;
  frn.elements.charm2.value = create2;
  const cure = 50 + 1.875 * s.wis + 1.25 * s.inte;
  frn.elements.curelight.value = cure;
  frn.elements.cure.value = cure;
  frn.elements.cure2.value = cure;
  frn.elements.cure3.value = cure;
  frn.elements.cure4.value = cure;
  frn.elements.cure5.value = cure;
  frn.elements.heal.value = cure;
  frn.elements.heal2.value = cure;
  frn.elements.sanctuary.value = cure;
  frn.elements.create.value = cure;
  frn.elements.create2.value = cure;
  frn.elements.bob.value = cure;
  frn.elements.bob2.value = cure;
  frn.elements.bless.value = 45 + 1.5 * s.wis + s.inte + 0.67 * s.wil;
  frn.elements.senselife.value = 37.5 + 1.5 * s.wis + s.inte + 0.67 * s.wil;
  const blind = 50 + 1.875 * s.wis + 1.25 * s.wil;
  frn.elements.blindness.value = blind;
  frn.elements.removecurse.value = blind;
  frn.elements.removecurse2.value = blind;
  frn.elements.dispelevil.value = blind;
  frn.elements.fear.value = blind;
  frn.elements.summon.value = blind;
  frn.elements.transfer.value = blind;
  frn.elements.transfer2.value = blind;
}

function alter(column, stat) {
  const col = columns[column];
  const input = statForm.elements[column + '_stat' + stat];
  const newStat = Math.abs(parseInt(input.value, 10) - col.ageModifiers[stat - 1] - col.raceModifiers[stat - 1]);
  if (newStat <= maxValue && newStat >= minValue) {
    const tmpStats = col.stats;
    const newCost = statsCost(tmpStats) - statCost(tmpStats[stat - 1]) + statCost(newStat);
    if (newCost <= maxPoints) {
      tmpStats[stat - 1] = newStat;
    }
  }
  updateDisplay();
}

function inc(column, stat) {
  const col = columns[column];
  const tmpStats = col.stats;
  if (tmpStats[stat - 1] < maxValue) {
    const newCost = statsCost(tmpStats) - statCost(tmpStats[stat - 1]) + statCost(tmpStats[stat - 1] + 1);
    if (newCost <= maxPoints) {
      tmpStats[stat - 1]++;
    }
  }
  updateDisplay();
}

function dec(column, stat) {
  const col = columns[column];
  const tmpStats = col.stats;
  if (tmpStats[stat - 1] > minValue) {
    tmpStats[stat - 1]--;
  }
  updateDisplay();
}

function statCost(statValue) {
  for (let i = 0; i < statValues.length; i++) {
    if (statValue === statValues[i]) { return statCosts[i]; }
  }
  return -1;
}

function statsCost(theStats) {
  let statSum = 0;
  for (let i = 0; i < theStats.length; i++) {
    statSum += statCost(theStats[i]);
  }
  return statSum;
}

function computeDiff() {
  let diff = 0;
  for (let i = 0; i < columns.old.stats.length; i++) {
    const t1 = Math.abs(columns.old.stats[i] - columns.new.stats[i]);
    if (t1 === 1) { diff += 14.25; }
    else if (t1 === 2) { diff += 33.75; }
    else if (t1 === 3) { diff += 56.25; }
    else if (t1 === 4) { diff += 80.75; }
    else if (t1 === 5) { diff += 106.75; }
    else if (t1 === 6) { diff += 134.25; }
    else if (t1 === 7) { diff += 162.5; }
    else if (t1 === 8) { diff += 192; }
    else if (t1 === 9) { diff += 222.75; }
    else if (t1 === 10) { diff += 254; }
  }
  return Math.floor(diff);
}

function updateDisplay() {
  for (let i = 1; i <= columns.old.stats.length; i++) {
    statForm.elements['old_stat' + i].value = columns.old.stats[i - 1] + columns.old.raceModifiers[i - 1] + columns.old.ageModifiers[i - 1];
  }
  for (let i = 1; i <= columns.new.stats.length; i++) {
    statForm.elements['new_stat' + i].value = columns.new.stats[i - 1] + columns.new.raceModifiers[i - 1] + columns.new.ageModifiers[i - 1];
  }
  statForm.elements.old_ptsleft.value = maxPoints - statsCost(columns.old.stats);
  statForm.elements.new_ptsleft.value = maxPoints - statsCost(columns.new.stats);
  statForm.elements.pts_difference.value = computeDiff();

  displayPercent();
}

function changeRace(race, column) {
  const col = columns[column];
  col.race = race;
  col.raceModifiers = raceModsFor(race);
  col.lifeRange = lifeRangeFor(race);
  changeAge(col.age, column);
}

function changeAge(age, column) {
  const col = columns[column];
  col.age = age;
  col.ageModifiers = ageModsFor(age);
  statForm.elements[column + 'AgeRange'].value = ageRangeLabel(age, col.lifeRange);
  updateDisplay();
}

function addStatsToListT(column) {
  const col = columns[column];
  let tmp = '';
  for (let i = 0; i < col.stats.length; i++) {
    tmp += typeStats[i];
    let sum = col.stats[i] + col.raceModifiers[i];
    if (sum < 10) {
      sum = ' ' + sum;
    }
    if (i !== 6) tmp += sum + ' ';
    else tmp += sum + '.';
  }
  statForm.elements.statListT.value = tmp + '  (' + col.race + ')\r\n' + statForm.elements.statListT.value;
}

function select_area() {
  filterForm.elements.user_text.select();
}

function parseImportedStats(text) {
  const parsed = {};
  const re = /(str|int|wis|dex|con|wil|per)\s*:?\s*(\d+)/gi;
  let m;
  while ((m = re.exec(text)) !== null) {
    parsed[m[1].toLowerCase()] = parseInt(m[2], 10);
  }
  return parsed;
}

function updateBaseStats() {
  const form = filterForm;
  const race = form.elements.filter_race.value;
  const age = form.elements.filter_age.value;
  const rMods = raceModsFor(race);
  const aMods = ageModsFor(age);
  form.elements.filterAgeRange.value = ageRangeLabel(age, lifeRangeFor(race));
  for (let i = 0; i < 7; i++) {
    const input = parseInt(form.elements['filter_stat' + (i + 1)].value, 10);
    form.elements['base_stat' + (i + 1)].value = isNaN(input) ? '' : input - rMods[i] - aMods[i];
  }
}

function validate_user_text() {
  const form = filterForm;
  const parsed = parseImportedStats(form.elements.user_text.value);
  const labels = ['filter_stat1', 'filter_stat2', 'filter_stat3', 'filter_stat4', 'filter_stat5', 'filter_stat6', 'filter_stat7'];
  const keys = ['str', 'int', 'wis', 'dex', 'con', 'wil', 'per'];
  for (let i = 0; i < 7; i++) {
    form.elements[labels[i]].value = parsed[keys[i]] !== undefined ? parsed[keys[i]] : '';
  }
  updateBaseStats();
}

function Report() {
  const form = filterForm;
  const race = form.elements.filter_race.value;
  const age = form.elements.filter_age.value;
  let changed = false;
  for (let i = 0; i < 7; i++) {
    const base = parseInt(form.elements['base_stat' + (i + 1)].value, 10);
    if (!isNaN(base)) {
      columns.new.stats[i] = base;
      changed = true;
    }
  }
  if (!changed) return;
  changeRace(race, 'new');
  statForm.elements.new_race.value = race;
  changeAge(age, 'new');
  statForm.elements.new_age.value = age;
  updateDisplay();
}

//////////////// INITIALIZATION //////////////////////////

const statForm = document.forms['statForm'];
const filterForm = document.forms['StatFilter'];
const frnForm = document.forms['frn'];

function initStatForm() {
  // Stats inputs
  statForm.querySelectorAll('.stat-input').forEach((input) => {
    const column = input.dataset.column;
    const stat = parseInt(input.dataset.stat, 10);
    if (column && stat) {
      input.addEventListener('change', () => alter(column, stat));
    }
  });
  // Inc/dec buttons
  statForm.querySelectorAll('.gif-btn').forEach((btn) => {
    const column = btn.dataset.column;
    const stat = parseInt(btn.dataset.stat, 10);
    const action = btn.dataset.action;
    btn.addEventListener('click', () => {
      if (action === 'inc') inc(column, stat);
      else if (action === 'dec') dec(column, stat);
    });
  });
  // Race/age selects
  statForm.querySelectorAll('.race-select').forEach((sel) => {
    const column = sel.dataset.column;
    sel.addEventListener('change', () => {
      changeRace(sel.value, column);
      updateDisplay();
    });
  });
  statForm.querySelectorAll('.age-select').forEach((sel) => {
    const column = sel.dataset.column;
    sel.addEventListener('change', () => {
      changeAge(sel.value, column);
    });
  });
  // Action buttons
  statForm.querySelectorAll('[data-action]').forEach((btn) => {
    const action = btn.dataset.action;
    const column = btn.dataset.column;
    if (action === 'clear') {
      btn.addEventListener('click', () => clearStats(column));
    } else if (action === 'copy') {
      btn.addEventListener('click', copyStats);
    } else if (action === 'add') {
      btn.addEventListener('click', () => addStatsToListT(column));
    } else if (action === 'clear-list') {
      btn.addEventListener('click', () => {
        statForm.elements.statListT.value = '';
      });
    }
  });
}

function initFilterForm() {
  filterForm.elements.user_text.addEventListener('click', select_area);
  filterForm.querySelector('[data-action="select"]')?.addEventListener('click', select_area);
  filterForm.querySelector('[data-action="validate"]').addEventListener('click', validate_user_text);
  filterForm.querySelector('[data-action="report"]').addEventListener('click', Report);
  filterForm.elements.filter_race.addEventListener('change', updateBaseStats);
  filterForm.elements.filter_age.addEventListener('change', updateBaseStats);
}

function initFrnForm() {
  const percentSelect = frnForm.elements['Percent'];
  percentSelect.addEventListener('change', () => selectGroup(percentSelect.value));
}

document.addEventListener('DOMContentLoaded', () => {
  initStatForm();
  initFilterForm();
  initFrnForm();
  updateDisplay();
});

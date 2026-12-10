/*   Statgenerator for MUME (VIII)

     Based on VrAK's javascript. Modified by Jahara 10/7/2001 for an added
     age support. Practice percentage support added 4/2/2002 by Jahara from
     Mandor's Stat Generator which happens to also have code by Frn in it.

     - 07/06/2019 updated statgen computeDiff() code from Faine
     - 11/08/2009 cleaned up code, removed filter
     - 10/18/2008 fixed age
     - 10/7/2008 new track % code from Ahura
     - 5/27/2002 Added Stat List

*/
//////////////// VARIABLES AFTER THIS LINE ////////////////////
var MUMEVERSION      = 8;
var maxPoints        = 175;
var maxValue         = 18;
var minValue         = 8;
var statCosts        = new Array(55, 45, 36, 28, 21, 15, 10,  6,  3, 1, 0);
var statValues       = new Array(18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8);
var typeStats        = new Array("Str:", "Int:", "Wis:", "Dex:", "Con:", "Wil:", "Per:");
var ageBrackets      = new Array(0, 18, 24, 32, 40, 50, 65, 90);
var partialReroll    = false;
var currentSelect    = "oldTmpStats";

//////////////// SUBRUTINES AFTER THIS LINE ////////////////////

function makeColumn() {
    return {
        stats: [8, 8, 8, 8, 8, 8, 8],
        raceModifiers: [0, 0, 0, 0, 0, 0, 0],
        ageModifiers: [0, 0, 0, 0, 0, 0, 0],
        race: "Man",
        age: 0,
        lifeRange: 1
    };
}

var columns = {
    old: makeColumn(),
    new: makeColumn()
};

function oldTmpStats() { return columns.old.stats; }
function newTmpStats() { return columns.new.stats; }
function oldRaceModifiers() { return columns.old.raceModifiers; }
function newRaceModifiers() { return columns.new.raceModifiers; }

function raceModsFor(race) {
    if (race == "Dwarf")    return new Array( 1,  0, -1, -1,  1,  1, -1);
    if (race == "Noldo")    return new Array(-1,  1,  0,  1, -1, -1,  1);
    if (race == "Sinda")    return new Array(-1,  1,  0,  1, -1, -1,  1);
    if (race == "Silvan")   return new Array(-1,  1,  0,  1, -1, -1,  1);
    if (race == "Half-Elf") return new Array(-1,  0,  1,  0,  0,  0,  0);
    if (race == "Hobbit")   return new Array(-2, -1,  0,  1,  1,  1,  0);
    if (race == "Man")      return new Array( 0,  0,  0,  0,  0,  0,  0);
    if (race == "Dunadan")  return new Array( 0,  0,  0,  0,  0,  0,  0);
    if (race == "BN")       return new Array( 0,  0, -1,  0,  0, -2,  0);
    if (race == "Orc")      return new Array( 2, -3, -2,  0,  2, -2,  0);
    if (race == "Troll")    return new Array( 7, -3, -3, -3,  4, -3, -2);
    return new Array(0, 0, 0, 0, 0, 0, 0);
}

function lifeRangeFor(race) {
    if (race == "Dwarf")    return 2;
    if (race == "Noldo")    return 3.5;
    if (race == "Sinda")    return 3;
    if (race == "Silvan")   return 2.5;
    if (race == "Half-Elf") return 2;
    if (race == "Hobbit")   return 1.5;
    if (race == "Dunadan")  return 1.5;
    if (race == "BN")       return 1.5;
    if (race == "Orc")      return 2;
    if (race == "Troll")    return 2;
    return 1;
}

function ageModsFor(age) {
    age = parseInt(age, 10);
    if (age == 0) return new Array( 0,  0,  0,  0,  0,  0,  0);
    if (age == 1) return new Array( 0,  1, -1,  1,  0,  1,  1);
    if (age == 2) return new Array( 1,  1,  0,  1,  1,  1,  1);
    if (age == 3) return new Array( 1,  1,  0,  0,  1,  1,  0);
    if (age == 4) return new Array( 0,  0,  1,  0,  0,  1,  0);
    if (age == 5) return new Array(-1,  0,  1, -1,  0,  1, -1);
    if (age == 6) return new Array(-1,  0,  2, -2, -1,  0, -2);
    if (age == 7) return new Array(-2, -1,  2, -3, -2,  0, -3);
    return new Array(0, 0, 0, 0, 0, 0, 0);
}

function ageRangeLabel(age, lifeRange) {
    if (age == 0 || age == "0") return "x" + lifeRange;
    var firstAge = lifeRange * ageBrackets[age];
    if (age == 7 || age == "7") return firstAge + "+";
    var secondAge = (lifeRange * ageBrackets[parseInt(age, 10) + 1]) - 1;
    return "(" + firstAge + "-" + secondAge + ")";
}

function copyStats() {
    for (var i = 0; i < columns.new.stats.length; i++) {
        columns.new.stats[i] = columns.old.stats[i];
    }
    changeRace(columns.old.race, 'new');
    document.statForm.new_race.value = columns.old.race;
    changeAge(columns.old.age, 'new');
    document.statForm.new_age.value = columns.old.age;
    updateDisplay();
}

function clearStats(column) {
    columns[column].stats = new Array(8, 8, 8, 8, 8, 8, 8);
    changeRace('Man', column);
    document.statForm[column + '_race'].value = 'Man';
    changeAge('0', column);
    document.statForm[column + '_age'].value = 0;
    updateDisplay();
}

function selectGroup(selection) {
    currentSelect = selection;
    updateDisplay();
}

function frnStats(column) {
    var tpl = columns[column].stats;
    var rm = columns[column].raceModifiers;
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
    var selection = (currentSelect == "newTmpStats") ? "new" : "old";
    var s = frnStats(selection);
    var frn = document.frn;
    frn.hps.value = (2.6 + 0.375 * s.con) * 25.1;
    frn.hpsb.value = (2.6 + 0.375 * s.con) * 25.1 * 0.8495;
    var mana = 4 * s.inte + 4 * s.wis - 15;
    frn.manap.value = mana;
    frn.manapb.value = mana;
    frn.awareness.value = 20 + 3.75 * s.per + 2.6 * s.inte;
    frn.climb.value = 16 + 3 * s.dex + 2 * s.wil + 1.25 * s.str;
    frn.first.value = 18 + 3.75 * s.inte + 2.5 * s.dex;
    frn.leadership.value = 20 + 3.75 * s.wil + 2.5 * s.wis;
    frn.ride.value = 18 + 3.75 * s.dex + 2.5 * s.wil;
    frn.swim.value = 18 + 3 * s.con + 2 * s.wil + 1.33 * s.dex;
    frn.track.value = Math.round(2.5 * s.inte + 3.8 * s.per + 16.9);
    frn.wilderness.value = 4.2 * s.str + 5.5 * s.wil - 22.3;
    frn.darkoath.value = 50 + 1.56 * s.con + s.wil + 0.67 * s.per;
    frn.bash.value = 50 + 1.67 * s.str + s.dex + 0.67 * s.wil;
    frn.cleaving.value = 50 + 1.56 * s.str + s.dex + 0.67 * s.wil;
    var consmi = 50 + 1.56 * s.str + s.con + 0.67 * s.wil;
    frn.concussion.value = consmi;
    frn.smite.value = consmi;
    frn.endurance.value = 48 + 2.2 * s.con + 1.3 * s.wil;
    frn.parry.value = 50 + 1.56 * s.dex + s.per + 0.67 * s.str;
    frn.rescue.value = 52 + 1.4 * s.dex + s.wil + 0.67 * s.str;
    var ss = 50 + 1.56 * s.str + s.dex + 0.67 * s.per;
    frn.slashing.value = ss;
    frn.stabbing.value = ss;
    var bdsesh = 45 + 2 * s.dex + 1.25 * s.per;
    frn.backstab.value = bdsesh;
    frn.dodge.value = bdsesh;
    frn.sneak.value = bdsesh;
    frn.escape.value = bdsesh;
    frn.intuition.value = 45 + 2 * s.per + 1.25 * s.inte;
    frn.hide.value = bdsesh;
    frn.attack.value = 45 + 2 * s.dex + 1.25 * s.wil;
    frn.missile.value = 45 + 2 * s.per + 1.25 * s.dex;
    frn.pick.value = 45 + 2 * s.inte + 1.25 * s.dex;
    frn.search.value = 45 + 2 * s.inte + 1.25 * s.per;
    frn.piercing.value = 46 + 1.4 * s.dex + s.per + 0.67 * s.str;
    frn.envenom.value = 32 + 2 * s.dex + 1.25 * s.inte;
    var det = 50 + 1.5 * s.inte + s.wis + 0.67 * s.per;
    frn.detectmagic.value = det;
    frn.burninghands.value = det;
    frn.burninghands2.value = det;
    frn.burninghands3.value = det;
    frn.lightningbolt.value = det;
    frn.lightningbolt2.value = det;
    frn.lightningbolt3.value = det;
    frn.lightningbolt4.value = det;
    frn.calllightning.value = det;
    var loc = 50 + 1.5 * s.inte + s.wis + 0.67 * s.wil;
    frn.locate.value = loc;
    frn.locate2.value = loc;
    frn.locate3.value = loc;
    var create = 50 + 2 * s.inte + 1.25 * s.wis;
    frn.createlight.value = create;
    frn.armour.value = create;
    frn.armour2.value = create;
    frn.armour3.value = create;
    frn.armour4.value = create;
    frn.enchant.value = create;
    frn.shroud.value = create;
    var create2 = 50 + 2 * s.inte + 1.25 * s.wil;
    frn.blockdoor.value = create2;
    frn.teleport.value = create2;
    frn.dispelmagic.value = create2;
    frn.dispelmagic2.value = create2;
    frn.charm.value = create2;
    frn.charm2.value = create2;
    var cure = 50 + 1.875 * s.wis + 1.25 * s.inte;
    frn.curelight.value = cure;
    frn.cure.value = cure;
    frn.cure2.value = cure;
    frn.cure3.value = cure;
    frn.cure4.value = cure;
    frn.cure5.value = cure;
    frn.heal.value = cure;
    frn.heal2.value = cure;
    frn.sanctuary.value = cure;
    frn.create.value = cure;
    frn.create2.value = cure;
    frn.bob.value = cure;
    frn.bob2.value = cure;
    frn.bless.value = 45 + 1.5 * s.wis + s.inte + 0.67 * s.wil;
    frn.senselife.value = 37.5 + 1.5 * s.wis + s.inte + 0.67 * s.wil;
    var blind = 50 + 1.875 * s.wis + 1.25 * s.wil;
    frn.blindness.value = blind;
    frn.removecurse.value = blind;
    frn.removecurse2.value = blind;
    frn.dispelevil.value = blind;
    frn.fear.value = blind;
    frn.summon.value = blind;
    frn.transfer.value = blind;
    frn.transfer2.value = blind;
}

function alter(column, stat) {
    var col = columns[column];
    var newStat = Math.abs(parseInt(document.statForm[column + "_stat" + stat].value, 10) - col.ageModifiers[stat - 1] - col.raceModifiers[stat - 1]);
    if (newStat <= maxValue && newStat >= minValue) {
        var tmpStats = col.stats;
        var newCost = statsCost(tmpStats) - statCost(tmpStats[stat - 1]) + statCost(newStat);
        if (newCost <= maxPoints) {
            if (!partialReroll) {
                tmpStats[stat - 1] = newStat;
            }
        }
    }
    updateDisplay();
}

function inc(column, stat) {
    var col = columns[column];
    var tmpStats = col.stats;
    if (tmpStats[stat - 1] < maxValue) {
        var newCost = statsCost(tmpStats) - statCost(tmpStats[stat - 1]) + statCost(tmpStats[stat - 1] + 1);
        if (newCost <= maxPoints) {
            if (!partialReroll) {
                tmpStats[stat - 1]++;
            }
        }
    }
    updateDisplay();
}

function dec(column, stat) {
    var col = columns[column];
    var tmpStats = col.stats;
    if (tmpStats[stat - 1] > minValue) {
        tmpStats[stat - 1]--;
    }
    updateDisplay();
}

function statCost(statValue) {
    for (var i = 0; i < statValues.length; i++) {
        if (statValue == statValues[i]) { return statCosts[i]; }
    }
    return -1;
}

function statsCost(theStats) {
    var statSum = 0;
    for (var i = 0; i < theStats.length; i++) {
        statSum += statCost(theStats[i]);
    }
    return statSum;
}

function computeDiff() {
    var diff = 0;
    for (var i = 0; i < columns.old.stats.length; i++) {
        var t1 = Math.abs(columns.old.stats[i] - columns.new.stats[i]);
        if (t1 == 1) { diff += 14.25; }
        else if (t1 == 2) { diff += 33.75; }
        else if (t1 == 3) { diff += 56.25; }
        else if (t1 == 4) { diff += 80.75; }
        else if (t1 == 5) { diff += 106.75; }
        else if (t1 == 6) { diff += 134.25; }
        else if (t1 == 7) { diff += 162.5; }
        else if (t1 == 8) { diff += 192; }
        else if (t1 == 9) { diff += 222.75; }
        else if (t1 == 10) { diff += 254; }
    }
    return Math.floor(diff);
}

function updateDisplay() {
    for (var i = 1; i <= columns.old.stats.length; i++) {
        document.statForm["old_stat" + i].value = columns.old.stats[i - 1] + columns.old.raceModifiers[i - 1] + columns.old.ageModifiers[i - 1];
    }
    for (var i = 1; i <= columns.new.stats.length; i++) {
        document.statForm["new_stat" + i].value = columns.new.stats[i - 1] + columns.new.raceModifiers[i - 1] + columns.new.ageModifiers[i - 1];
    }
    document.statForm.old_ptsleft.value = maxPoints - statsCost(columns.old.stats);
    document.statForm.new_ptsleft.value = maxPoints - statsCost(columns.new.stats);
    document.statForm.pts_difference.value = computeDiff();

    // DISPLAYS PRACTICE PERCENTAGES
    displayPercent();
}

function changeRace(race, column) {
    var col = columns[column];
    col.race = race;
    col.raceModifiers = raceModsFor(race);
    col.lifeRange = lifeRangeFor(race);
    changeAge(col.age, column);
}

function changeAge(age, column) {
    var col = columns[column];
    col.age = age;
    col.ageModifiers = ageModsFor(age);
    document.statForm[column + "AgeRange"].value = ageRangeLabel(age, col.lifeRange);
    updateDisplay();
}

function addStatsToListT(column) {
    var col = columns[column];
    var tmp = "";
    for (var i = 0; i < col.stats.length; i++) {
        tmp += typeStats[i];
        var sum = col.stats[i] + col.raceModifiers[i];
        if (sum < 10) {
            sum = " " + sum;
        }
        if (i != 6) tmp += sum + " ";
        else tmp += sum + ".";
    }
    document.statForm.statListT.value = tmp + "  (" + col.race + ")\r\n" + document.statForm.statListT.value;
}


function select_area() {
    document.StatFilter.user_text.select();
}

function parseImportedStats(text) {
    var parsed = {};
    var re = /(str|int|wis|dex|con|wil|per)\s*:?\s*(\d+)/gi;
    var m;
    while ((m = re.exec(text)) !== null) {
        parsed[m[1].toLowerCase()] = parseInt(m[2], 10);
    }
    return parsed;
}

function updateBaseStats() {
    var form = document.StatFilter;
    var race = form.filter_race.value;
    var age = form.filter_age.value;
    var rMods = raceModsFor(race);
    var aMods = ageModsFor(age);
    form.filterAgeRange.value = ageRangeLabel(age, lifeRangeFor(race));
    var labels = ["str", "int", "wis", "dex", "con", "wil", "per"];
    for (var i = 0; i < 7; i++) {
        var input = parseInt(form["filter_stat" + (i + 1)].value, 10);
        form["base_stat" + (i + 1)].value = isNaN(input) ? "" : input - rMods[i] - aMods[i];
    }
}

function validate_user_text() {
    var form = document.StatFilter;
    var parsed = parseImportedStats(form.user_text.value);
    var labels = ["filter_stat1", "filter_stat2", "filter_stat3", "filter_stat4", "filter_stat5", "filter_stat6", "filter_stat7"];
    var keys = ["str", "int", "wis", "dex", "con", "wil", "per"];
    for (var i = 0; i < 7; i++) {
        form[labels[i]].value = parsed[keys[i]] !== undefined ? parsed[keys[i]] : "";
    }
    updateBaseStats();
}

function filterRace() {
    updateBaseStats();
}

function filterAge() {
    updateBaseStats();
}

function Report() {
    var form = document.StatFilter;
    var race = form.filter_race.value;
    var age = form.filter_age.value;
    var changed = false;
    for (var i = 0; i < 7; i++) {
        var base = parseInt(form["base_stat" + (i + 1)].value, 10);
        if (!isNaN(base)) {
            columns.new.stats[i] = base;
            changed = true;
        }
    }
    if (!changed) return;
    changeRace(race, 'new');
    document.statForm.new_race.value = race;
    changeAge(age, 'new');
    document.statForm.new_age.value = age;
    updateDisplay();
}

//////////////// NO MORE JAVASCRIPT!!! //////////////////////////-->

// duel.js — duel state and rules: coins, stalls, playing cards, combat, keywords.
"use strict";

// deterministic seeded shuffle (mulberry32) so daily seeds and shots are stable
RR.rng = function (seed) {
  var a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
RR.shuffle = function (arr, rand) {
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(rand() * (i + 1));
    var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
  }
  return a;
};
RR.dailySeed = function () {
  var d = new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
};

RR.starterDeck = function () {
  return ["cabai-rascal","sambal-alchemist","lombok-lighter","rawit-runner","chili-kiln",
          "kunyit-goldsmith","jamu-herbalist","golden-guard","turmeric-tide","sun-singer",
          "cengkeh-bell","clove-compass","ternate-trader","night-watch","port-captain",
          "pala-navigator","map-maker","banda-broker"];
};

var uidCounter = 1;
RR.instance = function (cardId) {
  var c = RR.cardById(cardId);
  return { uid: uidCounter++, id: c.id, name: c.name, suit: c.suit, cost: c.cost,
           power: c.power, health: c.health, maxHealth: c.health,
           keyword: c.keyword, flavour: c.flavour, emblem: c.emblem,
           sick: true, attacked: false, comboOn: false };
};

RR.newDuel = function (opts) {
  var rand = RR.rng(opts.seed || 12345);
  var rival = opts.rival || RR.RIVALS[2];
  var relics = opts.relics || [];
  var bonusHp = relics.indexOf("golden-sack") >= 0 ? 4 : 0;
  var startCoins = 1 + (relics.indexOf("brass-scale") >= 0 ? 1 : 0);
  var playerDeck = RR.shuffle(opts.deck || RR.starterDeck(), rand);
  var rivalPool = RR.CARDS.filter(function (c) { return c.cost <= 3 + rival.skill * 2; })
                          .map(function (c) { return c.id; });
  var rivalDeck = RR.shuffle(rivalPool.concat(rivalPool).slice(0, 18), rand);
  var st = {
    screen: "battle", rival: rival, mode: opts.mode || "quick",
    relics: relics, turn: 1, phase: "player", over: null,
    player: { hp: 30 + bonusHp, maxHp: 30 + bonusHp, coins: startCoins, maxCoins: startCoins,
              hand: [], deck: playerDeck, discard: [], board: [null, null, null] },
    foe: { hp: rival.hp + (opts.hard ? 6 : 0), maxHp: rival.hp + (opts.hard ? 6 : 0),
           coins: 1, maxCoins: 1, hand: [], deck: rivalDeck, discard: [], board: [null, null, null] },
    selectedHand: -1, selectedBoard: -1, cursorStall: 1,
    log: ["Noon market opens! Play a card into a stall, then End Turn (E)."],
    stats: { turns: 1, damage: 0, played: 0, bestCombo: 0 },
    floaters: [], firstCardDiscount: relics.indexOf("pala-compass") >= 0
  };
  for (var i = 0; i < 5; i++) { RR.drawCard(st, "player"); RR.drawCard(st, "foe"); }
  return st;
};

RR.drawCard = function (st, side) {
  var p = st[side];
  if (p.deck.length === 0) { p.hp -= 1; RR.log(st, (side === "player" ? "You" : st.rival.name) + " draw from an empty sack: -1 HP."); return null; }
  var id = p.deck.pop();
  if (p.hand.length >= 7) { p.discard.push(id); return null; }
  var inst = RR.instance(id);
  p.hand.push(inst);
  return inst;
};

RR.log = function (st, msg) {
  st.log.push(msg);
  if (st.log.length > 7) st.log.shift();
};

RR.effectivePower = function (st, side, card) {
  var bonus = 0;
  if (card.keyword === "Combo") {
    var friends = st[side].board.filter(function (c) { return c && c.uid !== card.uid && c.suit === card.suit; });
    if (friends.length > 0) bonus = 2 + (side === "player" && st.relics.indexOf("sambal-seal") >= 0 ? 1 : 0);
  }
  card.comboOn = bonus > 0;
  return card.power + bonus;
};

RR.playCard = function (st, side, handIdx, stall) {
  var p = st[side];
  var card = p.hand[handIdx];
  if (!card || p.board[stall]) return false;
  var cost = card.cost;
  if (side === "player" && st.firstCardDiscount) cost = Math.max(0, cost - 1);
  if (p.coins < cost) { if (side === "player") RR.log(st, "Not enough coins for " + card.name + " (needs " + cost + ")."); return false; }
  p.coins -= cost;
  if (side === "player") { st.firstCardDiscount = false; st.stats.played++; }
  p.hand.splice(handIdx, 1);
  card.sick = card.keyword !== "Swift";
  card.attacked = false;
  p.board[stall] = card;
  RR.log(st, (side === "player" ? "You play " : st.rival.name + " plays ") + card.name +
             " (" + card.cost + "◉ " + card.power + "⚔ " + card.health + "♥ " + RR.SUITS[card.suit].name + ") into Stall " + (stall + 1) + ".");
  if (card.keyword === "Draw") { RR.drawCard(st, side); RR.log(st, card.name + ": Draw a card."); }
  if (card.keyword === "Heal") { p.hp = Math.min(p.maxHp, p.hp + 3); RR.log(st, card.name + ": Heal champion +3 HP."); if (side === "player") RR.sfx.heal(); }
  if (card.keyword === "Burn") {
    var foe = side === "player" ? st.foe : st.player;
    foe.hp -= 1; if (side === "player") st.stats.damage += 1;
    RR.log(st, card.name + ": Burn! Rival champion -1 HP.");
  }
  if (card.keyword === "Combo" && RR.effectivePower(st, side, card) > card.power) {
    RR.log(st, card.name + ": Combo active, Power up!");
    if (side === "player") st.stats.bestCombo = Math.max(st.stats.bestCombo, RR.effectivePower(st, side, card));
  }
  RR.checkOver(st);
  return true;
};

RR.attackWith = function (st, side, stall) {
  var atkSide = st[side], defSide = side === "player" ? st.foe : st.player;
  var card = atkSide.board[stall];
  if (!card || card.sick || card.attacked || st.over) return false;
  var power = RR.effectivePower(st, side, card);
  card.attacked = true;
  var target = defSide.board[stall];
  if (!target) {
    // Guard anywhere shields the champion: the blow lands on the Guard instead
    var guardStall = defSide.board.findIndex(function (c) { return c && c.keyword === "Guard"; });
    if (guardStall >= 0) {
      target = defSide.board[guardStall];
      RR.log(st, target.name + " (Guard) steps in front of the champion!");
      return RR.dealCombat(st, side, stall, guardStall, power);
    }
    defSide.hp -= power;
    if (side === "player") st.stats.damage += power;
    RR.log(st, card.name + " strikes " + (side === "player" ? st.rival.name : "you") + " for " + power + "!");
    RR.sfx.thump();
    RR.checkOver(st);
    return true;
  }
  return RR.dealCombat(st, side, stall, stall, power);
};

RR.dealCombat = function (st, side, atkStall, defStall, power) {
  var atkSide = st[side], defSide = side === "player" ? st.foe : st.player;
  var attacker = atkSide.board[atkStall], defender = defSide.board[defStall];
  if (!attacker || !defender) return false;
  defender.health -= power;
  attacker.health -= RR.effectivePower(st, side === "player" ? "foe" : "player", defender);
  RR.log(st, attacker.name + " (" + power + "⚔) trades with " + defender.name +
             " — " + defender.name + " at " + Math.max(0, defender.health) + "♥, " +
             attacker.name + " at " + Math.max(0, attacker.health) + "♥.");
  RR.sfx.thump();
  [ [atkSide, atkStall, side], [defSide, defStall, side === "player" ? "foe" : "player"] ].forEach(function (t) {
    var c = t[0].board[t[1]];
    if (c && c.health <= 0) {
      t[0].board[t[1]] = null;
      t[0].discard.push(c.id);
      RR.log(st, c.name + " is packed away to the discard sack.");
      if (t[2] === "player" && c.keyword === "Guard" && st.relics.indexOf("clove-bell") >= 0) {
        RR.drawCard(st, "player"); RR.log(st, "Cengkeh Bell rings: you draw a card.");
      }
    }
  });
  RR.checkOver(st);
  return true;
};

RR.checkOver = function (st) {
  if (st.over) return;
  if (st.foe.hp <= 0) { st.over = "victory"; RR.log(st, "Victory! " + st.rival.name + " bows and closes the stall."); RR.sfx.win(); }
  else if (st.player.hp <= 0) { st.over = "defeat"; RR.log(st, "Defeat. The noon bell rings for " + st.rival.name + "."); RR.sfx.lose(); }
};

RR.startPlayerTurn = function (st) {
  st.turn++; st.stats.turns = st.turn; st.phase = "player";
  st.player.maxCoins = Math.min(8, st.player.maxCoins + 1);
  st.player.coins = st.player.maxCoins;
  st.player.board.forEach(function (c) { if (c) { c.sick = false; c.attacked = false; } });
  if (st.relics.indexOf("jamu-flask") >= 0) st.player.hp = Math.min(st.player.maxHp, st.player.hp + 2);
  RR.drawCard(st, "player");
  RR.log(st, "— Round " + st.turn + ": your coins refill to " + st.player.coins + ". Attack with ready cards, play more, End Turn (E).");
};

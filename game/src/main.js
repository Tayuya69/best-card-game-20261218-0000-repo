// main.js — game shell: screens, campaign flow, mouse + keyboard input, ?shot= states.
"use strict";

RR.game = {
  screen: "title", deck: RR.starterDeck(), relics: [],
  campaignStep: 0, duel: null, codexFilter: "all", returnScreen: "title",
  draftCards: [], draftRelics: [], draftPickedCard: null, draftPickedRelic: null,
  lastWin: { rival: "Nona Lestari", stats: { turns: 9, damage: 31, played: 14, bestCombo: 9 } },
  lastLoss: { rival: "Raja Rempah", stats: { turns: 11, damage: 24, played: 16, bestCombo: 7 } }
};

RR.render = function () {
  var app = document.getElementById("app");
  var s = RR.game.screen;
  if (s === "title") RR.renderTitle(app);
  else if (s === "battle") RR.renderBattle(app);
  else if (s === "draft") RR.renderDraft(app);
  else if (s === "codex") RR.renderCodex(app);
  else if (s === "results") RR.renderResults(app);
  else if (s === "endscreen") RR.renderEndScreen(app);
  window.scrollTo(0, 0);
};

RR.startDuel = function (mode, seed) {
  var g = RR.game;
  var rival = mode === "campaign"
    ? RR.RIVALS[Math.min(5, g.campaignStep)]
    : RR.RIVALS[2 + Math.floor(RR.rng(seed || Date.now())() * 3)];
  g.duel = RR.newDuel({
    rival: rival, mode: mode, hard: mode === "hard",
    deck: g.deck, relics: g.relics, seed: seed || (Date.now() % 100000000)
  });
  g.screen = "battle";
  RR.sfx.coin();
  RR.render();
};

RR.finishDuel = function () {
  var g = RR.game, st = g.duel;
  if (st.over === "victory") {
    g.lastWin = { rival: st.rival.name, stats: st.stats };
    if (st.mode === "campaign") g.campaignStep = Math.min(6, g.campaignStep + 1);
    var rand = RR.rng(777 + g.campaignStep * 131 + g.deck.length);
    g.draftCards = RR.shuffle(RR.CARDS.map(function (c) { return c.id; }), rand).slice(0, 3);
    var unowned = RR.RELICS.filter(function (r) { return g.relics.indexOf(r.id) < 0; });
    g.draftRelics = RR.shuffle(unowned.length ? unowned : RR.RELICS, rand).slice(0, 3);
    g.draftPickedCard = null; g.draftPickedRelic = null;
    g.screen = "draft";
  } else {
    g.lastLoss = { rival: st.rival.name, stats: st.stats };
    g.screen = "title";
  }
  RR.render();
};

RR.endTurn = function () {
  var st = RR.game.duel;
  if (!st || st.phase !== "player" || st.over) return;
  st.selectedHand = -1;
  RR.sfx.snap();
  RR.aiTurn(st, RR.render, function () {
    if (st.over) { /* stay on table so the result banner + button show */ }
    RR.render();
  });
};

RR.tryPlaySelected = function (stall) {
  var st = RR.game.duel;
  if (!st || st.selectedHand < 0) return;
  if (RR.playCard(st, "player", st.selectedHand, stall)) {
    st.selectedHand = -1;
    RR.sfx.snap(); RR.sfx.coin();
  }
  RR.render();
};

RR.showOverlay = function (html) {
  var ov = document.getElementById("overlay");
  ov.innerHTML = '<div class="panel sheet">' + html +
    '<div style="text-align:center;margin-top:14px"><button class="bigbtn" data-act="close-overlay">CLOSE (Esc)</button></div></div>';
  ov.className = "open";
};
RR.hideOverlay = function () {
  var ov = document.getElementById("overlay");
  ov.className = ""; ov.innerHTML = "";
};
RR.helpHtml = function () {
  return "<h2 style='font-size:32px'>📖 REMPAH RAYA — FULL RULES</h2>" +
    "<p><b>Goal:</b> reduce the rival champion from ♥ HP to 0 before yours falls. Three stalls (lanes) sit between you.</p>" +
    "<p><b>Coins ◉:</b> start at 1, grow +1 each round up to 8, refill every turn. A card costs its gold coin number.</p>" +
    "<p><b>Playing:</b> click a hand card, then an empty stall on your side (or keys 1–5, ←/→, Enter). Hand cap 7, draw 1 per turn, deck of 18+.</p>" +
    "<p><b>Attacking:</b> click your READY card. It hits the card opposite it — both deal their ⚔ Power to each other's ♥ Health — or the rival champion if that stall is empty. New cards wait a turn (💤) unless Swift.</p>" +
    "<p><b>Keywords:</b> " + Object.values(RR.KEYWORDS).join(" ") + "</p>" +
    "<p><b>Campaign:</b> beat 6 rival merchants in a ladder. After each win, draft 1 of 3 cards into your deck and 1 of 3 relics (permanent passives). Lose and you retry with your deck intact.</p>" +
    "<p><b>Modes:</b> Quick Duel, Campaign, Hard (rival +6 HP, smarter blocking), Daily Seed (same shuffle all day).</p>" +
    "<p><b>Keys:</b> 1–5 select · ←/→ stall · Enter play · A attack · E end turn · P/Esc pause · M mute.</p>";
};

document.addEventListener("click", function (ev) {
  var g = RR.game;
  var handEl = ev.target.closest("[data-hand]");
  var boardEl = ev.target.closest("[data-board]");
  var stallEl = ev.target.closest("[data-stall]");
  var draftEl = ev.target.closest("[data-draft]");
  var relicEl = ev.target.closest("[data-relic]");
  var filterEl = ev.target.closest("[data-filter]");
  var actEl = ev.target.closest("[data-act]");
  if (handEl && g.screen === "battle") {
    var i = Number(handEl.getAttribute("data-hand"));
    g.duel.selectedHand = g.duel.selectedHand === i ? -1 : i;
    RR.sfx.draw(); RR.render(); return;
  }
  if (boardEl && g.screen === "battle" && g.duel.phase === "player" && !g.duel.over) {
    RR.attackWith(g.duel, "player", Number(boardEl.getAttribute("data-board")));
    RR.render(); return;
  }
  if (stallEl && g.screen === "battle" && g.duel.selectedHand >= 0) {
    RR.tryPlaySelected(Number(stallEl.getAttribute("data-stall"))); return;
  }
  if (draftEl && !g.draftPickedCard) {
    g.draftPickedCard = g.draftCards[Number(draftEl.getAttribute("data-draft"))];
    g.deck.push(g.draftPickedCard); RR.sfx.coin(); RR.render(); return;
  }
  if (relicEl && !g.draftPickedRelic) {
    var r = g.draftRelics[Number(relicEl.getAttribute("data-relic"))];
    g.draftPickedRelic = r.id;
    if (g.relics.indexOf(r.id) < 0) g.relics.push(r.id);
    RR.sfx.heal(); RR.render(); return;
  }
  if (filterEl) { g.codexFilter = filterEl.getAttribute("data-filter"); RR.render(); return; }
  if (!actEl) return;
  var act = actEl.getAttribute("data-act");
  if (act === "quick") RR.startDuel("quick");
  else if (act === "campaign") RR.startDuel("campaign");
  else if (act === "hard") RR.startDuel("hard");
  else if (act === "daily") RR.startDuel("daily", RR.dailySeed());
  else if (act === "end-turn") RR.endTurn();
  else if (act === "after-duel") RR.finishDuel();
  else if (act === "retry") RR.startDuel(g.duel ? g.duel.mode : "campaign");
  else if (act === "next-rival") RR.startDuel("campaign");
  else if (act === "title") { g.screen = "title"; RR.render(); }
  else if (act === "hall") { g.screen = "results"; RR.render(); }
  else if (act === "codex") { g.returnScreen = g.screen; g.screen = "codex"; RR.render(); }
  else if (act === "back") { g.screen = g.returnScreen || "title"; RR.render(); }
  else if (act === "help") RR.showOverlay(RR.helpHtml());
  else if (act === "pause") RR.showOverlay("<h2 style='font-size:34px'>⏸ PAUSED</h2><p>The noon market waits. Your duel, deck and relics are exactly as you left them.</p>");
  else if (act === "close-overlay") RR.hideOverlay();
  else if (act === "mute") { RR.muted = !RR.muted; RR.render(); }
});

document.addEventListener("keydown", function (ev) {
  var g = RR.game, st = g.duel;
  var k = ev.key.toLowerCase();
  if (k === "escape") { RR.hideOverlay(); return; }
  if (k === "m") { RR.muted = !RR.muted; RR.render(); return; }
  if (k === "p") { RR.showOverlay("<h2 style='font-size:34px'>⏸ PAUSED</h2><p>Press Esc to return to the market.</p>"); return; }
  if (g.screen !== "battle" || !st || st.phase !== "player" || st.over) return;
  if (k >= "1" && k <= "7") {
    var i = Number(k) - 1;
    if (i < st.player.hand.length) { st.selectedHand = i; RR.sfx.draw(); RR.render(); }
  } else if (k === "arrowleft") { st.cursorStall = Math.max(0, st.cursorStall - 1); RR.render(); }
  else if (k === "arrowright") { st.cursorStall = Math.min(2, st.cursorStall + 1); RR.render(); }
  else if (k === "enter") RR.tryPlaySelected(st.cursorStall);
  else if (k === "a") {
    var ready = [0, 1, 2].filter(function (s) { var c = st.player.board[s]; return c && !c.sick && !c.attacked; });
    if (ready.length) { RR.attackWith(st, "player", ready[0]); RR.render(); }
  } else if (k === "e") RR.endTurn();
});

// ---------- deterministic ?shot= scenes for screenshots ----------
RR.shotCover = function () {
  var g = RR.game;
  g.relics = ["brass-scale", "sambal-seal", "jamu-flask"];
  g.campaignStep = 2;
  var st = RR.newDuel({ rival: RR.RIVALS[2], mode: "campaign", deck: g.deck, relics: g.relics, seed: 20261218 });
  st.turn = 5; st.stats.turns = 5; st.stats.damage = 13; st.stats.played = 7; st.stats.bestCombo = 6;
  st.player.hp = 24; st.foe.hp = 19;
  st.player.maxCoins = 5; st.player.coins = 3; st.foe.maxCoins = 5; st.foe.coins = 1;
  function place(side, stall, id, hp, sick, attacked) {
    var c = RR.instance(id); c.health = hp; c.sick = sick; c.attacked = attacked;
    st[side].board[stall] = c; return c;
  }
  place("foe", 0, "night-watch", 4, false, false);
  place("foe", 1, "ternate-trader", 3, false, false);
  place("foe", 2, "banda-broker", 3, true, false);
  place("player", 0, "chili-kiln", 5, false, false);
  place("player", 1, "lombok-lighter", 2, false, false);
  place("player", 2, "golden-guard", 6, true, false);
  st.player.hand = ["merapi-baron", "jamu-herbalist", "pala-navigator", "port-captain", "kunyit-goldsmith"].map(RR.instance);
  st.foe.hand = ["cabai-rascal", "map-maker", "clove-compass", "sun-singer"].map(RR.instance);
  st.selectedHand = 2; st.cursorStall = 1;
  st.log = [
    "Nona Lestari plays Banda Pearl Broker (3◉ 4⚔ 3♥ Nutmeg) into Stall 3.",
    "Banda Pearl Broker: Burn! Rival champion -1 HP.",
    "Chili Kiln Keeper (Guard) steps in front of the champion!",
    "Lombok Lantern Lighter: Combo active, Power up!",
    "— Round 5: your coins refill to 5. Attack with ready cards, play more, End Turn (E)."
  ];
  g.duel = st; g.screen = "battle";
};
RR.shotTitle = function () {
  var g = RR.game;
  g.campaignStep = 2; g.relics = ["brass-scale", "jamu-flask"];
  g.deck = RR.starterDeck().concat(["merapi-baron", "admiral"]);
  g.screen = "title";
};
RR.shotDraft = function () {
  var g = RR.game;
  g.campaignStep = 3; g.relics = ["brass-scale"];
  g.deck = RR.starterDeck().concat(["merapi-baron", "vault-warden"]);
  g.draftCards = ["admiral", "cart-queen", "storm-pilot"];
  g.draftRelics = [RR.RELICS[2], RR.RELICS[3], RR.RELICS[5]];
  g.draftPickedCard = null; g.draftPickedRelic = null;
  g.screen = "draft";
};
RR.shotResults = function () {
  var g = RR.game;
  g.campaignStep = 3;
  g.lastWin = { rival: "Nona Lestari", stats: { turns: 9, damage: 31, played: 14, bestCombo: 9 } };
  g.lastLoss = { rival: "Raja Rempah", stats: { turns: 11, damage: 24, played: 16, bestCombo: 7 } };
  g.screen = "results";
};

(function boot() {
  var params = new URLSearchParams(window.location.search);
  var shot = params.get("shot");
  if (shot === "cover") RR.shotCover();
  else if (shot === "title") RR.shotTitle();
  else if (shot === "draft") RR.shotDraft();
  else if (shot === "results") RR.shotResults();
  RR.render();
})();

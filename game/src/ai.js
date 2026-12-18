// ai.js — rival merchant brain: greedy plays into empty stalls, readable attacks.
"use strict";

// One AI step at a time so the player can watch each decision land.
RR.aiStep = function (st) {
  var foe = st.foe;
  // 1) play the most expensive affordable card into the best empty stall
  var affordable = foe.hand
    .map(function (c, i) { return { c: c, i: i }; })
    .filter(function (x) { return x.c.cost <= foe.coins; })
    .sort(function (a, b) { return b.c.cost - a.c.cost; });
  var emptyStalls = [0, 1, 2].filter(function (s) { return !foe.board[s]; });
  if (affordable.length && emptyStalls.length) {
    var pick = affordable[0];
    // smarter rivals block the player's strongest lane, novices take the first stall
    var stall = emptyStalls[0];
    if (st.rival.skill >= 2) {
      var best = -1;
      emptyStalls.forEach(function (s) {
        var threat = st.player.board[s] ? RR.effectivePower(st, "player", st.player.board[s]) : 0;
        if (threat > best) { best = threat; stall = s; }
      });
    }
    if (RR.playCard(st, "foe", pick.i, stall)) { RR.sfx.snap(); return "played"; }
  }
  // 2) attack with any ready card, strongest first
  var ready = [0, 1, 2].filter(function (s) {
    var c = foe.board[s]; return c && !c.sick && !c.attacked;
  }).sort(function (a, b) {
    return RR.effectivePower(st, "foe", foe.board[b]) - RR.effectivePower(st, "foe", foe.board[a]);
  });
  if (ready.length) { RR.attackWith(st, "foe", ready[0]); return "attacked"; }
  return "done";
};

RR.aiTurn = function (st, render, done) {
  st.phase = "foe";
  st.foe.maxCoins = Math.min(8, st.foe.maxCoins + (st.turn > 1 ? 1 : 0));
  st.foe.coins = st.foe.maxCoins;
  st.foe.board.forEach(function (c) { if (c) { c.sick = false; c.attacked = false; } });
  RR.drawCard(st, "foe");
  RR.log(st, st.rival.name + " takes the market floor (" + st.foe.coins + " coins)…");
  render();
  var guard = 0;
  var timer = setInterval(function () {
    guard++;
    if (st.over || guard > 14 || RR.aiStep(st) === "done") {
      clearInterval(timer);
      if (!st.over) RR.startPlayerTurn(st);
      render();
      if (done) done();
      return;
    }
    render();
  }, 620);
};

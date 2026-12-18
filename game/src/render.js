// render.js — draws every screen: title, battle table, draft, codex, results, hall.
"use strict";

RR.esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); };

// short keyword line for small board/hand cards; full text on big cards + codex
RR.KEYWORD_SHORT = {
  Guard: "Guard — shields your champion",
  Swift: "Swift — attacks at once",
  Draw: "Draw — draw a card",
  Heal: "Heal — champion +3 HP",
  Burn: "Burn — rival champion -1 HP",
  Combo: "Combo — +2 Power with suit mate"
};

// one big legible card: cost coin, suit badge, emblem art, keyword in plain words,
// giant Power (red, bottom-left) and Health (green, bottom-right)
RR.cardHtml = function (card, opts) {
  opts = opts || {};
  var suit = RR.SUITS[card.suit];
  var power = opts.power != null ? opts.power : card.power;
  var emblems = "";
  for (var i = 0; i <= card.emblem; i++) emblems += RR.suitIcon(card.suit, i === 0 ? (opts.small ? 38 : 56) : (opts.small ? 20 : 28));
  var cls = "card" + (opts.small ? " small" : "") + (opts.cls ? " " + opts.cls : "");
  var tag = "";
  if (opts.sick) tag = '<div class="sicktag">💤 WAITS A TURN</div>';
  if (opts.ready) tag = '<div class="readytag">⚔ READY — CLICK TO ATTACK</div>';
  return '<div class="' + cls + '" style="background:linear-gradient(#fffaf0,' + suit.soft + ');border-color:' + suit.dark + '"' +
    (opts.attrs || "") + ">" +
    '<div class="cost" title="Cost in coins">' + card.cost + "</div>" +
    '<div class="suitbadge" style="color:' + suit.dark + '">' + RR.suitIcon(card.suit, opts.small ? 24 : 32) + "<br>" + suit.name.toUpperCase() + "</div>" +
    '<div class="cname">' + RR.esc(card.name) + "</div>" +
    '<div class="art" style="background:' + suit.soft + '">' + emblems + "</div>" +
    '<div class="kw" style="color:' + suit.dark + '">' +
    RR.esc(opts.small || (opts.cls && opts.cls.indexOf("hand") >= 0) ? RR.KEYWORD_SHORT[card.keyword] : RR.KEYWORDS[card.keyword]) + "</div>" +
    '<div class="flavour">“' + RR.esc(card.flavour) + '”</div>' + tag +
    '<div class="pow">' + power + "<small>⚔</small></div>" +
    '<div class="hp">' + card.health + "<small>♥</small></div></div>";
};

RR.cardBackHtml = function () { return '<div class="cardback">✦</div>'; };

RR.awning = function () { return '<div class="awning"></div>'; };

RR.topButtons = function () {
  return '<div style="display:flex;gap:6px;flex-wrap:nowrap">' +
    '<button class="smallbtn" data-act="codex">📖 Codex</button>' +
    '<button class="smallbtn" data-act="help">? Help</button>' +
    '<button class="smallbtn" data-act="pause">⏸ Pause</button>' +
    '<button class="smallbtn" data-act="mute">' + (RR.muted ? "🔇 Unmute (M)" : "🔊 Sound (M)") + "</button></div>";
};

RR.renderTitle = function (app) {
  var g = RR.game;
  var ladder = RR.RIVALS.map(function (r, i) {
    var beaten = i < g.campaignStep;
    return '<div class="panel rivalcard' + (beaten ? " beaten" : "") + '">' + RR.portrait(r, 54) +
      '<div class="rname">' + (i + 1) + ". " + r.name + (beaten ? " ✓" : "") + "</div>" +
      '<div class="rtitle">' + r.title + "</div>" +
      '<div class="rhp">♥ ' + r.hp + " HP</div>" +
      '<div style="font-weight:900;color:' + RR.SUITS[r.suit].dark + '">' + RR.SUITS[r.suit].name + " merchant</div></div>";
  }).join("");
  var showcase = ["merapi-baron", "cart-queen", "vault-warden", "admiral"].map(function (id) {
    return RR.cardHtml(RR.instance(id), { small: true });
  }).join("");
  app.innerHTML = RR.awning() +
    '<div class="topbar"><div class="turnbanner">☀ NOON MARKET · ARCHIPELAGO</div>' + RR.topButtons() + "</div>" +
    '<h1 class="logo">REMPAH RAYA</h1>' +
    '<div class="subtitle">— SPICE MARKET CARD DUEL —</div>' +
    '<div class="panel"><div style="font-size:24px;font-weight:900;text-align:center">🏆 CAMPAIGN LADDER — beat 6 rival merchants, draft cards &amp; relics between duels</div>' +
    '<div class="ladder">' + ladder + "</div></div>" +
    '<div class="modebar">' +
    '<button class="bigbtn" data-act="quick">⚔ QUICK DUEL</button>' +
    '<button class="bigbtn teal" data-act="campaign">🏆 CAMPAIGN (rival ' + Math.min(6, g.campaignStep + 1) + " of 6)</button>" +
    '<button class="bigbtn gold" data-act="hard">🔥 HARD (+6 rival HP)</button>' +
    '<button class="bigbtn teal" data-act="daily">📅 DAILY SEED ' + RR.dailySeed() + "</button></div>" +
    '<div style="display:grid;grid-template-columns:1.25fr 1fr;gap:16px">' +
    '<div class="panel howto"><span style="font-size:24px">HOW TO PLAY</span><br>' +
    "You and a rival merchant each defend a champion (<b>♥ 30 HP</b>) across <b>3 market stalls</b>. " +
    "Coins <b>◉</b> refill and grow each round (1 → 8). Click a card in your hand, then click a stall to play it. " +
    "Cards attack the card opposite them, or the rival champion if that stall is empty. " +
    "Most cards wait a turn — <b>Swift</b> attacks at once, <b>Guard</b> shields your champion, " +
    "<b>Combo</b> rewards matching suits: Chili, Turmeric, Clove, Nutmeg.<br>" +
    "Keys: <b>1–5</b> pick card · <b>←/→</b> stall · <b>Enter</b> play · <b>A</b> attack · <b>E</b> end turn · <b>P</b> pause · <b>M</b> mute.</div>" +
    '<div class="panel"><div style="font-size:24px;font-weight:900;text-align:center">YOUR DECK: ' + g.deck.length + " cards · RELICS: " + g.relics.length + "</div>" +
    RR.deckCurveHtml(g.deck) +
    '<div class="relicrow" style="margin-top:10px">' + (g.relics.length
      ? g.relics.map(function (id) { var r = RR.RELICS.filter(function (x) { return x.id === id; })[0]; return '<span class="relic">' + r.icon + " " + r.name + "</span>"; }).join("")
      : '<span class="relic">Win a campaign duel to draft a relic</span>') + "</div></div></div>" +
    '<div class="showstrip">' + showcase + "</div>" +
    '<div class="footer-note">24 original cards · 4 suits · 6 keywords · campaign + draft + relics + codex — mouse or keyboard, no network needed.</div>';
};

RR.deckCurveHtml = function (deckIds) {
  var counts = [0, 0, 0, 0, 0, 0, 0];
  deckIds.forEach(function (id) { counts[Math.min(6, RR.cardById(id).cost - 1)]++; });
  var max = Math.max.apply(null, counts.concat([1]));
  return '<div class="curve">' + counts.map(function (n, i) {
    return '<div class="bar" style="height:' + Math.max(24, Math.round(58 * n / max)) + 'px">' + n + "<br><span style='font-size:13px'>◉" + (i + 1) + "</span></div>";
  }).join("") + '</div><div style="text-align:center;font-weight:900">DECK COST CURVE</div>';
};

RR.stallColors = ["#d7261e", "#e69a00", "#0e7c7b"];
RR.stallNames = ["🌶 STALL 1 · CHILI ROW", "☀ STALL 2 · GOLDEN ROW", "✦ STALL 3 · HARBOUR ROW"];

RR.renderBattle = function (app) {
  var st = RR.game.duel;
  var foeHand = st.foe.hand.map(RR.cardBackHtml).join("");
  var stalls = [0, 1, 2].map(function (s) {
    var foeCard = st.foe.board[s], myCard = st.player.board[s];
    var targetable = st.selectedHand >= 0 && !myCard && st.phase === "player" && !st.over;
    return '<div class="stall' + (targetable ? " targetable" : "") + (st.cursorStall === s ? " cursor" : "") + '" data-stall="' + s + '">' +
      '<div class="stallname" style="background:' + RR.stallColors[s] + '">' + RR.stallNames[s] + "</div>" +
      '<div class="slot">' + (foeCard
        ? RR.cardHtml(foeCard, { small: true, power: RR.effectivePower(st, "foe", foeCard), sick: foeCard.sick })
        : '<div class="empty-slot">RIVAL STALL EMPTY<br>→ attack hits champion ♥</div>') + "</div>" +
      '<div class="vs">⚔ VS ⚔</div>' +
      '<div class="slot">' + (myCard
        ? RR.cardHtml(myCard, { small: true, power: RR.effectivePower(st, "player", myCard),
            sick: myCard.sick, ready: !myCard.sick && !myCard.attacked && st.phase === "player",
            attrs: ' data-board="' + s + '" style="cursor:pointer"' })
        : '<div class="empty-slot">' + (targetable ? "👇 CLICK TO PLAY HERE" : "YOUR STALL EMPTY") + "</div>") + "</div></div>";
  }).join("");
  var hand = st.player.hand.map(function (c, i) {
    var cost = c.cost - (st.firstCardDiscount ? 1 : 0);
    return RR.cardHtml(c, {
      cls: "hand " + (st.selectedHand === i ? "selected " : "") + (cost > st.player.coins ? "unaffordable" : ""),
      attrs: ' data-hand="' + i + '" title="Key ' + (i + 1) + '"'
    });
  }).join("");
  var relics = st.relics.length
    ? st.relics.map(function (id) { var r = RR.RELICS.filter(function (x) { return x.id === id; })[0]; return '<span class="relic">' + r.icon + " " + r.name + "</span>"; }).join("")
    : '<span class="relic">No relics yet — win campaign duels</span>';
  app.innerHTML = RR.awning() +
    '<div class="panel champbar">' + RR.portrait(st.rival, 52) +
    '<div><div class="who">RIVAL: ' + st.rival.name + '</div><div class="title2">' + st.rival.title + " · " + st.mode.toUpperCase() + " DUEL</div>" +
    '<div class="hpbar"><div style="width:' + Math.max(0, 100 * st.foe.hp / st.foe.maxHp) + '%"></div></div></div>' +
    '<div class="hptotal">♥ ' + Math.max(0, st.foe.hp) + "<small> / " + st.foe.maxHp + " HP</small></div>" +
    '<div class="coins">◉ ' + st.foe.coins + " rival coins</div>" +
    '<div class="opp-hand"><div class="count">RIVAL<br>HAND: ' + st.foe.hand.length + " cards</div>" + foeHand + "</div></div>" +
    '<div class="stalls">' + stalls + "</div>" +
    '<div class="panel logbox" style="display:flex;gap:16px;align-items:center">' +
    '<div style="flex:1.25"><span style="font-size:15px;font-weight:900">📜 BATTLE LOG · 🂠 Deck ' + st.player.deck.length +
    " · 🗑 Discard " + st.player.discard.length + " · Rival deck " + st.foe.deck.length + "</span>" +
    st.log.slice(-2).map(function (l) { return "<div>" + RR.esc(l) + "</div>"; }).join("") + "</div>" +
    '<div style="flex:1.15"><div style="font-size:15px;font-weight:900">✦ YOUR RELICS</div><div class="relicrow">' + relics + "</div></div>" +
    RR.topButtons() + "</div>" +
    '<div class="panel champbar" style="margin-top:7px">' + RR.heroPortrait(52) +
    '<div><div class="who">YOU — Spice Merchant</div><div class="title2">Defend your champion, empty their stalls</div>' +
    '<div class="hpbar mine"><div style="width:' + Math.max(0, 100 * st.player.hp / st.player.maxHp) + '%"></div></div></div>' +
    '<div class="hptotal" style="color:#1e7a34">♥ ' + Math.max(0, st.player.hp) + "<small> / " + st.player.maxHp + " HP</small></div>" +
    '<div class="coins">◉ ' + st.player.coins + " / " + st.player.maxCoins + " coins</div>" +
    '<div class="turnbanner">' + (st.over ? (st.over === "victory" ? "🏆 VICTORY!" : "💀 DEFEAT")
      : st.phase === "player" ? "☀ ROUND " + st.turn + " — YOUR TURN" : "🌙 " + st.rival.name.toUpperCase() + " IS PLAYING…") + "</div>" +
    (st.over
      ? '<button class="bigbtn" data-act="after-duel">' + (st.over === "victory" ? "🎁 DRAFT YOUR REWARD →" : "↻ RETRY / TITLE →") + "</button>"
      : '<button class="bigbtn" data-act="end-turn"' + (st.phase !== "player" ? " disabled" : "") + ">END TURN (E) →</button>") +
    "</div>" +
    '<div style="font-size:19px;font-weight:900;text-align:center;margin-top:5px">YOUR HAND (' + st.player.hand.length +
    " cards) — click a card, then click a stall · keys 1–" + Math.min(7, st.player.hand.length) + "</div>" +
    '<div class="handrow">' + hand + "</div>";
};

RR.renderDraft = function (app) {
  var g = RR.game;
  var cards = g.draftCards.map(function (id, i) {
    return RR.cardHtml(RR.instance(id), { attrs: ' data-draft="' + i + '"' });
  }).join("");
  var relics = g.draftRelics.map(function (r, i) {
    return '<div class="panel relic-choice" data-relic="' + i + '"><div class="ricon">' + r.icon + "</div>" +
      '<div class="rname2">' + r.name + '</div><div class="rtext">' + r.text + "</div>" +
      '<button class="bigbtn teal" style="margin-top:10px">TAKE RELIC</button></div>';
  }).join("");
  var codexStrip = RR.CARDS.slice(0, 4).map(function (c) {
    return RR.cardHtml(RR.instance(c.id), { small: true });
  }).join("");
  app.innerHTML = RR.awning() +
    '<h1 class="logo" style="font-size:56px">🎁 MARKET DRAFT</h1>' +
    '<div class="subtitle">YOU WON — GROW YOUR DECK BEFORE THE NEXT RIVAL</div>' +
    '<div class="panel"><div style="font-size:27px;font-weight:900;text-align:center">1️⃣ CHOOSE 1 OF 3 CARDS TO ADD TO YOUR DECK' +
    (g.draftPickedCard ? ' <span style="color:#1e7a34">✓ ' + RR.cardById(g.draftPickedCard).name + " added!</span>" : "") + "</div>" +
    '<div class="choice-row">' + cards + "</div></div>" +
    '<div class="panel" style="margin-top:14px"><div style="font-size:27px;font-weight:900;text-align:center">2️⃣ CHOOSE 1 OF 3 RELICS (permanent passive bonus)' +
    (g.draftPickedRelic ? ' <span style="color:#1e7a34">✓ taken!</span>' : "") + "</div>" +
    '<div class="choice-row">' + relics + "</div></div>" +
    '<div style="display:grid;grid-template-columns:1fr 1.6fr;gap:14px;margin-top:14px">' +
    '<div class="panel"><div style="font-size:22px;font-weight:900">YOUR DECK: ' + g.deck.length + " cards</div>" +
    RR.deckCurveHtml(g.deck) +
    '<div style="font-size:16px;font-weight:800;margin-top:8px">' +
    g.deck.map(function (id) { var c = RR.cardById(id); return "◉" + c.cost + " " + c.name; }).join(" · ") + "</div></div>" +
    '<div class="panel"><div style="font-size:22px;font-weight:900;text-align:center">📖 CODEX PREVIEW — all 24 cards inside</div>' +
    '<div class="showstrip" style="gap:12px">' + codexStrip + "</div>" +
    '<div style="text-align:center;margin-top:8px"><button class="smallbtn" data-act="codex">Open full Codex</button> ' +
    '<button class="bigbtn" data-act="next-rival">NEXT RIVAL →</button></div></div></div>';
};

RR.renderCodex = function (app) {
  var g = RR.game;
  var filter = g.codexFilter || "all";
  var owned = {};
  g.deck.forEach(function (id) { owned[id] = (owned[id] || 0) + 1; });
  var cards = RR.CARDS.filter(function (c) { return filter === "all" || c.suit === filter; })
    .map(function (c) {
      var inst = RR.instance(c.id);
      return '<div style="text-align:center">' + RR.cardHtml(inst, { small: true }) +
        '<div style="font-weight:900;font-size:16px;margin-top:16px">Owned ×' + (owned[c.id] || 0) + "</div></div>";
    }).join("");
  var filters = ["all", "chili", "turmeric", "clove", "nutmeg"].map(function (f) {
    var label = f === "all" ? "ALL 24 CARDS" : RR.SUITS[f].name.toUpperCase();
    return '<button class="smallbtn" data-filter="' + f + '"' +
      (filter === f ? ' style="background:#ffcf4d"' : "") + ">" + label + "</button>";
  }).join(" ");
  var glossary = Object.keys(RR.KEYWORDS).map(function (k) {
    return "<div><b>" + k + "</b> — " + RR.KEYWORDS[k].split("— ")[1] + "</div>";
  }).join("");
  app.innerHTML = RR.awning() +
    '<h1 class="logo" style="font-size:54px">📖 SPICE CODEX</h1>' +
    '<div class="subtitle">ALL 24 CARDS · 4 SUITS · 6 KEYWORDS</div>' +
    '<div style="text-align:center;margin:8px 0">' + filters +
    ' <button class="bigbtn teal" data-act="back">← BACK</button></div>' +
    '<div class="panel"><div class="codexgrid">' + cards + "</div></div>" +
    '<div class="panel howto" style="margin-top:14px"><span style="font-size:23px">KEYWORD GLOSSARY</span>' + glossary + "</div>";
};

RR.resultPanel = function (kind, rivalName, stats, extra) {
  var win = kind === "victory";
  return '<div class="panel resultpanel ' + (win ? "win" : "lose") + '">' +
    '<div style="font-size:64px">' + (win ? "🏆" : "💀") + "</div>" +
    '<div class="banner">' + (win ? "VICTORY!" : "DEFEAT") + "</div>" +
    '<div style="font-size:23px;font-weight:900">' + (win
      ? "You out-bargained " + rivalName + " at the noon market!"
      : rivalName + " takes the stall. Your deck stays intact — retry!") + "</div>" +
    '<div class="statgrid">' +
    '<div class="stat"><div class="num">' + stats.turns + '</div><div class="lab">ROUNDS PLAYED</div></div>' +
    '<div class="stat"><div class="num">' + stats.damage + '</div><div class="lab">DAMAGE DEALT ⚔</div></div>' +
    '<div class="stat"><div class="num">' + stats.played + '</div><div class="lab">CARDS PLAYED</div></div>' +
    '<div class="stat"><div class="num">' + stats.bestCombo + '</div><div class="lab">BEST COMBO POWER</div></div></div>' +
    '<div style="font-size:19px;font-weight:900">' + extra + "</div></div>";
};

RR.renderResults = function (app) {
  var g = RR.game;
  app.innerHTML = RR.awning() +
    '<h1 class="logo" style="font-size:54px">🏛 HALL OF MATCHES</h1>' +
    '<div class="subtitle">YOUR LATEST VICTORY AND DEFEAT, SIDE BY SIDE</div>' +
    '<div class="resultgrid">' +
    RR.resultPanel("victory", g.lastWin.rival, g.lastWin.stats,
      "🎁 Unlocked: draft 1 of 3 cards + 1 of 3 relics · Campaign step " + Math.min(6, g.campaignStep + 1) + " of 6") +
    RR.resultPanel("defeat", g.lastLoss.rival, g.lastLoss.stats,
      "↻ No cards lost on defeat — retry the same rival with your full deck") +
    "</div>" +
    '<div class="modebar"><button class="bigbtn" data-act="campaign">⚔ NEXT CAMPAIGN DUEL</button>' +
    '<button class="bigbtn teal" data-act="quick">QUICK DUEL</button>' +
    '<button class="bigbtn gold" data-act="title">TITLE SCREEN</button></div>' +
    '<div class="footer-note">Win duels to draft stronger cards and relics. Beat Raja Rempah, the Spice King, to rule the noon market.</div>';
};

RR.renderEndScreen = function (app) {
  var st = RR.game.duel;
  var win = st.over === "victory";
  app.innerHTML = RR.awning() +
    '<div style="max-width:720px;margin:30px auto">' +
    RR.resultPanel(st.over, st.rival.name, st.stats,
      win ? "🎁 Draft a card and a relic next!" : "↻ Your deck is intact — run it back!") +
    '<div class="modebar">' +
    (win ? '<button class="bigbtn" data-act="after-duel">🎁 DRAFT REWARD →</button>'
         : '<button class="bigbtn" data-act="retry">↻ RETRY THIS RIVAL</button>') +
    '<button class="bigbtn gold" data-act="title">TITLE</button>' +
    '<button class="bigbtn teal" data-act="hall">🏛 HALL OF MATCHES</button></div></div>';
};

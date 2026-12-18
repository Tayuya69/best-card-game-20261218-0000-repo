// cards.js — the 24 spice-market cards, four suits, keyword glossary, relics, rivals.
"use strict";
var RR = window.RR || {};

RR.SUITS = {
  chili:    { name: "Chili",    color: "#d7261e", soft: "#ffe3d9", dark: "#8f130d" },
  turmeric: { name: "Turmeric", color: "#e69a00", soft: "#fff0c2", dark: "#8a5a00" },
  clove:    { name: "Clove",    color: "#7a3b12", soft: "#f3dfc8", dark: "#4c2308" },
  nutmeg:   { name: "Nutmeg",   color: "#0e7c7b", soft: "#d3f2ec", dark: "#07504f" }
};

// suit emblem drawn in code: pepper curve, sun root, clove star, nutmeg orb
RR.suitIcon = function (suit, size) {
  var s = size || 26, c = RR.SUITS[suit].color;
  var inner = "";
  if (suit === "chili") {
    inner = '<path d="M8 6 Q26 8 24 22 Q22 34 8 36 Q20 28 18 16 Q16 8 8 6Z" fill="' + c + '"/>' +
            '<path d="M8 6 Q10 1 16 1 Q13 5 13 8Z" fill="#2e9e44"/>';
  } else if (suit === "turmeric") {
    inner = '<circle cx="20" cy="20" r="9" fill="' + c + '"/>' +
      [0,45,90,135,180,225,270,315].map(function (a) {
        var r = a * Math.PI / 180;
        return '<line x1="' + (20 + 11 * Math.cos(r)) + '" y1="' + (20 + 11 * Math.sin(r)) +
               '" x2="' + (20 + 17 * Math.cos(r)) + '" y2="' + (20 + 17 * Math.sin(r)) +
               '" stroke="' + c + '" stroke-width="4" stroke-linecap="round"/>';
      }).join("");
  } else if (suit === "clove") {
    inner = '<path d="M20 2 L24 14 L37 10 L27 19 L36 29 L24 26 L22 39 L18 26 L5 29 L13 19 L3 10 L16 14Z" fill="' + c + '"/>' +
            '<circle cx="20" cy="20" r="4" fill="#fff3d6"/>';
  } else {
    inner = '<circle cx="20" cy="22" r="14" fill="' + c + '"/>' +
            '<path d="M8 16 Q20 6 32 16 M8 28 Q20 38 32 28" stroke="#fff3d6" stroke-width="3" fill="none"/>' +
            '<path d="M20 8 Q22 2 28 1 Q26 7 22 9Z" fill="#2e9e44"/>';
  }
  return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 40 40" aria-hidden="true">' + inner + "</svg>";
};

RR.KEYWORDS = {
  Guard: "Guard — rival must attack this card before your champion.",
  Swift: "Swift — can attack the turn it is played.",
  Draw: "Draw — draw a card when played.",
  Heal: "Heal — restore 3 HP to your champion when played.",
  Burn: "Burn — deal 1 damage to the rival champion when played.",
  Combo: "Combo — +2 Power if another friendly card shares its suit."
};

// id, name, suit, cost, power, health, keyword, flavour, emblem shape index
RR.CARDS = [
  ["cabai-rascal","Cabai Rawit Rascal","chili",1,2,1,"Swift","Small pepper, huge opinions.",0],
  ["sambal-alchemist","Sambal Alchemist","chili",2,2,3,"Burn","Mortar, pestle, mild explosions.",1],
  ["lombok-lighter","Lombok Lantern Lighter","chili",3,3,3,"Combo","Lights every stall at dusk.",2],
  ["rawit-runner","Rawit Rocket Runner","chili",3,4,2,"Swift","Delivers before the bell rings.",3],
  ["chili-kiln","Chili Kiln Keeper","chili",4,4,5,"Guard","Stands in front of the fire.",4],
  ["merapi-baron","Merapi Pepper Baron","chili",6,7,6,"Burn","His harvest glows at night.",5],
  ["kunyit-goldsmith","Kunyit Goldsmith","turmeric",1,1,3,"Draw","Pays in roots, not coins.",0],
  ["jamu-herbalist","Jamu Herbalist","turmeric",2,1,4,"Heal","One cup fixes a long voyage.",1],
  ["golden-guard","Golden Root Guard","turmeric",3,2,6,"Guard","A wall the colour of sunrise.",2],
  ["turmeric-tide","Turmeric Tide Caller","turmeric",4,4,4,"Draw","The harbour answers in gold.",3],
  ["sun-singer","Kunyit Sun Singer","turmeric",5,5,5,"Combo","Sings the market awake.",4],
  ["cart-queen","Turmeric Cart Queen","turmeric",6,6,8,"Heal","Her cart has never lost a race.",5],
  ["cengkeh-bell","Cengkeh Bellkeeper","clove",1,1,2,"Draw","Rings the price of the day.",0],
  ["clove-compass","Clove Compass Mate","clove",2,3,2,"Swift","Always points to profit.",1],
  ["ternate-trader","Ternate Star Trader","clove",3,3,4,"Combo","Sails by clove-scented stars.",2],
  ["night-watch","Cengkeh Night Watch","clove",4,3,6,"Guard","No thief passes the sacks.",3],
  ["port-captain","Spice Port Captain","clove",5,6,5,"Swift","First ashore, last to bargain.",4],
  ["vault-warden","Clove Vault Warden","clove",6,5,9,"Guard","The vault key is her smile.",5],
  ["pala-navigator","Pala Navigator","nutmeg",1,2,2,"Combo","Charts routes through reefs.",0],
  ["map-maker","Nutmeg Map Maker","nutmeg",2,2,3,"Draw","Every island, twice verified.",1],
  ["banda-broker","Banda Pearl Broker","nutmeg",3,4,3,"Burn","Pearls today, nutmeg tomorrow.",2],
  ["storm-pilot","Pala Storm Pilot","nutmeg",4,5,4,"Swift","Laughs at monsoon season.",3],
  ["grove-elder","Nutmeg Grove Elder","nutmeg",5,4,7,"Heal","Older than the harbour wall.",4],
  ["admiral","Archipelago Admiral","nutmeg",7,8,8,"Combo","A thousand sails, one flag.",5]
].map(function (r) {
  return { id: r[0], name: r[1], suit: r[2], cost: r[3], power: r[4], health: r[5],
           keyword: r[6], flavour: r[7], emblem: r[8] };
});

RR.cardById = function (id) {
  for (var i = 0; i < RR.CARDS.length; i++) if (RR.CARDS[i].id === id) return RR.CARDS[i];
  return RR.CARDS[0];
};

RR.RELICS = [
  { id: "brass-scale", name: "Brass Market Scale", icon: "⚖", text: "+1 starting coin every duel." },
  { id: "jamu-flask", name: "Bottomless Jamu Flask", icon: "✚", text: "Heal 2 HP at the start of your turn." },
  { id: "sambal-seal", name: "Sambal Royal Seal", icon: "♛", text: "Combo grants +1 extra Power." },
  { id: "clove-bell", name: "Cengkeh Mourning Bell", icon: "♪", text: "Draw a card when a Guard of yours falls." },
  { id: "pala-compass", name: "Pala Storm Compass", icon: "✦", text: "Your first card each duel costs 1 less." },
  { id: "golden-sack", name: "Golden Turmeric Sack", icon: "⬢", text: "+4 champion HP in every duel." }
];

RR.RIVALS = [
  { name: "Mbak Sari", title: "Chili Stall Auntie", hp: 24, skill: 1, hat: "#d7261e", skin: "#c98a5a", suit: "chili" },
  { name: "Pak Bimo", title: "Turmeric Cart Driver", hp: 27, skill: 1, hat: "#e69a00", skin: "#a96f42", suit: "turmeric" },
  { name: "Nona Lestari", title: "Clove Port Broker", hp: 30, skill: 2, hat: "#7a3b12", skin: "#d9a06b", suit: "clove" },
  { name: "Kapten Raka", title: "Nutmeg Storm Pilot", hp: 32, skill: 2, hat: "#0e7c7b", skin: "#b57a4e", suit: "nutmeg" },
  { name: "Ibu Wulan", title: "Queen of the Noon Market", hp: 35, skill: 3, hat: "#8e2a8f", skin: "#c98a5a", suit: "turmeric" },
  { name: "Raja Rempah", title: "Spice King of the Archipelago", hp: 40, skill: 3, hat: "#1d3557", skin: "#9c6638", suit: "chili" }
];

// code-drawn merchant portrait: face, hat, shoulders — no images anywhere
RR.portrait = function (rival, size) {
  var s = size || 84;
  return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 100 100" aria-hidden="true">' +
    '<rect width="100" height="100" rx="16" fill="#ffe9bd"/>' +
    '<circle cx="78" cy="20" r="11" fill="#ffcf4d"/>' +
    '<path d="M14 100 Q50 66 86 100Z" fill="' + rival.hat + '"/>' +
    '<circle cx="50" cy="52" r="24" fill="' + rival.skin + '"/>' +
    '<path d="M22 44 Q50 12 78 44 L84 44 Q50 24 16 44Z" fill="' + rival.hat + '"/>' +
    '<rect x="14" y="42" width="72" height="7" rx="3" fill="' + rival.hat + '"/>' +
    '<circle cx="41" cy="54" r="3.2" fill="#26201a"/><circle cx="59" cy="54" r="3.2" fill="#26201a"/>' +
    '<path d="M41 66 Q50 72 59 66" stroke="#26201a" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    '<circle cx="33" cy="63" r="4" fill="#e88" opacity=".55"/><circle cx="67" cy="63" r="4" fill="#e88" opacity=".55"/></svg>';
};

RR.heroPortrait = function (size) {
  return RR.portrait({ hat: "#0e7c7b", skin: "#d9a06b" }, size);
};

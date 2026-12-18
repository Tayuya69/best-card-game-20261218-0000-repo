// audio.js — generated WebAudio sounds: card snap, coin clink, thump, win/lose stingers.
"use strict";
RR.muted = false;
RR._ctx = null;
RR.tone = function (freq, dur, type, vol, slideTo) {
  if (RR.muted) return;
  try {
    if (!RR._ctx) RR._ctx = new (window.AudioContext || window.webkitAudioContext)();
    var ctx = RR._ctx, t = ctx.currentTime;
    var osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(vol || 0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  } catch (e) { /* audio is decoration; never break the duel */ }
};
RR.sfx = {
  snap: function () { RR.tone(900, 0.07, "triangle", 0.10, 300); },
  coin: function () { RR.tone(1560, 0.09, "square", 0.05); setTimeout(function () { RR.tone(2090, 0.12, "square", 0.05); }, 55); },
  thump: function () { RR.tone(140, 0.18, "sine", 0.22, 55); },
  hurt: function () { RR.tone(320, 0.16, "sawtooth", 0.08, 140); },
  draw: function () { RR.tone(620, 0.08, "triangle", 0.07, 880); },
  heal: function () { RR.tone(660, 0.14, "sine", 0.09, 990); },
  win: function () { [523, 659, 784, 1046].forEach(function (f, i) { setTimeout(function () { RR.tone(f, 0.28, "triangle", 0.13); }, i * 130); }); },
  lose: function () { [392, 330, 262, 196].forEach(function (f, i) { setTimeout(function () { RR.tone(f, 0.3, "triangle", 0.12); }, i * 150); }); }
};

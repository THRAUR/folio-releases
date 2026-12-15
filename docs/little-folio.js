/* Little Folio, Folio's pixel mascot, on Folio's project page.
   Folio's logo as a small character: a paper folder with a tab, a clay front and one clay eye, drawn from code one
   pixel at a time. He sits on his spot on the page, swings his legs, blinks and watches your pointer. Grab him, drag
   him, throw him: he bounces off the edges of the screen and comes back to the very same spot by parachute or
   umbrella (his spot below him), a hop (close), or a jetpack, a propeller cap, a paper plane, a balloon or a cape
   (above or far). Shake him: dizzy stars. Pat him: a heart. Three pats: a flip.
   Ported from Folio's own mascot. Everything is in page coordinates, so he scrolls with the page. */
(function () {
  "use strict";

  // ---------- the drawing: a list of [x, y, colour key] on a 44 x 48 grid; feet on y = AY, middle x = AX ----------
  var ART_W = 44, ART_H = 48, AX = 22, AY = 40;
  var BODY = [
    ".ooooo............",
    "oPPPPPo...........",
    "oPPPPPPoooooooooo.",
    "oPPPPPPPPPPPPPPPPo",
    "oPPPPPPPPPPPPPPPpo",
    "oPPPPPPPPPPPPPPPpo",
    "oPPPPPPPPPPPPPPPpo",
    "oPPPPPPPPPPPPPPPpo",
    "oPPPPPPPPPPPPPPPpo",
    "opPPPPPPPPPPPPPPpo",
    "oooooooooooooooooo",
    "occcccccccccccccco",
    "oCCCCCCCCCCCCCCCDo",
    "oCCCCCCCCCCCCCCCDo",
    "oDDDDDDDDDDDDDDDDo",
    ".oooooooooooooooo."
  ];
  var BW = 18, BH = 16, EYE_X = 10, EYE_Y = 4;
  var ROUND = [".xxx.", "xxxxx", "xxxxx", "xxxxx", ".xxx."];
  var GLYPHS = {
    z: ["kkk", ".k.", "kkk"],
    Z: ["kkkk", "..k.", ".k..", "kkkk"],
    bang: ["k", "k", "k", ".", "k"],
    heart: [".r.r.", "rrrrr", "rrrrr", ".rrr.", "..r.."],
    star: [".y.", "ywy", ".y."],
    spark: ["y.y", ".w.", "y.y"],
    drop: [".b", "bb", "bb"],
    note: [".kk", ".kk", ".k.", "kk.", "kk."],
    dots: ["k.k.k"]
  };
  var PLANE = [
    "oo................................",
    "oPoo..............................",
    "oPPPooo...........................",
    ".oPPPPPoooooo.....................",
    ".oPPPPPPPPPPPooooooo..............",
    "..ooooooooooPPPPPPPPPooooooo......",
    "...oppppppppoooooooooPPPPPPPoooo..",
    "....oopppppppppppppoooooooooPPPPoo",
    "......ooooooooooooooppppppppooooo.",
    "....................oooooooo......"
  ];
  var BALLOON = [
    "..ooooo..",
    ".oCCcwCo.",
    "oCCCCcwCo",
    "oCCCCCcCo",
    "oCCCCCCCo",
    "oCCCCCCCo",
    "oDCCCCCCo",
    ".oDCCCCo.",
    "..oDDDo..",
    "...oDo...",
    "....o...."
  ];
  GLYPHS.plane = PLANE;
  GLYPHS.balloon = BALLOON.concat(["....S....", "...S.....", "....S....", ".....S..."]);

  function paint(p) {
    var out = [];
    var sit = !!p.sit;
    var bx = AX - BW / 2;
    var by = (sit ? AY - BH : AY - 3 - BH) + (p.bob || 0);
    var put = function (x, y, k) { out.push([x, y, k]); };
    if (p.chute) chute(out, by, p.chute, p.sway || 0, p.drop || 0);
    if (p.umbrella) umbrella(out, bx, by, p.umbrella, p.sway || 0);
    if (p.balloon) balloon(out, bx, by, p.balloon - 3);
    if (p.jet) jet(out, bx, by, p.jet, p.jetFrame || 0);
    if (p.cape) cape(out, bx, by, p.cape);
    if (p.shadow && sit) for (var sx = 2; sx < BW - 2; sx++) { out.push([bx + sx, AY, "Q"]); if (sx > 3 && sx < BW - 4) out.push([bx + sx, AY + 1, "Q"]); }
    for (var r = 0; r < BH; r++) for (var c = 0; c < BW; c++) {
      var k = BODY[r][c];
      if (k !== ".") put(bx + c, by + r, k);
    }
    eye(out, bx + EYE_X, by + EYE_Y, p.eye || "open", p.look || [0, 0]);
    if (p.blush) { put(bx + 7, by + 8, "r"); put(bx + 8, by + 8, "r"); }
    if (p.goggles) goggles(out, bx, by);
    legs(out, bx, by, p.legs || (sit ? "sitA" : "stand"));
    arms(out, bx, by, p.arms || "none");
    if (p.prop) prop(out, bx, by, p.prop);
    if (p.plane) for (var pr = 0; pr < PLANE.length; pr++) for (var pc = 0; pc < PLANE[pr].length; pc++) {
      var pk = PLANE[pr][pc];
      if (pk !== ".") out.push([AX - 16 + pc, AY - 6 + pr, pk]);
    }
    if (p.stars !== undefined) stars(out, by, p.stars);
    if (p.flip) for (var i = 0; i < out.length; i++) out[i][0] = ART_W - 1 - out[i][0];
    return out;
  }

  function eye(out, x, y, mood, look) {
    var put = function (c, r, k) { out.push([x + c, y + r, k]); };
    var marks = null;
    if (mood === "blink") { for (var c = 0; c < 5; c++) put(c, 3, "k"); return; }
    if (mood === "sleep") marks = [[0, 2], [1, 3], [2, 3], [3, 3], [4, 2]];
    if (mood === "happy") marks = [[0, 3], [1, 2], [2, 1], [3, 2], [4, 3]];
    if (mood === "dizzy") marks = [[1, 0], [2, 0], [3, 0], [4, 1], [4, 2], [3, 3], [2, 3], [1, 2], [2, 1], [0, 1], [0, 2], [0, 3], [1, 4], [2, 4], [3, 4]];
    if (mood === "bonk") marks = [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [4, 0], [3, 1], [1, 3], [0, 4]];
    if (marks) { marks.forEach(function (m) { put(m[0], m[1], "k"); }); return; }
    var inside = function (c, r) { return c >= 0 && c < 5 && r >= 0 && r < 5 && ROUND[r][c] === "x"; };
    for (var r = 0; r < 5; r++) for (var cc = 0; cc < 5; cc++) if (ROUND[r][cc] === "x") put(cc, r, "E");
    var lx = Math.max(-1, Math.min(1, Math.round(look[0]))), ly = Math.max(-1, Math.min(1, Math.round(look[1])));
    if (mood === "wide") put(2 + lx, 2 + ly, "k");
    else {
      var c0 = lx < 0 ? 1 : lx > 0 ? 3 : 2, r0 = ly < 0 ? 1 : ly > 0 ? 3 : 2;
      [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(function (d) {
        var c2 = Math.min(4, c0 + d[0]), r2 = Math.min(4, r0 + d[1]);
        if (inside(c2, r2)) put(c2, r2, "k");
      });
    }
    put(1, 1, "w");
    if (mood === "half") for (var c3 = 0; c3 < 5; c3++) {
      if (inside(c3, 0)) put(c3, 0, "P");
      if (inside(c3, 1)) put(c3, 1, "P");
      put(c3, 2, "o");
    }
  }

  var LEGS = {
    stand: [[0, 0], [0, 1], [0, 2], [-1, 2], 0, [0, 0], [0, 1], [0, 2], [1, 2]],
    walkA: [[0, 0], [0, 1], [0, 2], [-1, 2], 0, [0, 0], [1, 1], [2, 1]],
    walkB: [[0, 0], [1, 1], [2, 1], 0, [0, 0], [0, 1], [0, 2], [1, 2]],
    crouch: [[0, 0], [-1, 0], 0, [0, 0], [1, 0]],
    tuck: [[0, 0], [1, 1], 0, [0, 0], [1, 1]],
    dangle: [[0, 0], [0, 1], [0, 2], [0, 3], 0, [0, 0], [0, 1], [0, 2], [0, 3]],
    kickA: [[0, 0], [-1, 1], [-2, 2], 0, [0, 0], [0, 1], [0, 2], [0, 3]],
    kickB: [[0, 0], [0, 1], [0, 2], [0, 3], 0, [0, 0], [1, 1], [2, 2]],
    runA: [[0, 0], [-1, 1], [-2, 2], 0, [0, 0], [1, 1], [2, 2], [3, 2]],
    runB: [[0, 0], [1, 1], [2, 2], [3, 2], 0, [0, 0], [-1, 1], [-2, 1]],
    sitA: [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3], 0, [0, 0], [0, 1], [0, 2], [0, 3], [1, 3]],
    sitB: [[0, 0], [1, 1], [2, 2], [3, 2], 0, [0, 0], [0, 1], [0, 2], [0, 3], [1, 3]],
    sitC: [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3], 0, [0, 0], [1, 1], [2, 2], [3, 2]]
  };
  function legs(out, bx, by, kind) {
    var list = LEGS[kind] || LEGS.stand, base = 4;
    list.forEach(function (d) {
      if (d === 0) { base = 13; return; }
      out.push([bx + base + d[0], by + BH + d[1], "L"]);
    });
  }

  var ARMS = {
    none: [[], []],
    waveA: [[[0, 11], [1, 12]], [[0, 10], [1, 9], [1, 8], [1, 7]]],
    waveB: [[[0, 11], [1, 12]], [[0, 10], [0, 9], [0, 8], [-1, 7], [0, 7]]],
    up: [[[0, 10], [0, 9], [1, 8], [1, 7]], [[0, 10], [0, 9], [1, 8], [1, 7]]],
    stretch: [[[0, 10], [0, 9], [0, 8], [0, 7], [0, 6]], [[0, 10], [0, 9], [0, 8], [0, 7], [0, 6]]],
    flailA: [[[0, 10], [1, 9], [2, 8]], [[0, 11], [1, 12], [2, 13]]],
    flailB: [[[0, 11], [1, 12], [2, 13]], [[0, 10], [1, 9], [2, 8]]],
    out: [[[0, 11], [1, 11], [2, 11]], [[0, 11], [1, 11], [2, 11]]],
    grip: [[[0, 11], [1, 12]], [[0, 11], [1, 12]]],
    holdR: [[[0, 11], [1, 12]], [[0, 10], [1, 9], [1, 8], [1, 7]]],
    fly: [[[0, 11], [0, 12]], [[0, 10], [1, 9], [2, 8], [3, 7]]],
    swingA: [[[0, 11], [1, 10], [2, 9]], [[0, 11], [1, 12], [2, 13]]],
    swingB: [[[0, 11], [1, 12], [2, 13]], [[0, 11], [1, 10], [2, 9]]],
    danceA: [[[0, 10], [0, 9], [1, 8], [1, 7]], [[0, 11], [1, 12], [2, 12]]],
    danceB: [[[0, 11], [1, 12], [2, 12]], [[0, 10], [0, 9], [1, 8], [1, 7]]]
  };
  function arms(out, bx, by, kind) {
    var a = ARMS[kind] || ARMS.none;
    a[0].forEach(function (d) { out.push([bx - 1 - d[0], by + d[1], "L"]); });
    a[1].forEach(function (d) { out.push([bx + BW + d[0], by + d[1], "L"]); });
  }

  function dome(w, h) {
    return function (c, r) { var u = (c + 0.5 - w / 2) / (w / 2), v = (h - r - 0.5) / h; return u * u + v * v <= 1.0; };
  }
  function chute(out, by, width, sway, drop) {
    var w = Math.max(6, Math.min(30, Math.round(width)));
    var h = Math.max(3, Math.round(w * 0.3));
    var cx = AX + sway;
    var top = by - 9 - h + Math.min(9, drop);
    var left = Math.round(cx - w / 2);
    var inDome = dome(w, h);
    for (var r = 0; r < h; r++) for (var c = 0; c < w; c++) {
      if (!inDome(c, r)) continue;
      var edge = !inDome(c - 1, r) || !inDome(c + 1, r) || !inDome(c, r - 1) || r === h - 1;
      var gore = Math.floor((c / w) * 5);
      var k = edge ? "o" : gore % 2 === 0 ? (r < 2 ? "c" : "C") : (r < 2 ? "P" : "p");
      out.push([left + c, top + r, k]);
    }
    var bottom = top + h;
    var hands = [[AX - 11, by + 7], [AX + 10, by + 7]];
    var anchors = [[left + 1, bottom, 0], [left + Math.round(w * 0.34), bottom, 0],
      [left + Math.round(w * 0.66) - 1, bottom, 1], [left + w - 2, bottom, 1]];
    if (drop < 7) anchors.forEach(function (a) { line(out, a[0], a[1], hands[a[2]][0], hands[a[2]][1] - 1, "S"); });
  }

  var POD = [".oo.", "ohgo", "ohgo", "ohgo", "oGGo", "oooo", ".GG."];
  var FLAME_A = [".yy.", "OyyO", ".yO.", ".OO.", ".R..", "..R."];
  var FLAME_B = [".yy.", ".yyO", "OyO.", ".OR.", "..R.", ".R.."];
  function jet(out, bx, by, power, frame) {
    [-5, BW + 1].forEach(function (side) {
      for (var r = 0; r < POD.length; r++) for (var c = 0; c < 4; c++) {
        var k = POD[r][c];
        if (k !== ".") out.push([bx + side + c, by + 7 + r, k]);
      }
      if (power < 2) return;
      var rows = (frame % 2 ? FLAME_B : FLAME_A).slice(0, Math.min(6, power + 1 + (frame % 3 === 2 ? 1 : 0)));
      rows.forEach(function (row, rr) {
        for (var cc = 0; cc < 4; cc++) if (row[cc] !== ".") out.push([bx + side + cc, by + 14 + rr, row[cc]]);
      });
    });
  }

  function prop(out, bx, by, frame) {
    var cx = bx + 11;
    ["..ooo..", ".oCcCo.", "oCCCCCo"].forEach(function (row, r) {
      row.split("").forEach(function (k, c) { if (k !== ".") out.push([cx - 3 + c, by - 1 + r, k]); });
    });
    out.push([cx, by - 2, "G"]);
    var half = frame <= 1 ? 5 : [5, 3, 0, 3][(frame - 2) % 4];
    for (var x = -half; x <= half; x++) out.push([cx + x, by - 3, x === 0 ? "G" : Math.abs(x) > half - 1 && half > 1 ? "h" : "g"]);
  }

  var TAILS = [
    ["..DCCCCCCCCCCCCCCD..", "...DCCCCCCCCCCCCD...", "...DCCCCCCCCCCCD....", "....DCCCCDCCCCCD....", "....DDD..DDD.DD....."],
    ["..DCCCCCCCCCCCCCCD..", "...DCCCCCCCCCCCCD...", "....DCCCCCCCCCCCD...", "....DCCCDDCCCCD.....", ".....DD...DDDD......"],
    ["..DCCCCCCCCCCCCCCD..", "...DCCCCCCCCCCCCD...", "...DCCCCCCCCCCCD....", "...DCCCCCDCCCCD.....", "....DDDD..DDD......."]
  ];
  function cape(out, bx, by, frame) {
    for (var r = 3; r < 9; r++) { out.push([bx - 1, by + r, "D"]); out.push([bx + BW, by + r, "D"]); }
    TAILS[(frame - 1) % 3].forEach(function (row, rr) {
      row.split("").forEach(function (k, c) { if (k !== ".") out.push([bx - 1 + c, by + BH + rr, k]); });
    });
  }

  function goggles(out, bx, by) {
    var x0 = bx + EYE_X - 1, y0 = by + EYE_Y - 1;
    for (var c = 0; c < 7; c++) for (var r = 0; r < 7; r++) {
      var edge = c === 0 || c === 6 || r === 0 || r === 6;
      var corner = (c === 0 || c === 6) && (r === 0 || r === 6);
      if (edge && !corner) out.push([x0 + c, y0 + r, "G"]);
    }
    for (var c2 = 0; c2 < EYE_X - 1; c2++) out.push([bx + c2, by + EYE_Y + 2, "k"]);
    out.push([bx + EYE_X + 6, by + EYE_Y + 2, "k"]);
  }

  function balloon(out, bx, by, sway) {
    var hx = bx + BW + 2, hy = by + 6;
    var kx = hx + 1 + sway, top = by - 18;
    BALLOON.forEach(function (row, r) {
      row.split("").forEach(function (k, c) { if (k !== ".") out.push([kx - 4 + c, top + r, k]); });
    });
    line(out, kx, top + BALLOON.length, hx, hy - 1, "S");
  }

  function umbrella(out, bx, by, width, sway) {
    var w = Math.max(4, Math.min(19, Math.round(width)));
    var h = Math.max(2, Math.round(w * 0.32));
    var hx = bx + BW + 2, hy = by + 6;
    var cx = hx + sway, top = by - 9 - h;
    var left = Math.round(cx - w / 2);
    var ok = dome(w, h);
    for (var r = 0; r < h; r++) for (var c = 0; c < w; c++) {
      if (!ok(c, r)) continue;
      if (r === h - 1 && c % 4 === 3) continue;
      var edge = !ok(c - 1, r) || !ok(c + 1, r) || !ok(c, r - 1) || r === h - 1;
      out.push([left + c, top + r, edge ? "o" : Math.floor((c / w) * 4) % 2 === 0 ? "C" : "P"]);
    }
    out.push([cx, top - 1, "G"]);
    for (var y = top + h; y < hy; y++) out.push([y > top + h + 2 ? hx : cx + Math.round((hx - cx) * ((y - top - h) / 3)), y, "G"]);
  }

  function stars(out, by, turn) {
    for (var i = 0; i < 3; i++) {
      var a = (turn + i / 3) * Math.PI * 2;
      var x = Math.round(AX + Math.cos(a) * 11), y = Math.round(by - 3 + Math.sin(a) * 3);
      var g = GLYPHS.star;
      for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) if (g[r][c] !== ".") out.push([x - 1 + c, y - 1 + r, g[r][c]]);
    }
  }

  function line(out, x0, y0, x1, y1, k) {
    var dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    var err = dx + dy, x = x0, y = y0;
    for (var n = 0; n < 200; n++) {
      out.push([x, y, k]);
      if (x === x1 && y === y1) break;
      var e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }

  var FIXED = {
    o: "#201c17", P: "#f7f1e6", p: "#e7ddcb",
    c: "#eda677", C: "#e0915e", D: "#c4713f", E: "#d9804b",
    k: "#201c17", w: "#ffffff", r: "#ef8a78",
    g: "#a39d94", G: "#726c64", h: "#d6d0c6",
    y: "#ffd25e", O: "#f79a3c", R: "#e25d3a", b: "#7fa6c9"
  };
  function palette(dark) {
    var p = {};
    for (var k in FIXED) p[k] = FIXED[k];
    p.L = dark ? "#e9e2d6" : "#201c17";
    p.S = dark ? "rgba(233, 226, 214, 0.7)" : "rgba(32, 28, 23, 0.6)";
    p.Q = dark ? "rgba(0, 0, 0, 0.32)" : "rgba(32, 28, 23, 0.10)";
    return p;
  }

  // ---------- the engine ----------
  var CY = 29, LIFT = AY - CY, G = 2300, TAU = Math.PI * 2;
  var STYLES = ["jet", "prop", "plane", "hero", "balloon"];
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var rand = function (a, b) { return a + Math.random() * (b - a); };
  var inOut = function (u) { return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  var smooth = function (u) { var v = clamp(u, 0, 1); return v * v * (3 - 2 * v); };
  var turnTo = function (a, b, t) { return a + ((((b - a) % 360) + 540) % 360 - 180) * t; };
  var ease = function (dt, rate) { return 1 - Math.exp(-rate * dt); };
  var now = function () { return performance.now(); };

  function weighed(options) {
    var total = options.reduce(function (n, o) { return n + Math.max(0, o[1]); }, 0);
    var r = Math.random() * total;
    for (var i = 0; i < options.length; i++) { r -= Math.max(0, options[i][1]); if (r < 0) return options[i][0]; }
    return options[0] ? options[0][0] : "jet";
  }

  function Little(o) {
    var self = this;
    this.o = o || {};
    this.layer = document.createElement("div");
    this.layer.className = "lf-layer";
    this.root = document.createElement("div");
    this.root.className = "lf";
    this.cv = document.createElement("canvas");
    this.ctx = this.cv.getContext("2d");
    this.cv.setAttribute("aria-hidden", "true");
    this.hit = document.createElement("button");
    this.hit.type = "button";
    this.hit.className = "lf-hit";
    this.hit.setAttribute("aria-label", "Little Folio, the app's mascot. Press to pat him.");
    this.fx = document.createElement("div");
    this.fx.className = "lf-fx";
    this.fx.setAttribute("aria-hidden", "true");
    this.root.appendChild(this.cv);
    this.root.appendChild(this.hit);
    this.layer.appendChild(this.fx);
    this.layer.appendChild(this.root);
    document.body.appendChild(this.layer);
    this.mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    this.dq = window.matchMedia("(prefers-color-scheme: dark)");
    this.reduced = this.mq.matches;
    this.dark = this.dq.matches;
    this.pal = palette(this.dark);
    this.x = -300; this.y = -300; this.th = 0; this.sq = 0; this.sqV = 0; this.vx = 0; this.vy = 0; this.w = 0;
    this.face = 1; this.sitting = false; this.mode = "off"; this.m = {};
    this.act = { kind: "rest", start: 0, until: 0 };
    this.home = null; this.pose = {}; this.drawn = ""; this.shownAt = "";
    this.raf = 0; this.timer = 0; this.last = 0;
    this.client = { x: -1, y: -1, t: 0 };
    this.samples = []; this.press = null;
    this.blinkAt = 0; this.blinkUntil = 0; this.nextIdle = 0; this.dizzyUntil = 0; this.bonkUntil = 0; this.happyUntil = 0;
    this.hovering = false; this.hoverAt = 0; this.waved = false; this.clicks = []; this.smokeAt = 0; this.lastStyle = "";
    this.grabbed = 0; this.homeEl = null; this.bubble = null;
    this.size();
    this.listen();
    this.root.style.transform = "translate3d(-999px, -999px, 0)";
    this.frame = function (t) { self.tick(t); };
  }

  var P = Little.prototype;

  // ---------- the page around him ----------
  P.W = function () { return document.documentElement.clientWidth; };
  P.top = function () { return window.scrollY; };
  P.bottom = function () { return window.scrollY + window.innerHeight; };
  P.ptr = function () { return { x: this.client.x + window.scrollX, y: this.client.y + window.scrollY, t: this.client.t }; };

  P.size = function () {
    var want = window.matchMedia("(min-width: 861px)").matches ? (this.o.big || 5) : (this.o.small || 4);
    this.dpr = window.devicePixelRatio || 1;
    this.u = Math.max(1, Math.round(want * this.dpr));
    this.s = this.u / this.dpr;
    this.cv.width = ART_W * this.u;
    this.cv.height = ART_H * this.u;
    this.cv.style.width = ART_W * this.s + "px";
    this.cv.style.height = ART_H * this.s + "px";
    this.root.style.transformOrigin = AX * this.s + "px " + CY * this.s + "px";
    var hs = this.hit.style;
    hs.left = 11 * this.s + "px"; hs.top = 18 * this.s + "px"; hs.width = 22 * this.s + "px"; hs.height = 27 * this.s + "px";
    this.drawn = "";
  };

  P.listen = function () {
    var self = this;
    window.addEventListener("pointermove", function (e) {
      self.client = { x: e.clientX, y: e.clientY, t: now() };
      if (self.mode === "perch" || self.mode === "walk") self.kick();
    }, { passive: true });
    window.addEventListener("resize", function () {
      var was = self.s;
      self.size();
      self.home = self.findHome();
      if (self.mode === "perch" || self.mode === "walk" || was !== self.s) {
        if (self.mode !== "held") { self.placeAnchor(self.home.x, self.home.y); self.arrive(true); }
      }
      self.drawn = "";
      self.draw();
    });
    window.addEventListener("blur", function () { if (self.press) self.release(); });
    document.addEventListener("visibilitychange", function () { if (!document.hidden) self.kick(); });
    var onMq = function () {
      self.reduced = self.mq.matches;
      if (self.reduced && self.mode !== "perch" && self.mode !== "off") self.poof();
    };
    var onDq = function () { self.dark = self.dq.matches; self.pal = palette(self.dark); self.drawn = ""; self.draw(); };
    if (this.mq.addEventListener) { this.mq.addEventListener("change", onMq); this.dq.addEventListener("change", onDq); }
    var hit = this.hit;
    hit.addEventListener("pointerdown", function (e) { self.down(e); });
    hit.addEventListener("pointermove", function (e) { self.move(e); });
    hit.addEventListener("pointerup", function (e) { self.up(e); });
    hit.addEventListener("pointercancel", function (e) { self.up(e); });
    hit.addEventListener("pointerenter", function () { self.hovering = true; self.hoverAt = now(); self.kick(520); });
    hit.addEventListener("pointerleave", function () { self.hovering = false; self.waved = false; });
    hit.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    hit.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); self.clicked(); }
    });
    // the page can move his spot (fonts load, pictures arrive): look at it now and then while he sits
    if (typeof ResizeObserver !== "undefined") {
      var ro = new ResizeObserver(function () { self.checkHome(); });
      ro.observe(document.body);
    }
  };

  /** His spot: the top edge of the element marked data-lf-home, at the side it names (left, center or right). */
  P.findHome = function () {
    var el = this.homeEl || document.querySelector("[data-lf-home]");
    var W = this.W();
    if (!el) return { x: W - 40, y: this.bottom() - 4, sit: false, min: W - 160, max: W - 40 };
    var sx = window.scrollX, sy = window.scrollY, pad = 14 + 9 * this.s;
    var side = el.getAttribute("data-lf-home") || el.getAttribute("data-lf-side") || "right";
    var r = el.getBoundingClientRect(), x;
    var edge = side === "point" && el.parentElement ? el.parentElement.getBoundingClientRect() : r;
    var min = edge.left + sx + pad, max = edge.right + sx - pad;
    if (side === "point") x = r.left + sx;
    else x = side === "left" ? min : side === "center" ? (min + max) / 2 : max;
    x = clamp(x, 9 * this.s + 4, W - 9 * this.s - 4);
    return { x: Math.round(x), y: Math.round(r.top + sy), sit: true,
      min: Math.round(Math.max(min, x - 140)), max: Math.round(Math.min(max, x + 140)) };
  };

  /** A new spot (the page asks: he visits the newest release, then goes back). He arrives as `way` says, from the
   *  edge of the screen; with no way he is simply there (his old spot was out of sight). */
  P.useHome = function (el, way) {
    this.homeEl = el;
    this.hush();
    var h = (this.home = this.findHome());
    if (this.mode !== "perch" && this.mode !== "walk") { this.kick(); return; }
    if (!way || this.reduced) { this.placeAnchor(h.x, h.y); this.arrive(true); this.draw(); return; }
    this.enter(way);
  };

  P.checkHome = function () {
    if (this.mode === "off") return;
    var old = this.home, h = this.findHome();
    this.home = h;
    if (!old) return;
    if (Math.hypot(h.x - old.x, h.y - old.y) < 1.5) return;
    if (this.mode === "perch" || this.mode === "walk") { this.placeAnchor(h.x, h.y); if (this.mode === "walk") this.arrive(true); this.draw(); }
    else this.kick();
  };

  P.anchor = function () { return { x: this.x, y: this.y + LIFT * this.s }; };
  P.placeAnchor = function (x, y) { this.x = x; this.y = y - LIFT * this.s; };
  P.toScreen = function (cx, cy) {
    var s = this.s, r = (this.th * Math.PI) / 180;
    var px = (this.face < 0 ? ART_W - cx : cx) - AX, py = cy - CY;
    return { x: this.x + (px * Math.cos(r) - py * Math.sin(r)) * s, y: this.y + (px * Math.sin(r) + py * Math.cos(r)) * s };
  };

  // ---------- the clock: frames only while something moves ----------
  P.kick = function (after) {
    var self = this;
    if (this.mode === "off" || this.mode === "poof") return;
    if (!after || after <= 0) {
      if (this.raf) return;
      clearTimeout(this.timer); this.timer = 0;
      this.raf = requestAnimationFrame(this.frame);
    } else if (!this.raf && !this.timer) {
      this.timer = setTimeout(function () { self.timer = 0; self.last = 0; self.kick(); }, after);
    }
  };

  P.tick = function (t) {
    var self = this;
    this.raf = 0;
    var dt = this.last && t > this.last ? Math.min(0.05, (t - this.last) / 1000) : 1 / 60;
    this.last = t;
    var n = now();
    var next = this.step(dt, n);
    if (this.sq || this.sqV) {
      this.sqV += (-900 * this.sq - 26 * this.sqV) * dt;
      this.sq += this.sqV * dt;
      if (Math.abs(this.sq) < 0.004 && Math.abs(this.sqV) < 0.08) { this.sq = 0; this.sqV = 0; } else next = 0;
    }
    this.draw();
    if (this.raf) return;
    if (next < 0 || next === Infinity) { this.last = 0; return; }
    if (next === 0) { this.raf = requestAnimationFrame(this.frame); return; }
    this.last = 0;
    clearTimeout(this.timer);
    this.timer = setTimeout(function () { self.timer = 0; self.kick(); }, Math.max(16, next));
  };

  P.setMode = function (mode) {
    this.mode = mode;
    this.root.setAttribute("data-mode", mode);
    this.m = { t0: now(), ps: now() };
    var up = mode !== "perch" && mode !== "walk";
    this.layer.classList.toggle("up", up);
    this.root.classList.toggle("held", mode === "held");
    this.kick();
  };

  P.step = function (dt, n) {
    switch (this.mode) {
      case "perch": return this.stepPerch(n);
      case "walk": return this.stepWalk(dt, n);
      case "held": return this.stepHeld(dt, n);
      case "thrown": return this.stepThrown(dt, n);
      case "chute": return this.stepChute(dt, n);
      case "fly": return this.stepFly(dt, n);
      case "hop": return this.stepHop(dt, n);
      default: return -1;
    }
  };

  // ---------- arriving ----------
  P.enter = function (way) {
    var h = (this.home = this.findHome());
    var W = this.W(), top = this.top(), bottom = this.bottom();
    this.th = 0; this.w = 0; this.vx = 0; this.vy = 0; this.sitting = false;
    if (this.reduced) {
      this.placeAnchor(h.x, h.y);
      this.arrive(true);
      this.draw();
      if (this.root.animate) this.root.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: "ease-out" });
      return;
    }
    way = way || "chute";
    if (way === "chute" || way === "umbrella") {
      this.placeAnchor(clamp(h.x + rand(-40, 60), 40, W - 40), top - 12);
      this.vy = 220;
      this.descend(way, true);
      return;
    }
    if (way === "prop") this.placeAnchor(clamp(h.x + rand(60, 220), 40, W - 40), top - 30);
    else if (way === "jet" || way === "balloon") this.placeAnchor(clamp(h.x + rand(140, 260), 40, W - 40), bottom + 70);
    else if (way === "plane") this.placeAnchor(-60, clamp(h.y - rand(180, 320), top + 80, bottom - 80));
    else this.placeAnchor(W + 60, clamp(h.y - rand(120, 260), top + 80, bottom - 80));
    this.fly(way, { entrance: true });
  };

  P.goHome = function (fly) {
    var h = (this.home = this.findHome());
    if (this.reduced) { this.poof(); return; }
    var a = this.anchor();
    var dx = h.x - a.x, dy = h.y - a.y, dist = Math.hypot(dx, dy);
    if (dist < 2) { this.placeAnchor(h.x, h.y); this.arrive(); return; }
    var onEdge = (this.mode === "perch" || this.mode === "walk") && Math.abs(dy) < 3;
    if (!fly && onEdge && Math.abs(dx) < 320) {
      this.walkTo(h.x, false, Math.abs(dx) < 70 ? "walk" : Math.abs(dx) < 260 && Math.random() < 0.35 ? "roll" : "run");
      return;
    }
    if (!fly && Math.abs(dy) <= 70 && Math.abs(dx) < 170) { this.hopTo(h.x, h.y); return; }
    var self = this;
    if (!fly && dy > 70 && Math.abs(dx) < dy * 2.2 + 220) {
      var way = weighed([["chute", 3], ["umbrella", 2.4], ["prop", 1.2], ["plane", Math.abs(dx) > 150 ? 1.2 : 0]]
        .map(function (o) { return [o[0], o[0] === self.lastStyle ? o[1] * 0.25 : o[1]]; }));
      if (way === "chute" || way === "umbrella") this.descend(way, false); else this.fly(way);
      return;
    }
    this.fly(this.pickStyle(dx, dy, dist));
  };

  P.pickStyle = function (dx, dy, dist) {
    var self = this;
    var w = { jet: 3, prop: 2.4, plane: Math.abs(dx) > 160 ? 2.2 : 0, hero: dist > 360 ? 2.2 : 0,
      balloon: dy < -50 && Math.abs(dx) < 320 ? 2 : 0 };
    return weighed(STYLES.map(function (k) { return [k, k === self.lastStyle ? w[k] * 0.2 : w[k]]; }));
  };

  P.descend = function (kit, entrance) {
    this.setMode("chute");
    this.m.phase = "fall"; this.m.kit = kit; this.m.entrance = entrance;
    this.lastStyle = kit;
  };

  P.arrive = function (quiet) {
    var h = this.home || (this.home = this.findHome());
    this.placeAnchor(h.x, h.y);
    this.th = 0; this.w = 0; this.vx = 0; this.vy = 0;
    this.sitting = h.sit;
    this.face = 1;
    if (!quiet && h.sit) { this.sq = 0.08; this.sqV = 0; }
    this.setMode("perch");
    this.act = { kind: "rest", start: now(), until: 0 };
    this.nextIdle = now() + rand(1800, 3600);
    this.blinkAt = now() + rand(600, 1600);
    if (this.o.onHome) this.o.onHome(this.grabbed);
  };

  P.poof = function () {
    var self = this;
    var h = (this.home = this.findHome());
    this.setMode("poof");
    var done = function () { self.placeAnchor(h.x, h.y); self.arrive(true); self.draw(); };
    if (!this.root.animate) { done(); return; }
    var out = this.root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: "ease-in", fill: "forwards" });
    out.onfinish = function () {
      done();
      out.cancel();
      self.root.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: "ease-out" });
    };
  };

  P.land = function (amount) {
    this.sq = amount; this.sqV = 0;
    if (this.reduced) return;
    var a = this.anchor(), n = amount > 0.25 ? 4 : 2;
    for (var i = 0; i < n; i++) {
      var side = i % 2 ? 1 : -1;
      this.dust(a.x + side * 7 * this.s, a.y - this.s, side * rand(30, 70), -rand(4, 16), rand(0.35, 0.55));
    }
  };

  // ---------- sitting on his spot ----------
  P.startAct = function (kind, ms) {
    var n = now();
    this.act = { kind: kind, start: n, until: n + ms };
    if (kind === "look") {
      var all = [[-1, 0, 650], [1, 0, 650], [0, -1, 520], [1, -1, 520], [-1, 1, 480], [0, 0, 400]];
      all.sort(function () { return Math.random() - 0.5; });
      this.act.looks = all.slice(0, 3).concat([[0, 0, 300]]);
      this.act.until = n + this.act.looks.reduce(function (s, l) { return s + l[2]; }, 0);
    }
    this.kick();
  };

  P.pickIdle = function (n) {
    var h = this.home;
    if (!h) return;
    var p = this.ptr();
    var near = n - p.t < 4000 && Math.hypot(p.x - this.x, p.y - this.y) < 320;
    var room = h.max - h.min;
    var calm = !!this.o.calm;
    var pick = weighed([["swing", this.sitting ? 3 : 0], ["look", 3], ["stroll", room > 50 && !calm ? 2 : 0], ["stretch", 1],
      ["hop", calm ? 0 : 0.7], ["wave", near ? 2.5 : 0], ["dance", calm ? 0 : 0.8], ["zoom", room > 90 && !calm ? 0.6 : 0],
      ["roll", room > 90 && !calm ? 0.5 : 0], ["joyride", calm ? 0 : 0.35]]) || "look";
    if (pick === "stroll" || pick === "zoom" || pick === "roll") {
      var a = this.anchor();
      var to = pick === "stroll" ? rand(h.min, h.max) : (a.x - h.min > h.max - a.x ? h.min : h.max);
      if (Math.abs(to - a.x) < 24) to = a.x - 40 >= h.min ? a.x - 40 : Math.min(h.max, a.x + 40);
      this.walkTo(to, true, pick === "zoom" ? "run" : pick === "roll" ? "roll" : "walk");
      return;
    }
    if (pick === "hop") { this.hopInPlace("pet"); return; }
    if (pick === "joyride") { this.fly(weighed([["jet", 3], ["prop", 2], ["hero", 2.5], ["plane", 1.5]]), { loop: true }); return; }
    this.startAct(pick, pick === "swing" ? rand(2200, 4200) : pick === "wave" ? 1400 : pick === "stretch" ? 1500 : pick === "dance" ? 2600 : 0);
  };

  P.onScreen = function () {
    var a = this.anchor();
    return a.y > this.top() - 60 && a.y < this.bottom() + 60 && !document.hidden;
  };

  P.stepPerch = function (n) {
    var h = this.home;
    if (!h) return -1;
    this.placeAnchor(h.x, h.y);
    this.th = 0;
    this.sitting = h.sit;
    var wait = Infinity, a = this.act;
    if (a.kind !== "rest" && n >= a.until) {
      this.act = { kind: "rest", start: n, until: 0 };
      this.nextIdle = n + (this.o.calm ? rand(5000, 11000) : rand(3500, 9000));
    }
    if (this.hovering && !this.waved && !this.press && this.act.kind === "rest" && n - this.hoverAt > 480 && !this.reduced) {
      this.waved = true;
      this.startAct("wave", 1300);
    }
    if (this.act.kind === "rest") {
      if (!this.onScreen()) { this.nextIdle = Math.max(this.nextIdle, n + 1200); return 1200; }
      if (!this.reduced) {
        if (n >= this.nextIdle) this.pickIdle(n); else wait = Math.min(wait, this.nextIdle - n);
      }
      if (this.mode !== "perch") return 0;
    }
    var pose = this.basePose(n), act = this.act, since = n - act.start;
    switch (act.kind) {
      case "swing": {
        var seq = ["sitB", "sitA", "sitC", "sitA"];
        pose.legs = this.sitting ? seq[Math.floor(since / 210) % 4] : (Math.floor(since / 260) % 2 ? "walkA" : "stand");
        wait = Math.min(wait, 210 - (since % 210));
        break;
      }
      case "look": {
        var t = since, looks = act.looks || [];
        for (var i = 0; i < looks.length; i++) {
          if (t < looks[i][2]) { pose.look = [looks[i][0] * this.face, looks[i][1]]; wait = Math.min(wait, looks[i][2] - t); break; }
          t -= looks[i][2];
        }
        break;
      }
      case "wave":
        pose.arms = Math.floor(since / 170) % 2 ? "waveB" : "waveA";
        pose.eye = "happy"; pose.blush = true;
        wait = Math.min(wait, 170 - (since % 170));
        break;
      case "stretch":
        pose.arms = since < act.until - act.start - 350 ? "stretch" : "none";
        pose.eye = since < act.until - act.start - 250 ? "half" : "open";
        pose.bob = since > 150 && since < act.until - act.start - 400 ? -1 : 0;
        wait = Math.min(wait, 120);
        break;
      case "dance": {
        var f = Math.floor(since / 230) % 2;
        pose.sit = false; pose.legs = f ? "walkA" : "walkB"; pose.arms = f ? "danceA" : "danceB";
        pose.bob = f; pose.eye = "happy"; pose.blush = true;
        if (n >= (act.nextZ || 0)) {
          act.nextZ = n + 650;
          this.glyph("note", rand(-10, 10), -20, { dx: rand(-12, 12), dy: -24, life: 1.2, color: "clay" });
        }
        wait = Math.min(wait, 230 - (since % 230));
        break;
      }
    }
    if (pose.eye === "open" || pose.eye === undefined) {
      if (n >= this.blinkAt) { this.blinkUntil = n + 120; this.blinkAt = n + (Math.random() < 0.18 ? 300 : rand(2600, 6000)); }
      if (n < this.blinkUntil) { pose.eye = "blink"; wait = Math.min(wait, this.blinkUntil - n); }
      else wait = Math.min(wait, this.blinkAt - n);
    }
    this.pose = pose;
    return Math.min(wait, 1000);
  };

  P.basePose = function (n) {
    return { sit: this.sitting, eye: n < this.happyUntil ? "happy" : "open", look: this.lookAtPointer(n),
      legs: this.sitting ? "sitA" : "stand", flip: this.face < 0, shadow: this.sitting };
  };

  P.lookAtPointer = function (n) {
    var p = this.ptr();
    if (n - p.t > 6000 || this.client.x < 0) return [0, 0];
    var e = this.toScreen(25, this.sitting ? 30 : 27);
    var dx = p.x - e.x, dy = p.y - e.y;
    if (Math.hypot(dx, dy) > 1100) return [0, 0];
    return [(Math.abs(dx) > 16 ? Math.sign(dx) : 0) * this.face, Math.abs(dy) > 26 ? Math.sign(dy) : 0];
  };

  // ---------- walking along his edge ----------
  P.walkTo = function (x, stroll, gait) {
    var a = this.anchor();
    this.setMode("walk");
    this.m.to = x; this.m.stroll = stroll; this.m.gait = this.reduced ? "walk" : (gait || "walk");
    this.m.phase = this.sitting ? "up" : "go"; this.m.walked = 0;
    this.m.turn = this.rollTurn(Math.abs(x - a.x));
    this.face = x < a.x ? -1 : 1;
  };
  P.rollTurn = function (dist) {
    var round = Math.PI * 18 * this.s;
    return dist / Math.max(1, Math.round(dist / round));
  };

  P.stepWalk = function (dt, n) {
    var h = this.home || (this.home = this.findHome());
    var m = this.m, t = (n - m.ps) / 1000, a = this.anchor();
    var pose = { sit: false, legs: "stand", flip: this.face < 0, look: [0, 0] };
    this.th = 0;
    if (m.phase === "up") {
      this.sitting = false; pose.legs = "crouch";
      if (t > 0.14) { m.phase = "go"; m.ps = n; }
    } else if (m.phase === "go" && m.gait === "walk" && this.hovering) {
      m.met = m.met || n;
      pose.look = this.lookAtPointer(n);
      if (n - m.met > 450) { pose.arms = Math.floor(n / 170) % 2 ? "waveB" : "waveA"; pose.eye = "happy"; pose.blush = true; }
      this.pose = pose;
      return 170 - (n % 170);
    } else if (m.phase === "go") {
      m.met = 0;
      var speed = m.gait === "run" ? 125 : m.gait === "roll" ? 105 : 40;
      var step = speed * dt, d = m.to - a.x;
      this.face = d < 0 ? -1 : 1;
      if (Math.abs(d) <= step) {
        this.placeAnchor(m.to, h.y);
        this.th = 0;
        if (m.gait === "roll") { this.dizzyUntil = n + 650; this.land(0.1); }
        if (m.stroll) { m.phase = "pause"; m.ps = n; m.stroll = false; m.to = h.x; m.walked = 0; }
        else { this.arrive(); return 0; }
      } else {
        this.placeAnchor(a.x + Math.sign(d) * step, h.y);
        m.walked += step;
      }
      pose.flip = this.face < 0;
      pose.look = [1, 0];
      if (m.gait === "run") {
        var f = Math.floor(m.walked / (2.4 * this.s)) % 4;
        pose.legs = f === 0 ? "runA" : f === 2 ? "runB" : "stand";
        pose.arms = f < 2 ? "swingA" : "swingB";
        pose.bob = f % 2 ? 0 : -1;
        if (n - this.smokeAt > 150 && m.phase === "go") {
          this.smokeAt = n;
          this.dust(a.x - this.face * 7 * this.s, a.y - this.s, -this.face * rand(20, 50), -rand(4, 12), 0.35);
        }
      } else if (m.gait === "roll" && m.phase === "go") {
        this.th = this.face * 360 * (m.walked / (m.turn || 1));
        this.placeAnchor(this.x, h.y - this.s);
        pose.legs = "tuck"; pose.arms = "grip"; pose.eye = "happy";
      } else {
        var g = Math.floor(m.walked / (3 * this.s)) % 4;
        pose.legs = g === 0 ? "walkA" : g === 2 ? "walkB" : "stand";
      }
    } else if (m.phase === "pause") {
      pose.look = t < 0.6 ? [1, 0] : t < 1.2 ? [-1, -1] : [0, 0];
      if (t > (m.gait === "walk" ? 1.5 : 0.9)) {
        m.phase = "go"; m.ps = n; this.face = m.to < a.x ? -1 : 1; m.walked = 0; m.turn = this.rollTurn(Math.abs(m.to - a.x));
      }
      pose.flip = this.face < 0;
    }
    if (n < this.blinkUntil) pose.eye = "blink";
    if (n < this.dizzyUntil) pose.eye = "dizzy";
    this.pose = pose;
    return m.phase === "pause" ? 60 : 0;
  };

  // ---------- held in your hand ----------
  P.down = function (e) {
    var self = this;
    if ((e.button !== undefined && e.button !== 0) || this.mode === "off" || this.mode === "poof") return;
    e.preventDefault();
    e.stopPropagation();
    try { this.hit.setPointerCapture(e.pointerId); } catch (err) { /* window events still reach him */ }
    this.client = { x: e.clientX, y: e.clientY, t: now() };
    var p = this.ptr();
    this.samples = [{ x: p.x, y: p.y, t: now() }];
    var hold = setTimeout(function () {
      if (self.press && !self.press.dragging) { self.press.dragging = true; self.pickUp(self.press.x, self.press.y); }
    }, 280);
    this.press = { id: e.pointerId, x: p.x, y: p.y, dragging: false, hold: hold };
  };

  P.move = function (e) {
    var p = this.press;
    if (!p || e.pointerId !== p.id) return;
    var n = now();
    this.client = { x: e.clientX, y: e.clientY, t: n };
    var q = this.ptr();
    this.samples.push({ x: q.x, y: q.y, t: n });
    while (this.samples.length > 2 && n - this.samples[0].t > 140) this.samples.shift();
    if (!p.dragging && Math.hypot(q.x - p.x, q.y - p.y) > 4) { p.dragging = true; this.pickUp(p.x, p.y); }
  };

  P.up = function (e) {
    var p = this.press;
    if (!p || e.pointerId !== p.id) return;
    try { this.hit.releasePointerCapture(e.pointerId); } catch (err) { /* already released */ }
    this.release();
  };

  P.release = function () {
    var p = this.press;
    if (!p) return;
    clearTimeout(p.hold);
    this.press = null;
    document.documentElement.classList.remove("lf-dragging");
    if (p.dragging) this.letGo(); else this.clicked();
  };

  P.pickUp = function (px, py) {
    var n = now();
    if (this.sitting) { this.sitting = false; this.y += 3 * this.s; }
    var r = (-this.th * Math.PI) / 180, dx = px - this.x, dy = py - this.y;
    this.setMode("held");
    var m = this.m;
    m.gx = dx * Math.cos(r) - dy * Math.sin(r);
    m.gy = dx * Math.sin(r) + dy * Math.cos(r);
    m.theta = (this.th * Math.PI) / 180; m.omega = 0;
    m.last = { x: px, y: py }; m.v = { x: 0, y: 0 }; m.a = { x: 0, y: 0 };
    m.dir = 0; m.turns = []; m.calm = n; m.shaken = false;
    this.act = { kind: "rest", start: n, until: 0 };
    this.grabbed++;
    document.documentElement.classList.add("lf-dragging");
    if (this.o.onGrab) this.o.onGrab(this.grabbed);
  };

  P.stepHeld = function (dt, n) {
    var m = this.m, W = this.W();
    var q = this.ptr();
    var px = clamp(q.x, 0, W), py = clamp(q.y, this.top(), this.bottom());
    var vx = (px - m.last.x) / dt, vy = (py - m.last.y) / dt;
    m.last = { x: px, y: py };
    var nvx = lerp(m.v.x, vx, 0.45), nvy = lerp(m.v.y, vy, 0.45);
    m.a.x = lerp(m.a.x, clamp((nvx - m.v.x) / dt, -30000, 30000), 0.35);
    m.a.y = lerp(m.a.y, clamp((nvy - m.v.y) / dt, -30000, 30000), 0.35);
    m.v = { x: nvx, y: nvy };
    m.gy = lerp(m.gy, -10 * this.s, ease(dt, 12));
    m.gx = lerp(m.gx, clamp(m.gx, -5 * this.s, 5 * this.s), ease(dt, 12));
    var rx = -m.gx, ry = -m.gy;
    var L = Math.max(10, Math.hypot(rx, ry));
    var rest = Math.atan2(rx, ry);
    var gx = m.a.x, gy = G - m.a.y;
    var pull = Math.hypot(gx, gy), lean = Math.atan2(gx, gy);
    var steps = this.reduced ? 0 : 4, h = dt / 4;
    if (this.reduced) { m.theta = 0; m.omega = 0; }
    for (var i = 0; i < steps; i++) {
      var acc = -(pull / L) * Math.sin(m.theta - rest - lean) - 5.2 * m.omega;
      m.omega = clamp(m.omega + acc * h, -28, 28);
      m.theta += m.omega * h;
    }
    var c = Math.cos(m.theta), sn = Math.sin(m.theta);
    this.x = px - (m.gx * c - m.gy * sn);
    this.y = py - (m.gx * sn + m.gy * c);
    this.th = (m.theta * 180) / Math.PI;
    if (Math.abs(nvx) > 650) {
      var dir = Math.sign(nvx);
      if (m.dir && dir !== m.dir) {
        m.turns.push(n);
        if (!this.reduced && Math.random() < 0.7) {
          var head = this.toScreen(22, 20);
          this.glyph("drop", head.x - this.x + rand(-8, 8), head.y - this.y, { dx: -dir * rand(18, 40), dy: rand(-20, 6), life: 0.5, absolute: true });
        }
      }
      m.dir = dir;
    }
    m.turns = m.turns.filter(function (t) { return n - t < 1300; });
    if (m.turns.length >= 4) m.shaken = true;
    if (Math.hypot(nvx, nvy) > 70) m.calm = n;
    var calm = n - m.calm > 1300;
    var f = Math.floor(n / (calm ? 420 : 130)) % 2;
    this.pose = {
      eye: m.shaken ? "dizzy" : calm ? "happy" : "wide",
      look: [clamp(-nvx / 300, -1, 1), 1],
      legs: calm ? (f ? "dangle" : "kickA") : f ? "kickA" : "kickB",
      arms: calm ? "none" : f ? "flailA" : "flailB",
      stars: m.shaken ? n / 900 : undefined, flip: this.face < 0
    };
    return 0;
  };

  P.letGo = function () {
    this.hush();
    var n = now(), m = this.m, s = this.samples;
    var v = { x: 0, y: 0 };
    var lastS = s[s.length - 1];
    var first = null;
    for (var i = 0; i < s.length; i++) if (lastS && lastS.t - s[i].t <= 100) { first = s[i]; break; }
    if (lastS && first && n - lastS.t < 90 && lastS.t - first.t > 12) {
      v = { x: (lastS.x - first.x) / ((lastS.t - first.t) / 1000), y: (lastS.y - first.y) / ((lastS.t - first.t) / 1000) };
    }
    if (m.shaken) this.dizzyUntil = n + 2300;
    this.w = (m.omega * 180) / Math.PI * 0.7 + v.x * 0.25;
    if (this.reduced) { this.poof(); return; }
    if (Math.hypot(v.x, v.y) > 850) {
      this.vx = clamp(v.x, -3200, 3200);
      this.vy = clamp(v.y, -3200, 3200);
      this.setMode("thrown");
      return;
    }
    this.vx = v.x * 0.3;
    this.vy = Math.max(0, v.y * 0.3);
    this.goHome();
  };

  P.clicked = function () {
    var n = now();
    if (this.mode === "hop" && this.m.why === "pet") {
      this.clicks = this.clicks.filter(function (t) { return n - t < 800; });
      this.clicks.push(n);
      if (this.clicks.length >= 3 && !this.reduced) { this.clicks = []; this.m.flipNext = true; }
      return;
    }
    if (this.mode !== "perch" && this.mode !== "walk") return;
    this.clicks = this.clicks.filter(function (t) { return n - t < 700; });
    this.clicks.push(n);
    if (this.clicks.length >= 3 && !this.reduced) { this.clicks = []; this.hopInPlace("flip"); return; }
    if (this.reduced) { this.happyUntil = n + 900; this.kick(); this.kick(950); return; }
    this.hopInPlace("pet");
  };

  // ---------- thrown ----------
  P.stepThrown = function (dt, n) {
    var m = this.m, s = this.s, W = this.W();
    var half = 10 * s, floor = this.bottom() - 4, ceil = this.top();
    var t = (n - m.t0) / 1000;
    if (m.settled) {
      this.th = 0;
      this.pose = { eye: n < this.dizzyUntil ? "dizzy" : n < this.bonkUntil ? "bonk" : "open", legs: "stand",
        stars: n < this.dizzyUntil ? n / 900 : undefined, flip: this.face < 0 };
      if (n - m.settled > 260 && n >= this.dizzyUntil) { this.goHome(); return 0; }
      return 0;
    }
    this.vy = clamp(this.vy + G * dt, -3400, 3400);
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.th += this.w * dt;
    this.w *= Math.exp(-0.8 * dt);
    if (this.x < half && this.vx < 0) { this.bump(-1, -this.vx, n); this.x = half; this.vx = -this.vx * 0.45; this.w = -this.w * 0.6; }
    if (this.x > W - half && this.vx > 0) { this.bump(1, this.vx, n); this.x = W - half; this.vx = -this.vx * 0.45; this.w = -this.w * 0.6; }
    if (this.y < ceil + half && this.vy < 0) { this.y = ceil + half; this.vy = -this.vy * 0.4; }
    var feet = this.y + LIFT * s;
    if (feet >= floor - 30 && this.vy > 0) {
      var upright = Math.round(this.th / 360) * 360;
      this.th = lerp(this.th, upright, ease(dt, 14));
      this.w *= Math.exp(-6 * dt);
    }
    if (feet >= floor) {
      this.y = floor - LIFT * s;
      var impact = this.vy;
      this.vy = -impact * 0.34; this.vx *= 0.7; this.w *= 0.4;
      if (Math.abs(this.vy) < 200) {
        this.vy = 0; this.vx = 0; this.w = 0; this.th = 0;
        if (impact > 1500) this.bonkUntil = n + 520;
        this.land(impact > 1500 ? 0.3 : 0.2);
        m.settled = n;
      } else if (!this.reduced) {
        this.dust(this.x, floor - s, rand(-50, 50), -10, 0.4);
      }
    }
    var h = this.home || (this.home = this.findHome()), a = this.anchor();
    if (!m.settled && t > 0.22 && this.vy > 80 && Math.hypot(this.vx, this.vy) < 1700 && h.y - a.y > 150 && Math.abs(h.x - a.x) < (h.y - a.y) * 2.2 + 220) {
      this.setMode("chute");
      this.m.phase = "open";
      this.m.kit = Math.random() < 0.4 ? "umbrella" : "chute";
      return 0;
    }
    if (t > 5) { this.goHome(); return 0; }
    var f = Math.floor(n / 120) % 2;
    this.pose = {
      eye: n < this.dizzyUntil ? "dizzy" : n < this.bonkUntil ? "bonk" : this.vy < -200 ? "happy" : "wide",
      legs: f ? "tuck" : "kickA", arms: "out",
      stars: n < this.dizzyUntil ? n / 900 : undefined, look: [0, 1]
    };
    return 0;
  };

  P.keepIn = function (n) {
    var half = 10 * this.s, W = this.W(), ceil = this.top();
    if (this.x < half && this.vx < 0) { this.bump(-1, -this.vx, n); this.x = half; this.vx = -this.vx * 0.4; }
    if (this.x > W - half && this.vx > 0) { this.bump(1, this.vx, n); this.x = W - half; this.vx = -this.vx * 0.4; }
    if (this.y < ceil + half && this.vy < 0) { this.y = ceil + half; this.vy = -this.vy * 0.4; }
  };

  P.bump = function (side, speed, n) {
    if (speed < 650) return;
    this.bonkUntil = n + 380;
    if (speed > 2000) this.dizzyUntil = Math.max(this.dizzyUntil, n + 1500);
    if (this.reduced) return;
    for (var i = 0; i < 3; i++) this.glyph("star", side * 9, -rand(4, 18), { dx: -side * rand(10, 30), dy: rand(-26, 12), life: rand(0.45, 0.7) });
  };

  // ---------- parachute and umbrella ----------
  P.stepChute = function (dt, n) {
    var m = this.m, t = (n - m.ps) / 1000;
    var h = this.home || (this.home = this.findHome());
    var pose = { arms: "up", legs: "dangle", look: [0, 1] };
    if (m.phase === "fall") {
      this.vy += G * dt;
      this.x += this.vx * dt; this.y += this.vy * dt;
      this.vx *= Math.exp(-1.5 * dt);
      this.keepIn(n);
      this.th = lerp(this.th, 0, ease(dt, 16));
      pose.eye = "wide";
      pose.arms = Math.floor(n / 90) % 2 ? "flailA" : "flailB";
      if (t > (m.entrance ? 0.12 : 0.2)) { m.phase = "open"; m.ps = n; }
    } else if (m.phase === "open") {
      m.width = m.kit === "umbrella" ? (t < 0.14 ? lerp(4, 21, t / 0.14) : lerp(21, 19, Math.min(1, (t - 0.14) / 0.12)))
        : t < 0.12 ? lerp(6, 30, t / 0.12) : lerp(30, 26, Math.min(1, (t - 0.12) / 0.14));
      this.vy = lerp(this.vy, 70, ease(dt, 12));
      this.vx *= Math.exp(-6 * dt);
      this.x += this.vx * dt; this.y += this.vy * dt;
      this.keepIn(n);
      this.th = lerp(this.th, 0, ease(dt, 16));
      pose.eye = "wide";
      if (t > 0.26) this.planGlide(n);
    } else if (m.phase === "glide") {
      var a0 = m.start;
      if (Math.hypot(h.x - m.hx, h.y - m.hy) > 4) { this.planGlide(n); return 0; }
      var u = Math.min(1, t / m.T);
      var h10 = u * u * u - 2 * u * u + u, h01 = -2 * u * u * u + 3 * u * u;
      var leaf = m.kit === "umbrella";
      var per = leaf ? 2.1 : 1.5, k = (t * TAU) / per;
      var amp = clamp(Math.abs(m.dy) * 0.03, 3, 12) * (leaf ? 1.6 : 1) * (1 - u) * Math.min(1, t / 0.4);
      this.placeAnchor(a0.x + m.dx * h01 + m.v0x * m.T * h10 + Math.sin(k) * amp, a0.y + m.dy * h01 + m.v0y * m.T * h10);
      this.th = Math.cos(k) * (leaf ? 8 : 5) * (1 - u) * Math.min(1, t / 0.4);
      m.width = leaf ? 19 : 26;
      m.sway = Math.round(-Math.cos(k) * 1.6 * (1 - u));
      pose.legs = Math.floor(n / 650) % 3 === 0 ? "kickB" : "dangle";
      pose.eye = m.entrance || u > 0.78 ? "happy" : "open";
      pose.look = [Math.abs(m.dx) > 20 ? Math.sign(m.dx) : 0, 1];
      if (u >= 1) { this.placeAnchor(h.x, h.y); this.th = 0; this.land(0.16); m.phase = "fold"; m.ps = n; }
    } else {
      var e = Math.min(1, t / 0.34);
      this.placeAnchor(h.x, h.y);
      if (m.kit === "umbrella") { m.width = e < 0.85 ? lerp(19, 4, e / 0.85) : 0; m.sway = 0; }
      else { m.width = lerp(26, 6, e); m.sway = Math.round(5 * e); m.drop = Math.round(9 * e * e); }
      pose.arms = e < 0.45 ? "up" : "none";
      pose.legs = "stand";
      pose.eye = m.entrance ? "happy" : "open";
      if (e >= 1) { this.arrive(); return 0; }
    }
    if (n < this.dizzyUntil) { pose.eye = "dizzy"; pose.stars = n / 900; }
    var width = m.phase === "fall" ? 0 : Math.max(0, Math.round(m.width || 0));
    if (m.kit === "umbrella") {
      pose.umbrella = width >= 4 ? width : 0;
      if (pose.arms === "up" || (pose.umbrella && pose.arms === "none")) pose.arms = pose.umbrella ? "holdR" : "none";
    } else { pose.chute = width; pose.drop = m.drop || 0; }
    pose.sway = m.sway || 0;
    this.face = 1;
    this.pose = pose;
    return 0;
  };

  P.planGlide = function (n) {
    var m = this.m, h = this.home || (this.home = this.findHome()), a = this.anchor();
    m.start = a; m.dx = h.x - a.x; m.dy = h.y - a.y; m.hx = h.x; m.hy = h.y;
    if (m.dy < 10) { this.fly(this.pickStyle(m.dx, m.dy, Math.hypot(m.dx, m.dy))); return; }
    m.T = m.kit === "umbrella" ? clamp(m.dy / 150, 1.1, 3.0) : clamp(m.dy / 185, 0.9, 2.6);
    m.v0x = clamp(this.vx, -300, 300);
    m.v0y = clamp(this.vy, 0, 260);
    m.phase = "glide"; m.ps = n; m.width = 26;
  };

  // ---------- flying ----------
  P.fly = function (style, o) {
    o = o || {};
    this.setMode("fly");
    var m = this.m;
    m.style = style; m.entrance = !!o.entrance; m.loop = !!o.loop;
    this.lastStyle = style;
    this.sitting = false;
    this.planFly(o.entrance ? "cruise" : "launch");
  };

  P.flyTarget = function (style, h) {
    if (style === "jet") return { x: h.x, y: h.y - 30 };
    if (style === "balloon") return { x: h.x, y: h.y - 28 };
    if (style === "plane") return { x: h.x - this.face * 9 * this.s, y: h.y - 6 * this.s };
    return { x: h.x, y: h.y };
  };

  P.planFly = function (phase) {
    var m = this.m, st = m.style, h = this.home || (this.home = this.findHome());
    var a = this.anchor(), W = this.W(), top = this.top(), bottom = this.bottom();
    if (!m.loop) this.face = h.x < a.x - 4 ? -1 : h.x > a.x + 4 ? 1 : this.face;
    var T = this.flyTarget(st, h);
    var dx = T.x - a.x, dy = T.y - a.y, dist = Math.hypot(dx, dy);
    var cx = function (v) { return clamp(v, 16, W - 16); };
    var cy = function (v) { return clamp(v, Math.min(top + 40, T.y), Math.max(bottom - 24, T.y)); };
    var p1, p2, D;
    if (m.loop) {
      var side = Math.random() < 0.5 ? -1 : 1, R = rand(110, 170), up = Math.max(60, Math.min(rand(150, 220), a.y - top - 70));
      p1 = { x: cx(a.x + side * R * 1.4), y: cy(a.y - up * 1.3) };
      p2 = { x: cx(a.x - side * R), y: cy(a.y - up * 1.2) };
      this.face = side;
      D = st === "prop" ? 2.6 : st === "hero" ? 1.6 : 2.0;
    } else if (st === "prop") {
      var cruise = Math.max(top + 44, Math.min(a.y, T.y) - clamp(0.2 * dist, 50, 150));
      p1 = { x: a.x, y: cruise }; p2 = { x: T.x, y: cruise };
      D = clamp(dist / 330 + 0.6, 1.1, 2.8);
    } else if (st === "plane") {
      p1 = { x: cx(a.x + dx * 0.35), y: cy(a.y + clamp(0.12 * dist, 20, 70)) };
      p2 = { x: cx(T.x - dx * 0.35), y: cy(T.y - clamp(0.22 * dist, 40, 150)) };
      D = clamp(dist / 520, 0.8, 2.0);
    } else if (st === "hero") {
      p1 = { x: cx(a.x + dx * 0.25), y: cy(a.y - clamp(0.18 * dist, 30, 120)) };
      p2 = { x: cx(T.x - dx * 0.3), y: cy(T.y - clamp(0.14 * dist, 24, 90)) };
      D = clamp(dist / 950, 0.55, 1.3);
    } else if (st === "balloon") {
      p1 = { x: a.x + dx * 0.3, y: a.y + dy * 0.4 };
      p2 = { x: T.x, y: T.y + Math.min(60, Math.abs(dy) * 0.3) };
      D = clamp(dist / 170, 1.2, 3.4);
    } else {
      var apex = Math.max(top + 36, Math.min(a.y, T.y) - clamp(0.22 * dist, 34, 170));
      p1 = { x: a.x + dx * 0.15, y: apex }; p2 = { x: T.x - dx * 0.15, y: apex };
      D = clamp(dist / 600, 0.6, 1.7);
    }
    m.p0 = a; m.p1 = p1; m.p2 = p2; m.p3 = T; m.D = D; m.hx = h.x; m.hy = h.y; m.prev = a; m.phase = phase; m.ps = now();
  };

  P.stepFly = function (dt, n) {
    var self = this, m = this.m, st = m.style;
    var t = (n - m.ps) / 1000;
    var h = this.home || (this.home = this.findHome());
    var pose = { flip: this.face < 0, legs: "tuck", arms: "grip" };
    var gear = function (p) {
      if (st === "jet") { p.jet = 4; p.jetFrame = Math.floor(n / 55); p.goggles = !!m.loop; }
      if (st === "prop") { p.prop = 2 + (Math.floor(n / 40) % 4); p.arms = "none"; p.legs = Math.floor(n / 520) % 2 ? "dangle" : "kickA"; }
      if (st === "plane") { p.plane = true; p.legs = "crouch"; p.arms = "out"; }
      if (st === "hero") { p.cape = 1 + (Math.floor(n / 70) % 3); p.goggles = true; p.arms = "fly"; p.legs = "dangle"; }
      if (st === "balloon") { p.balloon = 3 + Math.round(Math.sin(t * 2.2) * 2); p.arms = "holdR"; p.legs = Math.floor(n / 600) % 2 ? "dangle" : "kickB"; p.eye = "happy"; }
    };
    if (m.phase === "launch") {
      this.th = lerp(this.th, 0, ease(dt, 18));
      this.vx *= Math.exp(-8 * dt); this.vy *= Math.exp(-8 * dt);
      this.x += this.vx * dt; this.y += this.vy * dt;
      this.keepIn(n);
      var dur = { jet: 0.3, prop: 0.45, plane: 0.35, hero: 0.4, balloon: 0.5 }[st];
      if (st === "jet") {
        pose.legs = "crouch"; pose.bob = 1; pose.jet = t < 0.12 ? 1 : 2; pose.look = [1, 0];
        if (t >= 0.12 && !m.puffed) {
          m.puffed = true;
          var a = this.anchor();
          for (var i = 0; i < 4; i++) this.smoke(a.x + rand(-10, 10) * this.s / 2, a.y, rand(-70, 70), rand(-30, 10), rand(0.4, 0.7), 3);
        }
      } else if (st === "prop") {
        pose.prop = t < 0.12 ? 1 : 2 + (Math.floor(n / (t < 0.3 ? 90 : 45)) % 4);
        pose.legs = t < 0.3 ? "crouch" : "dangle"; pose.arms = "none"; pose.look = [0, -1];
        if (t > 0.3) this.y -= 40 * dt;
      } else if (st === "plane") {
        pose.plane = true; pose.legs = "crouch"; pose.arms = t < 0.15 ? "grip" : "out"; pose.eye = "happy";
        if (!m.puffed) { m.puffed = true; var b = this.anchor(); for (var j = 0; j < 3; j++) this.dust(b.x + rand(-14, 14), b.y + 4, rand(-40, 40), -rand(4, 16), 0.4); }
      } else if (st === "hero") {
        pose.cape = 1 + (Math.floor(n / 90) % 3); pose.goggles = true; pose.legs = "crouch"; pose.bob = 1; pose.look = [1, -1];
        if (t > dur - 0.05 && !m.boost) { m.boost = true; this.sq = -0.14; this.sqV = 0; }
      } else {
        pose.balloon = 3; pose.arms = "holdR"; pose.legs = "stand"; pose.look = [0, -1]; pose.eye = t < 0.25 ? "wide" : "happy";
      }
      if (t > dur) this.planFly("cruise");
    } else if (m.phase === "cruise") {
      if (!m.loop && Math.hypot(h.x - m.hx, h.y - m.hy) > 24) { this.planFly("cruise"); return 0; }
      var u = Math.min(1, t / m.D), e = st === "balloon" ? smooth(u) : inOut(u), q = 1 - e;
      var bx = q * q * q * m.p0.x + 3 * q * q * e * m.p1.x + 3 * q * e * e * m.p2.x + e * e * e * m.p3.x;
      var by = q * q * q * m.p0.y + 3 * q * q * e * m.p1.y + 3 * q * e * e * m.p2.y + e * e * e * m.p3.y;
      var vx = (bx - m.prev.x) / dt, vy = (by - m.prev.y) / dt;
      m.prev = { x: bx, y: by };
      if (st === "prop") by += Math.sin(t * 8) * 1.6 * (1 - Math.abs(2 * u - 1));
      if (st === "balloon") bx += Math.sin(t * 2.2) * 6 * (1 - u);
      this.placeAnchor(bx, by);
      var settle = smooth((u - 0.72) / 0.28), start = smooth(u / 0.15);
      gear(pose);
      if (st === "jet") {
        this.th = lerp(this.th, clamp(vx / 28, -24, 24), ease(dt, 10));
        pose.look = [1, clamp(Math.round(vy / 400), -1, 1)];
        this.trail(n, vx, vy, 28);
      } else if (st === "prop") {
        this.th = lerp(this.th, clamp(vx / 40, -14, 14), ease(dt, 6));
        pose.look = [1, 0];
      } else if (st === "plane") {
        var nose = clamp((Math.atan2(vy, Math.abs(vx) + 1) * 180) / Math.PI * this.face, -34, 34);
        this.th = lerp(this.th, nose * (m.loop ? 1 : 1 - settle) * start, ease(dt, 8));
        pose.eye = u > 0.3 && u < 0.7 ? "happy" : "open";
        pose.look = [1, 0];
      } else if (st === "hero") {
        var speed = Math.hypot(vx, vy);
        var aim = speed > 60 ? (Math.atan2(vx, -vy) * 180) / Math.PI : this.th;
        if (!m.loop) aim = clamp(aim, -88, 88) * (1 - settle) * start;
        this.th = turnTo(this.th, aim, ease(dt, 9));
        pose.look = [0, -1];
        if (n - this.smokeAt > 45 && !this.reduced) {
          this.smokeAt = n;
          this.smoke(this.x - vx * 0.02, this.y - vy * 0.02, -vx * 0.15, -vy * 0.15, 0.32, 1);
        }
      } else {
        this.th = Math.sin(t * 2.2) * 4;
        pose.look = [0, -1];
      }
      if (u >= 1 && m.loop && Math.hypot(h.x - m.hx, h.y - m.hy) > 24) { this.goHome(true); return 0; }
      if (u >= 1) {
        this.th = st === "hero" || st === "plane" ? ((this.th % 360) + 540) % 360 - 180 : this.th;
        m.phase = st === "jet" ? "hover" : st === "prop" ? "spindown" : st === "plane" ? "hopoff" : st === "hero" ? "pose" : "release";
        m.ps = n;
        m.from = this.anchor();
        if (st === "prop" || st === "hero") { this.placeAnchor(h.x, h.y); this.land(st === "hero" ? 0.26 : 0.14); }
        if (st === "hero") for (var k = 0; k < 4; k++) { var c = this.anchor(); this.dust(c.x, c.y - this.s, (k % 2 ? 1 : -1) * rand(50, 90), -rand(4, 14), 0.45); }
        if (st === "plane") this.glyph("plane", 0, 7 * this.s, { dx: this.face * 260, dy: -150, life: 1.2, absolute: true, flip: this.face < 0 });
        if (st === "balloon") { this.glyph("balloon", this.face * 11 * this.s, -16 * this.s, { dx: rand(-40, 40), dy: -260, life: 1.9, absolute: true }); this.vy = 0; }
      }
    } else if (m.phase === "hover") {
      var u2 = Math.min(1, t / 0.42), e2 = 1 - (1 - u2) * (1 - u2);
      this.placeAnchor(lerp(m.p3.x, h.x, e2), lerp(m.p3.y, h.y, e2));
      this.th = lerp(this.th, 0, ease(dt, 12));
      pose.jet = u2 < 0.6 ? 3 : 2; pose.jetFrame = Math.floor(n / 55);
      pose.legs = u2 > 0.5 ? "stand" : "tuck";
      pose.look = [0, 1];
      this.trail(n, 0, 120, 70);
      if (u2 >= 1) { this.placeAnchor(h.x, h.y); this.th = 0; this.land(0.18); m.phase = "land"; m.ps = n; }
    } else if (m.phase === "land") {
      this.placeAnchor(h.x, h.y);
      pose.jet = t < 0.22 ? 1 : 0;
      pose.legs = "stand"; pose.arms = "none"; pose.eye = "happy";
      if (t > 0.3) { this.arrive(); return 0; }
    } else if (m.phase === "spindown") {
      this.placeAnchor(h.x, h.y);
      this.th = lerp(this.th, 0, ease(dt, 14));
      pose.prop = t < 0.4 ? 2 + (Math.floor(n / (60 + t * 350)) % 4) : 1;
      pose.legs = "stand"; pose.arms = "none"; pose.eye = t > 0.2 ? "happy" : "open";
      if (t > 0.55) { this.arrive(true); return 0; }
    } else if (m.phase === "hopoff") {
      var u3 = Math.min(1, t / 0.34);
      this.placeAnchor(lerp(m.from.x, h.x, u3), lerp(m.from.y, h.y, u3) - 4 * 12 * u3 * (1 - u3));
      this.th = lerp(this.th, 0, ease(dt, 16));
      pose.legs = u3 < 0.8 ? "tuck" : "stand"; pose.arms = "out"; pose.eye = "happy";
      if (u3 >= 1) { this.th = 0; this.land(0.12); this.arrive(true); return 0; }
    } else if (m.phase === "pose") {
      this.placeAnchor(h.x, h.y);
      this.th = lerp(this.th, 0, ease(dt, 20));
      if (t > 0.12) this.th = 0;
      pose.cape = t < 0.35 ? 1 + (Math.floor(n / 140) % 3) : 0;
      pose.goggles = t < 0.25;
      pose.legs = t < 0.15 ? "crouch" : "stand";
      pose.arms = t > 0.1 && t < 0.45 ? "stretch" : "none";
      pose.eye = "happy";
      if (t > 0.55) { this.arrive(true); return 0; }
    } else {
      this.vy += G * dt;
      var an = this.anchor(), ny = an.y + this.vy * dt;
      this.th = lerp(this.th, 0, ease(dt, 14));
      pose.legs = "dangle"; pose.arms = "up"; pose.eye = "happy"; pose.look = [0, -1];
      if (ny >= h.y) { this.placeAnchor(h.x, h.y); this.land(0.16); this.arrive(true); return 0; }
      this.placeAnchor(lerp(an.x, h.x, ease(dt, 10)), ny);
    }
    if (n < this.dizzyUntil) { pose.eye = "dizzy"; pose.stars = n / 900; }
    pose.flip = this.face < 0;
    this.pose = pose;
    void self;
    return 0;
  };

  P.trail = function (n, vx, vy, every) {
    if (this.reduced || n - this.smokeAt < every) return;
    this.smokeAt = n;
    var self = this;
    [9.5, 34.5].forEach(function (px) {
      var q = self.toScreen(px, 35);
      self.smoke(q.x, q.y, -vx * 0.12 + rand(-25, 25), 90 + rand(0, 60) - vy * 0.1, rand(0.55, 0.95), Math.random() < 0.5 ? 2 : 3);
    });
  };

  // ---------- hops ----------
  P.hopTo = function (x, y) {
    var a = this.anchor();
    this.setMode("hop");
    var m = this.m;
    m.x0 = a.x; m.y0 = a.y; m.x1 = x; m.y1 = y;
    var d = Math.hypot(x - a.x, y - a.y);
    m.T = clamp(0.34 + d * 0.0012, 0.34, 0.68);
    m.H = 18 + Math.abs(x - a.x) * 0.18 + Math.max(0, a.y - y) * 0.6;
    m.phase = "crouch"; m.why = "home"; m.hops = 1;
    this.face = x < a.x - 2 ? -1 : x > a.x + 2 ? 1 : this.face;
  };

  P.hopInPlace = function (why) {
    if ((this.mode !== "perch" && this.mode !== "walk" && this.mode !== "hop") || this.reduced) return;
    this.sitting = false;
    var a = this.anchor();
    this.setMode("hop");
    var m = this.m;
    m.x0 = m.x1 = a.x; m.y0 = m.y1 = a.y;
    m.T = why === "flip" ? 0.62 : 0.34;
    m.H = why === "flip" ? 34 : why === "cheer" ? 16 : 11;
    m.phase = "crouch"; m.why = why; m.hops = why === "cheer" ? 2 : 1;
    this.happyUntil = now() + (why === "pet" ? 1100 : 1600);
    if (why === "pet") this.glyph("heart", 0, -24, { dy: -22, life: 1.1 });
    if (why === "cheer") { this.glyph("heart", -5, -22, { dx: -10, dy: -24, life: 1.2 }); this.glyph("note", 6, -24, { dx: 12, dy: -26, life: 1.3, color: "clay" }); }
  };

  P.stepHop = function (dt, n) {
    var m = this.m, t = (n - m.ps) / 1000;
    var pose = { flip: this.face < 0, eye: n < this.happyUntil ? "happy" : "open", legs: "stand" };
    if (m.phase === "crouch") {
      this.th = lerp(this.th, 0, ease(dt, 20));
      this.placeAnchor(m.x0, m.y0);
      pose.legs = "crouch"; pose.bob = 1;
      if (t > 0.09) { m.phase = "air"; m.ps = n; this.sq = -0.08; this.sqV = 0; }
    } else {
      var u = Math.min(1, t / m.T);
      this.placeAnchor(lerp(m.x0, m.x1, u), lerp(m.y0, m.y1, u) - 4 * m.H * u * (1 - u));
      this.th = m.why === "flip" ? 360 * this.face * inOut(u) : Math.sign(m.x1 - m.x0) * 7 * Math.sin(Math.PI * u);
      pose.legs = u < 0.85 ? "tuck" : "stand";
      pose.arms = m.why === "flip" || m.why === "cheer" ? "stretch" : "out";
      if (m.why === "flip" && u > 0.45 && !m.sparked) {
        m.sparked = true;
        for (var i = 0; i < 4; i++) this.glyph("spark", rand(-16, 16), rand(-30, -8), { dx: rand(-14, 14), dy: rand(-16, 4), life: 0.8 });
      }
      if (u >= 1) {
        this.th = 0;
        this.land(m.why === "flip" ? 0.22 : 0.14);
        if (--m.hops > 0) { m.phase = "crouch"; m.ps = n; return 0; }
        if (m.flipNext) { this.hopInPlace("flip"); return 0; }
        var h = this.home || (this.home = this.findHome());
        if (Math.hypot(h.x - m.x1, h.y - m.y1) > 3) { this.goHome(); return 0; }
        this.arrive(true);
        return 0;
      }
    }
    if (n < this.dizzyUntil) { pose.eye = "dizzy"; pose.stars = n / 900; }
    this.pose = pose;
    return 0;
  };

  // ---------- drawing ----------
  P.draw = function () {
    if (this.mode === "off") return;
    if ((window.devicePixelRatio || 1) !== this.dpr) this.size();
    var key = JSON.stringify(this.pose);
    if (key !== this.drawn) {
      this.drawn = key;
      var ctx = this.ctx, u = this.u, pal = this.pal;
      ctx.clearRect(0, 0, this.cv.width, this.cv.height);
      var px = new Map();
      paint(this.pose).forEach(function (q) { px.set(q[1] * 64 + q[0], q[2]); });
      var fill = "";
      px.forEach(function (k, i) {
        var c = pal[k];
        if (!c) return;
        if (c !== fill) { ctx.fillStyle = c; fill = c; }
        ctx.fillRect((i % 64) * u, Math.floor(i / 64) * u, u, u);
      });
    }
    var s = this.s, sx = 1 + this.sq * 0.6, sy = 1 - this.sq;
    var tx = this.x - AX * s, ty = this.y - CY * s + LIFT * s * (1 - sy);
    if (!this.th && !this.sq) { tx = Math.round(tx * this.dpr) / this.dpr; ty = Math.round(ty * this.dpr) / this.dpr; }
    var tf = "translate3d(" + tx.toFixed(2) + "px, " + ty.toFixed(2) + "px, 0) rotate(" + this.th.toFixed(2) + "deg) scale(" + sx.toFixed(3) + ", " + sy.toFixed(3) + ")";
    if (tf !== this.shownAt) { this.root.style.transform = tf; this.shownAt = tf; }
  };

  // ---------- particles: smoke, dust and small glyphs ----------
  P.smoke = function (x, y, vx, vy, life, size) {
    if (!this.fx.animate) return;
    var el = document.createElement("i"), px = size * this.s;
    el.className = "lf-p";
    el.style.width = el.style.height = px + "px";
    el.style.background = this.dark ? "rgba(233, 226, 214, 0.34)" : "rgba(32, 28, 23, 0.22)";
    this.fx.appendChild(el);
    var from = "translate3d(" + (x - px / 2).toFixed(1) + "px, " + (y - px / 2).toFixed(1) + "px, 0)";
    var to = "translate3d(" + (x + vx * life - px / 2).toFixed(1) + "px, " + (y + vy * life - px / 2).toFixed(1) + "px, 0)";
    el.animate([{ transform: from + " scale(1)", opacity: 1 }, { transform: to + " scale(0.35)", opacity: 0 }],
      { duration: life * 1000, easing: "cubic-bezier(0.2, 0.6, 0.4, 1)" }).onfinish = function () { el.remove(); };
  };
  P.dust = function (x, y, vx, vy, life) { this.smoke(x, y, vx, vy, life, 2); };

  P.glyph = function (name, ox, oy, o) {
    if (this.reduced || !this.fx.animate) return;
    var g = GLYPHS[name], s = this.s, pal = this.pal;
    if (!g) return;
    var el = document.createElement("i");
    el.className = "lf-p";
    el.style.width = el.style.height = s + "px";
    var ink = o.color === "clay" ? pal.D : o.color;
    var shadows = [], wide = g[0].length;
    g.forEach(function (row, r) {
      row.split("").forEach(function (k, cc) {
        if (k === ".") return;
        var c = o.flip ? wide - 1 - cc : cc;
        var col = k === "k" && ink ? ink : pal[k] || ink || "#000";
        if (r === 0 && c === 0) el.style.background = col;
        else shadows.push(c * s + "px " + r * s + "px 0 0 " + col);
      });
    });
    el.style.boxShadow = shadows.join(",");
    this.fx.appendChild(el);
    var w = g[0].length * s, h = g.length * s;
    var x = (o.absolute ? this.x + ox : this.x + ox * s) - w / 2, y = (o.absolute ? this.y + oy : this.y + oy * s) - h / 2;
    var dx = (o.dx || 0) * (o.absolute ? 1 : s / 2), dy = (o.dy || 0) * (o.absolute ? 1 : s / 2);
    var grow = o.grow || 1;
    el.animate([
      { transform: "translate3d(" + x + "px, " + y + "px, 0) scale(0.6)", opacity: 0 },
      { transform: "translate3d(" + (x + dx * 0.2) + "px, " + (y + dy * 0.2) + "px, 0) scale(1)", opacity: 1, offset: 0.18 },
      { transform: "translate3d(" + (x + dx) + "px, " + (y + dy) + "px, 0) scale(" + grow + ")", opacity: 0 }
    ], { duration: o.life * 1000, easing: "cubic-bezier(0.25, 0.6, 0.35, 1)" }).onfinish = function () { el.remove(); };
  };

  // ---------- a few words over his head ----------
  P.say = function (text, ms) {
    var self = this;
    this.hush();
    if (this.mode !== "perch") return;
    var el = document.createElement("div");
    el.className = "lf-say";
    el.setAttribute("role", "status");
    el.textContent = text;
    this.layer.appendChild(el);
    var w = el.offsetWidth, h = el.offsetHeight, W = this.W(), m = 16;
    var head = this.y - (this.sitting ? 7 : 10) * this.s, top, left;
    if (this.x + w / 2 > W - m) {                                        // no room above: beside him, on his left
      el.classList.add("side");
      left = this.x - 11 * this.s - w;
      top = this.y + 2 * this.s - h / 2;
    } else {
      left = clamp(this.x - w / 2, m, W - w - m);
      top = head - h - 10;
      el.style.setProperty("--tail", Math.round(clamp(this.x - left, 14, w - 14)) + "px");
    }
    el.style.transform = "translate3d(" + Math.round(left) + "px, " + Math.round(top) + "px, 0)";
    if (el.animate && !this.reduced) el.animate([{ opacity: 0, translate: "0 5px", scale: "0.94" }, { opacity: 1, translate: "0 0", scale: "1" }],
      { duration: 240, easing: "cubic-bezier(0.2, 0.9, 0.3, 1.2)" });
    this.bubble = { el: el, timer: setTimeout(function () { self.hush(); }, ms || 4000) };
  };
  P.hush = function () {
    var b = this.bubble;
    if (!b) return;
    this.bubble = null;
    clearTimeout(b.timer);
    if (!b.el.animate || this.reduced) { b.el.remove(); return; }
    b.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: "ease-in", fill: "forwards" }).onfinish = function () { b.el.remove(); };
  };

  // a trick on demand (a button on the page can ask for one)
  P.trick = function () {
    if (this.mode !== "perch" || this.reduced || !this.home) return;
    var k = weighed([["dance", 1], ["joyride", 1.4], ["flip", 0.9]]);
    if (k === "dance") this.startAct("dance", 2600);
    else if (k === "flip") this.hopInPlace("flip");
    else this.fly(weighed([["jet", 3], ["prop", 2], ["hero", 2.5], ["plane", 1.5]]), { loop: true });
  };

  // ---------- start ----------
  window.LittleFolio = {
    start: function (o) {
      if (!document.querySelector("[data-lf-home]") || !window.requestAnimationFrame) return null;
      var lf = new Little(o);
      lf.mode = "wait";
      var go = function () {
        lf.mode = "ready";
        var h = lf.findHome(), seen = h.y > lf.top() + 40 && h.y < lf.bottom() - 20;
        if (seen) lf.enter(o && o.entrance);
        else { lf.home = h; lf.placeAnchor(h.x, h.y); lf.arrive(true); lf.draw(); }    // his spot is out of sight: he is simply there
      };
      setTimeout(go, (o && o.delay) || 500);
      return lf;
    },
    paint: paint,
    palette: palette,
    size: [ART_W, ART_H]
  };
})();

// Code graders for SPEC criteria C1-C10 (issue #2).
// Loaded after scenarios.js, baseline.js, streak_cases.js, braindumps.js and the app files.
// Standards here must match SPEC.md section 5 exactly.
var out = (typeof print === "function") ? print : function (s) { console.log(s); };
var SUMMARY = [];
function verdict(id, name, ok, detail, standard) {
  var v = ok === null ? "BLOCKED" : (ok ? "PASS" : "FAIL");
  SUMMARY.push(id + " " + v);
  out(id + " " + name + "\n    result:   " + detail + "\n    standard: " + standard + "\n    => " + v);
}
function padded(est, buffer) { return Math.ceil(est * buffer / 5) * 5; }
function dayOf(t) { return Math.floor(t / 1440); }
function median(a) { if (!a.length) return NaN; var s = a.slice().sort(function (x, y) { return x - y; }); var m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
function pct(n, d) { return d ? (100 * n / d).toFixed(1) + "%" : "n/a"; }

// ---------- per-plan analysis ----------
function analyze(sc, plan) {
  var inp = sc.input, st = inp.settings, r = { c1: [], c2: [], c5: [], c6: [], spreadElig: 0, spreadOk: 0, startFracs: [], breakViol: 0, flagged: plan.atRisk.length };
  var taskById = {}; inp.tasks.forEach(function (t) { taskById[t.id] = t; });
  var blocks = plan.blocks.slice().sort(function (a, b) { return a.start - b.start; });
  // C1 feasibility
  blocks.forEach(function (b) {
    var t = taskById[b.taskId];
    if (!t) { r.c1.push("unknown task " + b.taskId); return; }
    if (b.end <= b.start) r.c1.push(b.taskId + " empty/negative block");
    if (b.start < inp.now) r.c1.push(b.taskId + " starts in the past");
    if (b.end > t.due) r.c1.push(b.taskId + " ends after due");
    var d = dayOf(b.start);
    if (dayOf(b.end - 1) !== d || b.start - d * 1440 < inp.window.start || b.end - d * 1440 > inp.window.end) r.c1.push(b.taskId + " outside work window");
    inp.busy.forEach(function (e) { if (b.start < e.end && b.end > e.start) r.c1.push(b.taskId + " overlaps busy event"); });
  });
  for (var i = 1; i < blocks.length; i++) {
    if (blocks[i].start < blocks[i - 1].end) r.c1.push("blocks overlap: " + blocks[i - 1].taskId + "/" + blocks[i].taskId);
    else if (dayOf(blocks[i].start) === dayOf(blocks[i - 1].start) && blocks[i].start - blocks[i - 1].end < st.breakMin) r.breakViol++;
  }
  // C2 complete or honest
  inp.tasks.forEach(function (t) {
    var need = padded(t.estimate, st.buffer);
    var got = 0, mine = blocks.filter(function (b) { return b.taskId === t.id; });
    mine.forEach(function (b) { got += b.end - b.start; });
    var flag = plan.atRisk.filter(function (a) { return a.taskId === t.id; })[0];
    if (flag) { if (!(flag.shortfall > 0 && got + flag.shortfall === need)) r.c2.push(t.id + " flagged shortfall " + flag.shortfall + " but need " + need + " - got " + got); }
    else if (got !== need) r.c2.push(t.id + " scheduled " + got + " of " + need + " min with no warning");
    // C6 block size
    var small = 0;
    mine.forEach(function (b) {
      var len = b.end - b.start;
      if (need < st.minBlock && mine.length === 1 && len === need) return;
      if (len >= st.minBlock && len <= st.maxBlock) return;
      if (len >= st.minLeftover && len < st.minBlock) { small++; return; }
      r.c6.push(t.id + " block of " + len + " min");
    });
    if (small > 1) r.c6.push(t.id + " has " + small + " leftover blocks");
    // C4 spread
    var availDays = 0;
    for (var d = dayOf(inp.now); d <= dayOf(t.due); d++) {
      var a = Math.max(inp.now, d * 1440 + inp.window.start), z = Math.min(t.due, d * 1440 + inp.window.end);
      if (z - a >= st.minBlock) availDays++;
    }
    if (need >= 120 && availDays >= 3) {
      r.spreadElig++;
      var days = {}; mine.forEach(function (b) { days[dayOf(b.start)] = 1; });
      if (Object.keys(days).length >= 2) r.spreadOk++;
    }
    // C7 start early
    if (mine.length) r.startFracs.push((mine[0].start - inp.now) / (t.due - inp.now));
  });
  // C5 daily max
  var perDay = {}; blocks.forEach(function (b) { perDay[dayOf(b.start)] = (perDay[dayOf(b.start)] || 0) + b.end - b.start; });
  Object.keys(perDay).forEach(function (d) { if (perDay[d] > st.dailyMax) r.c5.push("day " + d + ": " + perDay[d] + " min"); });
  // C12 even load (added in issue #6 after seeing v1): only for plans with nothing at risk
  if (plan.atRisk.length === 0 && blocks.length) {
    var lastDue = Math.max.apply(null, inp.tasks.map(function (t) { return t.due; })), workable = 0, total = 0, peak = 0;
    for (var d2 = dayOf(inp.now); d2 <= dayOf(lastDue); d2++) {
      var a2 = Math.max(inp.now, d2 * 1440 + inp.window.start), z2 = Math.min(lastDue, d2 * 1440 + inp.window.end);
      if (z2 - a2 >= st.minBlock) workable++;
    }
    Object.keys(perDay).forEach(function (d) { total += perDay[d]; peak = Math.max(peak, perDay[d]); });
    var mean = total / Math.max(1, workable);
    r.c12 = { ok: peak <= Math.max(1.5 * mean, 120), peak: peak, mean: mean };
  }
  return r;
}

function runAll(fn) {
  var agg = { scen: 0, c1Bad: [], c2Bad: [], c3Bad: [], c3N: 0, c5Bad: [], c6Bad: [], spreadElig: 0, spreadOk: 0, startFracs: [], breakViol: 0, tasks: 0, flaggedTasks: 0 };
  SCENARIOS.forEach(function (sc) {
    var plan = fn(JSON.parse(JSON.stringify(sc.input)));
    var r = analyze(sc, plan); agg.scen++; agg.tasks += sc.input.tasks.length; agg.flaggedTasks += r.flagged;
    if (r.c1.length) agg.c1Bad.push(sc.name + ": " + r.c1.slice(0, 3).join("; "));
    if (r.c2.length) agg.c2Bad.push(sc.name + ": " + r.c2.slice(0, 3).join("; "));
    if (r.c5.length) agg.c5Bad.push(sc.name + ": " + r.c5.slice(0, 3).join("; "));
    if (r.c6.length) agg.c6Bad.push(sc.name + ": " + r.c6.slice(0, 3).join("; "));
    if (sc.expectOverload !== null) {
      agg.c3N++;
      if (sc.expectOverload && r.flagged === 0) agg.c3Bad.push(sc.name + ": overload NOT flagged");
      if (!sc.expectOverload && r.flagged > 0) agg.c3Bad.push(sc.name + ": false alarm on a feasible week");
    }
    if (r.c12) { agg.c12N = (agg.c12N || 0) + 1; if (r.c12.ok) agg.c12Ok = (agg.c12Ok || 0) + 1; else (agg.c12Bad = agg.c12Bad || []).push(sc.name + ": peak " + r.c12.peak + " min vs mean " + r.c12.mean.toFixed(0)); if (sc.name === "realistic_week") agg.c12Real = r.c12; }
    agg.spreadElig += r.spreadElig; agg.spreadOk += r.spreadOk; agg.startFracs = agg.startFracs.concat(r.startFracs); agg.breakViol += r.breakViol;
    if (sc.name === "realistic_week") agg.realisticPlan = plan;
  });
  return agg;
}

function showBad(list) { return list.length ? "\n      " + list.slice(0, 5).join("\n      ") + (list.length > 5 ? "\n      ... " + (list.length - 5) + " more" : "") : ""; }

// ---------- scheduler criteria ----------
out("=== Scheduler: " + SCENARIOS.length + " scenarios (4 hand-written + 50 seeded random) ===");
var base = runAll(crammingBaseline);
var hasSched = typeof Scheduler !== "undefined" && typeof Scheduler.schedule === "function";
var plan = null;
if (hasSched) { try { plan = runAll(Scheduler.schedule); } catch (e) { out("Scheduler crashed: " + e); plan = null; } }

if (!plan) {
  ["C1", "C2", "C3", "C4", "C5", "C6", "C7", "C10"].forEach(function (c) { verdict(c, "(scheduler)", null, "no working Scheduler.schedule in app/scheduler.js", "see SPEC"); });
  out("baseline alone: C1 " + (base.scen - base.c1Bad.length) + "/" + base.scen + " ok; C2 " + (base.scen - base.c2Bad.length) + "/" + base.scen +
      "; C3 " + (base.c3N - base.c3Bad.length) + "/" + base.c3N + "; C4 spread " + pct(base.spreadOk, base.spreadElig) + "; C5 " + (base.scen - base.c5Bad.length) + "/" + base.scen +
      " within daily max; C6 " + (base.scen - base.c6Bad.length) + "/" + base.scen + "; C7 median start " + median(base.startFracs).toFixed(3));
} else {
  verdict("C1", "Feasible", plan.c1Bad.length === 0,
    "planner: " + (plan.scen - plan.c1Bad.length) + "/" + plan.scen + " scenarios with 0 violations" + showBad(plan.c1Bad) +
    "\n              baseline: " + (base.scen - base.c1Bad.length) + "/" + base.scen, "0 violations in 100% of scenarios");
  verdict("C2", "Complete or honest", plan.c2Bad.length === 0,
    "planner: " + (plan.scen - plan.c2Bad.length) + "/" + plan.scen + " scenarios fully correct; " + plan.flaggedTasks + "/" + plan.tasks + " tasks flagged at risk" + showBad(plan.c2Bad) +
    "\n              baseline: " + (base.scen - base.c2Bad.length) + "/" + base.scen + "; " + base.flaggedTasks + "/" + base.tasks + " flagged", "100% of tasks fully scheduled or correctly flagged");
  verdict("C3", "Overload caught, no false alarms", plan.c3Bad.length === 0,
    "planner: " + (plan.c3N - plan.c3Bad.length) + "/" + plan.c3N + " hand-written scenarios correct" + showBad(plan.c3Bad) +
    "\n              baseline: " + (base.c3N - base.c3Bad.length) + "/" + base.c3N, "100% of overload scenarios flagged");
  var pRate = plan.spreadElig ? plan.spreadOk / plan.spreadElig : 0, bRate = base.spreadElig ? base.spreadOk / base.spreadElig : 0;
  verdict("C4", "Spread, not crammed", pRate >= 0.9 && pRate > bRate,
    "planner: " + plan.spreadOk + "/" + plan.spreadElig + " eligible tasks on >=2 days (" + pct(plan.spreadOk, plan.spreadElig) + ")" +
    "\n              baseline: " + base.spreadOk + "/" + base.spreadElig + " (" + pct(base.spreadOk, base.spreadElig) + ")", ">= 90% and better than baseline");
  verdict("C5", "Sustainable days", plan.c5Bad.length === 0,
    "planner: " + (plan.scen - plan.c5Bad.length) + "/" + plan.scen + " scenarios within daily max" + showBad(plan.c5Bad) +
    "\n              baseline: " + (base.scen - base.c5Bad.length) + "/" + base.scen, "never above daily max (240 min) in 100% of scenarios");
  verdict("C6", "Focus-sized blocks", plan.c6Bad.length === 0,
    "planner: " + (plan.scen - plan.c6Bad.length) + "/" + plan.scen + " scenarios all blocks 25-60 (one 15-24 leftover allowed)" + showBad(plan.c6Bad) +
    "\n              baseline: " + (base.scen - base.c6Bad.length) + "/" + base.scen, "100% of blocks in range");
  var pm = median(plan.startFracs), bm = median(base.startFracs);
  verdict("C7", "Starts early", pm < 0.5 && pm < bm,
    "planner median first-block position: " + pm.toFixed(3) + " of available time\n              baseline: " + bm.toFixed(3),
    "median < 0.5 (first half) and earlier than baseline");
  var c12rate = (plan.c12Ok || 0) / (plan.c12N || 1), rr = plan.c12Real;
  verdict("C12", "Even load (added issue #6)", c12rate >= 0.9 && !!rr && rr.ok,
    "planner: " + (plan.c12Ok || 0) + "/" + (plan.c12N || 0) + " feasible scenarios balanced (" + pct(plan.c12Ok || 0, plan.c12N || 0) + "); realistic_week peak " + (rr ? rr.peak + " min vs mean " + rr.mean.toFixed(0) + (rr.ok ? " ok" : " NOT ok") : "n/a") + showBad(plan.c12Bad || []) +
    "\n              baseline: " + (base.c12Ok || 0) + "/" + (base.c12N || 0) + " (" + pct(base.c12Ok || 0, base.c12N || 0) + ")",
    "peak day <= max(1.5 x mean over workable days, 120 min) in >= 90% of feasible scenarios, and realistic_week passes");
  // C10 speed
  var t0 = Date.now(), runs = 20;
  for (var k = 0; k < runs; k++) Scheduler.schedule(JSON.parse(JSON.stringify(SPEED_SCENARIO.input)));
  var avg = (Date.now() - t0) / runs;
  verdict("C10", "Fast (scheduler part)", avg < 200, "average " + avg.toFixed(1) + " ms over " + runs + " runs, 10 tasks", "< 200 ms (planning-time vs paper part is a person-graded test, see results/)");
  out("info: spec rule 2.4 '10-min break between blocks' - same-day gaps under 10 min: planner " + plan.breakViol + ", baseline " + base.breakViol + " (no standard; informational)");
}

// ---------- C8 progress & streak ----------
out("\n=== C8 progress & streak ===");
if (typeof Progress === "undefined") verdict("C8", "Motivation features correct", null, "no Progress object in app/", "100% of cases");
else {
  var bad = [], n = 0;
  STREAK_CASES.forEach(function (c) { n++; var g = Progress.computeStreak(c.days, c.today); if (g !== c.expect) bad.push("streak '" + c.name + "': got " + g + ", expected " + c.expect); });
  PROGRESS_CASES.forEach(function (c) { n++; var g = Progress.taskProgress(c.blocks, c.done); if (g !== c.expect) bad.push("progress '" + c.name + "': got " + g + ", expected " + c.expect); });
  verdict("C8", "Motivation features correct", bad.length === 0, (n - bad.length) + "/" + n + " cases correct" + showBad(bad), "100% of cases");
}

// ---------- C9 brain dump ----------
out("\n=== C9 brain dump ===");
var STOP = { due: 1, by: 1, the: 1, a: 1, an: 1, for: 1, on: 1, at: 1, before: 1, to: 1 };
function toks(s) { var o = {}; String(s || "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).forEach(function (w) { if (w && !STOP[w]) o[w] = 1; }); return o; }
function jacc(a, b) { var A = toks(a), B = toks(b), i = 0, u = {}; Object.keys(A).forEach(function (k) { u[k] = 1; if (B[k]) i++; }); Object.keys(B).forEach(function (k) { u[k] = 1; }); var n = Object.keys(u).length; return n ? i / n : 1; }
if (typeof BrainDump === "undefined") verdict("C9", "Brain dump saves typing", null, "no BrainDump object in app/ (stretch S1)", ">= 80% of fields correct");
else {
  var fields = 0, right = 0, misses = [];
  BRAINDUMPS.forEach(function (bd) {
    var got = BrainDump.parse(bd.text, BD_TODAY) || [];
    if (got.length !== bd.key.length) misses.push(bd.name + ": " + got.length + " items, expected " + bd.key.length);
    bd.key.forEach(function (k, i) {
      var g = got[i] || {}; fields += 3;
      if (jacc(g.title, k.title) >= 0.5) right++; else misses.push(bd.name + "#" + (i + 1) + " title '" + g.title + "' vs '" + k.title + "'");
      if (g.dueDay === k.dueDay) right++; else misses.push(bd.name + "#" + (i + 1) + " dueDay " + g.dueDay + " vs " + k.dueDay);
      if (g.estimate === k.estimate) right++; else misses.push(bd.name + "#" + (i + 1) + " estimate " + g.estimate + " vs " + k.estimate);
    });
  });
  verdict("C9", "Brain dump saves typing", right / fields >= 0.8, right + "/" + fields + " fields correct (" + pct(right, fields) + ")" + showBad(misses).replace(/\n      \.\.\. .*/, "") + (misses.length > 5 ? "\n      (all misses: " + misses.length + ")\n      " + misses.slice(5).join("\n      ") : ""), ">= 80% of fields correct");
}

// ---------- C9 held-out: Alexa's own brain dumps (issues #5, #8) ----------
// Each dump is scored separately. A dump marked seen:true was looked at before a
// parser fix, so it is reported but no longer counts as held-out evidence.
if (typeof HELDOUT_DUMPS !== "undefined") {
  out("\n=== C9 held-out (written by Alexa) ===");
  HELDOUT_DUMPS.forEach(function (bd) {
    var id = "C9-" + bd.name + (bd.seen ? "(seen)" : "");
    var label = bd.seen ? "Brain dump - SEEN before fix, not held-out evidence" : "Brain dump - held-out";
    if (typeof BrainDump === "undefined") { verdict(id, label, null, "no BrainDump object", ">= 80% of fields correct"); return; }
    var hf = 0, hr = 0, hm = [], got = BrainDump.parse(bd.text, BD_TODAY) || [];
    out("  parser output: " + JSON.stringify(got));
    if (got.length !== bd.key.length) hm.push(got.length + " items, expected " + bd.key.length);
    bd.key.forEach(function (k, i) {
      var g = got[i] || {}; hf += 3;
      if (jacc(g.title, k.title) >= 0.5) hr++; else hm.push("#" + (i + 1) + " title '" + g.title + "' vs '" + k.title + "'");
      if (g.dueDay === k.dueDay) hr++; else hm.push("#" + (i + 1) + " dueDay " + g.dueDay + " vs " + k.dueDay);
      if (g.estimate === k.estimate) hr++; else hm.push("#" + (i + 1) + " estimate " + g.estimate + " vs " + k.estimate);
    });
    verdict(id, label, hr / hf >= 0.8, hr + "/" + hf + " fields correct (" + pct(hr, hf) + ")" + (hm.length ? "\n      " + hm.join("\n      ") : ""), ">= 80% of fields correct (same rule as C9)");
  });
}

// ---------- C13 / C14 / C15 learning + timer (issue #9) ----------
if (typeof SIM_STUDENTS !== "undefined") {
  out("\n=== C13-C15 learn real time ===");
  if (typeof Learning === "undefined") {
    ["C13", "C14"].forEach(function (c) { verdict(c, "(learning)", null, "no Learning object in app/learning.js", "see SPEC"); });
  } else {
    function simErr(st, learned) {
      var hist = [], errs = [];
      st.tasks.forEach(function (t, i) {
        var b = learned ? Learning.bufferFor(hist, t.cls, 1.25).buffer : 1.25;
        if (i >= 5) errs.push(Math.abs(t.estimate * b - t.actual) / t.actual);
        hist.push({ cls: t.cls, estimate: t.estimate, actual: t.actual });
      });
      return errs.reduce(function (a, b) { return a + b; }, 0) / errs.length;
    }
    var fSum = 0, lSum = 0, better = 0;
    SIM_STUDENTS.forEach(function (st) { var f = simErr(st, false), l = simErr(st, true); fSum += f; lSum += l; if (l < f) better++; });
    var nhF = 0, nhL = 0;
    NOHARM_STUDENTS.forEach(function (st) { nhF += simErr(st, false); nhL += simErr(st, true); });
    var ratio = lSum / fSum, nhRatio = nhL / nhF;
    verdict("C13", "Learns real time", ratio <= 0.75 && better >= 0.8 * SIM_STUDENTS.length && nhRatio <= 1.15,
      "simulated students (n=" + SIM_STUDENTS.length + "): mean error learned " + (100 * lSum / SIM_STUDENTS.length).toFixed(1) + "% vs fixed x1.25 " + (100 * fSum / SIM_STUDENTS.length).toFixed(1) + "% (ratio " + ratio.toFixed(2) + "); learned better for " + better + "/" + SIM_STUDENTS.length +
      "\n              no-harm students (true bias x1.25, n=" + NOHARM_STUDENTS.length + "): learned " + (100 * nhL / NOHARM_STUDENTS.length).toFixed(1) + "% vs fixed " + (100 * nhF / NOHARM_STUDENTS.length).toFixed(1) + "% (ratio " + nhRatio.toFixed(2) + ")",
      "ratio <= 0.75 AND better for >= 80% of students AND no-harm ratio <= 1.15");
    var bad14 = [], n14 = 0;
    BUFFER_CASES.forEach(function (c) {
      n14++;
      var r = Learning.bufferFor(c.history, c.cls, 1.25), e = c.expect;
      if (r.buffer !== e.buffer || r.source !== e.source || r.n !== e.n) { bad14.push("'" + c.name + "': got " + JSON.stringify(r) + ", expected " + JSON.stringify(e)); return; }
      var txt = Learning.explain(r), num = String(Math.round(e.buffer * 100) / 100);
      var who = e.source === "class" ? c.cls : (e.source === "all" ? "all classes" : "default");
      if (txt.indexOf(num) < 0 || txt.toLowerCase().indexOf(who) < 0 || (e.source !== "default" && txt.indexOf(String(e.n)) < 0)) bad14.push("'" + c.name + "' explanation missing parts: " + txt);
    });
    verdict("C14", "Explainable (and buffer rule correct)", bad14.length === 0, (n14 - bad14.length) + "/" + n14 + " cases" + showBad(bad14), "100% of cases");
  }
  if (typeof Timer === "undefined") verdict("C15", "Timer accurate", null, "no Timer object in app/", "100% of cases");
  else {
    var bad15 = [];
    TIMER_CASES.forEach(function (c) {
      var m = Timer.elapsedMinutes(c.events, c.now), r = Timer.isRunning(c.events);
      if (m !== c.expect || r !== c.running) bad15.push("'" + c.name + "': got " + m + " min, running " + r + "; expected " + c.expect + ", " + c.running);
    });
    verdict("C15", "Timer accurate", bad15.length === 0, (TIMER_CASES.length - bad15.length) + "/" + TIMER_CASES.length + " cases" + showBad(bad15), "100% of cases");
  }
}

// ---------- C16 study mode (issue #10, written before study code) ----------
if (typeof STUDY_SCENARIOS !== "undefined" && hasSched) {
  out("\n=== C16 study mode ===");
  var bad16 = [], n16 = 0;
  STUDY_SCENARIOS.forEach(function (sc) {
    var inp = sc.input, s = inp.settings, res, errs = [];
    try { res = Scheduler.schedule(JSON.parse(JSON.stringify(inp))); } catch (e) { bad16.push("'" + sc.name + "': threw " + e); n16++; return; }
    var risk = {}; res.atRisk.forEach(function (r) { risk[r.taskId] = r.shortfall; });
    var load = {};
    res.blocks.forEach(function (b, i) {
      var t = inp.tasks.filter(function (x) { return x.id === b.taskId; })[0], d = dayOf(b.start);
      load[d] = (load[d] || 0) + (b.end - b.start);
      if (!t) errs.push("block for unknown task " + b.taskId);
      else if (b.end > t.due) errs.push(b.taskId + " block ends after due");
      if (b.start < inp.now) errs.push(b.taskId + " block before now");
      if (b.start - d * 1440 < inp.window.start || b.end - d * 1440 > inp.window.end) errs.push(b.taskId + " block outside window");
      inp.busy.forEach(function (x) { if (b.start < x.end && b.end > x.start) errs.push(b.taskId + " overlaps busy"); });
      res.blocks.forEach(function (o, j) { if (j > i && b.start < o.end + s.breakMin && b.end + s.breakMin > o.start) errs.push(b.taskId + "/" + o.taskId + " overlap or no break"); });
    });
    Object.keys(load).forEach(function (d) { if (load[d] > s.dailyMax) errs.push("day " + d + " over daily max (" + load[d] + ")"); });
    inp.tasks.forEach(function (t) {
      n16++;
      var mine = res.blocks.filter(function (b) { return b.taskId === t.id; });
      var got = mine.reduce(function (a, b) { return a + b.end - b.start; }, 0);
      if (t.kind !== "study") {
        var need = padded(t.estimate, t.buffer || s.buffer);
        if (got + (risk[t.id] || 0) !== need) errs.push(t.id + " (assignment): scheduled " + got + " + shortfall " + (risk[t.id] || 0) + " != padded " + need);
        return;
      }
      var pieces = Math.ceil(t.perDay / 60), missing = 0;
      mine.forEach(function (b) { var L = b.end - b.start; if (L > 60 || L < 15) errs.push(t.id + " piece of " + L + " min"); });
      for (var d = dayOf(inp.now); d <= dayOf(t.due); d++) {
        var span = Math.min(t.due, d * 1440 + inp.window.end) - Math.max(inp.now, d * 1440 + inp.window.start);
        var eligible = span >= t.perDay + s.breakMin * (pieces - 1);
        var onDay = mine.filter(function (b) { return dayOf(b.start) === d; }).reduce(function (a, b) { return a + b.end - b.start; }, 0);
        if (!eligible && onDay) errs.push(t.id + " study on ineligible day " + d);
        if (onDay > t.perDay) errs.push(t.id + " day " + d + ": " + onDay + " min > " + t.perDay + " per day");
        if (eligible) missing += Math.max(0, t.perDay - onDay);
      }
      if ((risk[t.id] || 0) !== missing) errs.push(t.id + ": shortfall reported " + (risk[t.id] || 0) + ", missing " + missing);
      if (sc.expectFull && missing) errs.push(t.id + ": expected full plan, missing " + missing);
    });
    if (!sc.expectFull && !res.atRisk.length) errs.push("expected a flag, none given");
    if (errs.length) bad16.push("'" + sc.name + "': " + errs.slice(0, 3).join("; "));
  });
  var badH = [];
  if (typeof Learning !== "undefined") STUDY_HISTORY_CASES.forEach(function (c) {
    var r = Learning.bufferFor(c.history, c.cls, 1.25), e = c.expect;
    if (r.buffer !== e.buffer || r.source !== e.source || r.n !== e.n) badH.push("'" + c.name + "': got " + JSON.stringify(r) + ", expected " + JSON.stringify(e));
  });
  verdict("C16", "Study mode", bad16.length === 0 && badH.length === 0,
    "study scenarios " + (STUDY_SCENARIOS.length - bad16.length) + "/" + STUDY_SCENARIOS.length + " (" + n16 + " tasks checked)" + showBad(bad16) +
    "\n              study history ignored by learning: " + (STUDY_HISTORY_CASES.length - badH.length) + "/" + STUDY_HISTORY_CASES.length + showBad(badH),
    "100% of study cases; C1-C15 still pass");
}

// ---------- C17 runaway timer (issue #11, real use) ----------
if (typeof LONGEST_CASES !== "undefined") {
  out("\n=== C17 runaway timer ===");
  if (typeof Timer === "undefined" || typeof Timer.longestSessionMinutes !== "function") verdict("C17", "Runaway timer caught", false, "Timer.longestSessionMinutes missing", "100% of cases");
  else {
    var bad17 = [];
    LONGEST_CASES.forEach(function (c) { var m = Timer.longestSessionMinutes(c.events, c.now); if (m !== c.expect) bad17.push("'" + c.name + "': got " + m + ", expected " + c.expect); });
    verdict("C17", "Runaway timer caught (longest session)", bad17.length === 0, (LONGEST_CASES.length - bad17.length) + "/" + LONGEST_CASES.length + " cases" + showBad(bad17), "100% of cases; page asks when a session > 240 min (browser check)");
  }
}

out("\n=== SUMMARY ===\n" + SUMMARY.join("\n"));

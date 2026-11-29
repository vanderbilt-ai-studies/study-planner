// Held-out brain dump for C9 (issue #5). Written by Alexa herself on 2026-11-29,
// typed as she would really jot things down (typos kept). The parser had NOT been
// run on this text when the key was committed.
// Privacy edit (Alexa's choice): a health-related word was replaced with "doctor"
// because this repo is public. Her numbering and typos are unchanged.
// Answer key = what Alexa meant (her answers in chat):
//   line 2 "end of week" = Friday 12/4; line 3 is TWO tasks.
// Same contract and grading rules as tests/braindumps.js. Today = Sun 2026-11-29.
var HELDOUT_DUMPS = [
  { name: "alexa_heldout_1", seen: true, // seen while fixing the parser in #8 (key unchanged)
    text: "1. scedule meeting w doctor at sopme point today\n2. finish ai lab before end of week\n3. edit classed some time todya do concept map tn",
    key: [
      { title: "schedule meeting w doctor", dueDay: 0, estimate: null },
      { title: "finish ai lab", dueDay: 5, estimate: null },
      { title: "edit classes", dueDay: 0, estimate: null },
      { title: "do concept map", dueDay: 0, estimate: null }
    ] }
];

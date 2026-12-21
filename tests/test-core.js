// Run: node tests/test-core.js   (checks the pattern reader against known-good and seeded-mistake patterns)
const SD = require('./load-core.js');
let fail = 0;
function t(name, text, expect) {
  const a = SD.analyze(text);
  const got = a.problems.map(p => `${p.sev} ${p.where}: ${p.msg}`);
  const errs = [];
  for (const [sev, where, frag] of expect.has || []) if (!a.problems.some(p => p.sev === sev && p.where === where && p.msg.includes(frag))) errs.push(`missing ${sev} ${where} "${frag}"`);
  if (expect.clean && a.problems.some(p => p.sev !== 'info')) errs.push('expected no problems');
  if (expect.counts) { const c = a.sections.map(s => s.rounds.map(r => r.count).join(',')).join(' | '); if (c !== expect.counts) errs.push(`counts ${c} != ${expect.counts}`); }
  if (errs.length) { fail++; console.log('FAIL', name, '\n  ' + errs.join('\n  ') + '\n  got:\n    ' + got.join('\n    ')); } else console.log('ok  ', name);
}

t('ball example: wrong stated count', `Rnd 1: 6 sc in MR (6)
Rnd 2: inc x6 (12)
Rnd 3: [sc, inc] x6 (18)
Rnd 4: [sc 2, inc] x6 (24)
Rnd 5: [sc 3, inc] x6 (31)
Rnds 6-9: sc around (30)
Rnd 10: [sc 3, dec] x6 (24)
Rnd 11: [sc 2, dec] x6 (18)
Rnd 12: [sc, dec] x6 (12)
Rnd 13: dec x6 (6)`, { has: [['err', 'Rnd 5', 'Says 31 stitches']], counts: '6,12,18,24,30,30,30,30,30,24,18,12,6' });

t('coffin mat (turned rows, repeat row, "9 sc" counts)', `Foundation: Ch 10.
Row 1\tSc in 2nd ch from hook and in each ch across, turn.\t9 sc
Row 2\tCh 1, sc in each st across, turn.\t9 sc
Row 3 (inc)\tCh 1, 2 sc in first st, sc in each st to last st, 2 sc in last st, turn.\t11 sc
Rows 4–5\tCh 1, sc in each st across, turn.\t11 sc
Row 6 (inc)\tRepeat Row 3.\t13 sc
Row 7 (dec)\tCh 1, sc2tog, sc in each st to last 2 sts, sc2tog, turn.\t11 sc
Row 8\tCh 1, sc in each st across, turn. Head edge.\t11 sc`, { clean: true, counts: '9,9,11,11,11,13,11,11' });

t('dec around on odd count', `Rnd 1: 7 sc in MR (7)
Rnd 2: dec around (3)`, { has: [['err', 'Rnd 2', 'even number']] });

t('repeat does not divide', `Rnd 1: 5 sc in MR (5)
Rnd 2: inc x5 (10)
Rnd 3: inc around (20)
Rnd 4: [sc 2, inc] around (26)`, { has: [['err', 'Rnd 4', 'left over'], ['warn', 'Rnd 3', 'faster than the fabric']] });

t('growth rate change (cups/ruffles)', `Rnd 1: 6 sc in MR (6)
Rnd 2: inc x6 (12)
Rnd 3: [sc, inc] x6 (18)
Rnd 4: [sc 2, inc] x6, sc (25)`, { has: [['warn', 'Rnd 4', 'the rounds before each added 6']] });

t('works fewer stitches than there are', `Rnd 1: 6 sc in MR (6)
Rnd 2: inc x6 (12)
Rnd 3: sc 10 (10)`, { has: [['warn', 'Rnd 3', 'leaving 2 unworked']] });

t('needs more stitches than there are', `Rnd 1: 6 sc in MR (6)
Rnd 2: inc x6 (12)
Rnd 3: [sc, inc] x7 (21)`, { has: [['err', 'Rnd 3', 'only has 12']] });

t('missing round number', `Rnd 1: 6 sc in MR (6)
Rnd 2: inc x6 (12)
Rnd 4: sc around (12)`, { has: [['warn', 'Rnd 4', 'Rnd 3 is missing']] });

t('ambiguous star repeat', `Rnd 1: 6 sc in MR (6)
Rnd 2: inc x6 (12)
Rnd 3: *sc, inc; rep from * 5 times (18)`, { has: [['warn', 'Rnd 3', '5 MORE times']] });

t('star repeat around', `Rnd 1: 6 sc in MR (6)
Rnd 2: *inc; rep from * around (12)
Rnd 3: *sc, inc; rep from * around (18)`, { clean: true, counts: '6,12,18' });

t('unreadable stitch', `Rnd 1: 6 sc in MR (6)
Rnd 2: inx x6 (12)`, { has: [['warn', 'Rnd 2', 'can’t read']] });

t('tall row with no turning chain', `Ch 16.
Row 1: dc in 4th ch from hook and in each ch across, turn (13)
Row 2: dc in each st across, turn (13)`, { has: [['warn', 'Row 2', 'no turning chain']] });

t('flat rows with no turn', `Ch 11.
Row 1: sc in 2nd ch from hook and in each ch across (10)
Row 2: ch 1, sc across (10)`, { has: [['warn', 'Row 2', 'No “turn”']] });

t('joined/spiral mix', `Rnd 1: 6 sc in MR (6)
Rnd 2: inc x6, sl st to first sc to join (12)
Rnd 3: [sc, inc] x6, join (18)
Rnd 4: [sc 2, inc] x6 (24)
Rnd 5: [sc 3, inc] x6, join (30)`, { has: [['warn', 'Rnd 4', 'other rounds end with a join']] });

t('granny-style start counts the ch 3', `Rnd 1: ch 3, 2 dc in ring, ch 2, [3 dc in ring, ch 2] x3, join (12)`, { has: [['info', 'Rnd 1', 'starting chain']] });

t('pieces with headings stay separate', `Head
Rnd 1: 6 sc in MR (6)
Rnd 2: inc x6 (12)

Arms (make 2)
Rnd 1: 5 sc in MR (5)
Rnd 2: sc around (5)`, { clean: true, counts: '6,12 | 5,5' });

t('words spelled out', `Round 1: 6 single crochet into a magic ring (6)
Round 2: increase in every stitch around (12)
Round 3: (1 single crochet, increase) 6 times (18)`, { clean: true, counts: '6,12,18' });

console.log(fail ? `\n${fail} FAILED` : '\nall passed');
process.exit(fail ? 1 : 0);

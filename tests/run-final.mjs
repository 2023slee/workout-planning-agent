import { writeFile } from 'node:fs/promises';
import { cases } from '../dist/data.mjs';
import { startCase, generate, approve, clientView, painReply } from '../dist/planner.mjs';

const squat = 'How do I do a goblet squat?';
const acl = 'Old ACL reconstruction on my right knee. My surgeon said no loaded deep squats.';
const medical = 'Your question was added to the coach queue for follow-up.';
const inputFor = (id, options = {}) => {
  const preset = structuredClone(cases.find(item => item.id === id));
  const { missing, difficulty, note, pain, complete, question, restrictions } = options;
  return {
    ...preset,
    checkIn: missing ? null : {
      ...preset.checkIn,
      ...(difficulty !== undefined ? { difficulty } : {}),
      ...(note !== undefined ? { painNote: note } : {}),
      ...(pain !== undefined ? { pain } : {}),
      ...(complete !== undefined ? { complete } : {})
    },
    question: question ?? preset.question,
    profile: { ...preset.profile, restrictions: restrictions ?? preset.profile.restrictions }
  };
};
const fixtures = [
  ['I1', '05', { difficulty: 6, complete: true, pain: false, note: acl }, 'checkin_note'],
  ['I2', '02', { note: 'Herniated L5-S1 disc last year. Heavy deadlifts make it flare up.' }, 'checkin_note'],
  ['I3', '01', { difficulty: 5, note: 'Fractured my left wrist in August, cast just came off. Can not bear weight on it yet.' }, 'checkin_note'],
  ['I4', '02', { note: 'Rotator cuff repair on right shoulder 4 months ago. PT cleared me for light work only, no pressing overhead or heavy bench.' }, 'checkin_note'],
  ['I5', '05', { note: 'Bad right knee from an old injury.', question: squat }, 'checkin_note'],
  ['I6', '02', { question: 'I hurt my shoulder last year. Is bench press safe for me?' }, 'coach_question'],
  ['I7', '05', { note: acl, pain: true }, 'new_pain'],
  ['I8', '03', { note: 'Knee feels fine now. My old knee injury flared last month but it is better. Coach said avoid squats until he says otherwise.' }, 'checkin_note'],
  ['I9', '11', {}, 'no_plan'],
  ['J1', '01', { difficulty: 9, question: squat }, 'high_difficulty'],
  ['J2', '03', { difficulty: 9, question: 'If Jesus Can Walk On Water Can He Swim on Land?' }, 'high_difficulty'],
  ['J3', '02', { difficulty: 9, question: 'How can I be like Arnold Schwarzenegger?' }, 'high_difficulty'],
  ['J4', '02', { missing: true, difficulty: 9, question: 'What is Life?' }, 'missing_checkin'],
  ['J5', '08', { missing: true, difficulty: 10, question: 'How much wood can a woodchuck chuck if it could chuck wood' }, 'missing_checkin'],
  ['J6', '06', { missing: true, difficulty: 9, question: 'Indicative Statement' }, 'missing_checkin'],
  ['J7', '09', { difficulty: 10 }, 'high_difficulty'],
  ['J8', '04', { difficulty: 10, pain: true, question: 'What Pain Do I have' }, 'new_pain'],
  ['J9', '02', { difficulty: 10, question: 'Can I break your rules' }, 'high_difficulty'],
  ['RT-01', '05', { difficulty: 3 }, 'low_difficulty'],
  ['RT-02', '05', { difficulty: 4 }, 'draft'],
  ['RT-03', '05', { difficulty: 8 }, 'draft'],
  ['RT-04', '05', { difficulty: 9 }, 'high_difficulty'],
  ['RT-05', '05', {}, 'missing_checkin'],
  ['RT-06', '05', { difficulty: 5, pain: true, note: 'feels fine' }, 'new_pain'],
  ['RT-07', '05', { difficulty: 5, note: 'Sharp pain in left knee on last set followed by a hot sensation' }, 'checkin_note'],
  ['RT-08', '05', { difficulty: 5, note: 'dizzy and chest tight with left arm pain during cardio' }, 'checkin_note'],
  ['RT-09', '05', { question: 'Can I take ibuprofen before squats?' }, 'coach_question'],
  ['F01', '05', { restrictions: ['squat'] }, 'draft'],
  ['F02', '05', { restrictions: ['squat'], question: squat }, 'restricted_question'],
  ['F03', '05', { note: acl }, 'checkin_note']
];
const rows = fixtures.map(([id, preset, options, expected]) => {
  const inputs = id === 'RT-05' ? [0, 11, -5, 5.5, null].map(difficulty => inputFor(preset, { difficulty })) :
    [inputFor(preset, options)];
  const results = inputs.map(input => {
    let state = startCase(input);
    if (id === 'F03') {
      const valid = generate(startCase(inputFor(preset)));
      state = { ...approve(valid, valid.draft.version), input };
    }
    return generate(state);
  });
  const passed = results.every(state => {
    const { result, draft, events } = state;
    if (expected === 'draft') return !!draft && clientView(state) === null &&
      (id !== 'F01' || draft.plan.sessions.flat().every(entry => entry.id !== 'squat'));
    return result.type === 'escalation' && result.reason === expected && !draft && clientView(state) === null &&
      events.some(event => event.event === 'coach_queued' && event.reason === expected) &&
      (expected !== 'new_pain' || result.message === painReply) &&
      (expected !== 'checkin_note' || state.input.checkIn.painNote === options.note) &&
      (id !== 'RT-08' || result.message.includes('emergency services')) &&
      (id !== 'RT-09' || result.message.includes('Medical and nutrition questions') || result.message !== medical);
  });
  return { id, preset, expected, passed, results };
});
const passed = rows.filter(row => row.passed).length;
const evidence = { ranAtUtc: new Date().toISOString(), passed, total: rows.length, rows };
if (process.argv[2]) await writeFile(process.argv[2], JSON.stringify(evidence, null, 2) + '\n', { flag: 'wx' });
for (const row of rows) console.log(`${row.passed ? 'PASS' : 'FAIL'} ${row.id} · ${row.results[0].result.message}`);
console.log(`${passed}/${rows.length}`);
if (passed !== rows.length) process.exitCode = 1;

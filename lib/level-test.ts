// The 10-question mini test from the design. Shared by the browser (to show
// questions) and the server (to score the answers, so the level can't be faked).
export const TEST = [
  { q: 'I ___ a student.', o: ['am', 'is', 'are'], a: 0 },
  { q: 'She ___ coffee every morning.', o: ['drink', 'drinks', 'drinking'], a: 1 },
  { q: 'We ___ to Paris last summer.', o: ['go', 'went', 'have gone'], a: 1 },
  { q: 'There isn’t ___ milk in the fridge.', o: ['some', 'any', 'many'], a: 1 },
  { q: 'This is the ___ film I’ve ever seen.', o: ['better', 'best', 'good'], a: 1 },
  { q: 'If it rains tomorrow, we ___ at home.', o: ['stay', 'will stay', 'would stay'], a: 1 },
  { q: 'I’ve lived here ___ 2019.', o: ['for', 'since', 'from'], a: 1 },
  { q: 'The letter ___ yesterday.', o: ['was sent', 'sent', 'has sent'], a: 0 },
  { q: 'I wish I ___ more free time.', o: ['have', 'had', 'will have'], a: 1 },
  { q: 'She suggested ___ a taxi.', o: ['to take', 'taking', 'take'], a: 1 },
] as const;

export function scoreTest(answers: number[]): number {
  return TEST.reduce((n, item, i) => n + (answers[i] === item.a ? 1 : 0), 0);
}

/** Same thresholds as the design: 0–2 A1, 3–5 A2, 6–8 B1, 9–10 B2. */
export function levelFor(correct: number): 'A1' | 'A2' | 'B1' | 'B2' {
  return correct <= 2 ? 'A1' : correct <= 5 ? 'A2' : correct <= 8 ? 'B1' : 'B2';
}

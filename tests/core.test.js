const test = require('node:test');
const assert = require('node:assert/strict');
const { tokenize, analyzeTranscript } = require('../core.js');

test('tokenize counts English and Devanagari words', () => {
  assert.equal(tokenize('Hello दुनिया!').length, 2);
});
test('empty transcript returns zero metrics and a helpful note', () => {
  const result = analyzeTranscript('   ', 20);
  assert.equal(result.words, 0);
  assert.equal(result.pace, null);
  assert.match(result.notes.join(' '), /Add a few words/);
});
test('counts possible fillers without treating every like as a filler', () => {
  const result = analyzeTranscript('Um, I actually think this looks like a good plan.', 30);
  assert.equal(result.fillers, 2);
});
test('counts only adjacent repeated tokens', () => {
  const result = analyzeTranscript('I I think we can can start.', 20);
  assert.equal(result.repeats, 2);
});
test('computes estimated pace only when duration is positive', () => {
  assert.equal(analyzeTranscript('one two three four', 30).pace, 8);
  assert.equal(analyzeTranscript('one two', 0).pace, null);
  assert.equal(analyzeTranscript('one two', -4).pace, null);
});
test('handles Hindi and punctuation without throwing', () => {
  const result = analyzeTranscript('मैं आज अभ्यास कर रहा हूँ।', 15);
  assert.equal(result.words, 6);
  assert.equal(result.sentences, 1);
});
test('does not throw for non-string input', () => {
  assert.equal(analyzeTranscript(null, 10).words, 0);
});
test('provides actionable practice suggestions', () => {
  const result = analyzeTranscript('I I am basically speaking very quickly today and I want to improve my communication skills.', 10);
  assert.ok(result.nextSteps.length > 0);
  assert.ok(result.repeats >= 1);
});
test('counts Hindi filler tokens', () => {
  assert.equal(analyzeTranscript('मतलब मैं आज बोलने का अभ्यास करूँगा।', 20).fillers, 1);
});
test('reports sentence structure metrics', () => {
  const result = analyzeTranscript('Hello there. How are you?', 10);
  assert.equal(result.sentences, 2);
  assert.equal(result.averageSentenceWords, 2.5);
});
test('adaptive plan starts with a baseline when history is empty', () => {
  const plan = require('../core.js').createAdaptivePlan([]);
  assert.equal(plan.focus, 'Build a baseline');
});
test('adaptive plan prioritises recurring possible fillers', () => {
  const plan = require('../core.js').createAdaptivePlan([
    { words: 30, fillers: 3, repeats: 0, pace: 120, confidence: 3 },
    { words: 25, fillers: 2, repeats: 0, pace: 125, confidence: 3 }
  ]);
  assert.equal(plan.focus, 'Practise comfortable pauses');
  assert.match(plan.exercise, /pause/i);
});
test('adaptive plan prioritises repeated transcript tokens', () => {
  const plan = require('../core.js').createAdaptivePlan([{ words: 20, fillers: 0, repeats: 2, pace: 100, confidence: 3 }]);
  assert.equal(plan.focus, 'Organise ideas into short groups');
});
test('adaptive plan avoids a medical diagnosis', () => {
  const plan = require('../core.js').createAdaptivePlan([{ words: 20, fillers: 0, repeats: 2, pace: 100, confidence: 3 }]);
  assert.match(plan.insight, /not a speech diagnosis/i);
});

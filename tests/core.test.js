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
});
test('does not throw for non-string input', () => {
  assert.equal(analyzeTranscript(null, 10).words, 0);
});
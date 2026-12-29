import test from 'node:test';
import assert from 'node:assert/strict';
import {summary, stepOf, monday, ownExercise} from './summary.js';

const day = (n, feel = 'good') => ({date: new Date(Date.UTC(2027, 0, 4 + n)).toISOString().slice(0, 10), feel});
const plan = {people: [
  {id: 'one', name: 'One', goals: [{from: '2027-01-04', days: 3}, {from: '2027-02-01', days: 4}], days: [], walk: {minutes: [5, 7, 10]}},
  {id: 'two', name: 'Two', goals: [{from: '2027-01-04', days: 5}], days: [], walk: {minutes: [5]}}]};
const did = (person, date, kind = 'walk', feel = 'good') => ({id: person + date + kind, person, date, kind, title: 'x', minutes: 5, feel, vest: 0});

test('weeks start on Monday', () => { assert.equal(monday('2027-01-10'), '2027-01-04'); assert.equal(monday('2027-01-11'), '2027-01-11'); });
test('a step needs both six good sessions and two weeks', () => {
  assert.equal(stepOf([0, 1, 2, 3, 4, 5].map(n => day(n)), 4), 0);          // six in a week
  assert.equal(stepOf([0, 3, 7, 10, 14].map(n => day(n)), 4), 0);           // two weeks, five sessions
  assert.equal(stepOf([0, 3, 7, 10, 13, 14].map(n => day(n)), 4), 1);
});
test('a hard or painful session drops a step, never below the first', () => {
  const up = [0, 3, 7, 10, 13, 14].map(n => day(n));
  assert.equal(stepOf([...up, day(17, 'hard')], 4), 0);
  assert.equal(stepOf([day(0, 'hurt')], 4), 0);
});
test('days chosen to be easier or stronger', () => {
  const up = [0, 3, 7, 10, 13, 14].map(n => day(n)), as = (n, effort, feel) => ({...day(n, feel), effort});
  assert.equal(stepOf([0, 3, 7, 10, 13, 14].map(n => as(n, 'easy')), 4), 0);     // easier days don't move it up
  assert.equal(stepOf([...up, as(17, 'strong', 'hard')], 4), 1);                  // doing extra and finding it hard doesn't move it down
  assert.equal(stepOf([...up, as(17, 'strong', 'hurt')], 4), 0);                  // but pain always does
  assert.equal(stepOf([...up, as(17, 'easy', 'hard')], 4), 0);
});
test('a person’s workout days come through untouched', () => assert.deepEqual(summary({people: [{...plan.people[0], days: [{id: 'a'}]}]}, [], '2027-01-06').people[0].days, [{id: 'a'}]));
test('steps stop at the last one', () => assert.equal(stepOf(Array.from({length: 200}, (_, n) => day(n)), 2), 2));
test('a day counts once and the score stops at 100', () => {
  const rows = [did('one', '2027-01-04'), did('one', '2027-01-04', 'strength'), did('one', '2027-01-05'), did('two', '2027-01-04')];
  let [one, two] = summary(plan, rows, '2027-01-06').people;
  assert.deepEqual([one.week, one.score, two.week, two.score], [2, 67, 1, 20]);
  [one] = summary(plan, [...rows, did('one', '2027-01-06'), did('one', '2027-01-07'), did('one', '2027-01-08')], '2027-01-08').people;
  assert.deepEqual([one.week, one.score, one.weeksMet, one.streak], [5, 100, 1, 1]);
});
test('raising the goal later leaves past weeks alone', () => {
  const rows = ['2027-01-25', '2027-01-26', '2027-01-27', '2027-02-01', '2027-02-02', '2027-02-03'].map(d => did('one', d));
  const [one] = summary(plan, rows, '2027-02-03').people;
  assert.deepEqual([one.goal, one.weeksMet, one.score, one.streak], [4, 1, 75, 1]);
});
test('own exercises are checked and trimmed', () => {
  const ok = {id: 'abcdefgh', unit: 'reps', n: 10, sets: 2};
  assert.deepEqual(ownExercise({...ok, move: 'leg_raise', name: 'ignored'}), {...ok, move: 'leg_raise'});
  assert.deepEqual(ownExercise({...ok, name: ' Towel stretch ', extra: 1}), {...ok, name: 'Towel stretch', note: '', each: false});
  for (const bad of [null, {}, ok, {...ok, name: '  '}, {...ok, name: 'x'.repeat(61)}, {...ok, move: '<b>'}, {...ok, move: 'a', n: 0}, {...ok, move: 'a', sets: 1.5}, {...ok, move: 'a', unit: 'miles'}]) assert.equal(ownExercise(bad), null);
});
test('own exercises reach the right person', () => assert.deepEqual(summary(plan, [], '2027-01-06', {two: [{id: 'a'}]}).people.map(p => p.own.length), [0, 1]));

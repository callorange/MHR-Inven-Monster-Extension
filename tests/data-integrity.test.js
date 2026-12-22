import test from 'node:test';
import assert from 'node:assert/strict';
import repository from '../src/content/monsters.js';
import anomalyData from '../src/content/anomaly.data.js';
import { monstersData } from '../src/content/monsters.data.js';

test('Monsters dataset exports validation', () => {
  assert.ok(Array.isArray(monstersData), 'monstersData should be an array');
  assert.equal(monstersData.length, 78);
  assert.equal(monstersData.filter(m => m.anomaly).length, 57);
  assert.equal(monstersData.filter(m => m.comment).length, 9);
});

test('Monsters data should not have duplicate names', () => {
  const names = new Set();
  const duplicates = [];
  for (const m of monstersData) {
    if (names.has(m.name)) {
      duplicates.push(m.name);
    }
    names.add(m.name);
  }
  assert.deepEqual(duplicates, [], `Duplicate monster names found: ${duplicates.join(', ')}`);
  assert.equal(names.size, monstersData.length, 'Unique name count must equal total monster count');
});

test('Every monster name should be a non-empty string', () => {
  for (const m of monstersData) {
    assert.equal(typeof m.name, 'string', 'Monster name must be a string');
    assert.ok(m.name.trim().length > 0, 'Monster name must not be empty');
  }
});

test('Monster references resolve to the correct EX level and ordered materials', () => {
  for (const { name, anomaly } of monstersData) {
    const monster = repository.get(name);
    assert.equal(monster.name, name);
    if (anomaly === undefined) {
      assert.equal(monster.level, 0, name);
      assert.deepEqual(monster.materials, [], name);
      continue;
    }
    const group = anomalyData.getGroup(anomaly);
    assert.ok(group, `${name} has invalid group ${anomaly}`);
    assert.ok(Number.isInteger(monster.level) && monster.level >= 1 && monster.level <= 9, name);
    assert.equal(monster.level, group.exLevel, name);
    assert.deepEqual(monster.materials, group.cells.flatMap(cell => cell.materials), name);
  }
});

test('Only valid physical decorations appear, without duplicates', () => {
  const valid = new Set(['파공', '파룡', '파류', '파수']);
  for (const { name, anti } of monstersData) {
    assert.ok(Array.isArray(anti), name);
    assert.equal(new Set(anti).size, anti.length, name);
    assert.ok(anti.every(label => valid.has(label)), name);
    assert.deepEqual(repository.get(name).anti, anti, name);
  }
});

test('Every recommended element has a valid grade', () => {
  const valid = new Set(['화', '수', '뇌', '빙', '용']);
  for (const { name, elements } of monstersData) {
    assert.ok(Object.keys(elements).length > 0, name);
    for (const [element, grade] of Object.entries(elements)) {
      assert.ok(valid.has(element), name);
      assert.ok([1, 2, 3].includes(grade), name);
    }
    assert.deepEqual(repository.get(name).elements, elements, name);
  }
});

test('Comments are preserved and omitted comments resolve to empty text', () => {
  for (const { name, comment } of monstersData) {
    assert.equal(typeof repository.get(name).comment, 'string');
    assert.equal(repository.get(name).comment, comment ?? '', name);
  }
});

test('Small and unregistered monsters have no additional information', () => {
  for (const name of ['초식종켈비', '미등록', undefined]) {
    assert.deepEqual(repository.get(name), {
      name: '', level: 0, materials: [], anti: [], elements: {}, comment: '',
    });
  }
});

test('Chaotic Gore Magala keeps EX8 blood, aerial decoration and dragon weakness', () => {
  const monster = repository.get('흑식룡혼돈에 신음하는 고어-마가라');
  assert.equal(monster.level, 8);
  assert.deepEqual(monster.materials.map(m => m.name), ['흉피', '흉깨끗한피', '흉농혈']);
  assert.equal(monster.materials[0].minLevel, 111);
  assert.deepEqual(monster.anti, ['파공']);
  assert.deepEqual(monster.elements, { 용: 2 });
});

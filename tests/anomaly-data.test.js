import test from 'node:test';
import assert from 'node:assert/strict';
import anomalyData from '../src/content/anomaly.data.js';
import { monstersData } from '../src/content/monsters.data.js';

const { headers, rows, getGroup, getMaterial } = anomalyData;

test('Anomaly materials match the monster dataset by EX level and drop order', () => {
  const matrixGroups = new Set(rows.map(({ id }) => id));
  const monsterGroups = new Set(monstersData.map(({ anomaly }) => anomaly).filter(Boolean));
  assert.equal(rows.length, 19);
  assert.equal(matrixGroups.size, rows.length);
  assert.deepEqual(matrixGroups, monsterGroups);

  for (const row of rows) {
    const { id, exLevel, cells, materials } = row;
    assert.equal(getGroup(id), row);
    const entries = cells.flatMap((cell) => cell.materials);
    assert.equal(id, `EX${exLevel}_${entries[0].name}`);
    assert.equal(materials.length, entries.length);
    for (const [index, entry] of entries.entries()) {
      assert.equal(materials[index], entry);
      assert.equal(getMaterial(exLevel, entry.name), entry);
      assert.equal(getMaterial(String(exLevel), entry.name), entry);
    }
  }
  assert.equal(getGroup('EX6_흉피'), undefined);
  assert.equal(getGroup('EX7_흉피').materials[0].minLevel, 91);
  assert.equal(getGroup('EX8_흉피').materials[0].minLevel, 111);
  assert.equal(getMaterial(6, '흉피'), undefined);
  assert.equal(globalThis.AnomalyData, anomalyData);
});

test('Matrix headers and cells preserve the 29-column layout', () => {
  assert.deepEqual(headers.map(({ start, span }) => [start, span]), [
    [1, 1], [11, 2], [31, 2], [51, 2], [71, 2], [91, 1], [101, 1], [111, 1],
    [131, 1], [141, 2], [161, 2], [181, 2], [201, 2], [221, 2], [241, 6],
  ]);
  for (const { cells } of rows) {
    assert.equal(cells.reduce((total, { span }) => total + span, 0), 29);
  }
  assert.deepEqual(rows.filter(({ exLevel }) => exLevel === 4).map(({ cells }) =>
    cells[1].materials.map(({ color }) => color)
  ), [[1, 2], [1, 2]]);
  assert.deepEqual(rows.filter(({ exLevel }) => exLevel === 8).map(({ cells }) =>
    cells.map(({ span }) => span)
  ), [
    [11, 4, 6, 8],
    [11, 2, 6, 10],
  ]);
});

test('Material data retains full names and only verified investigation ranges', () => {
  const expectedRanges = new Map([
    ['7:흉피', [91, 140]], ['8:흉피', [111, 140]],
    ['7:흉깨끗한피', [141, 200]], ['8:흉깨끗한피', [141, 200]],
    ['7:흉농혈', [201, null]], ['8:흉농혈', [201, null]],
  ]);
  for (const { exLevel, cells } of rows) {
    for (const { materials } of cells) {
      for (const { name, minLevel, maxLevel } of materials) {
        assert.deepEqual([minLevel, maxLevel], expectedRanges.get(`${exLevel}:${name}`) ?? [null, null]);
      }
    }
  }
  assert.equal(getMaterial(2, '깨끗한피').fullName, '괴이화한 깨끗한 피');
  assert.equal(getMaterial(8, '흉깨끗한피').fullName, '괴이화한 흉깨끗한피');
  assert.equal(getMaterial(8, '(용골)').fullName, '파괴의 용골');
});

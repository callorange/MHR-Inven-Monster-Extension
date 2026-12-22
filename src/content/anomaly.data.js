(function () {
  const headers = [
    [1, 1], [11, 2], [31, 2], [51, 2], [71, 2], [91, 1], [101, 1], [111, 1],
    [131, 1], [141, 2], [161, 2], [181, 2], [201, 2], [221, 2], [241, 6],
  ].map(([start, span]) => ({ start, span }));

  function material(name, color, minLevel = null, maxLevel = null) {
    const fullName = name.startsWith("(")
      ? `파괴의 ${name.slice(1, -1)}`
      : `괴이화한 ${name === "깨끗한피" ? "깨끗한 피" : name}`;
    return { name, fullName, color, minLevel, maxLevel };
  }

  function cell(span, ...materials) {
    return { span, materials };
  }

  function row(exLevel, cells) {
    const materials = cells.flatMap((cell) => cell.materials);
    // 흉피처럼 서로 다른 등급에서 나오는 소재는 등급별 획득 구간을 구분한다.
    return { id: `EX${exLevel}_${materials[0].name}`, exLevel, cells, materials };
  }

  const rows = [
    row(1, [cell(3, material("뼈", 1)), cell(7, material("견골", 2)), cell(19, material("중골", 3))]),
    row(1, [cell(3, material("가죽", 1)), cell(7, material("가죽+", 2)), cell(19, material("두툼가죽", 3))]),
    row(2, [cell(1), cell(2, material("용골", 1)), cell(7, material("견룡골", 2)), cell(19, material("중용골", 3))]),
    row(2, [cell(1), cell(2, material("피", 1)), cell(7, material("깨끗한피", 2)), cell(19, material("정농혈", 3))]),
    row(3, [cell(2), cell(1, material("비늘", 1)), cell(7, material("비늘+", 2)), cell(19, material("두툼비늘", 3))]),
    row(3, [cell(2), cell(1, material("갑각", 1)), cell(7, material("견갑각", 2)), cell(19, material("중갑각", 3))]),
    row(4, [cell(3), cell(7, material("이빨", 1), material("이빨+", 2)), cell(19, material("중어금니", 3))]),
    row(4, [cell(3), cell(7, material("발톱", 1), material("첨예발톱", 2)), cell(19, material("억센발톱", 3))]),
    row(5, [cell(5), cell(5, material("흉뿔", 4)), cell(5, material("흉첨예뿔", 5)), cell(14, material("흉억센뿔", 6))]),
    row(5, [cell(5), cell(5, material("흉뼈", 4)), cell(5, material("흉견골", 5)), cell(14, material("흉중골", 6))]),
    row(5, [cell(5), cell(5, material("흉비늘", 4)), cell(5, material("흉비늘+", 5)), cell(14, material("흉두툼비늘", 6))]),
    row(6, [cell(7), cell(4, material("흉갑각", 4)), cell(6, material("흉견갑각", 5)), cell(12, material("흉중갑각", 6))]),
    row(6, [cell(7), cell(4, material("흉발톱", 4)), cell(6, material("흉첨예발톱", 5)), cell(12, material("흉억센발톱", 6))]),
    row(7, [cell(9), cell(4, material("흉이빨", 4)), cell(6, material("흉이빨+", 5)), cell(10, material("흉중어금니", 6))]),
    row(7, [
      cell(9), cell(4, material("흉피", 4, 91, 140)),
      cell(6, material("흉깨끗한피", 5, 141, 200)), cell(10, material("흉농혈", 6, 201)),
    ]),
    row(7, [cell(9), cell(4, material("흉익막", 4)), cell(6, material("흉날개", 5)), cell(10, material("흉억센날개", 6))]),
    row(8, [
      cell(11), cell(4, material("(용골)", 4)),
      cell(6, material("(견룡골)", 5)), cell(8, material("(중룡골)", 6)),
    ]),
    row(8, [
      cell(11), cell(2, material("흉피", 4, 111, 140)),
      cell(6, material("흉깨끗한피", 5, 141, 200)), cell(10, material("흉농혈", 6, 201)),
    ]),
    row(9, [cell(12), cell(7, material("(용혈)", 4)), cell(4, material("(정용혈)", 5)), cell(6, material("(농용혈)", 6))]),
  ];

  const groups = new Map(rows.map((row) => [row.id, row]));

  /** 몬스터의 소재 그룹 ID에 해당하는 행을 반환한다. 미등록 ID는 undefined다. */
  function getGroup(id) {
    return groups.get(id);
  }

  function getMaterial(exLevel, name) {
    for (const { exLevel: level, materials } of rows) {
      if (String(level) !== String(exLevel)) {
        continue;
      }
      const match = materials.find((entry) => entry.name === name);
      if (match) {
        return match;
      }
    }
    return undefined;
  }

  const anomalyData = { headers, rows, getGroup, getMaterial };
  globalThis.AnomalyData = anomalyData;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = anomalyData;
  }
})();

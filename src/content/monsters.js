/** 인벤의 data-name을 기준으로 공략 정보와 괴이 소재를 함께 조회한다. */
(function (global) {
  const monsters = global.__MHR_MONSTERS_DATA__ ?? require("./monsters.data.js").monstersData;
  const anomalyData = global.AnomalyData ?? require("./anomaly.data.js");
  const byName = new Map();
  const defaultMonster = {
    name: "",
    level: 0,
    materials: [],
    anti: [],
    elements: {},
    comment: "",
  };

  for (const { name, anomaly, anti, elements, comment = "" } of monsters) {
    const group = anomalyData.getGroup(anomaly);
    byName.set(name, {
      name,
      level: group?.exLevel ?? 0,
      materials: group?.materials ?? [],
      anti,
      elements,
      comment,
    });
  }

  /** 소형 및 미등록 몬스터는 원본 행의 이름과 종별 검색만 지원한다. */
  function get(name) {
    return byName.get(name) ?? defaultMonster;
  }

  const repository = { get };
  global.MonsterRepository = repository;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = repository;
  }
})(globalThis);

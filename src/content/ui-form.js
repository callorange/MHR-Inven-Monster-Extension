/**
 * 검색창 괴이검색 UI 및 인터랙션 모듈
 * 
 * 인벤 몬스터 검색 폼에 괴이 탐구(Anomaly) 검색 매트릭스, 아코디언 토글,
 * 키보드 접근성(A11y), 및 FilterManager 연동 실시간 필터링/카운트 UI를 주입합니다.
 */
(function () {
  if (typeof common === "undefined" || !common.isReady || !common.form || !common.table.body) {
    return;
  }

  const searchBody = common.form.querySelector("tbody");
  const nameInput = common.form.querySelector("input[name='name']");
  const filterManager = window.FilterManager;
  if (!searchBody || !nameInput || !filterManager) {
    return;
  }

  const anomalyCell = document.createElement("td");
  anomalyCell.id = "anomaly_td";
  anomalyCell.innerHTML = `
<div id="anomaly-container">
  <!-- 상단 컨트롤 및 상태 정보 바 -->
  <div id="anomaly-control-bar">
    <div id="anomaly-status-info">
      <span>필터 상태: <span id="current-filter-name">전체 몬스터</span></span>
      <span role="status">결과: <span id="anomaly-match-count" class="count-badge">0</span>마리</span>
    </div>
    <div id="anomaly-actions">
      <button type="button" id="anomaly-toggle-btn" class="anomaly-btn" aria-expanded="true" aria-controls="anomaly-table-wrapper" title="괴이 매트릭스 접기/펼치기">
        ▲ 접기
      </button>
      <button type="button" id="anomaly-reset-btn" class="anomaly-btn" title="전체 필터 초기화">
        <span>↺</span> 초기화
      </button>
    </div>
  </div>

  <!-- 괴이 매트릭스 반응형 스크롤 래퍼 및 테이블 -->
  <div id="anomaly-table-wrapper" class="anomaly-table-responsive">
    <table id="anomaly-search">
    <thead><tr></tr></thead>
    <tbody></tbody>
    </table>
  </div>
</div>
`;

  const matrix = anomalyCell.querySelector("#anomaly-search");
  const heading = matrix.querySelector("thead tr");
  heading.appendChild(document.createElement("th"));
  for (const header of window.AnomalyData.headers) {
    const th = document.createElement("th");
    th.colSpan = header.span;
    th.scope = "col";
    th.textContent = `${header.start}~`;
    heading.appendChild(th);
  }
  const body = matrix.querySelector("tbody");
  window.AnomalyData.rows.forEach((row, index, rows) => {
    const tr = document.createElement("tr");
    if (index === 0 || rows[index - 1].exLevel !== row.exLevel) {
      const th = document.createElement("th");
      th.rowSpan = rows.filter(item => item.exLevel === row.exLevel).length;
      const button = document.createElement("button");
      button.className = `ex color${row.exLevel < 5 ? 1 : row.exLevel < 7 ? 4 : row.exLevel < 9 ? 5 : 6}`;
      button.type = "button";
      button.dataset.level = String(row.exLevel);
      button.textContent = `EX${row.exLevel}`;
      th.appendChild(button);
      tr.appendChild(th);
    }
    for (const cell of row.cells) {
      const td = document.createElement("td");
      td.colSpan = cell.span;
      if (!cell.materials.length) {
        td.className = "border0";
      }
      cell.materials.forEach((material, i) => {
        if (i) {
          td.appendChild(document.createTextNode(" / "));
        }
        const button = document.createElement("button");
        button.className = `item color${material.color}`;
        button.dataset.level = String(row.exLevel);
        button.type = "button";
        button.textContent = material.name;
        button.setAttribute("aria-label", `${material.name} (EX${row.exLevel})`);
        td.appendChild(button);
      });
      tr.appendChild(td);
    }
    body.appendChild(tr);
  });

  const title = document.createElement("th");
  title.textContent = "괴이탐구";
  const matrixRow = searchBody.insertRow();
  matrixRow.id = "anomaly_tr";
  matrixRow.append(title, anomalyCell);

  const nameTools = document.createElement("div");
  nameTools.id = "mhr-name-tools";
  nameTools.innerHTML = `
    <span class="mhr-input-wrap">
      <button type="button" id="mhr-clear-name" aria-label="이름 검색어 지우기" hidden>×</button>
    </span>
    <div id="search-syntax-tip">
      <span class="tip-title">검색 팁</span>
      <span><b class="tip-syntax-or">A/B</b> 다중검색</span>
      <span><b class="tip-syntax-normal">!</b> 일반종</span>
      <span><b class="tip-syntax-variant">@</b> 희소/아종</span>
      <span><b class="tip-syntax-apex">#</b> 주인</span>
    </div>`;
  nameInput.before(nameTools);
  nameTools.querySelector(".mhr-input-wrap").prepend(nameInput);
  nameInput.placeholder = "예: 가란/디아, 레이아!, 레이아@, 레이아#";
  nameInput.setAttribute("aria-describedby", "search-syntax-tip");

  const container = anomalyCell.querySelector("#anomaly-container");
  const toggle = container.querySelector("#anomaly-toggle-btn");
  const tags = container.querySelector("#current-filter-name");
  const count = container.querySelector("#anomaly-match-count");
  const types = Array.from(common.form.querySelectorAll(".monster_filter .type a[data-code]"));
  const choices = matrix.querySelectorAll("button");

  // 결과 수를 계산하는 tbody와 분리해 빈 상태가 검색 대상에 포함되지 않도록 한다.
  const emptyRow = common.table.all.createTFoot().insertRow();
  emptyRow.hidden = true;
  emptyRow.dataset.mhrEmpty = "";
  const emptyCell = emptyRow.insertCell();
  emptyCell.colSpan = 8;
  const message = document.createElement("span");
  const reset = document.createElement("button");
  reset.type = "button";
  reset.className = "anomaly-btn";
  reset.textContent = "필터 초기화";
  emptyCell.append(message, reset);

  function resetAll() {
    filterManager.resetAll().apply();
    nameInput.focus();
  }

  reset.addEventListener("click", resetAll);
  container.querySelector("#anomaly-reset-btn").addEventListener("click", resetAll);
  toggle.addEventListener("click", () => {
    const collapsed = container.classList.toggle("collapsed");
    toggle.setAttribute("aria-expanded", String(!collapsed));
    toggle.textContent = collapsed ? "▼ 펼치기" : "▲ 접기";
  });

  matrix.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) {
      return;
    }
    if (button.classList.contains("ex")) {
      filterManager.setExLevel(button.dataset.level);
    } else {
      filterManager.setExMaterial(button.textContent, button.dataset.level);
    }
    filterManager.apply();
  });

  filterManager.subscribe((state) => {
    for (const button of choices) {
      const sameLevel = state.exLevel === button.dataset.level;
      const pressed = button.classList.contains("ex")
        ? sameLevel
        : state.exMaterial === button.textContent && (!state.exLevel || sameLevel);
      button.classList.toggle("active", pressed);
      button.setAttribute("aria-pressed", String(pressed));
    }

    const type = types.find(link => link.dataset.code === state.typeCode);
    const chips = [
      [type?.textContent.trim(), () => filterManager.setTypeCode(null)],
      [state.rawKeyword, () => filterManager.setKeyword("")],
      [state.exLevel && `EX${state.exLevel}`, () => filterManager.setExLevel(null)],
      [state.exMaterial, () => filterManager.setExMaterial(null)],
    ].filter(([label]) => label);

    tags.replaceChildren();
    for (const [label, clear] of chips) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "filter-tag tag-ex";
      chip.textContent = `${label} ×`;
      chip.setAttribute("aria-label", `${label} 필터 제거`);
      chip.addEventListener("click", () => {
        clear();
        filterManager.apply();
        (tags.querySelector("button") || nameInput).focus();
      });
      tags.appendChild(chip);
    }
    if (!chips.length) {
      tags.textContent = "전체 몬스터";
    }
    count.textContent = String(state.visibleCount);
    emptyRow.hidden = state.visibleCount !== 0;
    if (!emptyRow.hidden) {
      message.textContent = `검색 결과가 없습니다. ${chips.map(([label]) => label).join(" · ")}`;
    }
  });
})();

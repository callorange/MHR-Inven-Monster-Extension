/**
 * 몬스터 테이블 UI 확장 모듈
 * 
 * 1. 몬스터 사진 좌상단에 Ex 레벨 플로팅 뱃지 부착 (.anomaly-floating-badge)
 * 2. 몬스터 이름 하단에 단계별 괴이 소재 화살표 흐름 및 팁 코멘트 렌더링 (.anomaly-material-flow, .monster-tip-badge)
 * 3. 인벤 기존 '유효속성' 컬럼에 속통룡주/약특 이모지(🌠, ⭐, ⚠️) 우측 정렬 (.attr-column, .attr-row)
 * 4. '특효' 컬럼에 순수 물리 특효주(파공/파룡/파류/파수) 유효 항목 렌더링 (.anti-cell, .anti-column, .mhr-anti-tag)
 * 5. 테이블 상단 특효/속성 가이드 설명 바 주입 (#monster-table-guide)
 */

(function () {
  // DOM 준비 상태 및 Null Safety 검증
  if (
    typeof common === "undefined" ||
    !common.isReady ||
    !common.table.all ||
    !common.table.head ||
    !common.table.body
  ) {
    return;
  }

  // 1. 몬스터 테이블 레이아웃 최적화
  if (common.table.colgroup) {
    common.table.colgroup.innerHTML = `<col width="10%"><col width="*"><col width="6%"><col width="16%"><col width="12%"><col width="11%"><col width="8%"><col width="7%">`;
  }

  const decorations = [
    { key: "antiAerial", name: "파공룡주", group: "비행", target: "비행 몬스터" },
    { key: "antiDragon", name: "파룡룡주", group: "용족", target: "조룡종·비룡종·수룡종·해룡종·어룡종·아룡종" },
    { key: "antiAquatic", name: "파류룡주", group: "수서", target: "수서계 몬스터" },
    { key: "antiFranged", name: "파수룡주", group: "아수", target: "아수종 몬스터" },
  ];

  function createAntiTag({ key, name }) {
    const tag = document.createElement("span");
    tag.className = "mhr-anti-tag";
    tag.dataset.decoration = key;
    tag.textContent = name.slice(0, 2);
    return tag;
  }

  // 2. 몬스터 테이블 상단 특효/속성 가이드 설명 바 주입
  if (!document.getElementById("monster-table-guide")) {
    const guideBox = document.createElement("div");
    guideBox.id = "monster-table-guide";
    guideBox.innerHTML = `
      <div class="guide-content">
        <div class="guide-section-group">
          <div>
            <strong class="guide-section-title">[유효속성]</strong> 
            <span>🌠 속통룡주(25+)</span> &nbsp;
            <span>⭐ 약특속성(20+)</span> &nbsp;
            <span class="guide-muted">⚠️ 비추천</span>
          </div>
          <div class="guide-divider">
            <strong class="guide-section-title">[물리 특효]</strong>
          </div>
        </div>
      </div>
    `;
    const legend = guideBox.querySelector(".guide-divider");
    for (const decoration of decorations) {
      const entry = document.createElement("span");
      const tag = createAntiTag(decoration);
      tag.tabIndex = 0;
      bindDecorationTooltip(tag, decoration);
      entry.append(tag, `(${decoration.group})`);
      legend.append(entry);
    }
    common.table.all.insertAdjacentElement("beforebegin", guideBox);
  }

  // 3. 몬스터 테이블 thead 확장 ('특효' 헤더)
  const theadTr = common.table.head.querySelector("tr");
  if (theadTr && !theadTr.querySelector("th.anti-header")) {
    const anti_th = document.createElement("th");
    anti_th.className = "anti-header";
    anti_th.innerText = "특효";
    theadTr.append(anti_th);
  }

  // 4. 몬스터 테이블 tbody 확장
  /**
   * 속통룡주 관련 정보에 따라 이모지 리턴
   * @param {Number|String} value 
   * @return {String}
   */
  function starEmoji2(value) {
    let result = "";
    switch (String(value).trim()) {
      case "1":
        result = "⚠️";
        break;
      case "2":
        result = "⭐";
        break;
      case "3":
        result = "🌠";
        break;
    }
    return result;
  }

  const rows = common.table.body.querySelectorAll("tr");

  const tooltip = document.createElement("div");
  tooltip.id = "mhr-decoration-tip";
  tooltip.setAttribute("role", "tooltip");
  tooltip.hidden = true;
  document.body.appendChild(tooltip);

  let activeTrigger = null;

  function hideTooltip() {
    activeTrigger?.removeAttribute("aria-describedby");
    activeTrigger = null;
    tooltip.hidden = true;
  }

  function bindDecorationTooltip(trigger, { name, target }) {
    const description = document.createElement("small");
    description.textContent = `적용 대상 · ${target}`;
    const show = () => {
      hideTooltip();
      tooltip.replaceChildren(name, description);
      activeTrigger = trigger;
      tooltip.hidden = false;
      trigger.setAttribute("aria-describedby", tooltip.id);
      positionTooltip();
    };
    const hide = () => {
      if (activeTrigger === trigger) {
        hideTooltip();
      }
    };
    trigger.addEventListener("mouseenter", show);
    trigger.addEventListener("focus", show);
    trigger.addEventListener("mouseleave", hide);
    trigger.addEventListener("blur", hide);
  }

  function positionTooltip() {
    if (!activeTrigger) {
      return;
    }
    const rect = activeTrigger.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) {
      hideTooltip();
      return;
    }
    const left = rect.left + (rect.width - tooltip.offsetWidth) / 2;
    const below = rect.bottom + 6;
    const top = below + tooltip.offsetHeight <= window.innerHeight - 6
      ? below
      : rect.top - tooltip.offsetHeight - 6;
    tooltip.style.left = `${Math.max(6, Math.min(left, window.innerWidth - tooltip.offsetWidth - 6))}px`;
    tooltip.style.top = `${Math.max(6, top)}px`;
  }

  window.addEventListener("scroll", positionTooltip, { passive: true });
  window.addEventListener("resize", positionTooltip);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      hideTooltip();
    }
  });
  window.FilterManager.subscribe(hideTooltip);

  function focusResults() {
    common.table.head.tabIndex = -1;
    common.table.head.focus({ preventScroll: true });
    common.table.head.scrollIntoView({ block: "start" });
  }

  for (const element of rows) {
    let el_data = element.dataset || {};
    let el_name = element.querySelector("td.name");

    // --- A. 괴이화 레벨: 몬스터 사진 좌상단 플로팅 뱃지 부착 ---
    let ex_level = Number(el_data.anomalyLevel);
    if (ex_level > 0) {
      let el_icon = element.querySelector("td.icon") || element.querySelector("td:first-child");
      if (el_icon) {
        let badgeClass = "badge-ex1-4";
        if (ex_level === 5 || ex_level === 6) {
          badgeClass = "badge-ex5-6";
        } else if (ex_level === 7 || ex_level === 8) {
          badgeClass = "badge-ex7-8";
        } else if (ex_level >= 9) {
          badgeClass = "badge-ex9";
        }

        let floatingBadge = document.createElement("button");
        floatingBadge.type = "button";
        floatingBadge.setAttribute("aria-label", `EX${ex_level} 몬스터만 보기`);
        floatingBadge.addEventListener("click", () => {
          window.FilterManager.showOnlyLevel(ex_level);
          focusResults();
        });
        floatingBadge.className = `anomaly-floating-badge ${badgeClass}`;
        floatingBadge.innerText = `Ex ${ex_level}`;

        el_icon.classList.add("anomaly-icon-wrapper");
        el_icon.appendChild(floatingBadge);
      }
    }

    // --- B. 몬스터 이름 하단: 단계별 괴이 소재 화살표 흐름 ---
    if (el_data.anomalyAfflicted && el_name) {
      let items = el_data.anomalyAfflicted.split("/").map(s => s.trim()).filter(Boolean);
      let flowDiv = document.createElement("div");
      flowDiv.className = "anomaly-material-flow";
      items.forEach((val, idx) => {
        if (idx) {
          const arrow = document.createElement("span");
          arrow.className = "flow-arrow";
          arrow.textContent = "➔";
          flowDiv.appendChild(arrow);
        }
        const button = document.createElement("button");
        button.type = "button";
        const material = window.AnomalyData.getMaterial(ex_level, val);
        button.textContent = val;
        button.className = "material-link";
        if (material) {
          button.classList.add(`color${material.color}`);
          button.setAttribute("aria-label", `${material.name} 소재를 주는 몬스터 보기`);
        }
        button.addEventListener("click", () => {
          window.FilterManager.showOnlyMaterial(val);
          focusResults();
        });
        flowDiv.appendChild(button);
      });
      el_name.appendChild(flowDiv);
    }

    // --- C. 몬스터 주요 팁 코멘트 추가 ---
    if (el_data.comment && el_name) {
      let formattedComment = el_data.comment
        .replaceAll("->", " ➔ ")
        .replaceAll("&gt;", " ➔ ");
      
      let tipContainer = document.createElement("div");
      tipContainer.className = "monster-tip-container";
      tipContainer.innerHTML = `
        <span class="monster-tip-badge">
          <span>💡</span><span>${formattedComment}</span>
        </span>
      `;
      el_name.appendChild(tipContainer);
    }

    // --- D. 인벤 기존 '유효속성' 컬럼(5번째 td)에 속통/약특 이모지 우측 정렬 병합 ---
    let allTds = element.querySelectorAll("td");
    let el_attr_td = allTds[4]; // 인벤 유효속성 컬럼 (0:아이콘, 1:이름, 2:종별, 3:약점, 4:유효속성)
    if (el_attr_td && el_data.element) {
      let elements = el_data.element.split(",").map(e => e.trim());
      let elembanes = el_data.elembane ? el_data.elembane.split(",").map(e => e.trim()) : [];

      let attrEmojiMap = {};
      elements.forEach((elem, idx) => {
        let emoji = starEmoji2(elembanes[idx] || "");
        if (emoji) {
          attrEmojiMap[elem] = emoji;
        }
      });

      // 인벤 유효속성 td의 각 라인을 <br>로 분리하여 Flex row로 재구성
      let rawLines = el_attr_td.innerHTML.split(/<br\s*\/?>/i).filter(l => l.trim().length > 0);
      if (rawLines.length > 0) {
        let formattedLines = rawLines.map(line => {
          let matchedAttr = ['화', '수', '뇌', '빙', '용'].find(a => line.includes(`${a}:`));
          let emoji = matchedAttr && attrEmojiMap[matchedAttr] ? attrEmojiMap[matchedAttr] : "";
          
          return `
            <div class="attr-row">
              <span class="attr-label">${line.trim()}</span>
              <span class="attr-emoji">${emoji}</span>
            </div>
          `;
        });
        el_attr_td.innerHTML = `<div class="attr-column">${formattedLines.join('')}</div>`;
      }
    }

    // --- E. 해당 몬스터에 유효한 물리 특효주만 표시 ---
    const cell = document.createElement("td");
    cell.className = "anti-cell";
    const applicable = el_data.antiSmall === "true"
      ? []
      : decorations.filter(({ key }) => el_data[key] === "true");
    if (applicable.length) {
      const column = document.createElement("div");
      column.className = "anti-column";
      column.append(...applicable.map(createAntiTag));
      cell.append(column);
    } else {
      cell.innerHTML = '<span class="anti-none">—</span>';
    }
    element.append(cell);
  }
})();

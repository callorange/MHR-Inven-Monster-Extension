/**
 * 몬스터 검색 확장 및 FilterManager 연동 모듈
 * 
 * 인벤 검색 폼의 이름 검색과 몬스터 종류 선택을 FilterManager와 연동합니다.
 */
(function (global) {
  function initSearch(options = {}) {
    const commonObj =
      options.common || (typeof common !== "undefined" ? common : null);
    if (!commonObj?.isReady || !commonObj.form || !commonObj.table?.body) {
      return null;
    }

    const { form, table } = commonObj;
    const nameInput = form.querySelector("input[name='name']");
    if (!nameInput) {
      return null;
    }

    let filterManager =
      options.filterManager ||
      (typeof window !== "undefined" && window.FilterManager) ||
      (typeof globalThis !== "undefined" && globalThis.FilterManager) ||
      null;

    if (!filterManager && typeof require !== "undefined") {
      try {
        const fmModule = require("./filter-state.js");
        filterManager =
          fmModule.defaultFilterManager ||
          fmModule.FilterManager ||
          fmModule;
      } catch (_) {
        // ignore
      }
    }
    if (!filterManager) {
      return null;
    }

    const typeLinkSelector = ".monster_filter .type a[data-code]";
    const typeLinks = Array.from(form.querySelectorAll(typeLinkSelector));
    const clearNameButton = form.querySelector("#mhr-clear-name");
    let isComposing = false;

    function syncUI(state) {
      if (!isComposing && nameInput.value !== state.rawKeyword) {
        nameInput.value = state.rawKeyword;
      }
      if (clearNameButton) {
        clearNameButton.hidden = nameInput.value.length === 0;
      }
      for (const link of typeLinks) {
        const isActive = link.dataset.code === (state.typeCode ?? "all");
        link.classList.toggle("act", isActive);
        if (isActive) {
          link.setAttribute("aria-current", "true");
        } else {
          link.removeAttribute("aria-current");
        }
      }
    }

    function applyFilters() {
      filterManager.apply(table.body.querySelectorAll("tr"));
    }

    function readKeyword() {
      return nameInput.value.trim() ? nameInput.value : "";
    }

    function handleInput(event) {
      if (isComposing || event?.isComposing) {
        return;
      }
      const keyword = readKeyword();
      const state = filterManager.getState();
      if (keyword !== state.rawKeyword) {
        filterManager.setKeyword(keyword);
        applyFilters();
      } else {
        syncUI(state);
      }
    }

    function handleCompositionStart() {
      isComposing = true;
    }

    function handleCompositionEnd() {
      isComposing = false;
      handleInput();
    }

    function handleSubmit(event) {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (isComposing) {
        return;
      }
      handleInput();
      form.scrollIntoView?.({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });
    }

    function handleClick(event) {
      const typeLink = event.target.closest?.(typeLinkSelector);
      if (typeLinks.includes(typeLink)) {
        event.preventDefault();
        event.stopImmediatePropagation();
        filterManager.setTypeCode(typeLink.dataset.code);
        applyFilters();
      } else if (clearNameButton?.contains(event.target)) {
        event.preventDefault();
        event.stopImmediatePropagation();
        nameInput.value = "";
        nameInput.focus();
        handleInput();
      }
    }

    // 인벤의 직접 이벤트 핸들러가 같은 행을 다시 표시하기 전에 처리합니다.
    form.addEventListener("submit", handleSubmit, true);
    form.addEventListener("click", handleClick, true);
    nameInput.addEventListener("input", handleInput);
    nameInput.addEventListener("compositionstart", handleCompositionStart);
    nameInput.addEventListener("compositionend", handleCompositionEnd);

    const unsubscribe = filterManager.subscribe(syncUI);
    const initialTypeLink = typeLinks.find((link) => link.classList.contains("act"));
    filterManager.setTypeCode(initialTypeLink?.dataset.code).setKeyword(readKeyword());
    applyFilters();

    return {
      handleSubmit,
      handleInput,
      cleanup: () => {
        unsubscribe();
        form.removeEventListener("submit", handleSubmit, true);
        form.removeEventListener("click", handleClick, true);
        nameInput.removeEventListener("input", handleInput);
        nameInput.removeEventListener("compositionstart", handleCompositionStart);
        nameInput.removeEventListener("compositionend", handleCompositionEnd);
      },
    };
  }

  // 자동 초기화 실행
  const searchController = initSearch();

  // Node.js CommonJS & ESM interop
  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      initSearch,
      searchController,
    };
    module.exports.default = initSearch;
  }

  // Browser Global
  if (typeof window !== "undefined") {
    window.SearchController = searchController;
    window.initSearch = initSearch;
  } else if (typeof globalThis !== "undefined") {
    globalThis.SearchController = searchController;
    globalThis.initSearch = initSearch;
  }
})(typeof globalThis !== "undefined" ? globalThis : this);

// 스크립트 실행 완료 메시지 전송 (확장 컨텍스트 언로드/리로드 대비 try-catch)
try {
  if (typeof chrome !== "undefined" && chrome?.runtime?.sendMessage) {
    chrome.runtime.sendMessage({ msg: "script-complete" }, () => {
      if (chrome.runtime?.lastError) {
        // 백그라운드 리스너 부재 또는 컨텍스트 무효화 무시
      }
    });
  }
} catch (_) {
  // 브라우저 확장 컨텍스트 언로드/리로드 상황 안전 방어
}

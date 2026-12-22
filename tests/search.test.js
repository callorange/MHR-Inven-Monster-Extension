import test from 'node:test';
import assert from 'node:assert/strict';
import { FilterManager } from '../src/content/filter-state.js';
import { initSearch } from '../src/content/search.js';

test('initSearch handles absent DOM safely', () => {
  assert.strictEqual(typeof initSearch, 'function');
  const result = initSearch({ common: null });
  assert.strictEqual(result, null);

  const resultNotReady = initSearch({
    common: {
      isReady: false,
      form: null,
    },
  });
  assert.strictEqual(resultNotReady, null);
});

test('initSearch handles form without name input safely', () => {
  const mockForm = {
    querySelector: () => null,
    addEventListener: () => {},
  };
  const result = initSearch({
    common: {
      isReady: true,
      form: mockForm,
      table: { body: {} },
    },
  });
  assert.strictEqual(result, null);
});

test('initSearch integrates form submit and input events with FilterManager', () => {
  const fm = new FilterManager();
  const stateChanges = [];
  fm.subscribe(state => stateChanges.push(state));

  let scrolled = false;
  let focused = false;
  const mockInput = {
    value: '가란/디아, 레이아!',
    events: {},
    focus() {
      focused = true;
    },
    addEventListener(event, fn) {
      this.events[event] = fn;
    },
    removeEventListener(event, fn) {
      delete this.events[event];
    },
  };

  function typeLink(code, active = false) {
    return {
      dataset: { code },
      attributes: {},
      classList: {
        contains: () => active,
        toggle(name, value) {
          assert.equal(name, 'act');
          active = value;
        },
      },
      closest(selector) {
        assert.equal(selector, '.monster_filter .type a[data-code]');
        return this;
      },
      setAttribute(name, value) {
        this.attributes[name] = value;
      },
      removeAttribute(name) {
        delete this.attributes[name];
      },
    };
  }

  const allLink = typeLink('all');
  const wyvernLink = typeLink('wyvern', true);
  const otherLink = typeLink('other');
  const clearButton = {
    contains(target) {
      return target === this;
    },
  };

  const mockForm = {
    events: {},
    querySelector(sel) {
      if (sel === "input[name='name']") return mockInput;
      if (sel === '#mhr-clear-name') return clearButton;
      return null;
    },
    querySelectorAll(sel) {
      assert.equal(sel, '.monster_filter .type a[data-code]');
      return [allLink, wyvernLink, otherLink];
    },
    addEventListener(event, fn, capture) {
      assert.equal(capture, true);
      this.events[event] = fn;
    },
    removeEventListener(event, fn, capture) {
      assert.equal(capture, true);
      assert.equal(fn, this.events[event]);
      delete this.events[event];
    },
    scrollIntoView(options) {
      scrolled = true;
      assert.strictEqual(options.behavior, 'smooth');
      assert.strictEqual(options.block, 'nearest');
      assert.strictEqual(options.inline, 'center');
    },
  };

  const mockRows = [
    { dataset: { name: '가란고르무', type: 'other', anomalyLevel: '1', anomalyAfflicted: '뼈' }, style: { display: '' } },
    { dataset: { name: '디아블로스', type: 'wyvern', anomalyLevel: '4', anomalyAfflicted: '견갑각' }, style: { display: '' } },
    { dataset: { name: '리오레이아', type: 'wyvern', anomalyLevel: '2', anomalyAfflicted: '가죽' }, style: { display: '' } },
    { dataset: { name: '주인 리오레이아', type: 'wyvern', anomalyLevel: '0', anomalyAfflicted: '' }, style: { display: '' } },
    { dataset: { name: '푸케푸케', type: 'other', anomalyLevel: '1', anomalyAfflicted: '가죽' }, style: { display: '' } },
  ];

  function dispatchFormEvent(type, target, originalHandler) {
    let prevented = false;
    let stopped = false;
    mockForm.events[type]({
      target,
      preventDefault() {
        prevented = true;
      },
      stopImmediatePropagation() {
        stopped = true;
      },
    });
    if (!stopped) {
      originalHandler?.();
    }
    return { prevented, stopped };
  }

  function visibleNames() {
    return mockRows.filter(row => row.style.display === 'table-row').map(row => row.dataset.name);
  }

  const mockCommon = {
    isReady: true,
    form: mockForm,
    table: {
      body: {
        querySelectorAll(sel) {
          if (sel === 'tr') return mockRows;
          return [];
        },
      },
    },
  };

  const controller = initSearch({
    common: mockCommon,
    filterManager: fm,
  });

  assert.ok(controller, 'controller should be initialized');
  assert.strictEqual(typeof controller.handleSubmit, 'function');
  assert.strictEqual(typeof controller.handleInput, 'function');
  assert.strictEqual(typeof controller.cleanup, 'function');

  assert.equal(fm.getState().typeCode, 'wyvern');
  assert.equal(wyvernLink.attributes['aria-current'], 'true');
  assert.deepEqual(visibleNames(), ['디아블로스', '리오레이아']);
  assert.equal(stateChanges.length, 1);
  assert.equal(clearButton.hidden, false);

  const originalHandler = () => assert.fail('Inven handler ran before unified filters');
  assert.deepEqual(dispatchFormEvent('submit', mockForm, originalHandler), { prevented: true, stopped: true });
  assert.strictEqual(scrolled, true, 'scrollIntoView should be called');
  assert.equal(stateChanges.length, 1, 'submitting an applied keyword must not apply it again');

  assert.deepEqual(dispatchFormEvent('click', otherLink, originalHandler), { prevented: true, stopped: true });
  assert.deepEqual(visibleNames(), ['가란고르무']);
  assert.equal(otherLink.attributes['aria-current'], 'true');
  assert.equal(wyvernLink.attributes['aria-current'], undefined);

  let foreignLinkClicked = false;
  assert.deepEqual(dispatchFormEvent('click', {}, () => { foreignLinkClicked = true; }), { prevented: false, stopped: false });
  assert.equal(foreignLinkClicked, true);

  mockInput.events.compositionstart();
  mockInput.value = '푸';
  mockInput.events.input({ isComposing: true });
  assert.equal(fm.getState().rawKeyword, '가란/디아, 레이아!');
  fm.setExLevel(1).apply(mockRows);
  assert.equal(mockInput.value, '푸');
  const beforeCompositionEnd = stateChanges.length;
  assert.deepEqual(dispatchFormEvent('submit', mockForm, originalHandler), { prevented: true, stopped: true });
  assert.equal(stateChanges.length, beforeCompositionEnd);
  mockInput.value = '푸케';
  mockInput.events.compositionend();
  mockInput.events.input();
  assert.equal(stateChanges.length, beforeCompositionEnd + 1);
  assert.deepEqual(visibleNames(), ['푸케푸케']);

  mockInput.value = '고샤';
  mockInput.events.input();
  assert.equal(fm.getState().rawKeyword, '고샤');
  assert.deepEqual(visibleNames(), []);

  assert.deepEqual(dispatchFormEvent('click', clearButton), { prevented: true, stopped: true });
  assert.equal(fm.getState().rawKeyword, '');
  assert.equal(fm.getState().exLevel, '1');
  assert.equal(fm.getState().typeCode, 'other');
  assert.equal(clearButton.hidden, true);
  assert.equal(focused, true);
  assert.deepEqual(visibleNames(), ['가란고르무', '푸케푸케']);

  mockInput.value = '   ';
  mockInput.events.input();
  assert.equal(mockInput.value, '');

  fm.resetAll().apply(mockRows);
  assert.equal(allLink.classList.contains('act'), true);
  assert.equal(allLink.attributes['aria-current'], 'true');
  assert.equal(otherLink.classList.contains('act'), false);
  assert.equal(visibleNames().length, mockRows.length);

  fm.setTypeCode('wyvern').setKeyword('레이아').apply(mockRows);
  assert.equal(mockInput.value, '레이아');
  assert.equal(clearButton.hidden, false);
  fm.showOnlyMaterial('가죽');
  assert.equal(mockInput.value, '');
  assert.equal(allLink.attributes['aria-current'], 'true');

  controller.cleanup();
  assert.deepEqual(mockForm.events, {});
  assert.deepEqual(mockInput.events, {});
  fm.setTypeCode('wyvern').setKeyword('디아').apply(mockRows);
  assert.equal(mockInput.value, '');
  assert.equal(allLink.attributes['aria-current'], 'true');
});

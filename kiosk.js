/* 모의 키오스크 - 브라우저 단독 모드 (교육 1단계)
 *
 * scenario.js(window.SCENARIO)의 _rules를 그대로 따라 판정한다.
 *
 * [일반 화면] steps를 배열 순서대로 진행한다.
 *   - 정답: 누른 버튼의 cls가 stepAccept에 있고, acceptLabel이 있으면 label도 같아야 한다.
 *   - 정답이면 같은 화면의 다음 step, 마지막 step이면 next 화면으로 간다.
 *   - 오답이면 step과 화면은 그대로 두고 wrong[cls] (없으면 wrong.default)를 보여 준다.
 *
 * [when 화면] tab(메뉴 종류)이나 counter(수량)가 있는 화면.
 *   - 화면의 현재 상태에 맞는 when을 가진 step이 현재 step이다. 버튼이 눌릴 때마다 다시 고른다.
 *   - tab·counter 버튼은 정답·오답과 상관없이 화면 상태를 실제로 바꾼다.
 *   - 강조는 항상 다시 고른 step의 버튼으로 옮긴다(오답이면 지금 해야 할 버튼이 강조된다).
 *
 * [공통]
 *   - 오답이 hintAfterWrongCount회 이상이면 wrong 문구 뒤에 hint를 붙인다.
 *   - globalButtons(btn_back, btn_home)는 오답으로 세지 않는다.
 *   - final 화면에 도착하면 messages.done을 보여 주고, 화면을 누르면 시작 화면으로 돌아간다.
 *     자동 복귀는 없다(11/16 팀장 지시: 터치로만 넘어간다).
 *   - 무입력 재안내: idleSeconds 동안 입력이 없으면 현재 step의 retry, 그 뒤로는 idleSeconds마다 hint.
 *     버튼을 누르거나 화면이 바뀌면 다시 잰다. final 화면에서는 재지 않는다.
 *
 * [앱 브리지] 앱 WebView 안에서 열리면 window.Android.onEvent(JSON 글자)로 아래 이벤트를 보낸다.
 *   브라우저에서만 열면 Android가 없으므로 아무것도 보내지 않고 지금과 똑같이 동작한다.
 *   - speak         { type, text, kind: "guide" | "feedback" | "idle" }  앱이 음성으로 읽을 문장
 *                   kind가 idle(무입력 재안내)이면 idle: "retry" | "hint", screen도 붙는다
 *   - press         { type, screen, cls, label, tab, qty, result }  버튼이 눌림. tab·qty는 누른 뒤의 값,
 *                   그 화면에 메뉴 종류·수량이 없으면 null. result: correct | wrong | global | ignored
 *   - screen        { type, screen, from }                          화면이 바뀜
 *   - returnToStart { type, reason: "touch" }                       완료 화면에서 시작 화면으로 돌아감
 *   모든 이벤트에 time(ms)이 붙는다. 한 번 누를 때 순서는 press → (returnToStart) → screen → speak.
 *   앱 → 웹 방향은 window.kiosk의 함수(highlight, showGuide, showFeedback, reset, getState)를 부른다.
 *
 * [추가 메뉴] (11/20) 단품을 고르면 수량 화면에 사이드·음료 칸이 보인다.
 *   칸의 메뉴들은 data-cls="btn_option"이라 다른 버튼처럼 판정한다. 이 과제(불고기버거 2개)에서는
 *   stepAccept에 없으므로 누르면 오답 안내(wrong.btn_option)가 나오고 선택되지 않는다.
 *   '선택 안 함'은 data-cls가 없어 판정하지 않는다.
 *   나중에 추가 메뉴가 정답인 과제를 만들면(stepAccept에 btn_option) 정답일 때 실제로 선택되고,
 *   합계·총 주문 내역·결제 화면에 더해진다. 수량 화면에 다시 들어오면 '선택 안 함'으로 돌아간다.
 *
 * [현장 연습용 모드] (12/05, 11/30 팀장 요청) 주소 뒤에 ?mode=assist를 붙이면 목표·판정 없이
 *   실제 키오스크처럼 눌린 대로 움직인다. 휴대폰 카메라로 모니터를 비추며 현장 보조 모드를 시험할 때 쓴다.
 *   안내 띠·강조·오답 문구, 무입력 재안내, 앱 이벤트는 모두 끈다. 시작 탭은 교육 모드와 같다(세트 메뉴).
 *   어떤 메뉴든 수량 화면으로 가고, 담은 메뉴는 총 주문 내역에 쌓이며(같은 메뉴·같은 추가 메뉴면 수량을 더함),
 *   결제 화면에 모두 나온다. 결제 화면의 '취소'는 담은 메뉴를 두고 메뉴 화면으로, 메뉴 화면의 '취소하기'는
 *   담은 메뉴를 모두 비운다. 담은 메뉴가 없으면 '결제하기'는 넘어가지 않는다.
 *
 * [결제수단·카드 결제] (12/18) 결제 화면 → 결제수단 선택(pay_method) → 카드 결제(card) → 주문 완료.
 *   결제수단 버튼은 data-cls="btn_paymethod"(신용카드·간편결제·모바일 쿠폰)이고 신용카드가 정답이다.
 *   카드 결제 화면은 누를 버튼이 없다. JSON의 autoNextSeconds(5초)가 지나면 저절로 next(완료)로 간다.
 *   이때는 press 없이 screen → speak만 나간다. 그 전에 뒤로·처음으로 가면 시간 재기를 멈춘다.
 *   실제 결제는 하지 않는다(카드 번호 등 입력 없음). 현장 연습용 모드도 같은 화면을 지나간다.
 *
 * 아직 넣지 않은 것 (확인필요.md 참고):
 *   브라우저 단독 음성, 연습 기록
 *   현장 보조 모드 전용 항목(assistSkip, assistGuide, screenDetect, notRecognized)은 웹에서 쓰지 않는다.
 */
(function () {
  'use strict';

  var S = window.SCENARIO;
  var FRAME_W = 1080;
  var FRAME_H = 2180; // 안내 띠 260 + 키오스크 1920

  var frame = document.getElementById('frame');
  var kioskEl = document.getElementById('kiosk');
  var guideEl = document.getElementById('guide');
  var guideText = document.getElementById('guide-text');

  var screenById = {};
  S.screens.forEach(function (s) { screenById[s.id] = s; });

  // 현재 상태
  var state = {
    screen: S.start, // 화면 ID
    step: 0,         // 그 화면 steps 배열에서 현재 step의 위치
    wrong: 0,        // 이 step에서 틀린 횟수
    tab: null,       // 열려 있는 메뉴 종류 (tab이 있는 화면)
    qty: 1,          // 수량 (counter가 있는 화면에서 바뀌고, 결제 화면까지 유지)
    cart: [],        // 총 주문 내역 [{base, extras, name, qty, price}]. 수량 화면에서 '담기'가 정답이면 들어가고, 시작 화면에서 비운다
    side: null,      // 수량 화면에서 고른 추가 사이드 이름 (없으면 null)
    drink: null,     // 수량 화면에서 고른 추가 음료 이름 (없으면 null)
    item: null,      // 현장 연습용 모드: 수량 화면에 띄운 메뉴 (교육 모드는 null → 과제 메뉴)
    dine: null       // 현장 연습용 모드: 고른 식사 장소 '매장' 또는 '포장' (교육 모드는 null → 과제 값)
  };

  var assistMode = false; // ?mode=assist (현장 연습용 모드)

  var cartList = document.getElementById('cart-list');
  var cartArrows = document.querySelectorAll('.cart-arrow');


  function has(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  }

  // ── 앱 브리지: 앱 WebView 안이면 Android.onEvent로 보낸다 ──
  var held = null; // 버튼 처리 중에는 이벤트를 모았다가 press 다음에 보낸다

  function send(event) {
    if (assistMode) { return; } // 현장 연습용 모드는 앱 이벤트를 보내지 않는다
    event.time = Date.now();
    if (held) { held.push(event); return; }
    var A = window.Android;
    if (!A || typeof A.onEvent !== 'function') { return; } // 브라우저 단독
    try {
      A.onEvent(JSON.stringify(event));
    } catch (err) {
      if (window.console) { console.warn('Android.onEvent 실패', err); }
    }
  }

  // ── 화면 크기 맞추기 ──
  function fit() {
    var h = assistMode ? 1920 : FRAME_H; // 현장 연습용 모드는 안내 띠가 없다
    var scale = Math.min(window.innerWidth / FRAME_W, window.innerHeight / h);
    var left = (window.innerWidth - FRAME_W * scale) / 2;
    var top = (window.innerHeight - h * scale) / 2;
    frame.style.transform = 'translate(' + left + 'px,' + top + 'px) scale(' + scale + ')';
  }

  // ── 표시 함수 (나중에 앱이 같은 이름으로 부를 수 있게 kiosk 객체에 모아 둔다) ──
  function sectionOf(id) {
    // data-screen에 화면 ID가 여러 개 들어갈 수 있다 (예: "menu menu_cart"는 같은 화면을 함께 쓴다)
    return kioskEl.querySelector('[data-screen~="' + id + '"]');
  }

  var kiosk = {
    // 지금 눌러야 할 버튼 강조. cls와 label을 함께 받는다(메뉴·탭은 cls가 같아 label로 구분).
    highlight: function (target) {
      kiosk.clearHighlight();
      var buttons = sectionOf(state.screen).querySelectorAll('[data-cls="' + target.cls + '"]');
      Array.prototype.forEach.call(buttons, function (b) {
        if (!target.label || b.getAttribute('data-label') === target.label) {
          b.classList.add('hl');
        }
      });
    },
    clearHighlight: function () {
      var on = kioskEl.querySelectorAll('.hl');
      Array.prototype.forEach.call(on, function (b) { b.classList.remove('hl'); });
    },
    // 일반 안내 문구
    showGuide: function (message) {
      guideEl.classList.remove('is-wrong');
      guideText.textContent = message;
      send({ type: 'speak', text: message, kind: 'guide' });
    },
    // 오답 피드백 문구
    showFeedback: function (info) {
      guideEl.classList.add('is-wrong');
      guideText.textContent = info.message;
      send({ type: 'speak', text: info.message, kind: 'feedback' });
    },
    // 처음 상태로 되돌린다
    reset: function () {
      goTo(S.start, '');
    },
    // 확인용: 현재 상태
    getState: function () {
      return { screen: state.screen, step: state.step, wrong: state.wrong, tab: state.tab, qty: state.qty, side: state.side, drink: state.drink, cart: JSON.parse(JSON.stringify(state.cart)) };
    }
  };
  window.kiosk = kiosk;

  // ── 화면 내용 갱신 ──
  function won(n) {
    return n.toLocaleString('ko-KR') + '원';
  }

  function render() {
    var current = sectionOf(state.screen);
    Array.prototype.forEach.call(kioskEl.querySelectorAll('[data-screen]'), function (el) {
      el.hidden = (el !== current);
    });

    // 메뉴 종류: 열려 있는 종류의 버튼과 메뉴 묶음만 표시
    var tabs = kioskEl.querySelectorAll('.tab');
    Array.prototype.forEach.call(tabs, function (t) {
      t.classList.toggle('on', t.getAttribute('data-label') === state.tab);
    });
    var grids = kioskEl.querySelectorAll('[data-tab]');
    Array.prototype.forEach.call(grids, function (g) {
      g.hidden = (g.getAttribute('data-tab') !== state.tab);
    });

    var menu = curMenu();
    var price = menuPrice(menu);
    var extras = chosenExtras();
    var extraPrice = extrasPrice(extras);

    document.getElementById('opt-name').textContent = menu;
    document.getElementById('opt-price').textContent = won(price);
    var photo = menuPhoto(menu);
    if (photo) { document.querySelector('.picked-pic').setAttribute('src', photo); }
    document.getElementById('qty').textContent = String(state.qty);
    document.getElementById('opt-total').textContent = won((price + extraPrice) * state.qty);
    renderAddons();

    if (assistMode) {
      renderPayAssist();
    } else {
      document.getElementById('pay-item').textContent = menu + ' × ' + state.qty;
      document.getElementById('pay-item-price').textContent = won(price * state.qty);
      document.getElementById('pay-extra-line').hidden = !extras.length;
      document.getElementById('pay-extra').textContent = '추가: ' + extras.join(', ') + ' × ' + state.qty;
      document.getElementById('pay-extra-price').textContent = won(extraPrice * state.qty);
      document.getElementById('pay-dine').textContent = S.task.dine;
      document.getElementById('pay-total').textContent = won((price + extraPrice) * state.qty);
    }
    // 결제수단·카드 결제 화면의 금액은 결제 화면의 결제 금액과 같다
    var total = document.getElementById('pay-total').textContent;
    Array.prototype.forEach.call(kioskEl.querySelectorAll('[data-total]'), function (el) { el.textContent = total; });

    renderCart();
  }

  // 수량 화면에 띄울 메뉴: 현장 연습용 모드는 누른 메뉴, 교육 모드는 과제 메뉴
  function curMenu() {
    return state.item || S.task.menu;
  }

  // 메뉴 화면 버튼의 사진 주소 (사진이 없으면 null)
  function menuPhoto(name) {
    var img = kioskEl.querySelector('[data-cls="menu_item"][data-label="' + name + '"] img');
    return img ? img.getAttribute('src') : null;
  }

  // 현장 연습용 모드의 결제 화면: 담은 메뉴를 모두 한 줄씩
  function renderPayAssist() {
    var box = document.getElementById('pay-items');
    var total = 0;
    box.innerHTML = '';
    state.cart.forEach(function (item) {
      total += item.price * item.qty;
      var line = document.createElement('div');
      line.className = 'order-line';
      line.innerHTML = '<span></span><span></span>';
      line.children[0].textContent = item.name + ' × ' + item.qty;
      line.children[1].textContent = won(item.price * item.qty);
      box.appendChild(line);
    });
    box.hidden = false;
    document.getElementById('pay-item-line').hidden = true;
    document.getElementById('pay-extra-line').hidden = true;
    document.getElementById('pay-dine').textContent = state.dine || '-';
    document.getElementById('pay-total').textContent = won(total);
  }

  // ── 총 주문 내역 (메뉴 화면 아래) ──
  function menuPrice(name) {
    var b = kioskEl.querySelector('[data-cls="menu_item"][data-label="' + name + '"]');
    return b ? Number(b.getAttribute('data-price')) : 0;
  }

  // ── 추가 메뉴 (수량 화면의 사이드·음료 칸) ──
  function isSingle(name) {
    var b = kioskEl.querySelector('[data-cls="menu_item"][data-label="' + name + '"]');
    var grid = b ? b.closest('[data-tab]') : null;
    return !!grid && grid.getAttribute('data-tab') === '단품 메뉴';
  }

  function chosenExtras() {
    if (!isSingle(curMenu())) { return []; }
    return [state.side, state.drink].filter(Boolean);
  }

  function extrasPrice(extras) {
    return extras.reduce(function (sum, name) { return sum + menuPrice(name); }, 0);
  }

  // 칸 만들기: 메뉴 화면의 사이드·음료 버튼에서 이름, 사진, 가격을 가져온다 (처음 한 번)
  function buildAddons() {
    var lists = kioskEl.querySelectorAll('[data-addon]');
    Array.prototype.forEach.call(lists, function (list) {
      var group = list.getAttribute('data-addon');
      list.appendChild(addonButton(group, '', null, 0));
      var items = kioskEl.querySelectorAll('[data-tab="' + list.getAttribute('data-from') + '"] [data-cls="menu_item"]');
      Array.prototype.forEach.call(items, function (b) {
        var img = b.querySelector('img');
        list.appendChild(addonButton(group, b.getAttribute('data-label'), img ? img.getAttribute('src') : null, Number(b.getAttribute('data-price'))));
      });
    });
  }

  function addonButton(group, name, src, price) {
    var btn = document.createElement('button');
    btn.className = 'addon-opt';
    btn.setAttribute('data-opt', group);
    if (name) { btn.setAttribute('data-cls', 'btn_option'); } // '선택 안 함'은 판정하지 않는다
    btn.setAttribute('data-label', name);
    var pic;
    if (src) {
      pic = document.createElement('img');
      pic.className = 'addon-pic';
      pic.src = src;
      pic.alt = '';
    } else {
      pic = document.createElement('span');
      pic.className = 'addon-pic addon-none';
      pic.textContent = '\u2715';
    }
    pic.setAttribute('aria-hidden', 'true');
    var nm = document.createElement('span');
    nm.className = 'addon-name';
    nm.textContent = name || '선택 안 함';
    var pr = document.createElement('span');
    pr.className = 'addon-price';
    pr.textContent = name ? '+' + won(price) : '+0원';
    btn.appendChild(pic);
    btn.appendChild(nm);
    btn.appendChild(pr);
    return btn;
  }

  function renderAddons() {
    document.getElementById('addon').hidden = !isSingle(curMenu());
    var opts = kioskEl.querySelectorAll('[data-opt]');
    Array.prototype.forEach.call(opts, function (o) {
      var picked = state[o.getAttribute('data-opt')] || '';
      o.classList.toggle('on', o.getAttribute('data-label') === picked);
    });
  }

  function renderCart() {
    var count = 0;
    var total = 0;
    cartList.innerHTML = '';
    state.cart.forEach(function (item) {
      count += item.qty;
      total += item.price * item.qty;
      var li = document.createElement('li');
      li.className = 'cart-item';
      li.innerHTML = '<span class="cart-name"></span><span class="cart-qty"></span><span class="cart-price"></span>';
      li.children[0].textContent = item.name;
      li.children[1].textContent = item.qty + '개';
      li.children[2].textContent = won(item.price * item.qty);
      cartList.appendChild(li);
    });
    if (!state.cart.length) {
      var empty = document.createElement('li');
      empty.className = 'cart-empty';
      empty.textContent = '아직 담은 메뉴가 없어요';
      cartList.appendChild(empty);
    }
    document.getElementById('cart-count').textContent = String(count);
    document.getElementById('cart-total').textContent = won(total);
    updateCartArrows();
  }

  // 더 내려 볼 것이 없으면 화살표를 흐리게
  function updateCartArrows() {
    var top = cartList.scrollTop;
    var max = cartList.scrollHeight - cartList.clientHeight;
    cartArrows[0].disabled = top <= 0;
    cartArrows[1].disabled = top >= max - 1;
  }

  // 같은 메뉴를 다시 담으면 수량·추가 메뉴를 새 값으로 바꾼다 (결제 화면과 같은 내용을 보여 주기 위해)
  // 추가 메뉴가 있으면 이름 뒤에 괄호로 붙이고, 가격은 1개당 (메뉴 + 추가 메뉴) 값이다
  function addToCart(base, qty) {
    var extras = chosenExtras();
    var item = {
      base: base,
      extras: extras,
      name: extras.length ? base + ' (' + extras.join('·') + ')' : base,
      qty: qty,
      price: menuPrice(base) + extrasPrice(extras)
    };
    for (var i = 0; i < state.cart.length; i++) {
      if (state.cart[i].base === base) {
        state.cart[i] = item;
        return;
      }
    }
    state.cart.push(item);
  }

  // ── step 고르기 ──
  function isWhenScreen(scr) {
    return !!(scr.tab || scr.counter);
  }

  // when 화면에서 현재 상태에 맞는 step의 위치를 찾는다
  function pickStep(scr) {
    var cond;
    if (scr.tab) {
      cond = (state.tab === scr.tab.target) ? 'target' : 'other';
    } else {
      cond = state.qty < scr.counter.target ? 'less' : (state.qty === scr.counter.target ? 'equal' : 'more');
    }
    for (var i = 0; i < scr.steps.length; i++) {
      if (scr.steps[i].when === cond) { return i; }
    }
    return 0;
  }

  function currentStep() {
    return screenById[state.screen].steps[state.step];
  }

  function highlightStep(step) {
    kiosk.highlight({ cls: step.stepAccept[0], label: step.acceptLabel || step.label });
  }

  // 현재 step의 안내를 시작한다. prefix는 앞에 붙일 문구(뒤로, 처음으로 안내 등).
  function startStep(prefix) {
    var step = currentStep();
    state.wrong = 0;
    kiosk.showGuide((prefix ? prefix + ' ' : '') + step.guide);
    highlightStep(step);
  }

  // ── 무입력 재안내 ──
  // idleSeconds 동안 입력이 없으면 현재 step의 retry, 그 뒤로도 없으면 idleSeconds마다 hint.
  // 버튼을 누르거나 화면이 바뀌면 처음부터 다시 잰다. 완료 화면에서는 재지 않는다.
  var idleTimer = null;
  var idleStage = 0; // 0: 아직 재안내 안 함, 1: retry를 읽음(다음부터 hint)

  function stopIdleTimer() {
    if (idleTimer) {
      clearTimeout(idleTimer);
      idleTimer = null;
    }
  }

  function restartIdleTimer() {
    stopIdleTimer();
    idleStage = 0;
    if (assistMode) { return; } // 현장 연습용 모드는 재안내하지 않는다
    if (screenById[state.screen].final) { return; }
    if (screenById[state.screen].autoNextSeconds) { return; } // 저절로 넘어가는 화면(카드 결제)은 재안내하지 않는다
    idleTimer = setTimeout(onIdle, S.idleSeconds * 1000);
  }

  function onIdle() {
    var step = currentStep();
    var which = idleStage === 0 ? 'retry' : 'hint';
    idleStage = 1;
    guideEl.classList.remove('is-wrong');
    guideText.textContent = step[which];
    highlightStep(step);
    send({ type: 'speak', text: step[which], kind: 'idle', idle: which, screen: state.screen });
    idleTimer = setTimeout(onIdle, S.idleSeconds * 1000);
  }

  // ── 저절로 넘어가는 화면 (12/18, 카드 결제) ──
  // JSON 화면에 autoNextSeconds가 있으면 들어온 뒤 그 초가 지나면 then()을 부른다(보통 next 화면으로).
  // 다른 화면으로 옮기면(goTo·assistGo) 먼저 stopAuto()로 멈춘다.
  var autoTimer = null;

  function stopAuto() {
    if (autoTimer) {
      clearTimeout(autoTimer);
      autoTimer = null;
    }
  }

  function startAuto(scr, then) {
    var sec = scr.autoNextSeconds;
    if (!sec) { return; }
    var bar = sectionOf(scr.id).querySelector('.card-bar span');
    if (bar) { // 기다림 막대를 처음부터 다시 채운다
      bar.classList.remove('run');
      void bar.offsetWidth;
      bar.style.animationDuration = sec + 's';
      bar.classList.add('run');
    }
    autoTimer = setTimeout(function () {
      autoTimer = null;
      then();
    }, sec * 1000);
  }

  // 완료 화면에서 시작 화면으로 (앱은 이 이벤트를 받으면 engine.returnToStart()를 부르면 된다)
  function returnToStart(reason) {
    send({ type: 'returnToStart', reason: reason });
    goTo(S.start, '');
  }

  // 화면을 옮긴다. when 화면은 tab과 counter를 start 값으로 되돌린 뒤 맞는 step에서 시작한다.
  function goTo(screenId, prefix) {
    var scr = screenById[screenId];
    var from = state.screen;
    stopAuto();
    state.screen = screenId;
    state.wrong = 0;
    if (screenId === S.start) {
      state.qty = 1;
      state.cart = [];
    }
    if (screenId === S.start || scr.counter) { // 수량 화면에 들어올 때마다 추가 메뉴는 '선택 안 함'부터
      state.side = null;
      state.drink = null;
    }
    if (scr.tab) { state.tab = scr.tab.start; }
    if (scr.counter) { state.qty = scr.counter.start; }
    state.step = isWhenScreen(scr) ? pickStep(scr) : 0;
    render();
    send({ type: 'screen', screen: screenId, from: from });

    if (scr.final) {
      stopIdleTimer();
      kiosk.clearHighlight();
      kiosk.showGuide(S.messages.done);
      return; // 자동 복귀 없음: 화면을 눌러야 시작 화면으로 돌아간다
    }
    startStep(prefix);
    restartIdleTimer();
    // 카드 결제: 버튼 없이 시간이 지나면 다음 화면으로 (press 없이 screen → speak만 나간다)
    startAuto(scr, function () { goTo(scr.next, ''); });
  }

  function indexOfScreen(id) {
    for (var i = 0; i < S.screens.length; i++) {
      if (S.screens[i].id === id) { return i; }
    }
    return -1;
  }

  // 전역 버튼: 뒤로, 처음으로 (오답으로 세지 않는다)
  function runGlobal(action) {
    if (action === 'back') {
      var idx = indexOfScreen(state.screen);
      if (idx <= 0) { return; } // start 화면에서는 무시
      goTo(S.screens[idx - 1].id, S.messages.back);
    } else if (action === 'restart') {
      goTo(S.start, S.messages.restart);
    }
  }

  function isCorrect(step, cls, label) {
    if (step.stepAccept.indexOf(cls) === -1) { return false; }
    if (step.acceptLabel && label !== step.acceptLabel) { return false; }
    return true;
  }

  function wrongMessage(step, cls) {
    return has(step.wrong, cls) ? step.wrong[cls] : step.wrong['default'];
  }

  // ── 일반 화면 ──
  function pressLinear(scr, cls, label) {
    var step = currentStep();
    if (isCorrect(step, cls, label)) {
      if (state.step < scr.steps.length - 1) {
        state.step += 1;
        render();
        startStep('');
      } else {
        goTo(scr.next, '');
      }
      return 'correct';
    }
    state.wrong += 1;
    var message = wrongMessage(step, cls);
    if (state.wrong >= S.hintAfterWrongCount) { message += ' ' + step.hint; }
    kiosk.showFeedback({ pressed: cls, target: step.stepAccept[0], message: message });
    return 'wrong';
  }

  // ── when 화면 (메뉴 종류, 수량) ──
  function pressWhen(scr, cls, label) {
    // 이미 열려 있는 메뉴 종류를 다시 누르면 무시한다
    if (scr.tab && cls === scr.tab.cls && label === state.tab) { return 'ignored'; }

    var before = currentStep();
    var correct = isCorrect(before, cls, label);

    // tab·counter 버튼은 정답·오답과 상관없이 화면 상태를 바꾼다
    var stateButton = false;
    if (scr.tab && cls === scr.tab.cls) {
      state.tab = label;
      stateButton = true;
    }
    if (scr.counter && cls === scr.counter.up) {
      state.qty = Math.min(scr.counter.max, state.qty + 1);
      stateButton = true;
    }
    if (scr.counter && cls === scr.counter.down) {
      state.qty = Math.max(scr.counter.min, state.qty - 1);
      stateButton = true;
    }

    // 추가 메뉴(btn_option)는 정답일 때만 실제로 고른다 (지금 과제에서는 항상 오답이라 선택되지 않는다)
    if (correct && cls === 'btn_option') {
      var optBtn = kioskEl.querySelector('[data-cls="btn_option"][data-label="' + label + '"]');
      state[optBtn.getAttribute('data-opt')] = label;
      stateButton = true;
    }

    // 상태를 바꾸지 않는 정답이면 다음 화면으로
    if (correct && !stateButton) {
      if (scr.counter) { addToCart(S.task.menu, state.qty); } // 수량 화면의 '담기'
      goTo(scr.next, '');
      return 'correct';
    }

    var prevIndex = state.step;
    state.step = pickStep(scr);
    var changed = (state.step !== prevIndex);
    var now = currentStep();
    render();
    highlightStep(now); // 강조는 지금 해야 할 버튼으로

    if (correct) {
      if (changed) { state.wrong = 0; }
      kiosk.showGuide(changed ? now.guide : now.retry);
      return 'correct';
    }

    state.wrong += 1;
    var message = wrongMessage(before, cls);
    if (state.wrong >= S.hintAfterWrongCount) { message += ' ' + now.hint; }
    kiosk.showFeedback({ pressed: cls, target: now.stepAccept[0], message: message });
    if (changed) { state.wrong = 0; }
    return 'wrong';
  }

  function judge(scr, cls, label) {
    if (has(S.globalButtons, cls)) {
      runGlobal(S.globalButtons[cls]);
      return 'global';
    }
    return isWhenScreen(scr) ? pressWhen(scr, cls, label) : pressLinear(scr, cls, label);
  }

  function onPress(cls, label) {
    var scr = screenById[state.screen];
    if (scr.final) { return; }

    // 판정 중에 생긴 screen·speak 이벤트는 모아 두었다가 press 이벤트 뒤에 보낸다
    held = [];
    var result;
    try {
      result = judge(scr, cls, label);
    } finally {
      var queued = held;
      held = null;
      send({
        type: 'press',
        screen: scr.id,
        cls: cls,
        label: label,
        tab: scr.tab ? state.tab : null,     // 누른 뒤 열려 있는 메뉴 종류
        qty: scr.counter ? state.qty : null, // 누른 뒤 수량
        result: result || 'ignored'
      });
      queued.forEach(send);
      restartIdleTimer(); // 무엇이든 눌렀으면 무입력 시간을 처음부터 다시 잰다
    }
  }

  // ── 시작 ──
  kioskEl.addEventListener('click', function (e) {
    // 완료 화면: 어디를 눌러도 시작 화면으로 돌아간다
    if (screenById[state.screen].final) {
      if (assistMode) { assistGo(S.start); } else { returnToStart('touch'); }
      return;
    }
    // 추가 메뉴 칸의 '선택 안 함': 판정하지 않고 고른 것만 지운다 (메뉴가 있는 칸은 btn_option으로 판정)
    var opt = e.target.closest('[data-opt]:not([data-cls])');
    if (opt) {
      state[opt.getAttribute('data-opt')] = opt.getAttribute('data-label') || null;
      render();
      restartIdleTimer(); // 손을 움직이고 있으므로 무입력으로 보지 않는다
      return;
    }
    // 총 주문 내역 위·아래 화살표: 판정과 상관없이 목록만 움직인다
    var arrow = e.target.closest('[data-scroll]');
    if (arrow) {
      cartList.scrollTop += Number(arrow.getAttribute('data-scroll')) * 90; // 한 번에 한 줄
      updateCartArrows();
      restartIdleTimer(); // 손을 움직이고 있으므로 무입력으로 보지 않는다
      return;
    }
    var btn = e.target.closest('[data-cls]');
    if (!btn || !kioskEl.contains(btn)) { return; }
    if (assistMode) {
      assistPress(btn.getAttribute('data-cls'), btn.getAttribute('data-label'), btn);
      return;
    }
    onPress(btn.getAttribute('data-cls'), btn.getAttribute('data-label'));
  });

  // ── 현장 연습용 모드 (?mode=assist, 12/05) ──
  // 목표·판정 없이 실제 키오스크처럼 눌린 대로 움직인다. 안내·강조·재안내·앱 이벤트는 없다.
  // 화면 ID는 교육 모드와 같은 것을 쓴다(담은 메뉴가 있는 메뉴 화면은 menu_cart).
  function assistMenuScreen() {
    return state.cart.length ? 'menu_cart' : 'menu';
  }

  // 화면을 옮긴다. keepTab이면 열려 있던 메뉴 종류를 그대로 둔다(수량·결제 화면에서 돌아올 때).
  function assistGo(screenId, keepTab) {
    var scr = screenById[screenId];
    stopAuto();
    state.screen = screenId;
    state.step = 0;
    state.wrong = 0;
    if (screenId === S.start) { // 처음으로: 주문을 모두 비운다
      state.cart = [];
      state.qty = 1;
      state.item = null;
      state.dine = null;
      state.side = null;
      state.drink = null;
    }
    if (scr.tab && !keepTab) { state.tab = scr.tab.start; }
    render();
    kiosk.clearHighlight();
    cartList.scrollTop = cartList.scrollHeight; // 방금 담은 메뉴가 보이게
    updateCartArrows();
    startAuto(scr, function () { assistGo(scr.next); }); // 카드 결제: 5초 뒤 완료
  }

  // 같은 메뉴·같은 추가 메뉴를 다시 담으면 수량을 더하고, 아니면 새 줄로 담는다
  function assistAddToCart() {
    var base = curMenu();
    var extras = chosenExtras();
    var name = extras.length ? base + ' (' + extras.join('·') + ')' : base;
    for (var i = 0; i < state.cart.length; i++) {
      if (state.cart[i].name === name) {
        state.cart[i].qty += state.qty;
        return;
      }
    }
    state.cart.push({ base: base, extras: extras, name: name, qty: state.qty, price: menuPrice(base) + extrasPrice(extras) });
  }

  function assistPress(cls, label, btn) {
    var id = state.screen;
    if (cls === 'btn_home') { assistGo(S.start); return; }
    if (cls === 'btn_back') {
      if (id === 'dine_or_takeout') { assistGo(S.start); }
      else if (id === 'menu' || id === 'menu_cart') { assistGo('dine_or_takeout', true); }
      else if (id === 'option' || id === 'pay') { assistGo(assistMenuScreen(), true); }
      else if (id === 'pay_method') { assistGo('pay'); }
      else if (id === 'card') { assistGo('pay_method'); }
      return;
    }
    if (id === 'start') {
      if (cls === 'btn_order') { assistGo('dine_or_takeout'); }
    } else if (id === 'dine_or_takeout') {
      if (cls === 'btn_dinein' || cls === 'btn_takeout') {
        state.dine = label;
        assistGo('menu');
      }
    } else if (id === 'menu' || id === 'menu_cart') {
      if (cls === 'btn_tab') {
        state.tab = label;
        render();
      } else if (cls === 'menu_item') {
        state.item = label;
        state.qty = 1;
        state.side = null;
        state.drink = null;
        assistGo('option');
      } else if (cls === 'btn_cancel') { // 취소하기: 담은 메뉴 전체 취소
        state.cart = [];
        assistGo('menu', true);
      } else if (cls === 'btn_pay' && state.cart.length) {
        assistGo('pay');
      }
    } else if (id === 'option') {
      var counter = screenById.option.counter;
      if (cls === 'btn_plus') { state.qty = Math.min(counter.max, state.qty + 1); render(); }
      else if (cls === 'btn_minus') { state.qty = Math.max(counter.min, state.qty - 1); render(); }
      else if (cls === 'btn_option') { state[btn.getAttribute('data-opt')] = label; render(); }
      else if (cls === 'btn_add') {
        assistAddToCart();
        assistGo('menu_cart', true);
      }
    } else if (id === 'pay') {
      if (cls === 'btn_pay') { assistGo('pay_method'); } // 12/18: 완료 대신 결제수단 선택으로
      else if (cls === 'btn_cancel') { assistGo(assistMenuScreen(), true); } // 담은 메뉴는 그대로
    } else if (id === 'pay_method') {
      // 신용카드만 카드 결제 화면이 있다. 간편결제·모바일 쿠폰은 화면이 없어 눌러도 그대로 둔다
      if (cls === 'btn_paymethod' && label === '신용카드') { assistGo('card'); }
      else if (cls === 'btn_cancel') { assistGo('pay'); } // 결제 취소: 주문 확인으로, 담은 메뉴는 그대로
    }
  }

  function startAssistMode() {
    assistMode = true;
    document.body.classList.add('assist-mode');
    stopIdleTimer();
    window.addEventListener('resize', fit);
    fit();
    assistGo(S.start);
  }

  // ── 라벨 추출 모드 (11/20) ──
  // 주소 뒤에 ?label=1 을 붙이면 안내 띠와 강조를 숨기고 키오스크 화면(1080×1920)만 원래 크기로 보여 준다.
  //   screen=화면ID  tab=메뉴 종류  qty=수량  cart=1(과제 메뉴를 qty개 담은 상태)  side·drink=추가 메뉴 이름
  // 화면에 보이는 data-cls 버튼의 위치를 <script id="label-out" type="application/json">에 적는다.
  // label_data/make_labels.py가 헤드리스 크롬으로 이 화면을 찍고 이 값을 읽어 YOLO 라벨을 만든다.
  // 이 모드에서는 판정, 무입력 재안내, 앱 이벤트가 모두 꺼진다.
  function labelBoxes() {
    var base = kioskEl.getBoundingClientRect();
    var out = [];
    var buttons = sectionOf(state.screen).querySelectorAll('[data-cls]');
    Array.prototype.forEach.call(buttons, function (b) {
      var r = b.getBoundingClientRect();
      var x1 = Math.max(r.left - base.left, 0);
      var y1 = Math.max(r.top - base.top, 0);
      var x2 = Math.min(r.right - base.left, FRAME_W);
      var y2 = Math.min(r.bottom - base.top, 1920);
      if (x2 - x1 < 1 || y2 - y1 < 1) { return; } // 숨겨졌거나 화면 밖
      out.push({
        cls: b.getAttribute('data-cls'),
        label: b.getAttribute('data-label'),
        x: Math.round(x1), y: Math.round(y1), w: Math.round(x2 - x1), h: Math.round(y2 - y1)
      });
    });
    return out;
  }

  function startLabelMode(params) {
    document.body.classList.add('label-mode');
    var id = params.get('screen') || S.start;
    if (!screenById[id]) { id = S.start; }
    state.screen = id;
    state.step = 0;
    state.qty = Number(params.get('qty')) || 1;
    state.tab = params.get('tab') || (screenById.menu && screenById.menu.tab ? screenById.menu.tab.start : null);
    state.cart = [];
    state.side = params.get('side') || null;
    state.drink = params.get('drink') || null;
    if (params.get('cart') === '1') { addToCart(S.task.menu, state.qty); }
    render();
    kiosk.clearHighlight();
    var out = document.createElement('script');
    out.type = 'application/json';
    out.id = 'label-out';
    out.textContent = JSON.stringify({ screen: id, tab: state.tab, qty: state.qty, width: FRAME_W, height: 1920, boxes: labelBoxes() });
    document.body.appendChild(out);
  }
  kiosk.labelBoxes = labelBoxes;

  buildAddons();
  cartList.addEventListener('scroll', updateCartArrows);
  var params = new URLSearchParams(window.location.search);
  if (params.get('label') === '1') {
    startLabelMode(params);
    return; // 판정·재안내·크기 맞추기 없이 원래 크기 그대로
  }
  if (params.get('mode') === 'assist') {
    startAssistMode();
    return;
  }
  window.addEventListener('resize', fit);
  fit();
  goTo(S.start, '');
})();

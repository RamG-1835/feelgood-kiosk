// restaurant_order_3.json 내용을 그대로 옮긴 사본입니다.
// 원본이 바뀌면 이 파일의 { ... } 부분만 새 내용으로 교체하세요. 여기서 직접 고치지 않습니다.
window.SCENARIO = {
  "version": "0.7",
  "scenario": "restaurant_order",
  "title": "음식점 주문",
  "task": {
    "summary": "매장에서 불고기버거 두 개 주문하기",
    "dine": "매장",
    "menu": "불고기버거",
    "quantity": 2
  },
  "start": "start",
  "idleSeconds": 10,
  "hintAfterWrongCount": 2,
  "notRecognizedSeconds": 5,
  "doneAfterSeconds": 3,
  "globalButtons": {
    "btn_back": "back",
    "btn_home": "restart"
  },
  "_rules": [
    "screenDetect: 화면 판별용. 이 클래스 중 하나라도 검출되면 이 화면 후보로 본다. screenAbsent: 이 클래스 중 하나라도 검출되면 이 화면이 아니다. 여러 화면이 후보가 되면 지금 화면, 그다음(next) 화면, screens 배열 순서로 고른다.",
    "stepAccept: 정답 판정용. 이 step에서 눌러야 하는 버튼 클래스. 여러 개면 그중 아무거나 누르면 정답이다.",
    "acceptLabel: 있으면 클래스가 stepAccept에 들고 버튼 글자도 이 값과 같아야 정답이다. 강조(highlight) 시에도 cls와 label을 함께 넘긴다.",
    "steps는 배열 순서대로 진행한다. 정답을 누르면 같은 화면의 다음 step으로 가고, 마지막 step의 정답을 누르면 next 화면으로 간다. tab이나 counter가 있는 화면은 예외로, 아래 when 규칙을 따른다.",
    "assistSkip: true인 step은 교육 모드에서만 수행하고, 현장 보조 모드에서는 건너뛰고 같은 화면의 다음 step으로 바로 넘어간다.",
    "assistGuide: 있으면 현장 보조 모드에서 guide 대신 이 문구를 읽는다. 건너뛴 step을 전제로 한 문구가 나가지 않게 하기 위한 것이다.",
    "오답이면 step은 그대로 두고 wrong에서 누른 버튼의 클래스 키를 찾아 읽는다. 키가 없으면 default를 읽는다.",
    "오답 횟수는 step마다 따로 세고, step이 바뀌거나 back, restart가 실행되면 0으로 되돌린다.",
    "오답이 hintAfterWrongCount회 이상이면 wrong 문구 뒤에 hint를 이어서 읽는다.",
    "idleSeconds 동안 입력이 없으면 현재 step의 retry를 읽는다. 그 뒤로도 입력이 없으면 idleSeconds마다 hint를 읽는다.",
    "globalButtons에 등록된 버튼이 눌리면 현재 step과 무관하게 해당 전역 동작을 실행하고 messages의 문구를 읽은 뒤 도착한 화면의 guide를 읽는다. 오답으로 세지 않는다.",
    "back은 그 화면에 back 필드가 있으면 그 화면으로, 없으면 screens 배열에서 바로 앞 화면으로 가서 첫 step부터 시작한다. 한 화면 안에서 두 번째 step에 있었어도 마찬가지다. start 화면에서는 무시한다. restart는 start 화면의 첫 step으로 간다.",
    "globalButtons의 클래스는 교육 모드의 웹 이벤트 전용이다. YOLO 학습 클래스에는 넣지 않는다.",
    "label은 강조할 버튼에 적힌 글자다. 웹 모의 키오스크의 data-label, OCR 결과와 글자가 같아야 한다.",
    "현장 보조 모드는 누른 버튼을 알 수 없으므로 화면이 next로 바뀌면 정답으로 본다. 다른 화면이 검출되면 그 화면의 첫 step으로 상태를 맞추고 안내를 다시 시작한다.",
    "현장 보조 모드에서 notRecognizedSeconds 동안 어떤 화면도 판별되지 않으면 messages.notRecognized를 읽는다.",
    "task: 이 시나리오의 연습 과제. 정답 경로는 과제 하나로 고정한다(매장, 불고기버거, 2개). steps의 stepAccept, acceptLabel, 안내 문구는 task와 일치해야 한다. 과제를 바꾸면 둘을 함께 고친다.",
    "final: true인 화면은 종료 화면이다. steps가 없고, 도착하면 messages.done을 읽고 안내를 끝낸다.",
    "종료 판정: 교육 모드는 웹이 보내는 done 이벤트로 판정한다. 현장 보조 모드는 final 화면 바로 앞 화면에서 그 화면의 screenDetect 버튼이 doneAfterSeconds 동안 검출되지 않고 다른 화면도 판별되지 않으면 종료로 본다. 이 경우 notRecognized보다 종료 판정이 먼저다.",
    "완료 후 복귀: 교육 모드에서 final 화면에 도착한 뒤 화면을 누르면 start 화면의 첫 step으로 돌아가 새 연습을 시작한다. 시간이 지나도 자동으로 돌아가지 않는다. 이때 messages.restart는 읽지 않고 start의 guide만 읽는다.",
    "when: tab이나 counter가 있는 화면의 step에만 쓴다. 이런 화면은 steps를 순서대로 진행하지 않고, 화면의 현재 상태에 맞는 when을 가진 step을 현재 step으로 삼는다. 버튼이 눌릴 때마다 다시 고른다.",
    "tab: 메뉴 종류 버튼 묶음. cls는 버튼 클래스, start는 화면에 들어올 때 열려 있는 종류, target은 과제에 필요한 종류다. 열려 있는 종류가 target이면 when이 target인 step, 아니면 when이 other인 step이 현재 step이다. tab 버튼을 누르면 정답·오답과 상관없이 그 종류로 실제로 바뀐다. 이미 열려 있는 종류를 다시 누르면 무시하고 오답으로 세지 않는다.",
    "counter: 수량. up, down은 수량을 1씩 올리고 내리는 버튼 클래스다. min~max 범위에서 정답·오답과 상관없이 실제로 바뀐다. 수량이 target보다 적으면 when이 less, 같으면 equal, 많으면 more인 step이 현재 step이다.",
    "when 화면의 판정: 누른 버튼이 누르기 전 step의 stepAccept(와 acceptLabel)에 맞으면 정답, 아니면 오답이다. 정답이고 step이 바뀌면 새 step의 guide를 읽는다. 정답인데 step이 그대로면 그 step의 retry를 읽는다. 오답이면 누르기 전 step의 wrong 문구를 읽고, hint를 덧붙일 때는 다시 고른 step의 hint를 쓴다. 어느 경우든 강조는 다시 고른 현재 step의 버튼으로 옮긴다.",
    "when 화면에서 tab·counter 버튼이 아닌 정답을 누르면 next 화면으로 간다.",
    "when 화면에 들어올 때(앞 화면의 정답, back, restart 모두)는 tab과 counter를 start 값으로 되돌린 뒤 그 상태에 맞는 step에서 시작한다.",
    "YOLO 클래스(v0.2, classes.txt 순서): btn_order, btn_dinein, btn_takeout, menu_item, btn_plus, btn_add, btn_pay, btn_minus. btn_tab, btn_cancel, btn_option, btn_back, btn_home은 YOLO 클래스가 아니며 교육 모드의 웹 이벤트로만 쓴다(btn_tab은 OCR이 탭 글자를 읽어 넘길 수 있다). counter 화면은 현장 보조 모드에서 assistSkip으로 담기만 안내한다.",
    "현장 보조 모드의 tab 화면: OCR이 읽은 글자에 target step의 acceptLabel(예: 불고기버거)이 있으면 target step, 없으면 other step(메뉴 종류 버튼 안내)을 고른다. 글자는 띄어쓰기만 무시하고 정확히 같아야 하므로 '불고기버거 세트'는 다른 메뉴다. OCR 정보가 없으면 target이 열려 있다고 본다.",
    "현장 보조 모드의 menu와 menu_cart: 같은 웹 화면이라 YOLO 검출(menu_item, btn_pay)이 같다. 수량 화면 다음에 보이면 menu_cart, 그 밖에는 menu로 본다. 결제 화면(pay)은 btn_pay가 보이고 menu_item이 안 보일 때만 판별한다.",
    "btn_cancel: 결제 화면의 '취소' 버튼과 메뉴 화면의 '취소하기'(담은 메뉴 전체 취소) 버튼. 교육 모드에서는 누르면 오답으로 세고 화면과 주문 내용은 바꾸지 않는다.",
    "menu_cart: 수량 화면에서 '담기'를 누른 뒤 돌아온 메뉴 화면. 웹에서는 menu와 같은 화면을 쓰고, 열려 있던 메뉴 종류와 총 주문 내역(담은 메뉴)을 그대로 보여 준다. tab이 없는 일반 화면이므로 메뉴 종류 버튼을 눌러도 오답으로만 세고 종류는 바뀌지 않는다. 메뉴 화면 아래의 '결제하기'(btn_pay)를 누르면 결제 화면으로 간다.",
    "menu 화면에도 '결제하기'(btn_pay)와 '취소하기'(btn_cancel)가 보인다. 메뉴를 담기 전에 누르면 오답이다.",
    "btn_option: 단품 수량 화면의 추가 메뉴(사이드·음료 칸의 메뉴들). 이 과제는 추가 메뉴 없이 불고기버거 2개만 담으므로, 교육 모드에서는 누르면 오답으로 세고 선택되지 않는다. 칸의 '선택 안 함'은 클래스가 없고 판정하지 않는다. 처음 배포한 version 0.5에 없던 클래스이며 YOLO 학습 클래스에는 넣지 않았다.",
    "pay_method: (12/18 추가, 김종현) 결제수단 선택 화면. pay에서 '결제하기'를 누르면 온다. btn_paymethod는 결제수단 버튼(신용카드, 간편결제, 모바일 쿠폰)이다. 이 과제는 '신용카드'만 정답이고, 다른 결제수단과 '결제 취소'(btn_cancel)는 교육 모드에서 오답으로 세고 화면과 주문 내용은 바꾸지 않는다. btn_paymethod는 YOLO 학습 클래스에 넣지 않았다.",
    "autoNextSeconds: (12/18 추가) 있으면 그 화면에 들어온 뒤 이 초가 지나면 버튼을 누르지 않아도 next 화면으로 간다. 들어올 때 guide를 읽는다. 그 전에 다른 화면으로 가면(뒤로, 처음으로) 시간 재기를 멈춘다. 이 화면에서는 무입력 재안내를 하지 않는다. card 화면(카드를 꽂는 흉내만 하고 실제 결제는 없음)에 쓴다.",
    "stepAccept의 \"auto\": (12/18 추가) 누를 버튼이 아니라 autoNextSeconds가 지나면 넘어간다는 표시다. 이런 버튼 클래스는 없으므로 무엇을 눌러도 오답(wrong)이고 강조할 버튼도 없다. step마다 stepAccept가 있어야 하는 형식 검사를 맞추려고 넣었다."
  ],
  "screens": [
    {
      "id": "start",
      "name": "시작 화면",
      "screenDetect": ["btn_order"],
      "next": "dine_or_takeout",
      "steps": [
        {
          "stepAccept": ["btn_order"],
          "label": "주문하기",
          "guide": "화면 가운데 있는 '주문하기' 버튼을 눌러 주세요.",
          "retry": "'주문하기' 버튼을 눌러 주세요.",
          "hint": "화면 가운데 있는 가장 큰 버튼입니다.",
          "wrong": {
            "default": "그 버튼이 아니에요. 화면 가운데 '주문하기' 버튼을 눌러 주세요."
          }
        }
      ]
    },
    {
      "id": "dine_or_takeout",
      "name": "매장/포장 선택",
      "screenDetect": ["btn_dinein", "btn_takeout"],
      "next": "menu",
      "steps": [
        {
          "stepAccept": ["btn_dinein"],
          "label": "매장",
          "guide": "매장 식사를 선택해 볼게요. 왼쪽의 '매장' 버튼을 눌러 주세요.",
          "retry": "'매장' 버튼을 눌러 주세요.",
          "hint": "화면 왼쪽에 있는 '매장' 버튼입니다.",
          "wrong": {
            "btn_takeout": "이번 연습에서는 매장에서 먹고 갈게요. 왼쪽의 '매장' 버튼을 눌러 주세요.",
            "default": "그 버튼이 아니에요. '매장' 버튼을 눌러 주세요."
          }
        }
      ]
    },
    {
      "id": "menu",
      "name": "메뉴 선택",
      "screenDetect": ["menu_item"],
      "next": "option",
      "tab": { "cls": "btn_tab", "start": "세트 메뉴", "target": "단품 메뉴" },
      "steps": [
        {
          "when": "other",
          "stepAccept": ["btn_tab"],
          "acceptLabel": "단품 메뉴",
          "label": "단품 메뉴",
          "guide": "버거만 따로 주문해 볼게요. 메뉴 위쪽의 '단품 메뉴' 버튼을 눌러 주세요.",
          "retry": "메뉴 위쪽의 '단품 메뉴' 버튼을 눌러 주세요.",
          "hint": "메뉴 위쪽에 '세트 메뉴', '단품 메뉴', '사이드', '음료' 버튼이 나란히 있습니다. 그중 '단품 메뉴'를 눌러 주세요.",
          "wrong": {
            "btn_tab": "그쪽이 아니에요. '단품 메뉴' 버튼을 눌러 주세요.",
            "menu_item": "찾는 메뉴는 여기에 없어요. 먼저 위쪽의 '단품 메뉴' 버튼을 눌러 주세요.",
            "btn_pay": "아직 담은 메뉴가 없어요. 먼저 메뉴 위쪽의 '단품 메뉴' 버튼을 눌러 주세요.",
            "btn_cancel": "'취소하기'는 담은 메뉴를 모두 지우는 버튼이에요. 메뉴 위쪽의 '단품 메뉴' 버튼을 눌러 주세요.",
            "default": "그 버튼이 아니에요. 메뉴 위쪽의 '단품 메뉴' 버튼을 눌러 주세요."
          }
        },
        {
          "when": "target",
          "stepAccept": ["menu_item"],
          "acceptLabel": "불고기버거",
          "label": "불고기버거",
          "guide": "메뉴 중에서 '불고기버거'를 눌러 주세요.",
          "retry": "'불고기버거' 그림을 눌러 주세요.",
          "hint": "메뉴 그림 아래에 이름이 적혀 있습니다. '불고기버거'를 찾아보세요.",
          "wrong": {
            "btn_tab": "다른 메뉴 종류로 넘어갔어요. '단품 메뉴' 버튼을 다시 눌러 주세요.",
            "menu_item": "다른 메뉴를 누르셨어요. '불고기버거'를 눌러 주세요.",
            "btn_pay": "아직 담은 메뉴가 없어요. 먼저 메뉴 중에서 '불고기버거'를 눌러 주세요.",
            "btn_cancel": "'취소하기'는 담은 메뉴를 모두 지우는 버튼이에요. 메뉴 중에서 '불고기버거'를 눌러 주세요.",
            "default": "그 버튼이 아니에요. 메뉴 중에서 '불고기버거'를 눌러 주세요."
          }
        }
      ]
    },
    {
      "id": "option",
      "name": "수량·옵션",
      "screenDetect": ["btn_plus", "btn_minus", "btn_add"],
      "next": "menu_cart",
      "counter": { "up": "btn_plus", "down": "btn_minus", "start": 1, "min": 1, "max": 9, "target": 2 },
      "steps": [
        {
          "when": "less",
          "stepAccept": ["btn_plus"],
          "assistSkip": true,
          "label": "+",
          "guide": "두 개를 주문해 볼게요. 더하기 버튼을 한 번 눌러 주세요.",
          "retry": "숫자 옆에 있는 더하기 버튼을 한 번 눌러 주세요.",
          "hint": "수량 숫자 오른쪽에 있는 더하기 모양 버튼입니다.",
          "wrong": {
            "btn_add": "아직 한 개예요. 먼저 더하기 버튼을 한 번 눌러 주세요.",
            "btn_minus": "한 개보다 적게 줄일 수는 없어요. 더하기 버튼을 한 번 눌러 주세요.",
            "btn_option": "이번에는 불고기버거만 주문해요. 사이드와 음료는 고르지 않고 더하기 버튼을 한 번 눌러 주세요.",
            "default": "그 버튼이 아니에요. 더하기 버튼을 눌러 주세요."
          }
        },
        {
          "when": "equal",
          "stepAccept": ["btn_add"],
          "label": "담기",
          "guide": "수량이 두 개가 되었어요. 이제 '담기' 버튼을 눌러 주세요.",
          "assistGuide": "화면 아래쪽 '담기' 버튼을 눌러 주세요.",
          "retry": "화면 아래쪽 '담기' 버튼을 눌러 주세요.",
          "hint": "화면 아래쪽에 있는 '담기' 버튼입니다.",
          "wrong": {
            "btn_plus": "두 개보다 많아졌어요. 빼기 버튼을 눌러 두 개로 맞춰 주세요.",
            "btn_minus": "한 개로 줄었어요. 더하기 버튼을 눌러 두 개로 맞춰 주세요.",
            "btn_option": "이번에는 불고기버거만 주문해요. 사이드와 음료는 고르지 않고 '담기' 버튼을 눌러 주세요.",
            "default": "그 버튼이 아니에요. '담기' 버튼을 눌러 주세요."
          }
        },
        {
          "when": "more",
          "stepAccept": ["btn_minus"],
          "assistSkip": true,
          "label": "-",
          "guide": "두 개만 주문할 거예요. 빼기 버튼을 눌러 두 개로 맞춰 주세요.",
          "retry": "아직 두 개보다 많아요. 빼기 버튼을 한 번 더 눌러 주세요.",
          "hint": "수량 숫자 왼쪽에 있는 빼기 모양 버튼입니다.",
          "wrong": {
            "btn_plus": "수량이 더 늘었어요. 빼기 버튼을 눌러 두 개로 맞춰 주세요.",
            "btn_add": "지금은 두 개보다 많아요. 먼저 빼기 버튼을 눌러 두 개로 맞춰 주세요.",
            "btn_option": "이번에는 불고기버거만 주문해요. 사이드와 음료는 고르지 않고 빼기 버튼을 눌러 두 개로 맞춰 주세요.",
            "default": "그 버튼이 아니에요. 빼기 버튼을 눌러 주세요."
          }
        }
      ]
    },
    {
      "id": "menu_cart",
      "name": "메뉴 화면 (담은 뒤)",
      "screenDetect": ["menu_item"],
      "next": "pay",
      "steps": [
        {
          "stepAccept": ["btn_pay"],
          "label": "결제하기",
          "guide": "불고기버거 두 개가 담겼어요. 화면 아래쪽 오른쪽의 '결제하기' 버튼을 눌러 주세요.",
          "retry": "화면 아래쪽 오른쪽의 '결제하기' 버튼을 눌러 주세요.",
          "hint": "총 주문 내역 아래, 오른쪽에 있는 '결제하기' 버튼입니다.",
          "wrong": {
            "btn_cancel": "'취소하기'를 누르셨어요. 담은 메뉴는 그대로 있어요. 오른쪽의 '결제하기' 버튼을 눌러 주세요.",
            "menu_item": "메뉴는 이미 담았어요. 화면 아래쪽 '결제하기' 버튼을 눌러 주세요.",
            "btn_tab": "메뉴는 이미 담았어요. 화면 아래쪽 '결제하기' 버튼을 눌러 주세요.",
            "default": "그 버튼이 아니에요. 화면 아래쪽 '결제하기' 버튼을 눌러 주세요."
          }
        }
      ]
    },
    {
      "id": "pay",
      "name": "결제",
      "screenDetect": ["btn_pay"],
      "screenAbsent": ["menu_item"],
      "next": "pay_method",
      "steps": [
        {
          "stepAccept": ["btn_pay"],
          "label": "결제하기",
          "guide": "주문 내용을 확인하고 '결제하기' 버튼을 눌러 주세요.",
          "retry": "화면 아래쪽 '결제하기' 버튼을 눌러 주세요.",
          "hint": "화면 아래쪽에 있는 '결제하기' 버튼입니다.",
          "wrong": {
            "btn_cancel": "'취소'를 누르셨어요. 주문은 그대로 있어요. 주문을 마치려면 오른쪽의 '결제하기' 버튼을 눌러 주세요.",
            "default": "그 버튼이 아니에요. '결제하기' 버튼을 눌러 주세요."
          }
        }
      ]
    },
    {
      "id": "pay_method",
      "name": "결제수단 선택",
      "screenDetect": ["btn_paymethod"],
      "next": "card",
      "steps": [
        {
          "stepAccept": ["btn_paymethod"],
          "acceptLabel": "신용카드",
          "label": "신용카드",
          "guide": "결제 방법을 고르는 화면이에요. 왼쪽 위의 '신용카드'를 눌러 주세요.",
          "retry": "왼쪽 위의 '신용카드' 버튼을 눌러 주세요.",
          "hint": "카드 그림이 있는 '신용카드' 버튼입니다.",
          "wrong": {
            "btn_paymethod": "그 결제 방법이 아니에요. 이번에는 왼쪽 위의 '신용카드'로 결제해요.",
            "btn_cancel": "'결제 취소'를 누르셨어요. 주문은 그대로 있어요. 왼쪽 위의 '신용카드'를 눌러 주세요.",
            "default": "그 버튼이 아니에요. 왼쪽 위의 '신용카드'를 눌러 주세요."
          }
        }
      ]
    },
    {
      "id": "card",
      "name": "카드 결제",
      "screenDetect": [],
      "next": "done",
      "autoNextSeconds": 5,
      "steps": [
        {
          "stepAccept": ["auto"],
          "label": "카드 투입구",
          "guide": "신용카드를 카드 투입구에 꽂아 주세요. 잠시 기다리시면 결제가 끝나요.",
          "retry": "잠시만 기다려 주세요. 곧 결제가 끝나요.",
          "hint": "카드를 꽂고 기다리시면 결제가 끝나요.",
          "wrong": {
            "default": "지금은 버튼을 누르지 않아도 돼요. 잠시 기다려 주세요."
          }
        }
      ]
    },
    {
      "id": "done",
      "name": "주문 완료",
      "final": true,
      "screenDetect": [],
      "steps": []
    }
  ],
  "messages": {
    "done": "주문이 끝났어요. 잘하셨습니다.",
    "restart": "처음부터 다시 시작할게요.",
    "back": "이전 화면으로 돌아왔어요. 다시 안내해 드릴게요.",
    "notRecognized": "화면이 잘 보이지 않아요. 휴대폰이 키오스크 화면을 향하고 있는지 확인해 주세요.",
    "verifying": "확인 중이에요."
  }
};

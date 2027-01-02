# sewon-bookmarks

세원 WEB-POS(ubipos.com/mulberry) 북마크 코드 모음.

## 세원 메뉴 (즐겨찾기 하나로 전부)

누르면 기능 버튼이 뜬다. 다시 누르면 닫힌다.

```
javascript:(()=>{fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/menu.js?t='+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw r.status;return r.text()}).then(eval).catch(e=>alert('북마크 불러오기 실패: '+e))})();
```

메뉴 위쪽 **전달사항**: 카톡·메일 안내를 사진(Ctrl+V)과 함께 적어 두고 검색한다(`notice.js`). 입력일은 자동, 내용은 그 PC 브라우저(IndexedDB)에만 저장하고 백업 파일로 옮긴다.

메뉴 위쪽 **옮기기**: 이 브라우저에 쌓인 기록을 파일 하나로 내보내고 다른 브라우저(엣지↔크롬)에서 통째로 가져온다(`carry.js`). 비밀번호·로그인은 빼고, 파일에는 고객 정보가 있으니 옮긴 뒤 지운다. 기록을 남기는 기능을 새로 만들면 carry.js의 목록 G에 이름을 더한다.

메뉴 위쪽 **전화**: 업무일지 '전화' 시트에서 번호만 골라 그 PC에 저장하고 검색한다(`phonebook.js`). 비밀번호·계좌는 저장하지 않는다.

## 폰 재고조회 (아이폰 사파리 책갈피)

세원이 아닌 페이지에서 누르면 세원으로 이동한다. 로그인 후 한 번 더 누르면 재고조회 화면이 열린다.

품번 조회 결과에 백화점·온라인 RT 요청 순서가 같이 나온다(PC 품번 조회와 같은 규칙).

품번은 숫자만 쳐도 찾고, 최근 본 품번 5개·신상 표시·RT 요청 메일도 PC와 같다(`rt-order.js`, `rt-mail.js`, `newin.js`를 같이 씀). 메일 주소와 직원 이름은 폰에 따로 저장된다.

탭: 우리 매장 재고 · 전 매장 재고

PC '세원 메뉴 → 재고 → 우리 매장 재고' 위쪽 **⬇ 엑셀** 버튼: 지금 보이는 목록(검색·필터·정렬 그대로)을 `우리매장재고_날짜.xlsx`로 받는다 — 품번·제품명·컬러·가격·할인율·판매구분·기간행사·재고·재고금액, 맨 아래 합계. 판매구분 확인이 끝나기 전에 누르면 끝난 뒤 자동으로 받는다.

```
javascript:(()=>{if(!/ubipos\.com$/i.test(location.hostname)){location.href='http://www.ubipos.com/mulberry/';alert('세원으로 이동했어요. 페이지가 열리면 재고조회를 한 번 더 눌러 주세요.');return}fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/phone-stock.js?t='+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw r.status;return r.text()}).then(eval).catch(e=>alert('북마크 불러오기 실패: '+e))})();
```

## 기능별 따로 쓰기

### 세원 도우미 v3.4 (고객 조회·등록, R/T 반출 자동등록)

`helper.js` — 반출등록은 메일에 "1/1일자로"·"익월 1일자"처럼 적혀 있으면 반출일자를 맞춘다. 직접 고친 날짜는 덮어쓰지 않는다.

생년월일이 없으면 [고객관리 > 고객등록] 화면을 안 보이게 열어 그 화면의 저장으로 등록한다(이름·성별·휴대폰만 필수). 등록 전 같은 연락처가 있는지 먼저 확인한다.
주소를 같이 붙여넣으면 신규 등록 칸에 [고객등록] 화면의 자택주소 부분을 보여 준다. 주소는 상세주소 칸에 자동으로 통째로 들어가고(우편번호는 빈칸, 원하면 ▼에서 검색), 그 화면의 저장으로 등록한다(국적은 비어 들어감). 주소가 없으면 예전 방식 그대로.

```
javascript:(()=>{fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/helper.js?t='+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw r.status;return r.text()}).then(eval).catch(e=>alert('북마크 불러오기 실패: '+e))})();
```

### 사후 문자 (6일·3개월·6개월)

`sms.js`

```
javascript:(()=>{fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/sms.js?t='+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw r.status;return r.text()}).then(eval).catch(e=>alert('북마크 불러오기 실패: '+e))})();
```

### 행사 문자

`camp.js` + `qr-core.js` — 바이백·신상품처럼 가끔 보내는 문자. 구매 기간·상품으로 고객을 추려 전화번호 기준 한 명으로 합치고(반품·수신 거부·이미 받은 고객 제외), QR로 한 명씩 보내며 기록한다. 상품 사진 만들기(`camp-pic.js`)는 매장 재고에서 4개를 골라 공식몰 사진을 한 장으로 합친다. '조건 붙여넣기'는 여러 조건을 글로 받아(형식은 camp.js 주석) 겹치지 않게 추리고 날짜별 명단으로 나눈다. 고객 명단과 기록은 그 PC(localStorage `sewon_camp`)에만 둔다 — 저장소에 올리지 말 것. '구매 확인'은 문자별로 보낸 날 이후 산 고객을 번호로 맞춰 보여 준다(반품·수선 제외, 바이백 따로, 조회만).

### 재고 실사

`barcode.js` — 택 바코드(Code 93)를 그리는 공용 파일. 우리 매장 재고 상세와 재고 실사 펼친 사진에서 쓴다(품번 조회는 product.js 안의 것을 그대로 씀).

`silsa.js` — 폰(QRbot)으로 찍어 내보낸 CSV 여러 개와 무선 바코드로 찍은 것을 합쳐, 찍은 날 기준 세원 매장재고(P04091FR 실재고)와 비교한다. QRbot 파일에는 예전 기록도 들어 있어서 가장 최근 날만 자동으로 고르고, 이미 넣은 줄은 뺀다. 하나도 안 찍은 상품 종류(품번 앞 두 글자)는 비교에서 뺀다. 세원 실사등록은 건드리지 않는다. 기록은 그 PC(localStorage `sewon_silsa`)에만 둔다. '실사 마감'을 누르면 그때 결과(세원·찍은 수·확인 후·이유)를 날짜와 함께 `sewon_silsa_log`에 따로 남기고, 창 위쪽 '지난 실사'에서 본다.

### 제품 사진 저장

`photo-keep.js` — 재고 실사·우리 매장 재고·품번 조회에서 본 제품의 공식 사진을 그 PC(IndexedDB `sewon_photo`)에 저장해 두고, 공식 사진이 없어지면 저장본을 보여 준다. 처음부터 없는 제품은 Ctrl+V나 파일로 넣는다. 백업·불러오기는 재고 실사 창 맨 아래. 사진 파일은 저장소에 올리지 말 것.

### 품번 조회 (재고)

`product.js` — 매장별 재고 표 위에 RT 요청 순서가 같이 나온다: 백화점(2025.01 재고 요청 순서 — 재고 많은 순, 같으면 하위 매장부터, Top3(판교·본점)는 2pcs 유지 · 강남·목동·대구는 철수로 제외)과 온라인(디지털 오더 — 재고 많은 순, 같으면 M.COM 순). 규칙 요약은 '규칙 보기'.

```
javascript:(()=>{fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/product.js?t='+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw r.status;return r.text()}).then(eval).catch(e=>alert('북마크 불러오기 실패: '+e))})();
```

### 고객 바로 조회

`customer.js`

```
javascript:(()=>{fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/customer.js?t='+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw r.status;return r.text()}).then(eval).catch(e=>alert('북마크 불러오기 실패: '+e))})();
```

### 신규/기존 구분

`new-existing.js`

```
javascript:(()=>{fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/new-existing.js?t='+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw r.status;return r.text()}).then(eval).catch(e=>alert('북마크 불러오기 실패: '+e))})();
```

### RT 요청 메일

`product.js` 안의 코드 + `rt-mail.js`(우리 매장 재고 상세창용, 같은 코드라 둘 다 고칠 것). 요청 사유(완주·재고보충)를 고르면 메일 문구가 바뀐다. 판매등록 도우미(`helper.js` `__rtAsk`)도 판 상품을 이 순서표로 바로 요청한다 — 품번 조회를 열면 판매등록 화면이 재고 화면으로 바뀌므로 도우미 창 안에서 보여 줄 것.

품번 조회·우리 매장 재고(PC)의 RT 순서에서 ✉ 메일 → 받는 사람·참조·제목·본문이 채워진 새 메일 창(mailto)을 연다. 보내기는 직접. 매장 주소는 매장코드@회사주소 구성이라 한 매장만 저장하면 나머지는 자동. 주소(`sewon_rt_mail`)와 품번별 요청 기록(`sewon_rt_log`, 30일)은 그 PC의 localStorage에만 저장 — 주소를 코드에 넣지 말 것.

### 타겟 달성

`target.js`(화면) + `target-core.js`(계산, 세원 메뉴 맨 위 막대와 같이 씀). 업무일지 엑셀을 끌어다 놓으면 '매출' 시트의 WK·Date·Target만 읽어 그 PC(localStorage `sewon_target`)에 저장하고, 세원 매출과 비교한다. '이번 달'은 넣은 날짜 전체(35일이 넘으면 4·5·4주 기준). 타겟 금액을 저장소에 올리지 말 것. `target-plan.js`는 '타겟 짜기'(총액을 날짜별로 나누기, 전년·공휴일 반영, 공유파일용 복사). 공휴일 표(HOL)는 2029년까지 들어 있어 그 뒤에는 더해야 한다.

### 매장 이동

`move.js` — 마크다운이 끝난 상품(판매구분 가격인하·MFS)을 사진으로 보며 챙긴 수를 표시하고, 챙긴 수량을 세원 도우미의 R/T 반출등록으로 넘긴다(저장은 직접). 최근 3일 본사 입점분은 도착 전일 수 있어 챙길 수에서 빼고 표시한다. 엑셀(본사 매장재고 파일 또는 품번·수량 표)을 넣으면 그 품번만 새 목록으로 보여 주고, 빼면 원래 목록으로 돌아간다. 엑셀 목록과 챙긴 표시는 그 PC(localStorage `sewon_move`)에만 둔다.

### 바이백 정리

`buyback.js` — 매달 오는 바이백 메일을 붙여넣으면 접수 기간·입력 마감·본사 이동일자·도착일을 읽는다(연도가 접수 기간보다 앞이면 고치고 알려 줌). 그 기간의 ZAX 판매 줄을 찾아 비고1(없으면 판매등록의 비고2)의 가방 품번으로 반출비고(`가방 품번 롯데부산 바이백`)를 만들고, 이동일자와 함께 세원 도우미의 R/T 반출등록(받는매장 본사MD)으로 넘긴다(저장은 직접). 이미 본사로 등록한 건은 뺀다. 이동전표는 `move.js`의 인쇄 창에서 뽑고, STYLE NO.에는 ZAX 대신 반출비고의 가방 품번을 적는다. 메일 날짜와 고친 품번은 그 PC(localStorage `sewon_buyback`)에만 둔다.

### 판매순위

`rank.js` — 기간별로 많이 팔린 상품을 모델별·색상별, 수량순·금액순으로 보여 주고 우리 매장 실재고를 옆에 적는다(조회만). 반품은 빼고 바이백·수선은 넣지 않는다. 달·연도는 회계 기준(4월 1일에 가장 가까운 일요일 시작, 4·5·4주).

### 이동내역

`move-log.js` — 세원 R/T 진행현황(P03041FR)을 한 줄씩 보여 주고 검색·필터(보낸 것/받은 것, 이동중/완료, 매장/바이백/온라인/본사·기타)로 거른다(조회만). 앞날짜 등록분도 보이게 기본 기간의 끝은 한 달 뒤. 바이백은 비고의 가방 품번으로 보여 준다.

### 프로모션 미리보기

`promo.js` — 본사 엑셀(라인리스트·매장재고)을 끌어다 놓으면 새로 추가/계속 할인/정가로 환원 상품을 사진과 전국·우리 매장 실재고로 보여 준다. 정가로 환원 상품은 '정가로'를 눌렀을 때만 나온다. 엑셀 내용은 그 PC(localStorage `sewon_promo_list`)에만 둔다 — 시작 전 행사 내용을 저장소에 올리지 말 것.

### 입고 예정

`incoming.js` — 본사 입점 전표(앞으로 60일 + 최근 3일)와 우리 매장으로 '이동중'인 RT를 사진으로 보여 준다(조회만). 전표에는 도착 여부가 없어 최근 3일 전표는 '이미 도착했을 수 있어요'로 따로 묶는다. 신상 = 전표 날짜 전에 우리 매장 수불이 없던 품번.

### 신상·입고 표시

`newin.js` — 우리 매장 재고·품번 조회가 불러 쓰는 공용 코드(북마크 아님). 신상 = 우리 매장에 처음 들어온 지 30일 이내, 입고 = 전에 있던 품번이 7일 안에 본사에서 다시 들어옴. RT·재매입·반품 제외. 날짜 기준은 파일 맨 위 NEW_DAYS·IN_DAYS.

### 가격 퀴즈

`price-quiz.js` — 우리 매장 재고(사이즈만 다른 줄은 한 문제) + 공식몰 사진으로 현재판매가 맞히기. 보기 4개(같은 품번 앞 두 글자 상품 가격 중 가까운 값)·직접 입력(125 = 125만원), 품번 앞 두 글자 칩, 틀린 것만. 맞힘·틀림 기록은 이 브라우저(localStorage `sewon_quiz_stats`)에 쌓이고 자주 틀린 품번이 더 자주 나온다. PC 세원 메뉴 '품번' 페이지와 폰 재고조회 탭에 있다.

### 품번 이력

`style-history.js`

```
javascript:(()=>{fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/style-history.js?t='+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw r.status;return r.text()}).then(eval).catch(e=>alert('북마크 불러오기 실패: '+e))})();
```

### 직원별 판매

`staff-sales.js`

```
javascript:(()=>{fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/staff-sales.js?t='+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw r.status;return r.text()}).then(eval).catch(e=>alert('북마크 불러오기 실패: '+e))})();
```

### 전년 동요일 매출 비교

`yoy.js`

```
javascript:(()=>{fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/yoy.js?t='+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw r.status;return r.text()}).then(eval).catch(e=>alert('북마크 불러오기 실패: '+e))})();
```

### 수요 미팅 준비

`meeting.js` — 매주 수요일 미팅에서 나오는 질문의 답을 세원 숫자(이번 주 타겟·매출, 지난 4주 판매, 신규/기존)로 만든다. 확보 고객·메모는 그 PC(localStorage `sewon_meeting`)에만 두고 이름은 가운데를 가린다. 입점 수·행사 소식은 보고 글(`sewon_weeknote`)에서 읽기만 한다. `say`는 수요일까지 마지막으로 본 숫자로, 다음에 '지난주에 한 말과 실제 비교'를 만들 때 쓴다.

### 주간보고 글

`weekly-note.js` — 세원 판매 숫자(한 주·전년 같은 주·전년 다음 주, 신규/기존은 가입일 기준)와 직접 붙여넣은 소식·메일을 합쳐 주간보고 칸별 글과 다음 주 계획 초안을 만든다. 문장은 코드에 정해 둔 문구를 주차마다 바꿔 쓰는 방식이라 AI·유료 기능이 없다. 날짜가 다음 주에 걸친 소식은 계획에 들어간다. 행사 문자(`sewon_camp`)의 발송 인원도 읽는다. 소식과 고친 글은 그 PC(localStorage `sewon_weeknote`)에만 두고 저장소에 올리지 말 것.

### 주간 리포트

`weekly.js` — 한 주(일~토, 토요일엔 이번 주·그 외엔 지난주) 매출을 엑셀 주간 리포트 칸 순서대로 복사: 이번 주/전년 같은 주 매출, 요일별 인원 매출, 인원별 전년 매출·판매 티켓 수. 직원 순서는 직원별 판매와 같은 저장값을 씀.

```
javascript:(()=>{fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/weekly.js?t='+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw r.status;return r.text()}).then(eval).catch(e=>alert('북마크 불러오기 실패: '+e))})();
```

### 판매 내역 복사 (매장 일일 노트용)

`sales-list.js` — ('구매내역 복사' 버튼: 최근 90일 구매를 연락처·날짜·제품·금액으로 복사, 업무일지 비구매 시트의 '구매체크' 매크로가 읽음) 기간(기본: 주간 리포트와 같은 주) 판매를 영수증(날짜·직원·고객) 단위로 모아 한 줄씩 복사: 일자 | 직원 | 고객(가운데 글자 가림) | 신규/기존 | 상품명(품번) 판매구분 수량 | 금액. 연락처는 넣지 않음. 매장 일일 노트의 ‘세원 판매내역으로 구매완료 메모 채우기’에 붙여넣으면 구매완료 메모에 실제 구매 내용이 붙는다.

```
javascript:(()=>{fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/sales-list.js?t='+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw r.status;return r.text()}).then(eval).catch(e=>alert('북마크 불러오기 실패: '+e))})();
```

## RT 요청 순서 (`rt-order.js`)

우리 매장 재고·전 매장 재고 상세창(PC·폰)에 백화점·온라인 RT 요청 순서를 띄운다. 품번 조회(`product.js`)·폰 재고조회(`phone-stock.js`)에는 같은 코드가 들어 있으니 규칙이 바뀌면 세 곳을 같이 고친다.

## 같은 모델 묶기 (`groups.json`)

품번 앞부분이 달라도 같은 모델(가죽만 다름)인 것을 한 줄에 묶어 둔다. 예: `["HH0032", "HH9888"]` (Mini Roxanne). 우리 매장 재고 상세창과 폰 품번 조회의 "다른 컬러·같은 모델"에 같이 나온다. 판매 내역에 제품명이 있는 품번은 이름(가죽 이름 뺀 모델명)으로도 자동으로 묶인다.

> 폰 앱 서버 코드는 이제 비공개 봇 저장소(sbg235235/bots)의 `sewon-app/`에서 관리한다. 서버 반영은 텔레그램 `/update`. 이 `server/` 폴더는 예전 설치용 기록.

품번 조회의 '요청 답장' — 다른 매장 RT 요청 메일에 보낼 답장(이동 가능·컨디션 사진·넵 이동·불가)을 복사한다. 원래 메일에 회신으로 붙여넣어야 하므로 새 메일 창은 열지 않는다. 메일을 품번 칸(또는 메뉴 검색창)에 통째로 붙여넣으면 행낭/택배와 받는 매장을 읽어 반출등록까지 넘긴다(`__rqFrom`). 못 읽은 때만 반출등록을 열 때 고르고, 매장 이름을 누르면 바꿀 수 있다. 이동 답장한 품번은 '반출등록 전'으로 남고(localStorage `sewon_rt_out`, 30일), '반출등록 열기'는 세원 도우미의 RT 메일 기능에 매장·품번을 넘긴다. 이동 내역에 우리 매장 반출이 보이면 표시가 자동으로 사라진다.

품번 조회의 '비구매 복사' — 이름·연락처·메모를 적고 누르면 업무일지 '비구매' 시트용 한 줄(방문날짜~비고 13칸)을 복사한다. '전달사항 복사'는 같은 내용을 업무 시트 전달사항용 한 줄로 복사한다. 메모장 글을 품번 칸에 통째로 붙여넣으면 조회와 칸 채우기를 같이 한다(`__nbParse`). 날짜·상품은 자동, 고객 정보는 저장하지 않는다. 담당자 목록은 customer-card.js와 같게.

품번 조회의 '직출고 답장' — 온라인 직출고 요청 메일을 품번 칸에 통째로 붙여넣으면 우리 매장(551) 건만 골라 첫 품번을 조회하고, 출고 가능·재고 없음·제품 이상을 누르면 회신 문구를 복사한다(`__dq…`). 답장에는 품번만 적는다. 운송장번호 칸이 있는 두 번째 메일을 붙여넣으면 '출고 완료' 단계가 나온다: 운송장번호를 넣고 반출등록을 채우고(비고 = 수취고객명/운송장번호, 저장은 직접), 표가 든 완료 답장을 복사한다. 내용은 세원을 새로고침하면 사라진다. 출고 파일(비번 걸린 엑셀)을 놓으면 `xl-unlock.js`가 그 PC 안에서 비번만 풀어 다시 저장한다(내용은 원본 그대로, 비번은 코드에 적지 말 것). 같은 칸에 비번 없는 송장 엑셀을 놓으면 비번을 걸어 `날짜송장_551.xlsx`로 저장한다.

품번 조회에서 '다이어리' 검색(버튼은 없음) — 다이어리류는 이름이 제각각이라 품번 앞글자(NQ 커버 · NL 노트 · NZ 속지)로 세원 품번 목록과 official-names.tsv에서 찾아 전 매장에 남은 것만 보여 준다(`__diary`).

품번 조회의 '구매 고객' — 이 품번(또는 모든 색상)을 우리 매장에서 산 고객을 판매 내역에서 찾아 보여 주고 명단을 복사한다. 접혀 있다가 펼칠 때만 조회하고, 어디에도 저장하지 않는다. 반품한 고객은 뺀다. 2022년 초까지 옛 품번(MA…)으로 팔린 같은 제품명도 합쳐 '옛 품번'으로 표시한다.

`ship.js` — 택배 보내기: 매장(주소·대표전화는 ship.js의 BASE, 고친 것은 이 PC에만 저장)이나 붙여넣은 글에서 받는 곳을 채워, 일양로지스 라벨출력 '복수건' 양식 엑셀을 저장한다. 고객 정보는 저장하지 않는다. 물품가격은 필수 칸이라 10000을 자동으로 넣는다.

'일양 프로그램 열기' 버튼은 PC 레지스트리(HKCU\Software\Classes\sewon-ilyang)에 등록한 주소로 ILWayBill.exe를 연다. 비밀번호는 다루지 않는다.

탭 숨김: 탭을 쓴 날을 이 PC(localStorage sewon_use)에 세고, 2주 센 뒤부터 최근 30일에 안 쓴 탭을 숨긴다(메뉴 검색·'더보기'로 열면 다시 보임). 매장 이동·바이백 정리·이동내역·택배 보내기·재고 실사는 더보기에도 없고 메뉴 검색으로만 연다(PAGES의 2).

(async()=>{
if(!window.SEWON_PROXY&&!/ubipos\.com$/i.test(location.hostname)){location.href='http://www.ubipos.com/mulberry/';alert('세원으로 이동했어요. 페이지가 열리면 재고조회를 한 번 더 눌러 주세요.');return;}
const BASE=location.origin+'/mulberry',ME='551';
const dec=async r=>new TextDecoder('euc-kr').decode(await r.arrayBuffer());
const won=v=>(Number(String(v).replace(/[^\d]/g,''))||0).toLocaleString('ko-KR');
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const mimg=(code,big)=>{const k='G_'+String(code).trim().toUpperCase().replace('/','_');return {a:'https://images.mulberry.com/i/mulberrygroup/'+k+'?$largeThumb$',b:'https://images.mulberry.com/s/mulberrygroup/'+k+'_IS?w='+(big?700:160)};};
const imgTag=(code,big)=>{const u=mimg(code,big);return '<img class="'+(big?'pimg':'pthumb')+'" src="'+u.a+'" data-b="'+u.b+'" onerror="if(this.dataset.b){this.src=this.dataset.b;this.dataset.b=\'\'}else{this.style.display=\'none\'}" alt="">';};
const img=q=>'https://www.google.com/search?tbm=isch&q='+encodeURIComponent(q);
  // ===== RT 요청 순서 (백화점 2025.01 기준 · 온라인 FY27 기준) =====
  // 백화점: 위(1)일수록 상위 매장. (신세계 강남·현대 목동·롯데 대구는 철수해서 뺌) 재고 같으면 하위 매장(숫자 큰 쪽)부터 요청
  var RT_DEPT = [
    { nm: '현대 판교', lv: 1, top3: 1, code: '561', re: /판교/ },
    { nm: '롯데 본점', lv: 1, top3: 1, code: '552', re: function (s) { return /본점/.test(s) && !/부산/.test(s); } },
    { nm: '스타필드 하남', lv: 2, code: '567', re: /하남/ },
    { nm: '롯데 월드타워', lv: 3, code: '554', re: /월드|타워|잠실/ },
    { nm: '롯데 수원', lv: 4, code: '573', re: /수원/ },
    { nm: '롯데 부산', lv: 5, code: '551', re: /부산/ },
    { nm: '신세계 대전', lv: 6, code: '569', re: /대전/ }
  ];
  // 온라인(M.COM) 순서
  var RT_ONL = ['554', '551', '569', '573', '567', '552', '561'];
  function __rtStore(r) {
    var s = String(r.store || '').replace(/\s+/g, ''), c = String(r.storeCode || '');
    var hit = RT_DEPT.filter(function (d) { return d.code && d.code === c; })[0];
    if (hit) return hit;
    return RT_DEPT.filter(function (d) { return !d.code && (typeof d.re === 'function' ? d.re(s) : d.re.test(s)); })[0] || null;
  }
  function __rtEsc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function __rtOrder(rows, me) {
    var bySize = {};
    rows.forEach(function (r) { var k = r.size || ''; (bySize[k] = bySize[k] || []).push(r); });
    var sizes = Object.keys(bySize), multi = sizes.length > 1;
    var td = 'padding:2px 5px;border-bottom:1px solid #eee';
    var dept = '', onl = '', top = null;
    sizes.forEach(function (sz) {
      var list = bySize[sz];
      var head = multi ? '<div style="font-weight:bold;margin:6px 0 2px">사이즈 ' + __rtEsc(sz || '-') + '</div>' : '';
      // 백화점
      var ok = [], no = [];
      list.forEach(function (r) {
        if (r.storeCode === me || !(r.real > 0)) return;
        var d = __rtStore(r); if (!d) return;
        var x = { r: r, d: d };
        if (d.top3 && r.real < 3) no.push(x); else ok.push(x);
      });
      ok.sort(function (a, b) { return b.r.real - a.r.real || b.d.lv - a.d.lv; });
      if (!top) top = ok.slice(0, 2).map(function (x, i) { return (i + 1) + '순위 <b>' + __rtEsc(x.d.nm) + '(' + __rtEsc(x.r.storeCode) + ') ' + x.r.real + '개</b>'; });
      var h = '';
      ok.forEach(function (x, i) {
        var tag = x.r.real >= 3 ? '<span style="color:#1a7f37">3개 이상</span>' : '';
        if (x.d.top3) tag = '<span style="color:#b36b00">Top3 · 2개는 남기기</span>';
        h += '<tr' + (i === 0 ? ' style="background:#e9f7ec;font-weight:bold"' : '') + '><td style="' + td + ';width:18px">' + (i + 1) + '</td><td style="' + td + ';text-align:left">' + __rtEsc(x.r.store) + ' <b>' + __rtEsc(x.r.storeCode) + '</b></td><td style="' + td + ';white-space:nowrap">' + x.r.real + '개</td><td style="' + td + ';text-align:left;font-size:11px">' + tag + '</td></tr>';
      });
      no.forEach(function (x) {
        h += '<tr style="color:#aaa"><td style="' + td + '">–</td><td style="' + td + ';text-align:left">' + __rtEsc(x.r.store) + ' <b>' + __rtEsc(x.r.storeCode) + '</b></td><td style="' + td + ';white-space:nowrap">' + x.r.real + '개</td><td style="' + td + ';text-align:left;font-size:11px">Top3 최소 2pcs 유지 · 요청 X</td></tr>';
      });
      dept += head + (h ? '<table style="width:100%;border-collapse:collapse;margin:0">' + h + '</table>' : '<div style="color:#888">요청할 수 있는 백화점 매장이 없어요.</div>');
      // 온라인
      var on = list.filter(function (r) { return RT_ONL.indexOf(r.storeCode) >= 0 && r.real > 0; });
      on.sort(function (a, b) { return b.real - a.real || RT_ONL.indexOf(a.storeCode) - RT_ONL.indexOf(b.storeCode); });
      var g = '';
      on.forEach(function (r, i) {
        g += '<tr' + (i === 0 ? ' style="background:#e8f0fb;font-weight:bold"' : '') + '><td style="' + td + ';width:18px">' + (i + 1) + '</td><td style="' + td + ';text-align:left">' + __rtEsc(r.store) + ' <b>' + __rtEsc(r.storeCode) + '</b>' + (r.storeCode === me ? ' <span style="color:#6b3d8f">(우리)</span>' : '') + '</td><td style="' + td + ';white-space:nowrap">' + r.real + '개</td><td style="' + td + ';font-size:11px;color:#888">M.COM ' + (RT_ONL.indexOf(r.storeCode) + 1) + '위</td></tr>';
      });
      onl += head + (g ? '<table style="width:100%;border-collapse:collapse;margin:0">' + g + '</table>' : '<div style="color:#888">재고 있는 온라인 대상 매장이 없어요.</div>');
    });
    var sm = 'color:#666;font-size:11px;line-height:1.55;margin:4px 0 2px';
    var line = top && top.length ? top.join(' · ') : '<span style="color:#888">요청할 매장 없음</span>';
    if (multi) line = '사이즈별로 보기';
    return '<details style="margin:6px 0;border:1px solid #d9cce6;border-radius:6px;padding:3px 8px;font-size:12px;background:#fbf9fd">' +
      '<summary style="cursor:pointer;padding:2px 0;color:#444"><b style="color:#6b3d8f">RT</b> ' + line + '</summary>' + dept +
      '<details style="' + sm + '"><summary style="cursor:pointer">백화점 규칙</summary>' +
      '· 재고 많은 매장부터 (3개 이상 있으면 그 매장)<br>· 재고 같으면 하위 매장부터: 대전 → 부산 → 수원 → 월드타워 → 하남 → 판교·본점<br>' +
      '· 현대판교·롯데본점(Top3)은 SKU당 2pcs 유지<br>· 메일 제목 맨 앞에 <b>[매장RT]</b><br>· 고객 상태 비교로는 요청 불가 · 홀딩 중이어도 다른 매장 판매면 이동<br>' +
      '· 불량은 수선 먼저, 수선 불가는 MD 레포트 · 사소한 스크래치·DP 상품은 상태 공유 후 합의<br>· MD 지시가 있으면 MD 지시 우선</details>' +
      '<details style="margin:4px 0 2px"><summary style="cursor:pointer;color:#2e5e8f;font-weight:bold">💻 온라인 요청 순서</summary>' + onl +
      '<div style="' + sm + '">· 재고 많은 매장부터 · 같으면 M.COM 순(월드타워 → 부산 → 대전 → 수원 → 하남 → 본점 → 판교)<br>· Retail 공유메일 기준 <b>행사 진행 매장은 빼고</b> 다음 순서로<br>· 재고 이동·전산 처리는 <b>오후 3시까지</b> · 오배송은 최종 출고 매장이 고객 연락·전산 처리</div></details></details>';
  }


/* ===== PC와 같이 쓰는 기능 =====
   최근 품번·대충 친 품번 찾기는 menu.js와 같은 코드(고칠 때 둘 다), RT 순서·요청 메일·신상 표시는 PC와 같은 파일을 불러옴 */
  // 최근 본 품번 5개: 품번 조회·품번 이력·재고 창이 같이 씀 (이 PC에만 저장). add를 주면 맨 앞에 넣고, 목록을 돌려줌
  window.sewonRecent = function (add) {
    var K = 'sewon_recent_code', L = []; try { L = JSON.parse(localStorage.getItem(K) || '[]'); } catch (e) {}
    if (!Array.isArray(L)) L = [];
    if (add) { add = String(add).trim().toUpperCase(); L = [add].concat(L.filter(function (c) { return c !== add; })).slice(0, 5); try { localStorage.setItem(K, JSON.stringify(L)); } catch (e) {} }
    return L;
  };
  // 대충 친 품번(7941275110, 7941/275110, 앞 영문자 생략) → 실제 품번 목록
  window.sewonFindCode = async function (q) {
    q = String(q || '').toUpperCase().replace(/\s+/g, '');
    var find = async function (k) {
      var h = new TextDecoder('euc-kr').decode(await (await fetch('/mulberry/00_Common/Popup/Pop_Style_Reg.asp?txt_styleno=' + encodeURIComponent(k) + '&sdate=', { credentials: 'include' })).arrayBuffer()), o = {};
      (h.match(/SetValue\([^)]*\)/g) || []).forEach(function (s) {
        var a = (s.match(/'[^']*'/g) || []).map(function (v) { return v.slice(1, -1).trim().toUpperCase(); });
        var c = [a[3], a[1], a[2]].filter(function (v) { return /^[A-Z]{2}\d{4}\//.test(v || ''); })[0]; if (c) o[c] = 1;
      });
      return Object.keys(o).sort();
    };
    if (q.replace(/\W/g, '').length < 3) return [];
    var l = await find(q); if (l.length) return l;
    var m = q.replace(/[\/\-.]/g, '').match(/^([A-Z]{0,2}\d{4})([0-9A-Z]{1,8})$/); if (!m) return l;
    return (await find(m[1] + '/' + m[2].slice(0, 3))).filter(function (c) { c = c.split('/')[1]; return (/\D/.test(m[2]) ? c : c.replace(/\D/g, '')).indexOf(m[2]) === 0; });
  };
const SHARED=(async()=>{for(const f of ['rt-order.js','rt-mail.js','newin.js'])try{const r=await fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/'+f+'?t='+Date.now(),{cache:'no-store'});if(r.ok)(0,eval)(await r.text());}catch(e){}})();
const recents=()=>{const l=window.sewonRecent();return l.length?'<div class="rec"><span>최근</span>'+l.map(c=>'<button data-rec="'+esc(c)+'">'+esc(c)+'</button>').join('')+'</div>':'';};
const HOME=()=>recents()+'<div class="msg">품번을 입력하세요. 숫자만 쳐도 돼요. 예: RL6665, 7941275110</div>';

/* 품번 검색 (일부 입력 가능) */
async function searchStyle(q){
const txt=await dec(await fetch(BASE+'/00_Common/Popup/Pop_Style_Reg.asp?'+new URLSearchParams({txt_styleno:q,sdate:''}),{credentials:'include'}));
return [...txt.matchAll(/SetValue\(([^)]*)\)/g)]
.map(m=>[...m[1].matchAll(/'([^']*)'/g)].map(x=>x[1].trim()))
.filter(a=>a.length>=7)
.map(a=>({closed:a[0],code:a[1],name:a[2]||a[1],sizest:a[4],fprice:a[5],nprice:a[6]}))
.filter((t,i,arr)=>arr.findIndex(x=>x.code===t.code)===i);
}
/* 매장별 재고 */
let primed=false,lastDiag='',badSession=false;
async function stockOnce(t){
const body=new URLSearchParams({h_act_yn:'Y',h_colornm:'',txt_sizest:t.sizest||'',txt_styleno:t.code,txt_color:'',txt_size:'',Rdo_Gu:'A',txt_stylename:'',txt_fprice:'',txt_nprice:'',txt_sdate:today()});
const html=await dec(await fetch(BASE+'/04_Stock/P04011FR.asp',{method:'POST',credentials:'include',referrer:BASE+'/04_Stock/ZZ_Main_Frame.asp?menu=01',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:body.toString()}));
const doc=new DOMParser().parseFromString(html,'text/html');
if(/ORA-|OraOLEDB/i.test(html))badSession=true;
lastDiag='응답 '+html.length+'자 · '+(doc.body?doc.body.textContent.replace(/\s+/g,' ').trim().slice(0,120):'');
let color='';
return [...doc.querySelectorAll('tr')]
.map(tr=>[...tr.cells].map(c=>c.textContent.trim()))
.filter(c=>c.length>=10&&/^\d+$/.test(c[0]))
.map(c=>{if(c[1])color=c[1];return {color,size:c[2],code:c[3],store:c[4],sys:+String(c[7]).replace(/[^\d-]/g,'')||0,real:+String(c[9]).replace(/[^\d-]/g,'')||0};});
}
/* 세원 세션 정보(매장·DB 설정)는 전체 화면(Frame.asp)이 열릴 때 채워져서,
보이지 않는 창에 세원 전체 화면과 재고 메뉴를 실제로 열어 둔 뒤 조회 */
let SF=null;
function findW(w,re){try{if(re.test(w.location.pathname))return w;for(let i=0;i<w.frames.length;i++){const r=findW(w.frames[i],re);if(r)return r;}}catch(e){}return null;}
async function prime(){
if(SF&&SF.isConnected){primed=true;return;}
const f=document.createElement('iframe');
f.setAttribute('sandbox','allow-forms allow-scripts allow-same-origin allow-modals');
f.style.cssText='position:fixed;left:-10000px;top:0;width:1000px;height:700px;border:0';
f.src=BASE+'/ZZ_FRAME/Frame.asp';
(document.body||document.documentElement).appendChild(f);SF=f;
let main=null;
for(let i=0;i<40;i++){await sleep(250);main=f.contentWindow&&findW(f.contentWindow,/ZZ_Main_Frame\.asp/i);if(main&&main.document.readyState==='complete')break;}
try{
const L=findW(f.contentWindow,/Left_Menu_Frame\.asp/i);if(L)L.location.href=BASE+'/ZZ_FRAME/Left_Menu_Frame.asp?pick=04&menu=01';
if(main)main.location.href=BASE+'/04_Stock/ZZ_Main_Frame.asp?menu=01';
}catch(e){}
for(let i=0;i<40;i++){await sleep(250);const m=findW(f.contentWindow,/04_Stock\/ZZ_Main_Frame/i);if(m&&m.document.readyState==='complete'&&m.document.forms.fm)break;}
primed=true;
}
/* 마지막 방법: 보이지 않는 창의 세원 재고 화면에 직접 입력하고 조회 */
async function stockViaPage(t){
await prime();
const m=SF&&findW(SF.contentWindow,/04_Stock\/ZZ_Main_Frame/i);
if(!m||!m.document.forms.fm||typeof m.sbSelect!=='function')return [];
const d=m.document.forms.fm;
const setv=(n,v)=>{if(d[n])d[n].value=v;};
setv('txt_styleno',t.code);setv('txt_stylename',t.name);setv('txt_fprice',won(t.fprice));setv('txt_nprice',won(t.nprice));setv('txt_sizest',t.sizest||'');setv('txt_color','');setv('txt_size','');
const r0=findW(m,/P04011FR/i);const old=r0&&r0.document;
m.sbSelect();
for(let i=0;i<60;i++){
await sleep(250);const r=findW(m,/P04011FR/i);
if(r&&r.document!==old&&r.document.readyState==='complete'){
let color='';
lastDiag='화면 조회 · '+r.document.body.textContent.replace(/\s+/g,' ').trim().slice(0,120);
return [...r.document.querySelectorAll('tr')].map(tr=>[...tr.cells].map(c=>c.textContent.trim())).filter(c=>c.length>=10&&/^\d+$/.test(c[0]))
.map(c=>{if(c[1])color=c[1];return {color,size:c[2],code:c[3],store:c[4],sys:+String(c[7]).replace(/[^\d-]/g,'')||0,real:+String(c[9]).replace(/[^\d-]/g,'')||0};});
}
}
return [];
}
async function stock(t){
return await stockOnce(t);
}
/* 세원 화면을 우리 화면으로 바꿀 때 세원의 '창 닫힘 → 로그아웃' 처리가 돌지 않게 막음 */
function quiet(w){try{w.onunload=null;w.onbeforeunload=null;w.onpagehide=null;const b=w.document&&w.document.body;if(b){b.onunload=null;b.onbeforeunload=null;b.removeAttribute&&b.removeAttribute('onunload');b.removeAttribute&&b.removeAttribute('onbeforeunload');}}catch(e){}try{for(let i=0;i<w.frames.length;i++)quiet(w.frames[i]);}catch(e){}}
const KEY='ybp_login';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function loggedIn(){
try{const t=await dec(await fetch(BASE+'/ZZ_FRAME/Left_Menu_Frame.asp',{credentials:'include'}));return /Log\s*Out/i.test(t);}catch(e){return false;}
}
function findPw(w){
try{const p=w.document.querySelector('input[type=password]');if(p)return {w,p};for(let i=0;i<w.frames.length;i++){const r=findPw(w.frames[i]);if(r)return r;}}catch(e){}
return null;
}
async function doLogin(id,pw){
const f=document.createElement('iframe');
f.style.cssText='position:fixed;left:-10000px;top:0;width:1000px;height:700px;border:0';
f.setAttribute('sandbox','allow-forms allow-scripts allow-same-origin allow-modals');
f.src=BASE+'/';
(document.body||document.documentElement).appendChild(f);
let hit=null;
for(let i=0;i<40&&!hit;i++){await sleep(250);hit=f.contentWindow&&findPw(f.contentWindow);}
if(!hit){f.remove();throw new Error('로그인 화면을 찾지 못했어요.');}
const d=hit.w.document,p=hit.p,form=p.form;
const ins=[...(form||d).querySelectorAll('input')].filter(x=>!x.type||/^(text|email|tel)$/i.test(x.type));
const before=ins.filter(x=>x.compareDocumentPosition(p)&Node.DOCUMENT_POSITION_FOLLOWING);
const idBox=before[before.length-1]||ins[0];
if(idBox){idBox.value=id;idBox.dispatchEvent(new Event('input',{bubbles:true}));}
p.value=pw;p.dispatchEvent(new Event('input',{bubbles:true}));
/* 세원 자체 로그인 함수를 거쳐야 매장·DB 정보가 세션에 들어가므로, 화면의 로그인 버튼(자바스크립트)을 우선 사용 */
const w=hit.w;
const jsBtn=[...d.querySelectorAll('a,img,input,button,span,div,td')].find(e=>/javascript:|\(/.test((e.getAttribute('onclick')||'')+(e.getAttribute('href')||''))&&/log|chk|check|submit|sb/i.test((e.getAttribute('onclick')||'')+(e.getAttribute('href')||'')));
const fnName=(()=>{const src=[...d.scripts].map(x=>x.text).join('\n');const m=src.match(/function\s+(\w*(?:[Ll]ogin|[Ll]ogIn|[Cc]heck|[Cc]hk)\w*)\s*\(/);return m&&typeof w[m[1]]==='function'?m[1]:null;})();
if(jsBtn){jsBtn.click();}
else if(fnName){try{w[fnName]();}catch(e){}}
else{
['keydown','keypress','keyup'].forEach(t=>p.dispatchEvent(new w.KeyboardEvent(t,{key:'Enter',keyCode:13,which:13,bubbles:true})));
await sleep(600);
if(f.contentWindow&&findPw(f.contentWindow)){const b=(form||d).querySelector('input[type=image],input[type=submit],button');if(b)b.click();else if(form)form.submit();}
}
for(let i=0;i<40;i++){await sleep(400);if(await loggedIn()){f.remove();return true;}}
f.remove();return false;
}
/* 세원 화면에서 확대돼 있던 배율·스크롤을 원래대로 */
function fixView(){
const go=()=>{try{window.scrollTo(0,0);}catch(e){}};
go();setTimeout(go,50);setTimeout(go,300);
setTimeout(()=>{const m=document.getElementById('yvp');if(m)m.setAttribute('content','width=device-width,initial-scale=1');},800);
}
function loginForm(msg){
quiet(window);document.open();
document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" id="yvp" content="width=device-width,initial-scale=1,minimum-scale=1,maximum-scale=1"><title>재고조회 로그인</title><style>body{margin:0;padding:20px;font:16px -apple-system,sans-serif;background:#f6f2f9;color:#222}h2{color:#5b2c83}input{display:block;width:100%;box-sizing:border-box;font-size:18px;padding:12px;margin:8px 0;border:1px solid #ccc;border-radius:8px}button{width:100%;font-size:17px;padding:12px;border:0;border-radius:8px;background:#5b2c83;color:#fff;margin-top:8px}.m{color:#c62828;margin:8px 0}.n{color:#777;font-size:13px;margin-top:14px;line-height:1.5}</style></head><body>'+
'<h2>세원 로그인</h2>'+(msg?'<div class="m">'+esc(msg)+'</div>':'')+
'<input id="li" placeholder="아이디" autocapitalize="off" autocomplete="username"><input id="lp" type="password" placeholder="비밀번호" autocomplete="current-password"><button id="lb">로그인하고 재고조회</button>'+
'<div class="n">한 번 로그인하면 이 폰의 사파리에 저장돼서, 다음부터는 재고조회만 누르면 자동으로 로그인돼요.</div></body></html>');
document.close();fixView();
document.getElementById('lb').onclick=async()=>{
const id=document.getElementById('li').value.trim(),pw=document.getElementById('lp').value;
if(!id||!pw)return;
document.getElementById('lb').textContent='로그인 중…';
let ok=false;try{ok=await doLogin(id,pw);}catch(e){}
if(ok){try{localStorage.setItem(KEY,JSON.stringify({id,pw}));}catch(e){}openUI();}
else loginForm('로그인에 실패했어요. 아이디·비밀번호를 확인해 주세요.');
};
}
async function start(){
try{localStorage.removeItem(KEY);}catch(e){}
if(await loggedIn())return openUI();
alert(window.SEWON_PROXY?'세원에 한 번 로그인해 주세요. 로그인해서 세원 화면이 뜨면 홈 화면의 세원 아이콘을 다시 누르면 돼요. (서버가 로그인을 계속 유지해요)':'세원에 먼저 로그인해 주세요. 로그인해서 메인 화면이 뜨면 재고조회를 다시 누르면 돼요.');
location.href=BASE+'/';
}
const CSS='#scan{position:fixed;inset:0;background:#000;z-index:99}#scan video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}#scan .frame{position:absolute;left:10%;right:10%;top:50%;aspect-ratio:1;transform:translateY(-50%);border:3px solid #fff;border-radius:12px;box-shadow:0 0 0 9999px rgba(0,0,0,.4)}#scan .frame.ok{border-color:#4caf50}#scan .shint{position:absolute;top:10%;left:0;right:0;text-align:center;color:#fff;font-size:15px;padding:0 16px}#scan .sbar{position:absolute;bottom:28px;left:0;right:0;display:flex;gap:12px;justify-content:center}#scan .sbar button{font-size:17px;padding:12px 20px;border:0;border-radius:10px;background:#fff;color:#5b2c83;font-weight:bold}*{box-sizing:border-box}body{margin:0;font:16px -apple-system,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;color:#222;background:#f6f2f9}'+
'.top{position:sticky;top:0;background:#5b2c83;padding:10px;display:flex;gap:8px;z-index:9}'+
'.top input{flex:1;font-size:18px;padding:10px;border:0;border-radius:8px;text-transform:uppercase;min-width:0}'+
'.top button{font-size:16px;padding:0 12px;border:0;border-radius:8px;background:#fff;color:#5b2c83;font-weight:bold}'+
'.pimg{display:block;width:100%;max-height:340px;object-fit:contain;background:#fff;border-radius:8px;margin-bottom:10px}.pthumb{width:56px;height:56px;object-fit:contain;float:right;margin-left:8px;background:#fff;border-radius:6px}'+
'.rec{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:6px}.rec span{color:#888;font-size:13px}.rec button{height:34px;padding:0 10px;border:1px solid #d8cfe2;border-radius:17px;background:#f5effa;color:#5b2c83;font-size:14px}'+
'#out{padding:10px}.msg{color:#777;padding:14px 4px}'+
'.card{background:#fff;border-radius:10px;padding:12px;margin-bottom:10px;box-shadow:0 1px 3px rgba(0,0,0,.08)}'+
'.pick{display:block;width:100%;text-align:left;border:0;font-size:15px}.pick b{display:block;font-size:16px;color:#5b2c83}.pick span{color:#666;font-size:14px}'+
'.nm{font-size:18px;font-weight:bold;color:#5b2c83;word-break:break-all}.sub{color:#555;font-size:14px;margin-top:4px;line-height:1.6}'+
'.big{display:flex;gap:8px;margin-top:10px}.big div{flex:1;background:#f3eef7;border-radius:8px;padding:8px;text-align:center;font-size:13px;color:#555}.big b{display:block;font-size:24px;color:#222}.big .me b{color:#1a7f37}'+
'.btn{display:inline-block;margin:8px 6px 0 0;padding:8px 12px;border-radius:8px;background:#f3eef7;color:#5b2c83;text-decoration:none;font-size:14px;border:0}'+
'.row{display:flex;align-items:center;background:#fff;border-radius:8px;padding:10px 12px;margin-bottom:6px}.row .s{flex:1;min-width:0}.row .s small{color:#888;font-size:12px}'+
'.row .z{color:#666;font-size:14px;margin:0 10px}.row .r{font-size:20px;font-weight:bold;min-width:32px;text-align:right}'+
'.row.me{background:#dff3e4}.row.has .r{color:#5b2c83}.row.zero{opacity:.55}.red{color:#c62828}'+
'.tabs{display:flex;gap:8px;padding:10px 10px 0}.tabs button{flex:1;font-size:15px;padding:11px 6px;border:1px solid #5b2c83;border-radius:10px;background:#fff;color:#5b2c83;font-weight:bold}'+
/* 우리 매장·전 매장 재고(PC용 화면)를 폰 화면에 맞게 */
'#sewon_stock_gallery,#sewon_all_stock{inset:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;font-size:14px!important;z-index:50!important;padding-top:env(safe-area-inset-top)}#sewon_stock_gallery>div:first-of-type,#sewon_all_stock>div:first-of-type{padding:10px!important;gap:8px!important}#sewon_stock_gallery>div:first-of-type>b,#sewon_all_stock>div:first-of-type>b{order:0;font-size:18px!important}#sewon_stock_gallery [data-x],#sewon_all_stock [data-x]{order:1;margin-left:auto;font-size:26px!important;padding:0 6px!important}#sewon_stock_gallery [data-sum],#sewon_all_stock [data-sum]{order:2;flex-basis:100%;font-size:13px}#sewon_stock_gallery>div:first-of-type>span[style*="flex:1"],#sewon_all_stock>div:first-of-type>span[style*="flex:1"]{display:none}#sewon_stock_gallery [data-q],#sewon_all_stock [data-q]{order:3;flex-basis:100%;width:auto!important;font-size:17px!important;padding:10px!important;border-radius:8px!important}#sewon_stock_gallery select,#sewon_all_stock select{order:4;flex:1;min-width:0;font-size:15px!important;padding:8px 4px!important;border-radius:8px!important}#sewon_stock_gallery [data-chips],#sewon_all_stock [data-chips]{white-space:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;padding:8px!important}#sewon_stock_gallery .chip,#sewon_all_stock .chip{font-size:14px!important;padding:5px 12px!important;border-radius:14px!important}#sewon_stock_gallery .grid,#sewon_all_stock .grid{grid-template-columns:1fr 1fr!important;gap:8px!important;padding:8px!important}#sewon_stock_gallery .card .c,#sewon_all_stock .card .c{font-size:13px!important}#sewon_stock_gallery .mod>div,#sewon_all_stock .mod>div{width:100%!important;max-width:none!important;max-height:100%!important;height:100%;border-radius:0!important;padding:12px!important;padding-top:calc(12px + env(safe-area-inset-top))!important;box-sizing:border-box}#sewon_stock_gallery .mod [data-mx],#sewon_all_stock .mod [data-mx]{font-size:26px!important}#sewon_stock_gallery .mod [style*="min-width"],#sewon_all_stock .mod [style*="min-width"]{min-width:0!important;flex-basis:100%!important}#sewon_stock_gallery .mod .big,#sewon_all_stock .mod .big{max-height:46vh!important}#sewon_stock_gallery .mod table,#sewon_all_stock .mod table{width:100%;font-size:14px;margin-top:8px}'+
/* 가격 퀴즈 폰 화면 */
'#sewon_price_quiz{inset:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;font-size:14px!important;z-index:50!important;padding-top:env(safe-area-inset-top)}#sewon_price_quiz>div:first-of-type{padding:10px!important;gap:6px!important}#sewon_price_quiz [data-x]{font-size:26px!important;padding:0 6px!important}#sewon_price_quiz [data-sum]{order:9;flex-basis:100%;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#sewon_price_quiz>div:first-of-type{padding:6px 10px!important}#sewon_price_quiz>div:first-of-type .chip{padding:4px 10px!important}#sewon_price_quiz [data-chips]{padding:5px 8px!important}#sewon_price_quiz .res{min-height:20px!important;margin-top:6px!important;font-size:14px!important}#sewon_price_quiz .q>.side>div[style*="margin-top:8px"]{display:none}#sewon_price_quiz .chip{font-size:14px!important;padding:6px 12px!important;border-radius:14px!important}#sewon_price_quiz [data-chips]{white-space:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;padding:8px!important}#sewon_price_quiz .wrap{padding:8px!important}#sewon_price_quiz .q{padding:12px!important;gap:10px!important}#sewon_price_quiz .pic{flex:0 0 100%!important;height:30vh;border-radius:8px!important}#sewon_price_quiz .nm{font-size:18px!important;margin:2px 0 0!important}#sewon_price_quiz .en{margin-bottom:6px!important;font-size:12px!important}#sewon_price_quiz .opt{min-height:50px;font-size:17px!important}#sewon_price_quiz .opts{gap:6px!important}#sewon_price_quiz .nx{padding:6px 12px!important}#sewon_price_quiz .inp{font-size:22px!important}';
function openUI(){
quiet(window);document.open();
document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" id="yvp" content="width=device-width,initial-scale=1,minimum-scale=1,maximum-scale=1"><title>재고조회</title><style>'+CSS+'</style></head><body>'+
'<div class="top"><input id="q" placeholder="품번 또는 한글 제품명 (예: 미니 록산느)" autocapitalize="characters" autocomplete="off" enterkeyhint="search"><button id="go">조회</button><button id="cam" aria-label="바코드 촬영">📷</button><input id="camf" type="file" accept="image/*" capture="environment" style="display:none"></div>'+
'<div class="tabs"><button data-t="stock-gallery.js">우리 매장 재고</button><button data-t="all-stock.js">전 매장 재고</button><button data-t="price-quiz.js">가격 퀴즈</button></div>'+
'<div id="out">'+HOME()+'</div></body></html>');
document.close();fixView();
const $=id=>document.getElementById(id);
const out=$('out');
/* 우리 매장 재고·전 매장 재고: PC 메뉴와 같은 코드를 불러와 폰 화면에 맞춰 띄움 */
/* 화면 기록: 주소 뒤 #로 지금 화면을 기억 → 새로고침해도 그 화면, 뒤로·앞으로 가기도 됨 */
const PANELS={'stock-gallery.js':'sewon_stock_gallery','all-stock.js':'sewon_all_stock','price-quiz.js':'sewon_price_quiz'};
let navBusy=false,justRan=false;
function navSet(h,replace,st){if(navBusy)return;const want='#'+encodeURIComponent(h).replace(/%3D/g,'=');if(location.hash===want)return;try{history[replace?'replaceState':'pushState'](st||null,'',want);}catch(e){}}
function closePanels(){Object.values(PANELS).forEach(id=>{const o=document.getElementById(id);if(o)o.remove();});}
async function openTab(f){
const b=document.querySelector('.tabs [data-t="'+f+'"]');if(!b)return;
const lab=b.textContent;closePanels();navSet('t='+f);b.textContent='불러오는 중…';
try{const r=await fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/'+f+'?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error(r.status);(0,eval)(await r.text());}
catch(err){alert(lab+' 불러오기 실패: '+err.message);}
b.textContent=lab;
/* ✕로 닫으면 이전 화면으로 */
const id=PANELS[f],me='#t='+encodeURIComponent(f);
const w=setInterval(()=>{if(location.hash!==me){clearInterval(w);return;}if(!document.getElementById(id)){clearInterval(w);history.back();}},400);
}
document.querySelector('.tabs').onclick=e=>{const b=e.target.closest('[data-t]');if(b)openTab(b.getAttribute('data-t'));};
async function navApply(){
let h='';try{h=decodeURIComponent(location.hash.slice(1));}catch(e){}
navBusy=true;
try{
if(!/^t=/.test(h))closePanels();
if(!h)show(HOME());
else if(/^[sd]=/.test(h)){$('q').value=h.slice(2);await run();}
else if(/^t=/.test(h)){const f=h.slice(2),id=PANELS[f];if(id&&!document.getElementById(id)){navBusy=false;closePanels();const b=document.querySelector('.tabs [data-t="'+f+'"]');if(b){const lab=b.textContent;b.textContent='불러오는 중…';try{const r=await fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/'+f+'?t='+Date.now(),{cache:'no-store'});(0,eval)(await r.text());}catch(e){}b.textContent=lab;const me='#t='+encodeURIComponent(f);const w=setInterval(()=>{if(location.hash!==me){clearInterval(w);return;}if(!document.getElementById(id)){clearInterval(w);history.back();}},400);}}}
}finally{navBusy=false;}
}
window.addEventListener('popstate',navApply);
(async()=>{try{if(!window.sewonOfficial||!window.sewonMat)(0,eval)(await (await fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/siblings.js?t='+Date.now(),{cache:'no-store'})).text());window.__sewonOff=await window.sewonOfficial();}catch(e){}})();
let list=[],onlyHas=true,last=null;
const show=h=>{out.innerHTML=h;window.scrollTo(0,0);};
  // 한글 검색: 한글 모델명·소재·색상을 영어 제품명 단어로 바꿔서 찾음 (모르는 단어는 알려 주면 추가)
  var KO = {
    '베이스워터': 'BAYSWATER', '알렉사': 'ALEXA', '오버사이즈': 'OVERSIZED', '오버사이즈드': 'OVERSIZED', '릴리': 'LILY', '록산느': 'ROXANNE', '록산': 'ROXANNE',
    '달리': 'DARLEY', '아이리스': 'IRIS', '앰벌리': 'AMBERLEY', '엠벌리': 'AMBERLEY', '핌리코': 'PIMLICO', '이즐링턴': 'ISLINGTON', '트리': 'TREE',
    '토트': 'TOTE', '헤리티지': 'HERITAGE', '브리프케이스': 'BRIEFCASE', '보스턴': 'BOSTON', '클로벨리': 'CLOVELLY', '칠턴': 'CHILTERN', '칠튼': 'CHILTERN',
    '백팩': 'BACKPACK', '리포터': 'REPORTER', '어반': 'URBAN', '벨티드': 'BELTED', '미니': 'MINI', '스몰': 'SMALL', '미디엄': 'MEDIUM', '라지': 'LARGE',
    '버킷': 'BUCKET', '크로셰': 'CROCHET', '크로쉐': 'CROCHET', '지퍼': 'ZIP', '지갑': 'WALLET', '카드': 'CARD', '스카프': 'SCARF', '숄더': 'SHOULDER',
    '크로스바디': 'CROSSBODY', '메신저': 'MESSENGER', '클러치': 'CLUTCH', '파우치': 'POUCH', '키링': 'KEY', '벨트': 'BELT', '바렐': 'BARREL', '배럴': 'BARREL',
    '앤서니': 'ANTONY', '안토니': 'ANTONY', '딜라일라': 'DELILAH', '세라': 'SERA', '레거시': 'LEGACY', '헤비': 'HEAVY', '그레인': 'GRAIN', '스카치그레인': 'SCOTCHGRAIN',
    '하이샤인': 'HIGHSHINE', '글로시': 'GLOSSY', '고트': 'GOAT', '크링클': 'CRINKLED', '페이턴트': 'PATENT', '스웨이드': 'SUEDE', '나일론': 'NYLON', '체크': 'CHECK',
    '블랙': 'BLACK', '오크': 'OAK', '초크': 'CHALK', '차콜': 'CHARCOAL', '체스트넛': 'CHESTNUT', '탄': 'TAN', '옥스블러드': 'OXBLOOD', '그린': 'GREEN', '핑크': 'PINK',
    '앰버': 'AMBER', '네이비': 'NAVY', '그레이': 'GREY', '화이트': 'WHITE', '크림': 'CREAM', '베이지': 'BEIGE', '블루': 'BLUE', '레드': 'RED', '버건디': 'BURGUNDY'
  };
  var KO_KEYS = Object.keys(KO).sort(function (a, b) { return b.length - a.length; });
  // 검색어 → 찾을 영어 단어 목록 (한글이 없으면 그대로 한 덩어리)
  function koTerms(raw) {
    var s = String(raw || '').trim();
    if (!/[가-힣]/.test(s)) { var t = s.toUpperCase().replace(/\s+/g, ''); return t ? [t] : []; }
    var out = [];
    s.split(/\s+/).forEach(function (w) {
      while (w) {
        var hit = KO_KEYS.filter(function (k) { return w.indexOf(k) === 0; })[0];
        if (hit) { out.push(KO[hit]); w = w.slice(hit.length); }
        else if (/^[A-Za-z0-9\/]+/.test(w)) { var m = w.match(/^[A-Za-z0-9\/]+/)[0]; out.push(m.toUpperCase()); w = w.slice(m.length); }
        else {
          // 앞부분만 친 경우 (예: 알렉 → 알렉사, 베이스 → 베이스워터)
          var pre = w.length >= 2 && KO_KEYS.filter(function (k) { return k.indexOf(w) === 0; })[0];
          out.push(pre ? KO[pre] : '?' + w); break;
        }
      }
    });
    return out;
  }
  function koMatch(x, terms) {
    if (!terms.length) return true;
    var nm = (x.name || '').toUpperCase().replace(/\s+/g, ''), cd = x.code;
    return terms.every(function (t) { return t.charAt(0) !== '?' && (nm.indexOf(t) >= 0 || cd.indexOf(t) >= 0); });
  }

async function run(){
const q=$('q').value.trim().toUpperCase();if(!q)return;
navSet('s='+q);
$('q').blur();show('<div class="msg">검색 중…</div>');
try{
if(/[가-힣]/.test(q)){
/* 한글 검색: ① 공식몰 한글 제품명 ② 판매 내역 영어 제품명(한글→영어 단어) */
const bases={},offName={};
try{if(!window.sewonOfficial||!window.sewonMat)(0,eval)(await (await fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/siblings.js?t='+Date.now(),{cache:'no-store'})).text());
const off=await window.sewonOfficial();
Object.keys(off.byModel).forEach(m=>{off.byModel[m].forEach(c=>{if(!window.sewonKoHit(m,q,c))return;const b=c.split('/')[0];bases[b]=bases[b]||m;offName[c]=m;});});}catch(e){}
const mt=window.sewonMat?window.sewonMat(q):{rest:q,ok:()=>true},terms=koTerms(mt.rest);
let nm={},nb={};try{const c0=JSON.parse(localStorage.getItem('sewon_names')||'{}');nm=c0.nm||{};nb=c0.nb||{};}catch(e){}
if(!terms.some(t=>t.charAt(0)==='?')){
Object.keys(nm).forEach(c=>{if(koMatch({name:nm[c],code:c},terms)&&mt.ok(c,'',nm[c])){const b=c.split('/')[0];bases[b]=bases[b]||nm[c];}});
Object.keys(nb).forEach(b=>{if(!mt.has&&!bases[b]&&koMatch({name:nb[b],code:b},terms))bases[b]=nb[b];});}
const bl=Object.keys(bases).slice(0,40);
if(!bl.length)return show('<div class="msg">"'+esc(q)+'" 제품을 못 찾았어요. 공식몰 이름(예: 미니 록산, 베이스워터)이나 품번으로 찾아 주세요.</div>');
list=[].concat(...await Promise.all(bl.map(b=>searchStyle(b).then(l=>l.filter(t=>{const c=t.code.toUpperCase();return c.split('/')[0]===b.toUpperCase()&&mt.ok(c,offName[c]||'',nm[c]);}).map(t=>{const c=t.code.toUpperCase();return Object.assign(t,{name:offName[c]||nm[c]||bases[b]});})).catch(()=>[]))));
if(!list.length)return show('<div class="msg">해당 제품이 없어요.</div>');
if(list.length===1)return detail(list[0]);
}else{list=await searchStyle(q);
if(!list.length){const cs=(await window.sewonFindCode(q)).slice(0,40);list=[].concat(...await Promise.all(cs.map(c=>searchStyle(c).then(l=>l.filter(t=>t.code.toUpperCase()===c)))));}}
if(!list.length)return show('<div class="msg">해당 품번이 없어요.</div>');
const exact=list.find(t=>t.code.toUpperCase()===q);
if(exact||list.length===1)return detail(exact||list[0]);
show('<div class="msg">'+list.length+'개 찾았어요. 품번을 누르세요.</div>'+list.map((t,i)=>'<button class="card pick" data-i="'+i+'">'+imgTag(t.code,false)+'<b>'+esc(t.code)+'</b><span>'+(t.name!==t.code?esc(t.name)+' · ':'')+won(t.nprice)+'원'+(t.closed==='Y'?' · <span class="red">판매마감</span>':'')+'</span></button>').join(''));
}catch(e){show('<div class="msg">오류: '+esc(e.message)+'<br>세원 로그인 상태를 확인해 주세요.</div>');}
}
const KN={"0":"정상","1":"할인","2":"가격인하","3":"균일","8":"수선","9":"기획","10":"MFO","11":"SPECIALS","12":"MFS"};
async function kindOf(t,rows){const F=+String(t.fprice).replace(/[^\d]/g,'')||0,N=+String(t.nprice).replace(/[^\d]/g,'')||0;if(!(F&&N&&N<F))return '';const r0=rows.find(r=>r.color)||rows[0]||{};const cc=(r0.color||'').split(':')[0].trim()||t.code.slice(-4);try{const q=await dec(await fetch(BASE+'/00_Common/lib/CommInfoPrcs.asp?mode=price&styleno='+encodeURI(t.code)+'&color='+encodeURI(cc)+'&size='+encodeURI(r0.size||'F')+'&sdate='+today().replace(/-/g,'')+'&type=0',{credentials:'include'}));return (q.match(/g_slekind\s*=\s*"([^"]*)"/)||[])[1]||'';}catch(e){return '';}}
async function detail(t){
navSet('d='+t.code,/^#s=/.test(location.hash)&&!justRan,justRan?{fromList:1}:null);
show('<div class="msg">재고 조회 중…</div>');
try{
const [rows]=await Promise.all([stock(t),Promise.race([SHARED,sleep(4000)])]);
window.sewonRecent(t.code);
t.kd=await kindOf(t,rows);
last={t,rows};render();
}catch(e){show('<div class="msg">오류: '+esc(e.message)+'<br>세원 로그인 상태를 확인해 주세요.</div>');}
}
function render(){
const {t,rows}=last;
const color=(rows.find(r=>r.color)||{}).color||'';
const cname=(color.split(':')[1]||'').trim();
const q=('Mulberry '+t.code.split('/')[0]+' '+cname).trim();
const mine=rows.filter(r=>r.code===ME).reduce((s,r)=>s+r.real,0);
const total=rows.reduce((s,r)=>s+r.real,0);
const fp=+String(t.fprice).replace(/[^\d]/g,'')||0,np=+String(t.nprice).replace(/[^\d]/g,'')||0;const sale=np&&fp&&np<fp?(t.kd&&t.kd!=='0'?(KN[t.kd]||'세일')+' '+Math.round((1-np/fp)*100)+'%':''):np&&fp&&np>fp?'가격인상':'';
const sorted=rows.slice().sort((a,b)=>(b.code===ME)-(a.code===ME)||b.real-a.real||b.sys-a.sys);
const vis=onlyHas?sorted.filter(r=>r.real>0||r.code===ME):sorted;
show('<div class="card">'+imgTag(t.code,true)+'<div class="nm">'+esc(t.code)+' <span id="nw"></span></div>'+
(()=>{const c=t.code.toUpperCase();let ko='',en='';try{ko=(window.__sewonOff&&window.__sewonOff.byCode[c])||'';const c0=JSON.parse(localStorage.getItem('sewon_names')||'{}');en=(c0.nm||{})[c]||(c0.nb||{})[c.split('/')[0]]||'';}catch(e){}const a=[en,t.name!==t.code?t.name:'',ko].filter((v,i,r)=>v&&r.indexOf(v)===i);return a.length?'<div style="font-size:15px;margin-top:2px">'+esc(a[0])+(a.length>1?'<div style="font-size:13px;color:#777">'+a.slice(1).map(esc).join(' · ')+'</div>':'')+'</div>':'';})()+
'<div class="sub">색상 '+esc(color||'-')+'<br>최초가 '+won(t.fprice)+'원 · <b>현재가 '+won(t.nprice)+'원</b>'+(sale?(/가격조정/.test(sale)?' <span style="color:#888">('+sale+')</span>':' <span class="red">('+sale+')</span>'):'')+(t.closed==='Y'?' · <span class="red">판매마감</span>':'')+'</div>'+
'<div class="big"><div class="me">우리매장<b>'+mine+'</b></div><div>전체 매장<b>'+total+'</b></div></div>'+
'<a class="btn" href="'+img(q)+'" target="_blank">🔍 이미지</a>'+
'<a class="btn" href="https://m.brand.naver.com/mulberry/search?q='+encodeURIComponent(t.name&&t.name!==t.code?t.name:t.code.split('/')[0])+'" target="_blank">🟢 네이버 스토어</a>'+
'<a class="btn" href="https://www.mulberry.com/kr/search?q='+encodeURIComponent(t.code.split('/')[0])+'" target="_blank">🛍 공식몰</a>'+
(list.length>1?'<button class="btn" id="back">← 목록</button>':'')+
'</div>'+'<div class="rt rtx">'+(window.sewonRtOrder||__rtOrder)(rows.map(r=>({store:r.store,storeCode:r.code,size:r.size,real:r.real})),ME,!!window.sewonRtMail)+'<div class="rtm"></div></div>'+

'<div style="display:flex;justify-content:space-between;align-items:center;margin:4px 2px 8px"><b>매장별 실재고</b><button class="btn" id="tg" style="margin:0">'+(onlyHas?'전체 매장 보기':'재고 있는 곳만')+'</button></div>'+
(vis.length?vis.map(r=>'<div class="row '+(r.code===ME?'me':r.real>0?'has':'zero')+'"><div class="s">'+esc(r.store)+' <small>'+esc(r.code)+'</small></div><div class="z">'+esc(r.size)+'</div><div class="r">'+r.real+'</div></div>').join(''):(rows.length?'<div class="msg">재고 있는 매장이 없어요.</div>':'<div class="msg">세원에서 매장 재고를 받아오지 못했어요.'+(badSession?'<br>세원 로그인이 풀렸거나 덜 된 상태예요. <a href="'+BASE+'/" style="color:#5b2c83">세원에서 직접 로그인</a>한 뒤 다시 눌러 주세요.':'')+'<br><small style="color:#aaa">v6.2 · '+esc(lastDiag)+'</small></div>'))+'<div id="colors"></div>');
const tg=$('tg');if(tg)tg.onclick=()=>{onlyHas=!onlyHas;render();};
if(window.sewonRtMail&&window.sewonRtOrder)try{let en='';try{const c=t.code.toUpperCase(),c0=JSON.parse(localStorage.getItem('sewon_names')||'{}');en=(c0.nm||{})[c]||(c0.nb||{})[c.split('/')[0]]||'';}catch(e){}
window.sewonRtMail(out.querySelector('.rtx'),{code:t.code,name:en||(t.name!==t.code?t.name:''),color:cname});}catch(e){}
if(window.sewonNewIn)window.sewonNewIn().then(v=>{const n=$('nw');if(n&&last&&last.t===t&&v[t.code.toUpperCase()])n.innerHTML=window.sewonNewTag(v[t.code.toUpperCase()]);}).catch(()=>{});
loadColors(t);
const bk=$('back');if(bk)bk.onclick=()=>{if(history.state&&history.state.fromList)history.back();else run();};
}
/* 같은 품번의 다른 컬러와 재고 */
const colorCache={};
async function loadColors(t){
const box=$('colors');if(!box)return;
const base=t.code.split('/')[0];
box.innerHTML='<div class="msg" style="padding:4px 4px 10px">다른 컬러 찾는 중…</div>';
try{
let v=colorCache[base];
if(!v){
if(!window.sewonSiblings)(0,eval)(await (await fetch('https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/siblings.js?t='+Date.now(),{cache:'no-store'})).text());
const sib=(await window.sewonSiblings(t.code)).map(o=>({code:o.code,name:o.name||o.code,closed:o.closed,fprice:o.fp,nprice:o.np,rel:o.rel}));
v=await Promise.all(sib.map(async x=>{let rows=[];try{rows=await stockOnce(x);}catch(e){}
const col=((rows.find(r=>r.color)||{}).color||'').split(':');
return {t:x,rel:x.rel,cname:(col[1]||col[0]||'').trim(),mine:rows.filter(r=>r.code===ME).reduce((s,r)=>s+r.real,0),total:rows.reduce((s,r)=>s+r.real,0)};}));
colorCache[base]=v;
}
if(!last||last.t.code.split('/')[0]!==base||!$('colors'))return;
const others=v.filter(o=>o.t.code!==t.code);
if(!others.length){box.innerHTML='<div class="msg" style="padding:4px 4px 10px">다른 컬러·같은 모델은 없어요.</div>';return;}
others.sort((a,b)=>(a.rel!=='same')-(b.rel!=='same')||b.total-a.total);
box.innerHTML='<div style="margin:4px 2px 6px;font-size:14px"><b>다른 컬러·같은 모델 '+others.length+'개</b></div>'+'<div style="display:flex;gap:6px;overflow-x:auto;-webkit-overflow-scrolling:touch;padding:2px 2px 8px;margin-bottom:6px">'+others.map((o,i)=>{const u=mimg(o.t.code,false);return '<button data-ci="'+i+'" style="display:flex;gap:6px;align-items:center;text-align:left;border:0;background:#fff;border-radius:8px;padding:6px;box-shadow:0 1px 3px rgba(0,0,0,.08);font:12px -apple-system,sans-serif;color:#555;flex:0 0 165px">'+'<img src="'+u.a+'" data-b="'+u.b+'" onerror="if(this.dataset.b){this.src=this.dataset.b;this.dataset.b=\'\'}else{this.style.visibility=\'hidden\'}" style="width:36px;height:42px;object-fit:contain;background:#f6f6f6;border-radius:4px;flex:none" alt="">'+'<span style="min-width:0;line-height:1.35"><b style="display:block;color:#5b2c83;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(o.t.code)+'</b>'+'<span style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+(o.rel!=='same'?'<span style="color:#b26a00">다른가죽</span> ':'')+esc(o.cname||'')+'</span>'+'우리 <b style="color:#1a7f37">'+o.mine+'</b> · 전체 <b style="color:#222">'+o.total+'</b>'+(o.t.closed==='Y'?' <span class="red">마감</span>':'')+'</span></button>';}).join('')+'</div>';
box.onclick=e=>{const b=e.target.closest('[data-ci]');if(b)detail(others[+b.getAttribute('data-ci')].t);};
}catch(e){box.innerHTML='';}
}
$('go').onclick=run;
/* 바코드 촬영 → 품번 조회 (ZXing) */
let zx=null;
const loadZX=()=>zx||(zx=new Promise((ok,no)=>{if(window.ZXing)return ok(window.ZXing);const sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js';sc.onload=()=>ok(window.ZXing);sc.onerror=()=>{zx=null;no(new Error('바코드 인식 도구를 불러오지 못했어요.'));};document.head.appendChild(sc);}));
loadZX().catch(()=>{});
const toCode=t=>{t=String(t).trim().toUpperCase().replace(/\s/g,'');if(t.indexOf('-')>0)return t.split('-')[0];const m=t.match(/^(.+?)([A-Z]\d{3})\2[A-Z0-9]{1,3}$/);return m?m[1]+m[2]:t;};
/* 변환 목록: r=회전(도), v=세로 찌그러짐 보정(막대가 세로), h=가로 찌그러짐 보정(막대가 가로) */
const TFX=[['v',0.4],['v',-0.4],['r',22.5],['h',0.4],['h',-0.4],['r',157.5],['v',0.6],['v',-0.6],['r',45],['h',0.6],['h',-0.6],['r',135],['v',0.2],['v',-0.2],['r',67.5],['r',112.5],['v',0.8],['v',-0.8]];
/* 실시간 순서: 똑바로를 한 번 걸러 한 번, 세로(90도)는 6번에 한 번, 나머지 보정은 사이사이 */
const TF=[];for(let i=0;i<TFX.length;i+=2){TF.push(['r',0],TFX[i],['r',0],TFX[i+1],['r',0],['r',90]);}
function drawT(c,src,sx,sy,sw,sh,W,H,t){
c.setTransform(1,0,0,1,0,0);c.fillStyle='#fff';c.fillRect(0,0,W,H);
const k=t[1];
if(t[0]==='r'){c.translate(W/2,H/2);c.rotate(k*Math.PI/180);c.drawImage(src,sx,sy,sw,sh,-W/2,-H/2,W,H);}
else if(t[0]==='v'){c.setTransform(1,-k,0,1,0,k*W/2);c.drawImage(src,sx,sy,sw,sh,0,0,W,H);}
else{c.translate(W/2,H/2);c.rotate(Math.PI/2);c.translate(-W/2,-H/2);c.transform(1,0,-k,1,k*H/2,0);c.drawImage(src,sx,sy,sw,sh,0,0,W,H);}
c.setTransform(1,0,0,1,0,0);}
function decodeCanvas(Z,cv){
const ctx=cv.getContext('2d');const d=ctx.getImageData(0,0,cv.width,cv.height).data;
const lum=new Uint8ClampedArray(cv.width*cv.height);
for(let i=0,j=0;i<lum.length;i++,j+=4)lum[i]=(d[j]*299+d[j+1]*587+d[j+2]*114)/1000;
const hints=new Map();hints.set(Z.DecodeHintType.TRY_HARDER,true);
for(const B of [Z.HybridBinarizer,Z.GlobalHistogramBinarizer]){
try{const r=new Z.MultiFormatReader();r.setHints(hints);return r.decode(new Z.BinaryBitmap(new B(new Z.RGBLuminanceSource(lum,cv.width,cv.height)))).getText();}catch(e){}
}
return null;
}
async function scanFile(file){
show('<div class="msg">바코드 읽는 중…</div>');
try{
const Z=await loadZX();
const url=URL.createObjectURL(file);
const im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('사진을 열지 못했어요.'));i.src=url;});
let text=null;
for(const W of [2000,2600,1600]){
for(const rot of [0,90,45,135,22.5,67.5,112.5,157.5]){
const sc=Math.min(1,W/Math.max(im.naturalWidth,im.naturalHeight));
const w=Math.round(im.naturalWidth*sc),h=Math.round(im.naturalHeight*sc);
const cv=document.createElement('canvas');const c=cv.getContext('2d');
const ra=rot*Math.PI/180,co=Math.abs(Math.cos(ra)),si=Math.abs(Math.sin(ra));
cv.width=Math.round(w*co+h*si);cv.height=Math.round(w*si+h*co);
c.fillStyle='#fff';c.fillRect(0,0,cv.width,cv.height);
c.translate(cv.width/2,cv.height/2);c.rotate(ra);
c.drawImage(im,-w/2,-h/2,w,h);
text=decodeCanvas(Z,cv);if(text)break;
}
if(text)break;
}
if(!text){const sc=Math.min(1,2000/Math.max(im.naturalWidth,im.naturalHeight));
const w=Math.round(im.naturalWidth*sc),h=Math.round(im.naturalHeight*sc);
const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d');
const rc=document.createElement('canvas');rc.width=h;rc.height=w;const rx=rc.getContext('2d');rx.translate(h,0);rx.rotate(Math.PI/2);rx.drawImage(im,0,0,w,h);
const cv2=document.createElement('canvas');cv2.width=h;cv2.height=w;const c2=cv2.getContext('2d');
for(const t of TF){if(t[0]==='r')continue;
if(t[0]==='v'){drawT(c,im,0,0,im.naturalWidth,im.naturalHeight,w,h,t);text=decodeCanvas(Z,cv);}
else{drawT(c2,rc,0,0,h,w,h,w,['v',t[1]]);text=decodeCanvas(Z,cv2);}
if(text)break;}}
if(text){URL.revokeObjectURL(url);$('q').value=toCode(text);return run();}
/* 바코드가 없으면 택 글자에서 품번 찾기 (OCR) */
show('<div class="msg">바코드가 없어서 글자로 품번을 찾는 중…<br><small>처음 한 번은 인식 도구를 받느라 10~20초 걸려요.</small></div>');
const sc=Math.min(1,2000/Math.max(im.naturalWidth,im.naturalHeight));
const cv=document.createElement('canvas');cv.width=Math.round(im.naturalWidth*sc);cv.height=Math.round(im.naturalHeight*sc);
cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);
URL.revokeObjectURL(url);
const code=await ocrCode(cv);
if(!code)return show('<div class="msg">품번을 못 찾았어요.<br>바코드나 품번 글자가 화면에 크게, 흔들리지 않게 다시 찍어 주세요.</div>');
$('q').value=code;run();
}catch(e){show('<div class="msg">'+esc(e.message)+'</div>');}
}
let tw=null;
const loadTS=()=>new Promise((ok,no)=>{if(window.Tesseract)return ok(window.Tesseract);const sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';sc.onload=()=>ok(window.Tesseract);sc.onerror=()=>no(new Error('글자 인식 도구를 불러오지 못했어요.'));document.head.appendChild(sc);});
async function ocrCode(cv){
const T=await loadTS();
if(!tw){tw=await T.createWorker('eng');await tw.setParameters({tessedit_char_whitelist:'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/-:'});}
const {data}=await tw.recognize(cv);
const txt=String(data.text||'').toUpperCase();
const pats=[/[A-Z]{2}\d{4}\/[0-9A-Z]{3}[A-Z]\d{3}/,/[A-Z]{2}\d{4}\/[0-9A-Z]{3}/,/MA\d{2}[A-Z]{4}\d{3}/,/[A-Z]{2}\d{4}/];
for(const re of pats){const m=txt.match(re);if(m)return m[0];}
return null;
}
/* 실시간 바코드 스캔: 카메라에 비치면 바로 조회 */
let scanStream=null,scanOn=false,dz=1;
async function liveScan(){
if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)){return $('camf').click();}
const ov=document.createElement('div');ov.id='scan';
ov.innerHTML='<video id="sv" playsinline muted autoplay></video><div class="frame" id="sfr"></div><div class="shint" id="sh">카메라 준비 중…</div><div class="sbar"><button id="sz">1x</button><button id="sphoto">사진으로</button><button id="sx">닫기</button></div>';
document.body.appendChild(ov);
const stop=()=>{scanOn=false;if(scanStream){scanStream.getTracks().forEach(t=>t.stop());scanStream=null;}ov.remove();};
$('sx').onclick=stop;
$('sphoto').onclick=()=>{stop();$('camf').click();};
let Z;
try{
Z=await loadZX();
scanStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}},audio:false});
}catch(e){$('sh').textContent='카메라를 켜지 못했어요. 카메라 권한을 허용하거나 [사진으로]를 눌러 주세요.';return;}
const v=$('sv');v.srcObject=scanStream;try{await v.play();}catch(e){}
/* 확대: 폰이 카메라 줌을 지원하면 실제 줌, 아니면 화면 확대 */
const tr=scanStream.getVideoTracks()[0];let cap={};try{cap=tr.getCapabilities?tr.getCapabilities():{};}catch(e){}
const hw=!!(cap.zoom&&cap.zoom.max>1);const ZS=[1,1.5,2,3];
let zi=0;try{zi=Math.max(0,ZS.indexOf(+localStorage.getItem('ybp_zoom')));}catch(e){}
const setZ=async()=>{const z=ZS[zi];$('sz').textContent=z+'x';try{localStorage.setItem('ybp_zoom',z);}catch(e){}
if(hw){try{await tr.applyConstraints({advanced:[{zoom:Math.max(cap.zoom.min||1,Math.min(z,cap.zoom.max))}]});dz=1;v.style.transform='';return;}catch(e){}}
dz=z;v.style.transform=z>1?'scale('+z+')':'';};
$('sz').onclick=()=>{zi=(zi+1)%ZS.length;setZ();};
setZ();
$('sh').textContent='바코드를 네모 칸 안에 넣어 주세요 (방향 상관없어요)';
scanOn=true;
const cv=document.createElement('canvas');const c=cv.getContext('2d',{willReadFrequently:true});
let ai=0;
const tick=async()=>{
if(!scanOn)return;
const vw=v.videoWidth,vh=v.videoHeight;
if(vw&&vh){
const S0=Math.round(Math.min(vw,vh)*0.85/dz),S=900;
if(cv.width!==S){cv.width=S;cv.height=S;}
drawT(c,v,(vw-S0)/2,(vh-S0)/2,S0,S0,S,S,TF[ai++%TF.length]);
const text=decodeCanvas(Z,cv);
if(text){$('sfr').classList.add('ok');stop();$('q').value=toCode(text);return run();}
}
setTimeout(tick,30);
};
tick();
}
$('cam').onclick=liveScan;
$('camf').onchange=e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(f)scanFile(f);};
$('q').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();run();}});
out.addEventListener('click',e=>{const rc=e.target.closest('[data-rec]');if(rc){$('q').value=rc.dataset.rec;return run();}const b=e.target.closest('[data-i]');if(b){justRan=true;detail(list[+b.dataset.i]);justRan=false;}});
if(location.hash.length>1)navApply();else $('q').focus();
const fg=document.getElementById('forget');if(fg)fg.onclick=e=>{e.preventDefault();try{localStorage.removeItem(KEY);}catch(x){}fg.textContent='지웠어요';};
}
start();
})();
void 0

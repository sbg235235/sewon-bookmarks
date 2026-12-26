(async()=>{
const PID='yn_yoy_panel';
const T=window.top;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function find(w,p){try{if(w.location.pathname.indexOf(p)>=0)return w;for(let i=0;i<w.frames.length;i++){const r=find(w.frames[i],p);if(r)return r}}catch(e){}return null}
const ORDER=['정상','할인','MFO','SPECIALS','MFS','가격인하','균일','수선','기획'];
const pad=n=>String(n).padStart(2,'0');
const fmt=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parseD=s=>{const a=s.split('-').map(Number);return new Date(a[0],a[1]-1,a[2])};
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const WD='일월화수목금토';
const lab=s=>s.slice(5)+'('+WD[parseD(s).getDay()]+')';
const num=s=>Number(String(s||'').replace(/[^0-9.\-]/g,''))||0;
const won=n=>n.toLocaleString('ko-KR');
/* 지금 보고 있는 화면은 그대로 두고, 보이지 않는 창에서 품번별 판매현황을 열어 조회 */
async function openWorker(host,p){
const old=host.document.getElementById('yn_yoy_worker');if(old)old.remove();
const f=host.document.createElement('iframe');f.id='yn_yoy_worker';
f.style.cssText='position:fixed;left:-10000px;top:0;width:1000px;height:600px;border:0;';
f.src='/mulberry/ZZ_FRAME/Frame.asp';
p.appendChild(f);
const ok=m=>m&&m.document&&m.document.readyState==='complete'&&m.document.querySelector('[name=sel_sletype]')&&typeof m.sbCheck==='function';
let clicked=false;
for(let i=0;i<80;i++){
await sleep(250);
const w=f.contentWindow;if(!w)continue;
const m=find(w,'01_Sale/ZZ_Main_Frame');
if(ok(m))return m;
if(!clicked){
const L=find(w,'Left_Menu_Frame');
const a=L&&L.document.readyState==='complete'&&[...L.document.querySelectorAll('a')].find(a=>a.querySelector('img[src*="menuleft-1-003"]'));
if(a){a.click();clicked=true;}
}
}
throw new Error('품번별 판매현황을 불러오지 못했어요. 세원에 로그인돼 있는지 확인해 주세요.');
}
function parse(doc){
return [...doc.querySelectorAll('tr')].map(tr=>[...tr.cells].map(c=>c.innerText.trim()))
.filter(x=>x.length>=19&&/^\d{4}-\d{2}-\d{2}$/.test(x[0]))
.map(x=>({d:x[0],emp:x[1],tp:x[2],sty:x[3],nm:x[5],cust:x[9],ph:String(x[10]||'').replace(/\D/g,''),gb:x[12]||'(없음)',q:num(x[15]),a:num(x[18])}));
}
/* 고객 구매내역: 보이지 않는 창에서 고객별 구매현황으로 고객코드를 찾고, 세원 고객구매현황 팝업 내용을 패널에 표시 */
let CW=null;
async function openCustWorker(host,p){
const old=host.document.getElementById('yn_yoy_cworker');if(old)old.remove();
const f=host.document.createElement('iframe');f.id='yn_yoy_cworker';
f.style.cssText='position:fixed;left:-10000px;top:0;width:1000px;height:600px;border:0;';
f.src='/mulberry/ZZ_FRAME/Frame.asp';
p.appendChild(f);
let step=0;
for(let i=0;i<100;i++){
await sleep(250);
const w=f.contentWindow;if(!w)continue;
const m=find(w,'05_Cust/ZZ_Main_Frame');
if(m&&m.document.readyState==='complete'&&m.document.querySelector('[name=txt_custnm]')&&typeof m.sbCheck==='function')return m;
if(step===0){const tm=find(w,'Top_Menu_Frame');const a=tm&&tm.document.readyState==='complete'&&[...tm.document.querySelectorAll('a')].find(a=>a.querySelector('img[src*="top-menu-005"]'));if(a){a.click();step=1;}}
else if(step===1){const L=find(w,'Left_Menu_Frame');const a=L&&L.document.readyState==='complete'&&[...L.document.querySelectorAll('a')].find(a=>a.querySelector('img[src*="menuleft-5-003"]'));if(a){a.click();step=2;}}
}
throw new Error('고객별 구매현황을 불러오지 못했어요.');
}
async function custList(host,p,name,sd,ed){
if(!CW||!CW.document||!CW.document.querySelector('[name=txt_custnm]'))CW=await openCustWorker(host,p);
const d=CW.document;
d.querySelector('[name=txt_custnm]').value=name;
d.querySelector('[name=txt_sdate]').value=sd;
d.querySelector('[name=txt_edate]').value=ed;
['txt_sprice','txt_eprice','txt_spoint','txt_epoint'].forEach(n=>{const e=d.querySelector('[name='+n+']');if(e)e.value='';});
const f0=find(CW,'P05031FR');const old=f0&&f0.document;
CW.sbCheck('S');
for(let i=0;i<120;i++){await sleep(250);const f=find(CW,'P05031FR');if(f&&f.document!==old&&f.document.readyState==='complete'){
return [...f.document.querySelectorAll('tr')].filter(t=>t.cells.length>=6&&/^\d{6,}$/.test(t.cells[1].innerText.trim()))
.map(t=>({code:t.cells[1].innerText.trim(),name:t.cells[2].innerText.trim(),ph:t.cells[3].innerText.replace(/\D/g,'')}));
}}
throw new Error('고객 조회 시간이 초과됐어요.');
}
async function custCode(host,p,name,ph){
const list=await custList(host,p,name,'2000-01-01',fmt(new Date()));
if(!list.length)throw new Error(name+' 고객을 찾지 못했어요.');
const hit=ph?list.filter(c=>c.ph===ph):[];
if(hit.length)return hit[0].code;
if(list.length===1)return list[0].code;
throw new Error('같은 이름 고객이 여러 명이라 찾지 못했어요.');
}
/* 신규/기존: 가입일 = 판매일이면 신규, 다르면 기존 */
const JOIN={};
async function getJoin(code){
if(JOIN[code]!==undefined)return JOIN[code];
try{
const r=await fetch('/mulberry/00_Common/Popup/Pop_CustSale.asp?ps_cust='+encodeURIComponent(code),{credentials:'include'});
const t=new TextDecoder('euc-kr').decode(await r.arrayBuffer()).replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ');
const m=t.match(/가입일\s*\/\s*등급\s*(\d{4}-\d{2}-\d{2})/);
let j=m?m[1]:'';
/* 가입일이 안 나오는 고객은 첫 구매일로 판단 */
if(!j){const i=t.indexOf('구매일');const ds=(i>=0?t.slice(i):'').match(/\d{4}-\d{2}-\d{2}/g);if(ds&&ds.length)j=ds.sort()[0];}
JOIN[code]=j;
}catch(e){JOIN[code]='';}
return JOIN[code];
}
async function tagNew(host,p,sd,ed,rows){
if(!rows.some(r=>r.cust))return;
const list=await custList(host,p,'',sd,ed);
const codes=[...new Set(list.map(c=>c.code))];
let k=0;await Promise.all([0,1,2,3,4,5].map(async()=>{while(k<codes.length){const c=codes[k++];await getJoin(c);}}));
rows.forEach(r=>{
if(!r.cust){r.nw='';return;}
let c=r.ph?list.find(x=>x.ph===r.ph):null;
if(!c){const same=list.filter(x=>x.name===r.cust);if(same.length===1)c=same[0];}
const j=c&&JOIN[c.code];
r.nw=j?(j===r.d?'신규':'기존'):'';
});
}
async function custHistory(host,p,code){
const old=host.document.getElementById('yn_yoy_cpop');if(old)old.remove();
const f=host.document.createElement('iframe');f.id='yn_yoy_cpop';
f.style.cssText='position:fixed;left:-10000px;top:0;width:1000px;height:600px;border:0;';
f.src='/mulberry/00_Common/Popup/Pop_CustSale.asp?ps_cust='+encodeURIComponent(code);
p.appendChild(f);
for(let i=0;i<80;i++){
await sleep(250);
const doc=f.contentDocument;
if(doc&&doc.readyState==='complete'&&doc.body&&doc.body.innerText.indexOf('구매일')>=0){
const txt=doc.body.innerText.replace(/\s+/g,' ');
const pick=re=>{const m=txt.match(re);return m?m[1].trim():''};
const info={join:pick(/가입일\/등급\s*(\S+\s*\/\s*\S+)/),total:pick(/총\s*구매금액\s*([\d,\-]+)/)};
const rows=[...doc.querySelectorAll('tr')].map(t=>[...t.cells].map(c=>c.innerText.trim()));
const hi=rows.findIndex(r=>r.indexOf('구매일')>=0&&r.length>=6);
const head=hi>=0?rows[hi]:[];
const body=rows.filter(r=>r.length===head.length&&/^\d{4}-\d{2}-\d{2}$/.test(r[1]||''));
const key=t=>t.innerText.replace(/\s/g,'');
const tbs=[...doc.querySelectorAll('table')].filter(t=>/고객코드|총구매금액/.test(key(t))&&!/구매일/.test(key(t)));
const leaf=tbs.filter(t=>!tbs.some(o=>o!==t&&t.contains(o)));
const infoHtml=leaf.map(t=>{const c=t.cloneNode(true);c.querySelectorAll('script,img,input[type=button],button').forEach(e=>e.remove());c.querySelectorAll('*').forEach(e=>{[...e.attributes].forEach(a=>{if(/^on/i.test(a.name)||a.name==='href')e.removeAttribute(a.name);});});c.removeAttribute('width');c.className='cinfo';return c.outerHTML;}).join('');
f.remove();
return {info,head,body,infoHtml};
}
}
f.remove();
throw new Error('고객 구매내역을 불러오지 못했어요.');
}
/* 품번 → 상품명 (품번별 판매현황에서 모아둠) */
let SW=null;const NAMES={};let NFROM=null;
function addNames(rows){rows.forEach(r=>{if(r.sty&&r.nm&&!NAMES[r.sty])NAMES[r.sty]=r.nm;});}
async function ensureNames(host,p,from){
if(NFROM&&NFROM<=from)return;
if(!SW||!SW.document||!SW.document.querySelector('[name=sel_sletype]'))SW=await openWorker(host,p);
const end=NFROM?fmt(addD(parseD(NFROM),-1)):fmt(new Date());
const types=[...SW.document.querySelectorAll('[name=sel_sletype] option')].map(o=>o.value);
for(const t of types)addNames(await query(SW,from,end,t));
NFROM=from;
}
async function query(m,s,e,t){
const d=m.document;
d.querySelector('[name=txt_sdate]').value=s;
d.querySelector('[name=txt_edate]').value=e;
d.querySelector('[name=sel_sletype]').value=t;
const z=d.querySelector('[name=sel_zone]');if(z)z.value='';
const st=d.querySelector('[name=Txt_StyleNo]');if(st)st.value='';
const f0=find(m,'P01031FR');const old=f0&&f0.document;
m.sbCheck('S');
for(let i=0;i<240;i++){
await sleep(250);
const f=find(m,'P01031FR');
if(f&&f.document!==old&&f.document.readyState==='complete')return parse(f.document);
}
throw new Error('조회 시간이 초과됐어요 ('+s+'~'+e+').');
}
async function collect(m,s,e,status){
const types=[...m.document.querySelectorAll('[name=sel_sletype] option')].map(o=>o.value);
let all=[];
for(const t of types){status('조회 중… '+s+' ~ '+e);all=all.concat(await query(m,s,e,t));}
all.sort((x,y)=>x.d<y.d?-1:x.d>y.d?1:0);addNames(all);
const by={},bb={q:0,a:0,n:0,rows:[]},tot={q:0,a:0,rows:all};
for(const r of all){
tot.q+=r.q;tot.a+=r.a;
if(/^ZAX/i.test(r.sty)){bb.q+=r.q;bb.a+=r.a;bb.n++;bb.rows.push(r);continue;}
(by[r.gb]=by[r.gb]||{q:0,a:0,rows:[]});by[r.gb].q+=r.q;by[r.gb].a+=r.a;by[r.gb].rows.push(r);
}
return {by,bb,tot};
}
function render(box,ts,te,ls,le,A,B){
const keys=ORDER.concat(Object.keys(A.by).concat(Object.keys(B.by)).filter((k,i,a)=>ORDER.indexOf(k)<0&&a.indexOf(k)===i));
const g=(o,k)=>o.by[k]||{q:0,a:0,rows:[]};
const gr=(a,b)=>b===0?(a===0?'-':'신규'):((a-b)/Math.abs(b)*100).toFixed(1)+'%';
const col=(a,b)=>a-b>0?'#1a7f37':(a-b<0?'#c62828':'#333');
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const det=[];const REG=[];
const list=(title,rows)=>'<div style="font-weight:bold;color:#5b2c83;margin:4px 0 2px">'+title+' ('+rows.length+'건)</div>'+(rows.length?'<table style="border-collapse:collapse;width:100%;font-size:11px" border="1" cellpadding="3"><tr style="background:#eee"><th>일자</th><th>사원</th><th>유형</th><th>품번</th><th>상품명</th><th>구분</th><th>고객</th><th>신규/기존</th><th>수량</th><th>실판매금액</th></tr>'+rows.map(r=>'<tr><td>'+esc(r.d.slice(5))+'('+WD[parseD(r.d).getDay()]+')</td><td>'+esc(r.emp)+'</td><td>'+esc(r.tp)+'</td><td>'+esc(r.sty)+'</td><td style="text-align:left">'+esc(r.nm)+'</td><td>'+esc(r.gb)+'</td><td>'+(r.cust?'<a href="#" data-r="'+(REG.push(r)-1)+'" title="고객 구매내역 보기" style="color:#5b2c83;text-decoration:underline">'+esc(r.cust)+'</a>':'')+'</td><td style="'+(r.nw==='신규'?'color:#1a7f37;font-weight:bold':'color:#666')+'">'+(r.nw||'')+'</td><td style="text-align:right">'+won(r.q)+'</td><td style="text-align:right">'+won(r.a)+'</td></tr>').join('')+'</table>':'<div style="color:#999">내역 없음</div>');
const row=(name,x,y,style)=>{const i=det.length;det.push(list('올해',x.rows||[])+list('전년 동요일',y.rows||[]));return '<tr data-i="'+i+'" title="▸ 이름을 누르면 내역 보기" style="cursor:pointer;'+(style||'')+'"><td style="text-align:left">▸ '+name+'</td><td>'+won(x.q)+'</td><td>'+won(x.a)+'</td><td>'+won(y.q)+'</td><td>'+won(y.a)+'</td><td style="color:'+col(x.a,y.a)+'">'+won(x.a-y.a)+'</td><td style="color:'+col(x.a,y.a)+'">'+gr(x.a,y.a)+'</td></tr>';};
let h='';
const subA={q:0,a:0,rows:[]},subB={q:0,a:0,rows:[]};
for(const k of keys){const x=g(A,k),y=g(B,k);subA.q+=x.q;subA.a+=x.a;subB.q+=y.q;subB.a+=y.a;subA.rows=subA.rows.concat(x.rows);subB.rows=subB.rows.concat(y.rows);if(x.q||x.a||y.q||y.a)h+=row(k,x,y);}
const so=r=>r.sort((x,y)=>x.d<y.d?-1:x.d>y.d?1:0);so(subA.rows);so(subB.rows);
if(A.bb.rows.length||B.bb.rows.length){
h+=row('소계',subA,subB,'background:#f3eef7;font-weight:bold');
h+=row('바이백',A.bb,B.bb,'background:#fff6e0');
}
h+=row('합계',A.tot,B.tot,'background:#e6dcef;font-weight:bold');
box.innerHTML='<div style="margin:6px 0;color:#555">올해 <b>'+lab(ts)+' ~ '+lab(te)+'</b> &nbsp;vs&nbsp; 전년 <b>'+ls.slice(0,4)+'-'+lab(ls)+' ~ '+lab(le)+'</b> (같은 요일 기준)</div>'+
'<table style="border-collapse:collapse;width:100%;font-size:12px" border="1" cellpadding="4"><thead style="background:#5b2c83;color:#fff"><tr><th rowspan="2">판매구분</th><th colspan="2">올해</th><th colspan="2">전년 동요일</th><th rowspan="2">증감액</th><th rowspan="2">성장률</th></tr><tr><th>수량</th><th>금액</th><th>수량</th><th>금액</th></tr></thead><tbody style="text-align:right">'+h+'</tbody></table>'+
'<div style="margin-top:6px;color:#888;font-size:11px">▸ 이름을 누르면 내역이 펼쳐지고, 숫자를 누르면 복사돼요 · 금액=실판매금액</div>';
box.onclick=async ev=>{
const a=ev.target.closest&&ev.target.closest('a[data-r]');if(!a)return;
ev.preventDefault();ev.stopPropagation();
const r=REG[+a.dataset.r];
const hw=box.ownerDocument.defaultView;
const win=hw.open('','yn_cust_win','width=1000,height=720,scrollbars=yes,resizable=yes');
if(!win){alert('팝업이 차단됐어요. 주소창 오른쪽의 팝업 차단 아이콘에서 이 사이트를 허용해 주세요.');return;}
const css='body{font:12px "맑은 고딕",sans-serif;color:#222;margin:12px}h2{color:#5b2c83;font-size:16px;margin:0 0 6px}.info{margin-bottom:8px;color:#555}table{border-collapse:collapse;width:100%;font-size:12px}th{background:#5b2c83;color:#fff;padding:5px;border:1px solid #ccc}td{padding:4px 5px;border:1px solid #ddd}tr:nth-child(even) td{background:#faf7fc}.r{text-align:right}.ret td{color:#c62828}h3{color:#5b2c83;font-size:13px;margin:12px 0 4px}.cbox table{width:100%;margin-bottom:4px}.cbox td,.cbox th{background:none!important;color:#222!important;border:1px solid #ddd;padding:4px 6px;font-size:12px}';
const page=body=>{win.document.open();win.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>'+esc(r.cust)+' 고객 구매내역</title><style>'+css+'</style></head><body>'+body+'</body></html>');win.document.close();};
page('<h2>'+esc(r.cust)+' 고객</h2><div class="info">구매내역 불러오는 중…</div>');
try{win.focus();}catch(e){}
try{
const code=await custCode(hw,box.closest('#'+PID),r.cust,r.ph);
const H=await custHistory(hw,box.closest('#'+PID),code);
if(win.closed)return;
const skip=H.head.map((h,i)=>/매장|NO/.test(h.replace(/\s/g,''))?i:-1).filter(i=>i>=0);
const cols=H.head.map((h,i)=>i).filter(i=>skip.indexOf(i)<0);
const si=H.head.findIndex(h=>h.replace(/\s/g,'')==='품번');
const wi=H.head.findIndex(h=>h.replace(/\s/g,'')==='작업구분');
const nmCell=sty=>'<td class="ynm" data-s="'+esc(sty)+'">'+(NAMES[sty]?esc(NAMES[sty]):'<span style="color:#aaa">…</span>')+'</td>';
const rows=H.body.map((b,k)=>[b,k]).sort((x,y)=>x[0][1]<y[0][1]?1:x[0][1]>y[0][1]?-1:y[1]-x[1]).map(x=>x[0]);
page('<h2>'+esc(r.cust)+' 고객</h2><div class="info">가입일/등급 <b>'+esc(H.info.join)+'</b> · 총구매액 <b>'+esc(H.info.total)+'원</b> · '+H.body.length+'건</div>'+(H.infoHtml?'<div class="cbox">'+H.infoHtml+'</div>':'')+'<h3>구매내역 (최근순)</h3>'+
'<table><tr>'+cols.map(i=>'<th>'+esc(H.head[i])+'</th>'+(i===si?'<th>상품명</th>':'')).join('')+'</tr>'+
rows.map(b=>'<tr'+(wi>=0&&/반품/.test(b[wi])?' class="ret"':'')+'>'+cols.map(i=>'<td'+(/^[\d,\-]+$/.test(b[i])&&b[i].length>3?' class="r"':'')+'>'+esc(b[i])+'</td>'+(i===si?nmCell(b[i]):'')).join('')+'</tr>').join('')+'</table>');
const need=H.body.filter(b=>si>=0&&!NAMES[b[si]]);
if(need.length){
const from=need.map(b=>b[1]).sort()[0];
try{await ensureNames(hw,box.closest('#'+PID),from);}catch(e){}
if(!win.closed)win.document.querySelectorAll('td.ynm').forEach(td=>{td.textContent=NAMES[td.dataset.s]||'';});
}
}catch(err){if(!win.closed)page('<h2>'+esc(r.cust)+' 고객</h2><div style="color:#c62828">'+esc(err.message)+'</div>');}
};
box.querySelectorAll('tr[data-i]').forEach(tr=>tr.onclick=()=>{
const n=tr.nextElementSibling;
if(n&&n.classList.contains('ydet')){n.remove();tr.cells[0].innerHTML=tr.cells[0].innerHTML.replace('▾','▸');return;}
const d=tr.ownerDocument.createElement('tr');d.className='ydet';
d.innerHTML='<td colspan="7" style="background:#fafafa;text-align:left;padding:6px">'+det[+tr.dataset.i]+'</td>';
tr.after(d);tr.cells[0].innerHTML=tr.cells[0].innerHTML.replace('▸','▾');
});
}
try{
const host=find(T,'ZZ_Main_Frame')||T;
const D=host.document;
if(!D.body||D.body.tagName!=='BODY')throw new Error('세원 화면에서 다시 눌러 주세요.');
const old=D.getElementById(PID);if(old)old.remove();
let m=null;
const p=D.createElement('div');p.id=PID;
p.style.cssText='position:fixed;top:40px;right:12px;width:780px;max-height:85vh;overflow:auto;background:#fff;border:2px solid #5b2c83;border-radius:8px;box-shadow:0 4px 18px rgba(0,0,0,.3);z-index:2147483647;padding:10px;font:12px "맑은 고딕",sans-serif;color:#222';
const today=new Date();today.setHours(0,0,0,0);
const bs='margin:2px;padding:3px 8px;border:1px solid #5b2c83;background:#fff;color:#5b2c83;border-radius:4px;cursor:pointer';
p.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center"><b style="color:#5b2c83;font-size:14px">전년 동요일 매출 비교</b><span id="yx" style="cursor:pointer;font-size:16px">✕</span></div>'+
'<div style="margin:6px 0"><button data-p="t" style="'+bs+'">오늘</button><button data-p="y" style="'+bs+'">어제</button><button data-p="w" style="'+bs+'">이번주</button><button data-p="lw" style="'+bs+'">지난주</button><button data-p="m" style="'+bs+'">이번달</button></div>'+
'<div><input type="date" id="ys"> ~ <input type="date" id="ye"> <button id="yg" style="'+bs+';background:#5b2c83;color:#fff">조회</button></div>'+
'<div id="yr" style="margin-top:8px"></div>';
D.body.appendChild(p);
const $=id=>p.querySelector('#'+id);
const set=(a,b)=>{$('ys').value=fmt(a);$('ye').value=fmt(b);};
set(today,today);
p.querySelector('#yx').onclick=()=>p.remove();
p.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{
const k=b.dataset.p,mon=addD(today,-today.getDay());/* 회계주: 일~토 */
if(k==='t')set(today,today);
if(k==='y')set(addD(today,-1),addD(today,-1));
if(k==='w')set(mon,today);
if(k==='lw')set(addD(mon,-7),addD(mon,-1));
if(k==='m')set(new Date(today.getFullYear(),today.getMonth(),1),today);
});
let busy=false;
$('yg').onclick=async()=>{
if(busy)return;busy=true;
const box=$('yr');const status=t=>box.innerHTML='<div style="color:#5b2c83">'+t+'</div>';
try{
const ts=$('ys').value,te=$('ye').value;
if(!ts||!te||ts>te)throw new Error('기간을 확인해 주세요.');
const ls=fmt(addD(parseD(ts),-364)),le=fmt(addD(parseD(te),-364));
if(!m||!m.document||!m.document.querySelector('[name=sel_sletype]')){status('준비 중…');m=SW=await openWorker(host,p);}
const A=await collect(m,ts,te,status);
const B=await collect(m,ls,le,status);
status('신규/기존 확인 중…');
try{await tagNew(host,p,ts,te,A.tot.rows);await tagNew(host,p,ls,le,B.tot.rows);}catch(e){}
render(box,ts,te,ls,le,A,B);
}catch(err){box.innerHTML='<div style="color:#c62828">'+err.message+'</div>';}
busy=false;
};
}catch(err){alert(err.message);}
})();
void 0

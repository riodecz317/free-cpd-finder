window.addEventListener("load",()=>setTimeout(async()=>{
const out=[],ok=(c,m)=>out.push((c?"PASS ":"FAIL ")+m),eq=(a,b,m)=>ok(a===b,m+": "+a+" vs "+b),wait=ms=>new Promise(r=>setTimeout(r,ms)),errs=[];addEventListener("error",e=>errs.push(e.message));
try{
const F=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(FILES.CUR),c=>c.charCodeAt(0)))),X=F.exp,phone=innerWidth<=600;
const tile=(k,v)=>document.querySelector('#tiles [data-k="'+k+'"][data-v="'+v+'"]'),num=e=>+e.querySelector(".n").textContent.replace(/,/g,""),total=()=>num(document.querySelector("#tiles .tile"));
location.hash="";await wait(50);load(F.data);
eq(total(),X.open,"default scope open to outsiders");eq(document.querySelectorAll("#chips .chip").length,2,"default scope shown as chips");
eq(num(tile("mode","Online")),X.open_online,"Online tile");eq(num(tile("mode","In Person")),X.open_person,"In Person tile");eq(num(tile("soon","1")),X.open_soon,"14-day tile");eq(num(tile("access","In-House")),X.inhouse,"In-House tile");
ok(!$("stale").hidden&&/5 days/.test($("stale").textContent),"stale warning at 5 days");
eq(document.querySelectorAll("#tb tr").length,15,"first 15 rows drawn");$("more").click();eq(document.querySelectorAll("#tb tr").length,Math.min(65,X.open),"show next");
/* dropdown: layering, multi-select, counts */
const pick=(v)=>{const i=[...document.querySelectorAll("#panel input[type=checkbox]")].find(x=>x.value===v);i.checked=!i.checked;i.dispatchEvent(new Event("change",{bubbles:true}));};
for(const b of document.querySelectorAll(".ms")){b.click();const p=$("panel");b.scrollIntoView({block:"start"});
 const bad=[...p.querySelectorAll("label")].filter(l=>{const r=l.getBoundingClientRect(),q=p.getBoundingClientRect();if(r.bottom>Math.min(q.bottom,innerHeight)||r.top<q.top)return false;const t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !(t&&p.contains(t));});
 eq(bad.length,0,"covered options in "+b.dataset.k);const r=p.getBoundingClientRect();ok(r.left>=0&&r.right<=innerWidth,"panel inside the page: "+b.dataset.k);b.click();}
scrollTo(0,0);
const h0=document.querySelector(".fb").offsetHeight,bb=document.querySelector('.ms[data-k="board"]'),w0=bb.offsetWidth;bb.click();pick("Nursing");
eq(total(),X.nursing,"Board = Nursing");eq(num(tile("mode","Online")),X.nursing_online,"Online tile follows Board");ok(!$("panel").hidden,"panel stays open");pick("Accountancy");eq(total(),X.two,"two Boards are OR");
eq(document.querySelector(".fb").offsetHeight,h0,"filter bar height steady");eq(bb.offsetWidth,w0,"field width steady");eq(bb.textContent,"2 Selected","pill text");
document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape"}));ok($("panel").hidden&&document.activeElement===bb,"Esc closes and returns focus");
[...document.querySelectorAll("#chips .chip")].find(c=>/Accountancy/.test(c.textContent)).click();eq(total(),X.nursing,"chip removes one value");
/* share link round trip */
const h=location.hash;$("clear").click();eq(total(),X.total,"Clear Filters shows all, ended one dropped");ok($("clear").disabled,"Clear disabled when nothing is on");location.hash=h;await wait(80);eq(total(),X.nursing,"link restores filters");
$("clear").click();DIMS[1]&&["Open to All","Public"].forEach(v=>S.access.add(v));changed();
/* tiles toggle, cross-filter */
const p0=num(tile("mode","In Person"));tile("mode","Online").click();eq(total(),X.open_online,"Online tile filters");eq(num(tile("mode","In Person")),p0,"sibling tile unchanged");eq(tile("mode","Online").getAttribute("aria-pressed"),"true","tile pressed");
bb.click();eq(+[...document.querySelectorAll("#panel label")].find(l=>/Accountancy/.test(l.textContent)).querySelector(".c").textContent,X.online_acct_option,"option count follows other filters");bb.click();tile("mode","Online").click();
tile("soon","1").click();eq(total(),X.open_soon,"14-day tile filters");tile("soon","1").click();
/* search + escaping */
$("q").value="formula";$("q").dispatchEvent(new Event("input"));await wait(400);ok(total()<=1&&!document.querySelector("#tb b"),"search works and markup is escaped");$("clear").click();
/* copy */
let got=null;Object.defineProperty(navigator,"clipboard",{value:{write:async i=>{got={t:await(await i[0].getType("text/plain")).text(),h:await(await i[0].getType("text/html")).text()};},writeText:async t=>{got={t};}},configurable:true});
$("copy").click();for(let i=0;i<400&&!got;i++)await wait(50);const L=got.t.split("\n");eq(L.length-1,X.total,"copied rows");eq((got.h.match(/<tr>/g)||[]).length-2,X.total,"HTML rows");ok(!/class=|<style/.test(got.h),"inline styles only");ok(got.t.includes("\t'=Synth"),"formula guard");ok(L.every(l=>l.split("\t").length===15),"15 columns each");
/* maps */
const Q=(v,p,q,k)=>{const m=mapQuery(v,p);ok(m.q===q&&m.kind===k,"map: "+v+" -> "+m.q+" ["+m.kind+"]"+(m.q===q&&m.kind===k?"":" expected "+q+" ["+k+"]"));};
Q("MAB SYNTH HALL, 4F","Synth Valley Medical Center","Synth Valley Medical Center, Philippines","provider");
Q("SB HALL,4TH FLOOR, SYNTH HOSPITAL","SYNTH HOSPITAL","SYNTH HOSPITAL, Philippines","venue");
Q("AMPHITHEATER","SYNTH REGIONAL MEDICAL CENTER MIDWIFERY TRAINING","SYNTH REGIONAL MEDICAL CENTER, Philippines","provider");
Q("Nursing Skills Laboratory","Synth General Hospital - Division of Nursing Education and Training (DNET), Nursing Services","Synth General Hospital, Philippines","provider");
Q("Rudes Elementary School","DEPARTMENT OF EDUCATION-DIVISION OF SARANGANI","Rudes Elementary School, SARANGANI, Philippines","venue");
Q("Magdum National High School","SCHOOLS DIVISION OFFICE OF TAGUM CITY","Magdum National High School, TAGUM CITY, Philippines","venue");
Q("Porot Elementary School Porot, Pandan, Catanduanes","DepEd-SDO Catanduanes","Porot Elementary School Porot, Pandan, Catanduanes, Philippines","venue");
Q("Research Institute for Tropical Medicine Training Room","Research Institute for Tropical Medicine","Research Institute for Tropical Medicine, Philippines","venue");
Q("Polomolok, South Cotabato","Synth Commission","Polomolok, South Cotabato, Philippines","area");Q("SURIGAO CITY","Synth Program","SURIGAO CITY, Philippines","area");
Q("SYNTH HOTEL, Beijing, China","Synth Co.","SYNTH HOTEL, Beijing, China","venue");
Q("Synth Holdings Inc. (40/F Synth Tower ADB Avenue, Pasig City)","Synth & Co.","Synth Holdings Inc., Synth Tower ADB Avenue, Pasig City, Philippines","venue");
Q("Grade 2 Classroom, Synth Integrated School","DEPARTMENT OF EDUCATION-DIVISION OF SARANGANI","Synth Integrated School, SARANGANI, Philippines","venue");
Q("Training Room","Synth, Valencia & Co.","Synth, Valencia & Co., Philippines","provider");Q("To be Announced","Synth Memorial Hospital","Synth Memorial Hospital, Philippines","provider");
Q("B13 HQ Ad Dhubat , Riyadh, KSA","Synth Institute","B13 HQ Ad Dhubat, Riyadh, KSA","area");
eq(DATA.filter(r=>r.mode==="Online"&&r.map).length,0,"no map for online programs");eq(document.querySelectorAll("#tb iframe,#mapbox iframe").length,0,"nothing loaded from Google before a click");
S.mode.add("In Person");changed();const mb=document.querySelector(".mapb");eq(document.querySelectorAll(".mapb").length,document.querySelectorAll("#tb tr").length,"every in-person row has a map button");mb.focus();mb.click();
const fr=document.querySelector("#mapbox iframe");ok($("map").open&&(!fr||fr.src.startsWith("https:\/\/www.google.com/maps?q=Synth")),"map opens");ok($("mapd").href.includes("/dir/?api=1&destination=Synth")&&$("mapo").href.includes("/search/?api=1&query=Synth"),"direction and map links");
{const r=$("map").getBoundingClientRect();ok(r.left>=0&&r.right<=innerWidth&&$("map").scrollWidth<=$("map").clientWidth+1,"map dialog fits "+Math.round(r.width)+" in "+innerWidth);if(phone)ok([...$("map").querySelectorAll(".btn")].every(b=>b.offsetHeight>=44),"dialog buttons 44px");}
$("mapx").click();await wait(50);ok(!$("map").open&&!document.querySelector("#mapbox iframe")&&document.activeElement===mb,"close clears the map and returns focus");$("clear").click();
/* columns */
eq([...document.querySelectorAll("#hr th")].map(t=>t.textContent).join("|"),"Status|Start|End|Program and Provider|Board|CPD Units|Format and Venue|Map|Who Can Join","column order");
ok([...document.querySelectorAll("#tb tr")].every(t=>t.cells.length===9&&t.cells[3].querySelector("a[href*='cpdas.prc.gov.ph'] .p")&&!t.cells[6].querySelector("button")),"program links to CPDAS, venue has no button");
ok([...document.querySelectorAll("#tb tr")].every(t=>!!t.cells[7].querySelector(".mapb svg")===!/Online/.test(t.cells[6].querySelector(".tag").textContent)),"map icon in its own column, not for online");
{const r=sorted(rows())[0],c=$("tb").rows[0].cells;ok(c[1].textContent===r.start&&c[2].textContent===r.end,"start and end in separate cells");}
/* status label: [start, end] in days from today */
for(const [a,b,c,l] of [[1,1,"up","Upcoming"],[1,30,"up","Upcoming"],[0,30,"go","Ongoing"],[-5,3,"go","Ongoing"],[-5,2,"end","Ends in 2 Days"],[-5,1,"end","Ends Tomorrow"],[-5,0,"end","Ends Today"],[0,0,"end","Ends Today"],[-9,-1,"end","Ended"]])eq(status({start:addDays(TODAY,a),end:addDays(TODAY,b)}).slice(0,2).join(),c+","+l,"status for "+a+" to "+b);
ok([...document.querySelectorAll("#tb tr")].every(t=>{const g=t.cells[0].querySelector(".tag"),s=t.cells[1].textContent,e=t.cells[2].textContent,bg=getComputedStyle(g).backgroundColor;return bg===(s>TODAY?"rgb(21, 128, 61)":e>addDays(TODAY,2)?"rgb(245, 158, 11)":"rgb(185, 28, 28)");}),"status colour matches the dates in every row");
/* starting next */
{S.q="";$("q").value="";DIMS.forEach(d=>S[d.k].clear());["Open to All","Public"].forEach(v=>S.access.add(v));changed();
const w=rows().filter(r=>r.start>TODAY).map(r=>r.start).sort(),a=[...document.querySelectorAll("#next .pc")];ok(a.length===3&&!$("nextw").hidden,"three starting-next cards");ok(a[0].querySelector(".d").textContent.startsWith(nice(w[0],false)),"first card is the earliest start after today");
ok(a.every(x=>!/In-House/.test(x.textContent)&&/Open to All|Public/.test(x.textContent)),"cards name who can join");
tile("mode","Online").click();ok([...document.querySelectorAll("#next .tag")].every(t=>t.textContent==="Online"),"cards follow the filters");tile("mode","Online").click();
const R=DATA[0],keep=DATA;DATA=[1,1.5,3,2,2].map((u,i)=>({...R,title:i<3?"Synth Group":"Synth Solo "+i,units:u,start:addDays(TODAY,i<3?1:2+i),end:addDays(TODAY,400),access:i===4?"In-House":"Public",board:"Synth "+i,hay:(i<3?"synth group":"synth solo"),mode:i===1?"Online":"In Person"}));S.access.clear();renderAll();
const c=document.querySelector("#next .pc").textContent;ok(/1–3 units, by Board/.test(c)&&/\+ 2 more Boards/.test(c)&&/In Person or Online/.test(c),"grouped card shows the unit range, Boards and formats");eq(document.querySelectorAll("#next .pc").length,2,"In-House stays off the cards unless chosen");ok((document.querySelector("#next .d").textContent.match(/, 20\d\d/g)||[]).length===2,"a range across years shows both years");
document.querySelector("#next button").click();eq(rows().length,3,"grouped card opens its listings");ok($("nextw").hidden,"cards hide when 3 or fewer listings match");DATA=keep;eq(DATA.filter(r=>!r.title.toLowerCase().split(/\s+/).filter(Boolean).every(w=>r.hay.includes(w))).length,0,"every title finds its own listings");
document.querySelector('.links [data-go="about"]').click();ok(!location.hash.includes("about"),"page links leave the filters alone");
location.hash="board=Synth+None&access=Public";await wait(80);eq(total(),0,"a link to a Board with no listings does not widen");ok([...document.querySelectorAll("#chips .chip")].some(c=>/Synth None/.test(c.textContent)),"the unmatched value stays as a chip");$("clear").click();
S.access.add("Public");S.board.add(DATA.find(r=>r.access==="In-House").board);S.q=DATA.find(r=>r.access==="In-House").no;changed();if($("showin")){$("showin").click();ok(S.access.has("In-House")&&total()>0,"empty state offers In-House");}else ok(false,"empty state offers In-House");$("clear").click();scrollTo(0,0);}
/* sort */
const th=k=>document.querySelector('#hr [data-s="'+k+'"] button');th("units").click();th("units").click();eq(document.querySelector('[data-s="units"]').getAttribute("aria-sort"),"descending","sort state");
/* layout */
shown=1e4;renderAll();const tb=$("tbl"),tw=tb.parentElement;ok(tb.scrollWidth<=tw.clientWidth+1,"table fits: "+tb.scrollWidth+" in "+tw.clientWidth);
ok([...tb.querySelectorAll("tbody td")].every(t=>t.scrollWidth<=t.clientWidth+1),"no cut cells");
ok(document.documentElement.scrollWidth<=innerWidth,"no sideways page scroll: "+document.documentElement.scrollWidth+" / "+innerWidth);
const hs=new Set([...document.querySelectorAll(".fb .ctl")].map(e=>e.offsetHeight));eq([...hs].join(),phone?"44":"40","control heights");
const sizes=new Set(["11px","12px","13px","16px","18px","28px","32px","36px","38px","42px","54px","66px"]),odd=[...document.querySelectorAll("#app *")].filter(e=>e.offsetParent&&[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())).filter(e=>{const c=getComputedStyle(e);return !sizes.has(c.fontSize)||!["400","600"].includes(c.fontWeight)||!/^"?(Inter|Source Serif)/.test(c.fontFamily);});
eq(odd.length,0,"type off the scale "+odd.slice(0,3).map(e=>e.tagName+getComputedStyle(e).fontSize+getComputedStyle(e).fontWeight));
if(innerWidth>=1100){scrollTo(0,1500);await wait(100);const r=document.querySelector(".head").getBoundingClientRect(),t=document.elementFromPoint(r.left+r.width/2,r.bottom-12);ok(r.top===8&&t.closest(".head"),"header pinned on top at "+r.top);}
if(phone){const sm=[...document.querySelectorAll("#app button,#app input,#tb a")].filter(e=>e.offsetParent&&e.offsetHeight<44);eq(sm.length,0,"touch targets under 44px");}
$("q").value="zzzz";$("q").dispatchEvent(new Event("input"));await wait(400);ok(/No free programs/.test($("tb").textContent)&&$("copy").disabled,"empty state");
/* DOH badges */
for(const [n,w] of [["Department of Health - Central Office","DOH"],["DOH CHD Synth Program","DOH"],["Cagayan Valley Center for Health Development","DOH"],["LAS PIÑAS GENERAL HOSPITAL AND SATELLITE TRAUMA CENTER","DOH Hospital"],["Nursing Service, Dr. Jose N. Rodriguez Memorial Hospital & Sanitarium","DOH Hospital"],["REGION 1 MEDICAL CENTER NURSING SERVICE DIVISION","DOH Hospital"],["Philippine Heart Center - Division of Nursing","DOH Hospital"],["Ospital ng Palawan","DOH Hospital"],["Philippine Heart Association (PHA), Inc.","Other Providers"],["Rizal Medical Center Alumni Foundation, Inc.","Other Providers"],["Iloilo Provincial Health Office","Other Providers"],["Philippine General Hospital - Nursing","Other Providers"],["Synth City Health Department","Other Providers"]])eq(runBy(n),w,"run by: "+n);
{const keep=DATA;$("clear").click();S.access.clear();DATA=keep.map((r,i)=>({...r,run:["DOH","DOH Hospital","Other Providers"][i%3]}));for(const v of ["DOH","DOH Hospital"]){S.run.clear();S.run.add(v);changed();shown=1e4;renderAll();const n=DATA.filter(r=>r.run===v).length,t=[...document.querySelectorAll("#tb tr")];
eq(total(),n,"filter "+v);ok(t.length===n&&t.every(x=>x.querySelector(".doh").textContent===v&&!!x.querySelector(".doh svg")===(v==="DOH Hospital")),"badge on every "+v+" row");ok(new RegExp("Run By: "+v+" ×").test([...document.querySelectorAll("#chips .chip")].map(c=>c.textContent).join("|"))&&location.hash.includes("run="),"chip and link for "+v);}
S.run.clear();S.run.add("Other Providers");changed();eq(document.querySelectorAll("#tb .doh").length,0,"no badge on other providers");DATA=keep;$("clear").click();}
/* visit counter */
eq(GC,"","nothing is counted away from the live site");
$("clear").click();shown=15;renderAll();ok(!!document.querySelector("#tb .prog a")&&!!document.querySelector(".mapb"),"rows ready for the counter checks");
{const sent=[],nb=navigator.sendBeacon,top0=self===top;navigator.sendBeacon=u=>{sent.push(u);return true;};const hold=e=>{if(e.target.closest("a"))e.preventDefault();};document.addEventListener("click",hold);
const say=(n)=>sent.length?new URL(sent[sent.length-1]).searchParams.get("p"):"";document.querySelector("#tb .prog a").click();eq(sent.length,0,"no request while switched off");
GC="https:\/\/counter.invalid/count";S.q="secret words";if(top0){count();const u=new URL(sent[0]).searchParams;eq(u.get("p"),location.pathname,"visit path");ok(!/secret|Nursing|access=/.test(sent[0]),"no search text or filters sent");S.q="";renderAll();
for(const [q,n] of [["#tb .prog a","open-program"],[".mapb","map-pin"],["#mapd","get-directions"],["#mapo","open-google-maps"]]){sent.length=0;document.querySelector(q).click();eq(sent.length+" "+say(),"1 "+n,"click counted once");}$("map").close();
sent.length=0;try{localStorage.setItem("skipgc","t");count();eq(sent.length,0,"own visits can be switched off");}finally{localStorage.removeItem("skipgc");}}
else{count();eq(sent.length,0,"framed copies are not counted");}
S.q="";GC="";navigator.sendBeacon=nb;document.removeEventListener("click",hold);}
ok(!errs.length,"no page errors "+errs.join("|"));
}catch(e){out.push("ERROR "+e.message+"\n"+e.stack);}
document.getElementById("TESTOUT").textContent=out.join("\n");},300));

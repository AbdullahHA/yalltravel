{
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const MONTHS=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
const nowM=new Date().getMonth();

/* hero phone slideshow */
const scr=$(".phone .scr");
if(scr){const im=[...scr.querySelectorAll("img")],bars=[...scr.querySelectorAll(".bars i")];let i=0;
 const show=n=>{im.forEach((x,k)=>x.classList.toggle("on",k===n));bars.forEach((x,k)=>x.classList.toggle("on",k<=n))};
 show(0);if(!matchMedia("(prefers-reduced-motion: reduce)").matches)setInterval(()=>{i=(i+1)%im.length;show(i)},3200);}

/* story reel buttons */
const reel=$(".reel");
if(reel){const step=d=>{const w=reel.firstElementChild.getBoundingClientRect().width+20;reel.scrollBy({left:d*w,behavior:"smooth"})};
 $("#rPrev")?.addEventListener("click",()=>step(1));$("#rNext")?.addEventListener("click",()=>step(-1));
 reel.addEventListener("keydown",e=>{if(e.key==="ArrowLeft")step(-1);if(e.key==="ArrowRight")step(1)});}

/* currency converter: tries live rates, falls back to approximate built-in rates */
const CUR=[["SAR","ريال سعودي",3.75],["AED","درهم إماراتي",3.6725],["KWD","دينار كويتي",0.307],["QAR","ريال قطري",3.64],["BHD","دينار بحريني",0.376],["OMR","ريال عماني",0.3845],["JOD","دينار أردني",0.709],["EGP","جنيه مصري",49.5],["MAD","درهم مغربي",9.2],["TND","دينار تونسي",2.95],["DZD","دينار جزائري",132],["MRU","أوقية موريتانية",40],["IQD","دينار عراقي",1310],["LBP","ليرة لبنانية",89500],["USD","دولار أمريكي",1],["EUR","يورو",0.86],["GBP","جنيه إسترليني",0.75],["TRY","ليرة تركية",42]];
let RATES=Object.fromEntries(CUR.map(c=>[c[0],c[2]])),live=false;
const conv=$("#conv");
if(conv){
 const from=$("#cFrom"),to=$("#cTo"),amt=$("#cAmt"),out=$("#cOut"),note=$("#cNote");
 const opts=CUR.map(c=>`<option value="${c[0]}">${c[1]} (${c[0]})</option>`).join("");
 from.innerHTML=opts;to.innerHTML=opts;from.value=conv.dataset.from||"SAR";to.value=conv.dataset.to||"EGP";
 const fmt=n=>n.toLocaleString("ar-SA-u-nu-latn",{maximumFractionDigits:n<10?3:2});
 const calc=()=>{const a=parseFloat(String(amt.value).replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)))||0;const r=RATES[to.value]/RATES[from.value];
  out.textContent=`${fmt(a*r)} ${CUR.find(c=>c[0]===to.value)[1]}`;
  $("#cRate").textContent=`1 ${from.value} = ${fmt(r)} ${to.value}`;
  note.textContent=live?"أسعار مباشرة محدّثة اليوم.":"أسعار تقريبية للاسترشاد، وتتحدث تلقائياً من مصدر مباشر متى توفر الاتصال.";};
 [from,to,amt].forEach(e=>e.addEventListener("input",calc));
 $("#cSwap").addEventListener("click",()=>{const t=from.value;from.value=to.value;to.value=t;calc()});
 calc();
 fetch("https://open.er-api.com/v6/latest/USD").then(r=>r.json()).then(j=>{if(j&&j.rates){CUR.forEach(c=>{if(typeof j.rates[c[0]]==="number")RATES[c[0]]=j.rates[c[0]]});live=true;calc()}}).catch(()=>{});
}

/* weather: monthly average highs built in, live temperature from the viewer's location when allowed */
const CITY=[["القاهرة",30.04,31.24,[19,21,24,28,32,34,35,35,33,30,25,21]],["العلا",26.61,37.92,[22,25,29,34,38,41,41,41,39,34,28,23]],["عمّان",31.95,35.93,[12,14,17,22,27,30,32,32,30,26,19,14]],["مراكش",31.63,-8.01,[19,20,23,25,29,33,37,37,32,28,23,20]],["مسقط",23.59,58.41,[25,26,29,34,39,40,38,36,35,34,30,27]],["بيروت",33.89,35.5,[17,18,20,23,26,29,31,32,30,27,23,19]],["دبي",25.2,55.27,[24,25,28,33,37,39,41,41,38,35,30,26]],["جدة",21.54,39.17,[29,29,31,33,35,36,38,38,36,35,33,30]],["أبها",18.22,42.5,[19,21,23,25,28,30,30,30,29,25,22,20]],["تونس",36.8,10.18,[16,17,19,22,26,30,33,33,30,26,21,17]],["صلالة",17.02,54.09,[28,29,31,32,33,31,28,27,29,31,31,29]],["الدوحة",25.29,51.53,[22,23,27,32,38,41,42,41,39,35,29,24]],["المنامة",26.23,50.59,[20,21,25,29,34,36,38,38,36,33,27,22]],["الرياض",24.71,46.68,[20,23,28,33,40,43,44,44,41,35,27,22]],["الكويت",29.38,47.99,[19,22,27,33,40,45,46,46,43,37,28,21]],["الجزائر",36.75,3.06,[17,17,19,21,24,28,31,32,29,26,21,18]],["بغداد",33.31,44.37,[16,19,24,30,37,42,44,44,41,34,24,18]],["نواكشوط",18.09,-15.98,[29,31,32,32,33,33,32,32,33,34,32,29]]];
const wx=$("#wx");
if(wx){
 const sel=$("#wCity"),bars=$("#wBars"),big=$("#wNow"),lbl=$("#wLbl"),msg=$("#wMsg");
 sel.innerHTML=CITY.map((c,i)=>`<option value="${i}">${c[0]}</option>`).join("");
 sel.value=String(Math.max(0,CITY.findIndex(c=>c[0]===wx.dataset.city)));
 const drawBars=c=>{const mx=Math.max(...c[3]),mn=Math.min(...c[3]);bars.innerHTML=c[3].map((t,k)=>`<div class="mb${k===nowM?" cur":""}"><span>${t}°</span><i style="height:${Math.round(18+(t-mn)/(mx-mn||1)*92)}px"></i><small>${MONTHS[k].slice(0,3)}</small></div>`).join("")};
 const liveTemp=(lat,lon,name)=>fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m`).then(r=>r.json()).then(j=>{const t=j?.current?.temperature_2m;if(typeof t!=="number")throw 0;big.textContent=Math.round(t)+"°";lbl.textContent="الآن في "+name;msg.textContent="درجة حرارة مباشرة.";});
 const pick=()=>{const c=CITY[+sel.value];drawBars(c);big.textContent=c[3][nowM]+"°";lbl.textContent=`متوسط العظمى في ${c[0]} خلال ${MONTHS[nowM]}`;msg.textContent="";liveTemp(c[1],c[2],c[0]).catch(()=>{msg.textContent="متوسطات شهرية تقريبية للعظمى."})};
 sel.addEventListener("change",()=>{if(sel.value!=="geo")pick()});pick();
 const GEO_OPT="geo";
 const rev=(lat,lon)=>fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=ar`).then(r=>r.json()).then(j=>j.city||j.locality||j.principalSubdivision||"موقعك").catch(()=>"موقعك");
 const week=(lat,lon)=>fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max&timezone=auto&forecast_days=7`).then(r=>r.json()).then(j=>{const d=j?.daily;if(!d)return;const mx=Math.max(...d.temperature_2m_max),mn=Math.min(...d.temperature_2m_max);const DN=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
  bars.innerHTML=d.time.map((t,k)=>{const v=Math.round(d.temperature_2m_max[k]);return `<div class="mb${k===0?" cur":""}"><span>${v}°</span><i style="height:${Math.round(18+(d.temperature_2m_max[k]-mn)/(mx-mn||1)*92)}px"></i><small>${k===0?"اليوم":DN[new Date(t+"T12:00").getDay()]}</small></div>`}).join("")}).catch(()=>{});
 $("#wGeo").addEventListener("click",()=>{
  msg.textContent="نطلب إذنك لمعرفة موقعك...";
  if(!navigator.geolocation){msg.textContent="متصفحك ما يدعم تحديد الموقع، اختر مدينة من القائمة.";return}
  navigator.geolocation.getCurrentPosition(async p=>{
   const lat=p.coords.latitude.toFixed(2),lon=p.coords.longitude.toFixed(2);
   const name=await rev(lat,lon);
   let o=sel.querySelector(`option[value="${GEO_OPT}"]`);if(!o){o=document.createElement("option");o.value=GEO_OPT;sel.prepend(o)}
   o.textContent="📍 "+name;sel.value=GEO_OPT;
   liveTemp(lat,lon,name).then(()=>{msg.textContent="درجة حرارة مباشرة لموقعك، والأعمدة توقعات الأيام السبعة القادمة."}).catch(()=>{msg.textContent="حددنا موقعك لكن تعذر جلب الحرارة الآن، جرّب بعد قليل."});
   week(lat,lon);
  },()=>{msg.textContent="ما وصلنا إذن الموقع. تقدر تختار مدينتك من القائمة."},{timeout:9000});
  setTimeout(()=>{if(msg.textContent.startsWith("نطلب"))msg.textContent="ما وصلنا إذن الموقع. تقدر تختار مدينتك من القائمة."},10000);
 });
}

/* travel calendar */
const CAL=[
 [["العلا","شتاء معتدل ومهرجانات"],["الأقصر وأسوان","أجمل جو لجولات المعابد والنيل"],["مسقط","بحر هادئ وجو لطيف"],["دبي","فعاليات الشتاء والجو المثالي"]],
 [["مراكش","شمس دافئة قبل حر الصيف"],["العلا","ليالي النجوم والتخييم"],["الغردقة","غوص بمياه صافية"],["الجبل الأخضر","برودة جبلية منعشة"],["الكويت","مهرجان هلا فبراير"]],
 [["البتراء","ربيع وأزهار على الطريق"],["شفشاون","أزقة زرقاء بجو معتدل"],["فاس","مدينة عتيقة بلا زحام"],["العلا","آخر أيام الموسم"]],
 [["الأردن","أفضل شهر لوادي رم والبتراء"],["لبنان","ربيع أخضر بين الجبل والبحر"],["تونس","شواطئ هادئة قبل الموسم"],["مراكش","حدائق مزهرة"],["الجزائر","ربيع أخضر على الساحل"]],
 [["لبنان","جو لطيف ومهرجانات"],["فاس","ربيع المدن العتيقة"],["العقبة","بحر دافئ قبل الصيف"],["تونس","جربة وسيدي بو سعيد"]],
 [["الساحل الشمالي","بداية صيف المتوسط"],["أبها","جو بارد وضباب"],["طنجة","نسمات البحرين"],["جبال لبنان","قرى مصيف باردة"]],
 [["صلالة","موسم خريف ظفار والضباب"],["أبها","مصيف جبلي"],["الساحل الشمالي","ذروة موسم الشواطئ"],["أكادير","شمس الأطلسي المعتدلة"]],
 [["صلالة","خضرة وشلالات"],["الطائف","جو معتدل وورد"],["الساحل الشمالي","عطلات الصيف"],["طنجة","بحر وأمسيات طويلة"]],
 [["لبنان","بحر دافئ وزحام أقل"],["الإسكندرية","نهاية الصيف بهدوء"],["العقبة","غوص بمياه دافئة"],["صلالة","آخر أيام الخريف"]],
 [["الأردن","خريف مثالي للمشي"],["العلا","بداية الموسم"],["مراكش","جو معتدل"],["الغردقة","بحر دافئ وجو ألطف"],["بابل والأهوار","خريف معتدل بعد الحر"]],
 [["الأقصر","بداية موسم المعابد"],["مرزوكة","ليالي الصحراء الذهبية"],["مسقط","بداية الشتاء العماني"],["العلا","فعاليات الموسم"],["أدرار وشنقيط","بداية موسم الصحراء"]],
 [["العلا","شتاء الصحراء"],["أسوان","شمس دافئة على النيل"],["دبي","احتفالات نهاية السنة"],["الجبل الأخضر","ليالي باردة"],["الرياض","موسم الرياض وفعاليات الشتاء"]]];
const cal=$("#cal");
if(cal){const tabs=$("#calTabs"),list=$("#calList");
 tabs.innerHTML=MONTHS.map((m,i)=>`<button type="button" role="tab" data-m="${i}" aria-selected="${i===nowM}">${m}</button>`).join("");
 const show=m=>{tabs.querySelectorAll("button").forEach(b=>b.setAttribute("aria-selected",b.dataset.m==m));
  list.innerHTML=CAL[m].map((d,k)=>`<li><b>${k+1}</b><div><h3>${esc(d[0])}</h3><p>${esc(d[1])}</p></div></li>`).join("");$("#calM").textContent=MONTHS[m]};
 tabs.addEventListener("click",e=>{const b=e.target.closest("button");if(b)show(+b.dataset.m)});show(nowM);
 const cb=tabs.querySelector('[aria-selected="true"]');if(cb)tabs.scrollLeft=cb.offsetLeft-tabs.clientWidth/2+cb.offsetWidth/2;}
/* v4 hero slideshow with lazy images */
const xh=document.querySelector(".xhero:not(.dx)");
if(xh){const sl=[...xh.querySelectorAll(".sl")],cap=$("#xCap");let i=0;
 const load=f=>{const im=f.querySelector("img");if(im.dataset.src){if(im.dataset.srcset){im.sizes="100vw";im.srcset=im.dataset.srcset;im.removeAttribute("data-srcset")}im.src=im.dataset.src;im.removeAttribute("data-src")}};
 const show=n=>{load(sl[n]);load(sl[(n+1)%sl.length]);sl.forEach((f,k)=>f.classList.toggle("on",k===n));if(cap){cap.href="/"+sl[n].dataset.k;cap.querySelector("b").textContent=sl[n].dataset.n}};
 sl.forEach(f=>f.querySelector("img").addEventListener("error",()=>{f.remove()}));
 addEventListener("load",()=>load(sl[1]));
 if(sl.length>1&&!matchMedia("(prefers-reduced-motion: reduce)").matches)setInterval(()=>{const L=xh.querySelectorAll(".sl");if(!L.length){xh.classList.add("noimg");return}sl.length=0;sl.push(...L);i=(i+1)%sl.length;show(i)},6000);}
/* v4 finder */
const fd=$("#finder");
if(fd){const tabs=[...fd.querySelectorAll(".ftabs button")],ps=[...fd.querySelectorAll(".fp")];
 tabs.forEach(b=>b.addEventListener("click",()=>{tabs.forEach(x=>x.setAttribute("aria-selected",x===b));ps.forEach(p=>p.classList.toggle("on",p.dataset.p===b.dataset.t))}));
 const dsel=$("#fDest"),go=$("#fGo");dsel.addEventListener("change",()=>{go.href=dsel.value});
 const ms=$("#fMon"),sug=$("#fSug");ms.value=String(nowM);
 const sh=()=>{sug.innerHTML=CAL[+ms.value].map(d=>`<li><b>${esc(d[0])}</b>${esc(d[1])}</li>`).join("")};ms.addEventListener("change",sh);sh();
 const ff=$("#fFrom"),ft=$("#fTo"),fa=$("#fAmt"),fo=$("#fOut");
 const o=CUR.map(c=>`<option value="${c[0]}">${c[1]}</option>`).join("");ff.innerHTML=o;ft.innerHTML=o;ff.value="SAR";ft.value="EGP";
 const fc=()=>{const a=parseFloat(String(fa.value).replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)))||0;const v=a*RATES[ft.value]/RATES[ff.value];fo.textContent=v.toLocaleString("ar-SA-u-nu-latn",{maximumFractionDigits:2})+" "+CUR.find(c=>c[0]===ft.value)[1]};
 [ff,ft,fa].forEach(e=>e.addEventListener("input",fc));fc();
 fetch("https://open.er-api.com/v6/latest/USD").then(r=>r.json()).then(j=>{if(j&&j.rates){CUR.forEach(c=>{if(typeof j.rates[c[0]]==="number")RATES[c[0]]=j.rates[c[0]]});fc()}}).catch(()=>{});}

}
{const g=document.getElementById("gal");if(g){const t=()=>{const f=[...g.querySelectorAll(".gi")];if(f.length&&f.every(x=>x.hidden||x.querySelector("[data-ph]")?.hidden))g.hidden=true;f.forEach(x=>{if(x.querySelector("[data-ph]")?.hidden)x.hidden=true})};g.querySelectorAll("img").forEach(i=>i.addEventListener("error",()=>setTimeout(t,0)));t();addEventListener("load",t);setTimeout(t,6000)}}
{const n=document.querySelector(".nav.over");if(n){const f=()=>n.classList.toggle("solid",scrollY>60);f();addEventListener("scroll",f,{passive:true})}}
{const els=document.querySelectorAll(".rv");if(!("IntersectionObserver" in window)||matchMedia("(prefers-reduced-motion: reduce)").matches){els.forEach(e=>e.classList.add("on"))}else{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("on");io.unobserve(e.target)}}),{rootMargin:"0px 0px -8% 0px"});els.forEach(e=>io.observe(e))}
document.querySelectorAll(".stats b[data-n]").forEach(b=>{const n=+b.dataset.n;if(!("IntersectionObserver" in window))return;const o=new IntersectionObserver(es=>{if(!es[0].isIntersecting)return;o.disconnect();const t0=performance.now();const f=t=>{const k=Math.min(1,(t-t0)/1200);b.textContent=Math.round(n*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)});o.observe(b)})}
{const n=document.querySelector(".nav"),b=n&&n.querySelector(".mnu");if(b){b.addEventListener("click",()=>{const o=n.classList.toggle("open");b.setAttribute("aria-expanded",o);document.body.classList.toggle("lock",o)});n.querySelectorAll("ul a,.mx a").forEach(a=>a.addEventListener("click",()=>{n.classList.remove("open");document.body.classList.remove("lock");b.setAttribute("aria-expanded","false")}))}}
document.querySelectorAll(".sl figcaption").forEach(f=>f.addEventListener("click",e=>{if(e.target.tagName!=="A")f.classList.toggle("show")}));
/* theme toggle */
(function(){var r=document.documentElement,mq=window.matchMedia('(prefers-color-scheme: dark)');
document.querySelectorAll('.tgl').forEach(function(b){b.addEventListener('click',function(){var cur=r.dataset.theme||(mq.matches?'dark':'light'),n=cur==='dark'?'light':'dark';r.dataset.theme=n;try{localStorage.setItem('yt',n)}catch(e){}})})})();
/* whatsapp collab form */
(function(){var f=document.getElementById('waForm');if(!f)return;f.addEventListener('submit',function(e){e.preventDefault();var n=f.n.value.trim();if(!n){f.n.focus();f.n.classList.add('err');return}f.n.classList.remove('err');
var t='السلام عليكم، أبي أتعاون مع يلا نسافر\nالاسم: '+n+(f.o.value.trim()?'\nالجهة: '+f.o.value.trim():'')+'\nنوع التعاون: '+f.t.value+(f.m.value.trim()?'\nالتفاصيل: '+f.m.value.trim():'');
window.open('https://wa.me/966558042707?text='+encodeURIComponent(t),'_blank','noopener')})})();
/* blog filter */
(function(){var c=document.querySelector('.bchips');if(!c)return;c.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;c.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b)});var f=b.dataset.f;document.querySelectorAll('.bgrid .bcard').forEach(function(a){a.style.display=(f==='all'||a.dataset.c===f)?'':'none'})})})();
/* to top */
(function(){var b=document.querySelector('.totop');if(!b)return;var f=function(){b.classList.toggle('on',scrollY>700)};addEventListener('scroll',f,{passive:true});f();b.addEventListener('click',function(){scrollTo({top:0,behavior:'smooth'})})})();
/* hero fan motion */
(function(){var f=document.querySelector('.fan');if(!f)return;requestAnimationFrame(function(){setTimeout(function(){f.classList.add('in')},150)});
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;var h=f.closest('.xhero');
if(matchMedia('(hover:hover)').matches){h.addEventListener('mousemove',function(e){var r=h.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;f.style.setProperty('--mx',(x*-18).toFixed(1)+'px');f.style.setProperty('--my',(y*-14).toFixed(1)+'px')});h.addEventListener('mouseleave',function(){f.style.setProperty('--mx','0px');f.style.setProperty('--my','0px')})}
var t=0;addEventListener('scroll',function(){if(t)return;t=requestAnimationFrame(function(){t=0;var v=Math.min(1,Math.max(0,scrollY/(h.offsetHeight*.8)));f.style.setProperty('--sp',v.toFixed(3))})},{passive:true});
f.querySelectorAll('.fc').forEach(function(c,i){c.style.setProperty('--k',(0.6+i*.25).toFixed(2))})})();
/* clean URL in address bar */
(()=>{const p=location.pathname,c=p.replace(/\/index\.html$/,'/').replace(/\.html$/,'');if(c!==p&&!/404/.test(p))history.replaceState(null,'',c+location.search+location.hash)})();
/* site search */
(()=>{const box=document.getElementById('sres');if(!box)return;const q=document.getElementById('q'),cnt=document.getElementById('scount');
const norm=s=>(s||'').toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي');
const strip=w=>w.length>4&&w.startsWith('ال')?w.slice(2):w;
let IDX=null;const go=v=>{const terms=norm(v).split(/\s+/).filter(Boolean).map(strip);if(!terms.length){box.innerHTML='';cnt.textContent='';return}
const res=IDX.map(o=>{const t=norm(o.t),x=norm(o.x),k=norm(o.k);let sc=0;for(const w of terms){if(t.includes(w))sc+=5;else if(x.includes(w))sc+=2;else if(k.includes(w))sc+=1;else return null}return [sc,o]}).filter(Boolean).sort((a,b)=>b[0]-a[0]);
cnt.textContent=res.length?`${res.length} نتيجة عن «${v}»`:`ما لقينا نتائج عن «${v}». جرّب كلمة ثانية، مثل اسم دولة أو مدينة.`;
box.innerHTML=res.slice(0,40).map(([,o])=>`<a class="sr" href="/${o.u}"><small>${o.c}</small><b>${o.t}</b><span>${o.x}</span></a>`).join('')};
const v0=new URLSearchParams(location.search).get('q')||'';q.value=v0;
fetch('search.json').then(r=>r.json()).then(d=>{IDX=d;go(v0)});let tm;q.addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(()=>{if(IDX){go(q.value);history.replaceState(null,'',q.value?'/search?q='+encodeURIComponent(q.value):'/search')}},150)});
if(!v0)q.focus()})();
/* service worker */
if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));

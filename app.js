(function(){
const IC={
starters:'<path d="M8 30h32c0 8-7 14-16 14S8 38 8 30z"/><path d="M14 24c2-6 6-8 10-8s8 2 10 8M24 16v-5"/>',
grill:'<path d="M8 40L40 8"/><rect x="14" y="20" width="9" height="9" rx="2" transform="rotate(-45 18 24)"/><rect x="24" y="12" width="9" height="9" rx="2" transform="rotate(-45 28 16)"/><rect x="8" y="28" width="9" height="9" rx="2" transform="rotate(-45 12 32)"/>',
chicken:'<path d="M30 8c8 0 12 6 10 12s-8 10-14 12l-8 8-6-6 8-8c2-6 6-18 10-18z"/><circle cx="12" cy="38" r="3"/>',
burgers:'<path d="M8 22c0-8 7-12 16-12s16 4 16 12z"/><path d="M8 28h32M8 34h32"/><path d="M10 34c0 6 6 8 14 8s14-2 14-8"/>',
desserts:'<path d="M8 38h32L36 20H12z"/><path d="M18 20c0-6 3-9 6-9s6 3 6 9"/><circle cx="24" cy="8" r="2"/>',
drinks:'<path d="M12 12h24l-3 30H15z"/><path d="M12 20h24M28 12l4-6"/>',
other:'<circle cx="24" cy="24" r="14"/><path d="M24 14v10l7 4"/>'};
const svg=(id,s)=>`<svg viewBox="0 0 48 48" width="${s}" height="${s}" fill="none" stroke="#b5391f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${IC[id]||IC.other}</svg>`;
const UI={search:{ar:'ابحث عن طبق…',en:'Search a dish…'},empty:{ar:'ما لقينا طبق بهالاسم.',en:'No dishes match your search.'},
ord:{add:{ar:'أضف للطلب',en:'Add to order'},bar:{ar:'طلبك',en:'Your order'},send:{ar:'إرسال الطلب',en:'Send order'},total:{ar:'المجموع',en:'Total'},table:{ar:'رقم الطاولة',en:'Table number'},note:{ar:'ملاحظة (اختياري)',en:'Note (optional)'},ok:{ar:'تم إرسال طلبك للكاشير. بالهنا والشفا!',en:'Your order was sent. Enjoy!'},fail:{ar:'ما انرسل الطلب، جرّب مرة تانية أو نادي الكرسون.',en:'Could not send. Try again or call the waiter.'},wait:{ar:'استنى لحظات قبل ما تبعت طلب جديد.',en:'Please wait a few seconds before another order.'},tbl:{ar:'طاولة',en:'Table'},empty:{ar:'الطلب فاضي',en:'Order is empty'},more:{ar:'متابعة الطلب',en:'Keep browsing'}},
badge:{hot:{ar:'حار',en:'Spicy'},new:{ar:'جديد',en:'New'},veg:{ar:'نباتي',en:'Vegetarian'},top:{ar:'الأكثر طلباً',en:'Popular'}}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const $=s=>document.querySelector(s);
const ICV={list:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',grid:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/></svg>'};
let view=localStorage.getItem('view')||(innerWidth>=700?'grid':'list');
const qs=new URLSearchParams(location.search);let table=parseInt(qs.get('t'),10);if(table>=1&&table<=500)sessionStorage.setItem('table',table);else table=parseInt(sessionStorage.getItem('table'),10)||0;
let cart={};try{cart=JSON.parse(sessionStorage.getItem('cart')||'{}')}catch(e){}
const saveCart=()=>sessionStorage.setItem('cart',JSON.stringify(cart));
const API=()=>cfg.orders_api||'';
function cartLines(){const L=[];Object.keys(cart).forEach(key=>{const [a,b]=key.split('-').map(Number),k=cats[a],i=k&&k.items[b];if(i&&cart[key]>0)L.push({key,i,q:cart[key]})});return L}
function cartTotal(L){return L.reduce((a,l)=>a+l.q*(l.i.p>0?l.i.p:0),0)}
function cartBar(){let bar=$('#cartbar');if(!bar){bar=document.createElement('button');bar.id='cartbar';bar.type='button';bar.onclick=openCart;document.body.appendChild(bar)}
  const L=cartLines(),n=L.reduce((a,l)=>a+l.q,0);if(!API()||!n){bar.hidden=true;return}
  const cur=cfg.currency||'$',t=cartTotal(L);bar.hidden=false;bar.innerHTML=`<span class="cb-n">${n}</span><span>${UI.ord.bar[lang]}</span><b>${t>0?esc(cur)+t.toFixed(2):''}</b>`}
let lang=localStorage.getItem('lang')||'ar',cfg={},cats=[];
function parse(txt){
  txt.split(/\r?\n/).forEach(raw=>{
    const l=raw.trim();if(!l||l[0]==='#')return;
    if(l.startsWith('==')){const p=l.slice(2).split('|').map(x=>x.trim());cats.push({id:'c'+cats.length,n:{ar:p[0],en:p[1]||p[0]},s:{ar:p[2]||'',en:p[3]||p[2]||''},ic:p[4]||'other',items:[]});return}
    if(l.includes('|')&&cats.length){const p=l.split('|').map(x=>x.trim());
      cats[cats.length-1].items.push({n:{ar:p[0],en:p[1]||p[0]},d:{ar:p[2]||'',en:p[3]||p[2]||''},p:parseFloat(p[4]),b:(p[5]||'').split(',').map(x=>x.trim()).filter(Boolean)});return}
    const m=l.match(/^(\w+):\s*(.*)$/);if(m)cfg[m[1]]=m[2];
  });
}
const c=(k)=>cfg[k+'_'+lang]||cfg[k+'_ar']||'';
function render(){
  document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';
  document.title=c('name');$('#name').textContent=c('name');$('#tag').textContent=c('tag');
  $('#hours').textContent=c('hours');$('#addr').textContent=c('addr');$('#phone').textContent=cfg.phone||'';
  $('#tel').href='tel:'+(cfg.phone||'').replace(/\s/g,'');$('#foot').textContent=c('footer');
  $('#q').placeholder=UI.search[lang];$('#arlink').textContent=lang==='ar'?'شوف المنيو على الطاولة (AR)':'View the menu on your table (AR)';$('#lang').textContent=lang==='ar'?'EN':'ع';
  const cur=cfg.currency||'$',q=$('#q').value.trim().toLowerCase();let html='',nav='',n=0;
  cats.forEach((k,ci)=>{
    const items=k.items.filter(i=>!q||(i.n[lang]+' '+i.d[lang]).toLowerCase().includes(q));if(!items.length)return;n+=items.length;
    nav+=`<a href="#${k.id}" data-id="${k.id}">${esc(k.n[lang])}</a>`;
    html+=`<section id="${k.id}"><h2><i>${svg(k.ic,30)}</i>${esc(k.n[lang])}</h2><p class="sub">${esc(k.s[lang])}</p><div class="grid">`+items.map(i=>
     `<article class="item" tabindex="0" role="button" data-k="${ci}" data-n="${k.items.indexOf(i)}"><div class="ph">${svg(k.ic,44)}</div><div class="body"><div class="top"><span class="nm">${esc(i.n[lang])}</span>${i.p>0?`<span class="pr">${esc(cur)}${i.p.toFixed(2)}</span>`:''}</div><p class="ds">${esc(i.d[lang])}</p>${i.b.length?`<div class="badges">${i.b.filter(b=>UI.badge[b]).map(b=>`<span class="b ${b}">${UI.badge[b][lang]}</span>`).join('')}</div>`:''}</div></article>`).join('')+'</div></section>';
  });
  $('#menu').innerHTML=html;$('#menu').className='v-'+view;$('#view').innerHTML=ICV[view==='list'?'grid':'list'];$('#view').title=$('#view').ariaLabel=view==='list'?(lang==='ar'?'عرض بجانب بعض':'Side by side'):(lang==='ar'?'عرض تحت بعض':'Stacked');$('#cats').innerHTML=nav;$('#empty').hidden=n>0;$('#empty').textContent=UI.empty[lang];spy();
}
let io;function spy(){const links=[...document.querySelectorAll('#cats a')];io&&io.disconnect();
  io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){links.forEach(l=>l.classList.toggle('on',l.dataset.id===e.target.id));const a=document.querySelector('#cats a.on');a&&a.scrollIntoView({inline:'center',block:'nearest'})}}),{rootMargin:'-80px 0px -70% 0px'});
  document.querySelectorAll('main section').forEach(s=>io.observe(s));}
const sheet=document.createElement('div');sheet.id='sheet';sheet.hidden=true;document.body.appendChild(sheet);
function openItem(el){const k=cats[+el.dataset.k],i=k.items[+el.dataset.n];if(!i)return;const cur=cfg.currency||'$';
  sheet.innerHTML=`<div class="sh-bg"></div><div class="sh-card" role="dialog" aria-modal="true"><button class="sh-x" type="button" aria-label="${lang==='ar'?'إغلاق':'Close'}">×</button><div class="sh-ph">${svg(k.ic,84)}</div><div class="sh-body"><h3>${esc(i.n[lang])}</h3>${i.p>0?`<div class="sh-pr">${esc(cur)}${i.p.toFixed(2)}</div>`:''}<p>${esc(i.d[lang])}</p>${i.b.filter(b=>UI.badge[b]).length?`<div class="badges">${i.b.filter(b=>UI.badge[b]).map(b=>`<span class="b ${b}">${UI.badge[b][lang]}</span>`).join('')}</div>`:''}${API()?`<div class="qty"><button type="button" data-d="-1">−</button><b id="qv">1</b><button type="button" data-d="1">+</button></div><button class="sh-add" type="button" data-key="${el.dataset.k}-${el.dataset.n}">${UI.ord.add[lang]}</button>`:''}<button class="sh-close" type="button">${lang==='ar'?'إغلاق':'Close'}</button></div></div>`;
  qtyv=1;
  sheet.hidden=false;document.body.classList.add('lock');sheet.querySelector('.sh-close').focus();}
let qtyv=1;
function closeItem(){sheet.hidden=true;document.body.classList.remove('lock')}
sheet.addEventListener('click',e=>{
  const q=e.target.closest('.qty button');if(q){qtyv=Math.max(1,Math.min(20,qtyv+ +q.dataset.d));$('#qv').textContent=qtyv;return}
  if(e.target.closest('.sh-send')){sendOrder();return}
  const ad=e.target.closest('.sh-add');if(ad){cart[ad.dataset.key]=(cart[ad.dataset.key]||0)+qtyv;saveCart();cartBar();closeItem();return}
  const cq=e.target.closest('.cl-q button');if(cq){const key=cq.dataset.key;cart[key]=(cart[key]||0)+ +cq.dataset.d;if(cart[key]<=0)delete cart[key];saveCart();cartBar();openCart();return}
if(e.target.closest('.sh-x,.sh-close')||e.target.classList.contains('sh-bg'))closeItem()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeItem()});
$('#menu').addEventListener('click',e=>{const a=e.target.closest('.item');a&&openItem(a)});
$('#menu').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const a=e.target.closest('.item');if(a){e.preventDefault();openItem(a)}}});
function openCart(){const L=cartLines(),cur=cfg.currency||'$',t=cartTotal(L);
  if(!L.length){closeItem();return}
  const keep=sheet.querySelector('#cnote')?sheet.querySelector('#cnote').value:'';
  sheet.innerHTML=`<div class="sh-bg"></div><div class="sh-card" role="dialog" aria-modal="true"><button class="sh-x" type="button" aria-label="Close">×</button><div class="sh-body cart"><h3>${UI.ord.bar[lang]}</h3>${L.map(l=>`<div class="cl"><span class="cl-n">${esc(l.i.n[lang])}</span><span class="cl-q"><button type="button" data-key="${l.key}" data-d="-1">−</button><b>${l.q}</b><button type="button" data-key="${l.key}" data-d="1">+</button></span><span class="cl-p">${l.i.p>0?esc(cur)+(l.q*l.i.p).toFixed(2):''}</span></div>`).join('')}${t>0?`<div class="ctot"><span>${UI.ord.total[lang]}</span><b>${esc(cur)}${t.toFixed(2)}</b></div>`:''}${table?`<div class="ctbl">${UI.ord.tbl[lang]} <b>${table}</b></div>`:`<label class="clab">${UI.ord.table[lang]}<input id="ctable" type="number" inputmode="numeric" min="1" max="500"></label>`}<label class="clab">${UI.ord.note[lang]}<input id="cnote" type="text" maxlength="200"></label><div id="cmsg" class="cmsg"></div><button class="sh-add sh-send" type="button">${UI.ord.send[lang]}</button><button class="sh-close" type="button">${UI.ord.more[lang]}</button></div></div>`;
  if(keep)sheet.querySelector('#cnote').value=keep;sheet.hidden=false;document.body.classList.add('lock')}
let sending=false;
async function sendOrder(){if(sending)return;const L=cartLines(),msg=$('#cmsg');if(!L.length)return;
  let tb=table;if(!tb){tb=parseInt($('#ctable').value,10);if(!(tb>=1&&tb<=500)){msg.textContent=UI.ord.table[lang];return}}
  sending=true;const btn=sheet.querySelector('.sh-send');btn.disabled=true;
  try{const r=await fetch(API(),{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'order',table:tb,note:$('#cnote').value,items:L.map(l=>({n:l.i.n.ar||l.i.n.en,q:l.q,p:l.i.p>0?l.i.p:0}))})});
    const j=await r.json();if(!j.ok)throw new Error(j.error);
    cart={};saveCart();cartBar();
    sheet.querySelector('.sh-body').innerHTML=`<h3>✓</h3><p>${UI.ord.ok[lang]}</p><div class="ctbl">#${esc(j.id)}</div><button class="sh-close" type="button">${lang==='ar'?'إغلاق':'Close'}</button>`;
  }catch(e){msg.textContent=(e.message==='wait'?UI.ord.wait[lang]:UI.ord.fail[lang]);btn.disabled=false}
  sending=false}
fetch('menu.txt?v='+Date.now()).then(r=>r.text()).then(t=>{parse(t);
  $('#lang').onclick=()=>{lang=lang==='ar'?'en':'ar';localStorage.setItem('lang',lang);render();cartBar()};$('#view').onclick=()=>{view=view==='list'?'grid':'list';localStorage.setItem('view',view);render()};$('#q').oninput=render;render();cartBar();
}).catch(()=>{$('#empty').hidden=false;$('#empty').textContent='Menu failed to load.'});
})();

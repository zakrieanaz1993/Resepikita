import {START} from './resepi.js';
/* ===== Ikon & ilustrasi ===== */
const P={bell:'M6 17V11a6 6 0 0 1 12 0v6l1.500 2h-15zM10 21h4',users:'M9 5a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7M2.500 20a6.500 6.500 0 0 1 13 0M16 5.500a3.500 3.500 0 0 1 0 6.500M18 14.500a6 6 0 0 1 3.500 5.500',chat:'M4 5h16v11h-9l-4 4v-4H4z',share:'M12 15V4M8 7.500 12 4l4 3.500M5 12v8h14v-8',check:'M5 12.500 10 17l9-10',list:'M4 6l1.500 1.500L8 5M4 13l1.500 1.500L8 12M4 20l1.500 1.500L8 19M12 6.500h8M12 13.500h8M12 20.500h8',cal:'M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1M4 10h16M8 3v4M16 3v4M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01',bowl:'M3 11h18a9 9 0 0 1-6 8.5V21H9v-1.500A9 9 0 0 1 3 11M13 11l6-8M9 7c-1.500-1.500 1-2 0-4',home:'M4 11l8-7 8 7v9h-5v-6H9v6H4z',search:'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l5 5',plus:'M12 5v14M5 12h14',minus:'M5 12h14',book:'M6 3h12v18l-6-4-6 4z',heart:'M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z',back:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',copy:'M9 9h11v11H9zM5 15H4V4h11v1',clock:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2',dish:'M3 17h18M5 17a7 7 0 0 1 14 0M12 10V8',play:'M8 5l11 7-11 7z',star:'M12 3l2.700 5.800 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.8z',edit:'M4 20l1-5L16 4l4 4L9 19z',trash:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',x:'M6 6l12 12M18 6L6 18',cam:'M4 8h4l2-3h4l2 3h4v11H4zM12 10a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7',lock:'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3'};
const ic=(n,c='')=>`<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
/* Foto resepi permulaan: -w lebar, -s segi empat, -c pinggan dipotong bulat */
const Art={dish:(k,v='c')=>`img/${k}-${v}.webp`,wok:()=>'img/wok.webp'};
const PLATE={jamu:90.4,kandar:91.2,kkambing:90.4,kepala:90.5,tetel:90.3,hanith:91.2,mandi:96.6,kabsah:90.1,milo:91.9,ayam:97.5,nasi:96.8,merah:86.9,mi:96.1,kangkung:96.1,goreng:91.9,cucur:92.2,kek:91.5,teh:90.1};

/* ===== Data tetap ===== */
const CATS=[['Nasi','nasi'],['Lauk','merah'],['Mi','mi'],['Sayur','kangkung'],['Kuih','cucur'],['Manisan','kek'],['Minuman','teh']];
const CART=Object.fromEntries(CATS);
/* ===== Simpanan data (satu lapisan sahaja, senang ditukar ke Supabase nanti) ===== */
const S={mode:'load',me:null,db:null,user:null,assets:null,shared:[],mine:[],favs:[],reviews:[],plan:[],people:[],follows:[],premium:[],premreq:[],prorec:[],owner:false,view:0,got:0,named:0,names:{}};
const ls={get(k,d){try{return JSON.parse(localStorage.getItem('senduk.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('senduk.'+k,JSON.stringify(v));return true}catch{return false}}};
const COLS=['shared','mine','favs','reviews','plan','people','follows','premium','premreq','prorec'];
const path=c=>c=='shared'?'recipes':c=='reviews'||/^(people|follows|premium|premreq|prorec)$/.test(c)?c:`data/users/${S.me}/lists/${c}`;
/* pelawat yang hanya boleh melihat: Simpanan dan resepi peribadi mereka duduk dalam pelayar sendiri */
const own=c=>c=='favs'||c=='mine'||c=='plan',remote=c=>S.mode=='db'&&!(S.loc&&own(c));
function toLocal(){S.loc=1;ls.set('loc',1);S.favs=ls.get('favs',[]);S.mine=ls.get('mine',[]);S.plan=ls.get('plan',[]);refresh()}
async function put(c,id,data){
  if(S.mode=='load')throw{code:'wait'};
  if(remote(c))try{return await S.db.collection(path(c)).doc(id).set(data)}catch(e){if(!own(c)||e?.code!='invalid_argument')throw e;toLocal()}
  const next=S[c].filter(x=>x.id!=id).concat({...data,id});if(!ls.set(c,next))throw{code:'quota_exceeded'};S[c]=next;refresh();
}
async function del(c,id){
  if(S.mode=='load')throw{code:'wait'};
  if(remote(c))return S.db.collection(path(c)).doc(id).delete();
  S[c]=S[c].filter(x=>x.id!=id);ls.set(c,S[c]);refresh();
}
const why=e=>e?.code=='wait'?'Sekejap, simpanan masih disambungkan.':e?.code=='quota_exceeded'?'Ruang simpanan sudah penuh.':e?.code=='invalid_argument'?'Akaun ini belum boleh berkongsi, memberi ulasan atau mengikuti orang. Simpanan peribadi masih boleh digunakan.':'Tak dapat simpan. Cuba sekali lagi.';
function note(t){const n=$('note');n.hidden=!t;n.textContent=t||''}
function goLocal(){S.mode='local';S.me='local';COLS.forEach(c=>S[c]=ls.get(c,[]));refresh()}
async function names(){
  if(!S.user||S.mode!='db')return;
  const ids=[...new Set([S.me,...S.shared.map(r=>r.by),...S.reviews.map(r=>r.by),...S.people.map(x=>x.id),...S.follows.map(x=>x.id),...S.premium.map(x=>x.id),...S.premreq.map(x=>x.id)])].filter(Boolean);
  try{const p=await S.user.profiles(ids);ids.forEach(i=>S.names[i]=p[i]?.name||'');S.named=1;refresh()}catch{}
}
async function connect(){
  const c=window.claude;if(!c?.use)return goLocal();
  const slow=setTimeout(()=>note('Masih menyambung ke simpanan. Resepi permulaan sudah boleh dibuka.'),10000);
  const [db,user]=await Promise.all([c.use('db').catch(()=>null),c.use('user').catch(()=>null)]);
  const id=await user?.id?.().catch(()=>null);clearTimeout(slow);note('');
  S.owner=await user?.isOwner?.().catch(()=>false)===true;
  if(!db)return goLocal();
  Object.assign(S,{mode:'db',db,user,me:id||'local'});
  const w=await user?.can?.('data.write').catch(()=>null);if(!id||w===false||(w!==true&&ls.get('loc',0)))toLocal();
  c.use('assets').then(a=>{S.assets=a}).catch(()=>{});
  COLS.filter(k=>!(S.loc&&own(k))).forEach(k=>{const t=setTimeout(()=>note('Data lambat dimuatkan. Senarai mungkin belum lengkap.'),10000);
    db.collection(path(k)).onSnapshot(q=>{if(S.loc&&own(k))return clearTimeout(t);S[k]=q.docs.map(d=>({...d.data(),id:d.id}));if(k=='premium')S.got=1;if(!q.metadata.fromCache){clearTimeout(t);note('')}refresh();if(/shared|reviews|people|follows|prem/.test(k))names()},()=>{clearTimeout(t);if(k=='premium'){S.got=1;refresh()}if(own(k))return toLocal();note('Sambungan ke simpanan terputus. Buka semula halaman ini.')})});
  names();setTimeout(()=>{if(!S.got){S.got=1;refresh()}},8000);
}

/* ===== Pembantu ===== */
const $=i=>document.getElementById(i),app=$('app');
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const arr=x=>Array.isArray(x)?x:[];
const all=()=>[...S.mine,...S.shared.filter(r=>!S.mine.some(m=>m.id==r.id)),...START];
const find=id=>all().find(r=>r.id==id);
const isMine=r=>!r.starter&&(S.mine.some(m=>m.id==r.id)||r.by==S.me);
/* ===== PELAN: Guest dan Premium =====
   Semua kunci ciri ditentukan di sini. Untuk sambung Stripe: isi harga dan pautan
   (Stripe Payment Link, https://buy.stripe.com/...) kemudian tukar aktif kepada true.
   ID pengguna dihantar sebagai client_reference_id supaya bayaran boleh dipadankan.
   Pengaktifan automatik selepas bayar memerlukan webhook di pelayan sendiri. */
const BAYAR={aktif:false,pelan:[{id:'bulanan',nama:'Bulanan',tempoh:'sebulan',harga:'',pautan:''},{id:'tahunan',nama:'Tahunan',tempoh:'setahun',harga:'',pautan:''}]};
const PRO_RESEPI=['s-lamb-hanith','s-lamb-mandi','s-lamb-kabsah'];
const CIRI={resepi:['star','Resepi Premium','Buka bahan penuh dan cara masak langkah demi langkah.'],kalendar:['cal','Kalendar menu','Susun menu seminggu atau sebulan ikut waktu makan.'],simpanan:['book','Simpanan','Kumpul semua resepi kegemaran di satu tempat.'],tambah:['plus','Tambah resepi','Tulis resepi sendiri, simpan peribadi atau kongsi.'],profil:['edit','Edit profil','Tukar foto, nama, bio dan warna latar.']};
const proId=id=>S.mode=='db'&&S.premium.some(x=>x.id==id&&x.on===true),boss=()=>S.owner&&!S.view;
const tier=()=>boss()?'premium':S.mode=='load'?'load':S.view?'guest':S.me!='local'&&S.mode=='db'?proId(S.me)?'premium':S.got?'guest':'load':'guest',isPro=()=>tier()=='premium';
const isPR=r=>{if(!r)return false;const x=S.prorec.find(x=>x.id==r.id);return x?x.on===true:PRO_RESEPI.includes(r.id)},shut=r=>isPR(r)&&!isMine(r)&&!isPro();
/* '' = terbuka, 'lock' = Guest, 'load' = akaun masih disemak */
const lk=(v,id)=>{const r=(v=='resepi'||v=='masak')&&find(id),n=/^(kalendar|simpanan|tambah|ubah)$/.test(v)||(r&&isPR(r)&&!isMine(r)),t=tier();return!n||t=='premium'?'':t=='load'?'load':'lock'};
const PRT=on=>on?'Ahli Premium sahaja':'Percuma untuk semua';
const gname=()=>{let g=ls.get('gid',0);if(!g){g=1000+Math.floor(Math.random()*9000);ls.set('gid',g)}return'Guest '+g};
const isFav=id=>S.favs.some(f=>f.id==id);
/* profil: nama paparan yang ditulis sendiri didahulukan, kemudian nama akaun */
const pf=id=>S.people.find(x=>x.id==id)||(id==S.me&&ls.get('pf',null))||{};
const nameOf=(id,alt)=>String(pf(id).name||S.names[id]||(id==S.me&&(S.me=='local'||S.named)?gname():'')||alt||(id==S.me?'Anda':'Ahli Resepikita'));
const av=(id,c='')=>{const u=src(pf(id).img),n=nameOf(id,' ').trim();return`<span class="av ${c}">${u?`<img src="${esc(u)}" alt="">`:n?esc(n[0].toUpperCase()):ic('bowl')}</span>`};
const duo=n=>{const[a,...z]=n.trim().split(/\s+/);return`<strong>${esc(a)}</strong>${z.length?' '+esc(z.join(' ')):''}`};
const fol=id=>arr(S.follows.find(x=>x.id==id)?.to).filter(x=>typeof x=='string'),fans=id=>S.follows.filter(x=>arr(x.to).includes(id)).map(x=>x.id);
const recs=id=>(id==S.me?all().filter(isMine):S.shared.filter(r=>r.by==id)).sort((a,b)=>(b.at||0)-(a.at||0));
const who=r=>r.starter?'Resepikita':r.by==S.me||S.mine.some(m=>m.id==r.id)?nameOf(S.me):nameOf(r.by);
const src=v=>typeof v!='string'||!v?'':/^data:image\/(jpeg|png|webp);/.test(v)?v:/^[\w-]+$/.test(v)?'/_blob/'+v:'';
const img=(r,alt='',v='s')=>{const u=src(r.img);return`<img src="${esc(u)||Art.dish(r.art||CART[r.cat]||'nasi',v)}" alt="${esc(alt)}">`};
const score=id=>{const v=S.reviews.filter(x=>x.rid==id).map(x=>+x.stars||0);return v.length?{n:v.length,a:(v.reduce((a,b)=>a+b,0)/v.length).toFixed(1)}:null};
const mins=t=>{t=+t||0;return t<60?t+' min':Math.floor(t/60)+' jam'+(t%60?' '+t%60+' min':'')};
let tt;const toast=(t,undo)=>{const e=$('toast');e.textContent=t;if(undo){const b=document.createElement('button');b.textContent='Batal';b.onclick=()=>{e.classList.remove('on');undo()};e.append(b)}
  /* di atas helaian yang terbuka, supaya notis tak terlindung */
  try{e.hidePopover?.()}catch{}e.removeAttribute('popover');if(document.querySelector('dialog[open]')&&e.showPopover){e.popover='manual';e.showPopover()}
  e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),undo?5000:2800)};
const FR={'¼':.25,'½':.5,'¾':.75,'⅓':1/3,'⅔':2/3};
const num=s=>{s=s.trim().replace(',','.');let m;if(m=s.match(/^(\d*)\s*([¼½¾⅓⅔])$/))return(+m[1]||0)+FR[m[2]];if(m=s.match(/^(?:(\d+)\s+)?(\d+)\/(\d+)$/))return(+m[1]||0)+m[2]/m[3];return+s};
const show=n=>{if(n>=20)return String(Math.round(n));let w=Math.floor(n+1e-6),d=n-w,b=[['',0],['¼',.25],['⅓',1/3],['½',.5],['⅔',2/3],['¾',.75],['+',1]].sort((x,y)=>Math.abs(x[1]-d)-Math.abs(y[1]-d))[0][0];if(b=='+'){w++;b=''}if(!w&&!b)b='¼';return(w||'')+b};
const N='(?:\\d*\\s*[¼½¾⅓⅔]|(?:\\d+\\s+)?\\d+\\/\\d+|\\d+(?:[.,]\\d+)?)',NR=new RegExp(`^(${N})(?:(\\s*[-–]\\s*)(${N}))?`);
const scale=(t,k)=>k==1?t:String(t).replace(NR,(m,a,d,b)=>{const x=num(a);return isFinite(x)&&x>0?show(x*k)+(b?d+show(num(b)*k):''):m});
/* sukatan tebal, nama bahan biasa: "3 sudu besar" cili kisar */
const UNIT='sudu\\s+(?:besar|teh|kecil|makan)|cawan|sudu|kg|g|gram|ml|liter|l|cm|inci|helai|hiris|ulas|biji|batang|tangkai|keping|ekor|ikat|genggam|paket|bungkus|kotak|tin|botol|kuntum|ketul|labu|cubit|titik|senduk|mangkuk|gelas|helaian|bahagian',QR=new RegExp(`^(${N}(?:\\s*[-–]+\\s*${N})?(?:\\s*(?:${UNIT})(?![\\p{L}]))?|(?:sedikit|secukupnya|secubit|segenggam|sejemput)(?![\\p{L}]))`,'iu');
const qty=t=>{t=String(t);const m=t.match(QR);return m?`<b class="q">${esc(m[0])}</b>${esc(t.slice(m[0].length))}`:esc(t)};
const now=()=>new Date().getHours();
const MEAL=()=>{const h=now();return h>=5&&h<11?['pagi','sarapan','Selamat pagi']:h>=11&&h<15?['tengah','makan tengah hari','Selamat tengah hari']:h>=15&&h<19?['petang','minum petang','Selamat petang']:['malam','makan malam','Selamat malam']};

/* ===== Paparan ===== */
const trail=['#utama'];
try{history.scrollRestoration='manual'}catch{} /* pelayar jangan lompatkan skrol sendiri sebelum halaman bertukar */
const U={pt:'r',all:0,q:'',cat:'',max:0,sort:'baru',tab:'suka',serve:{},tick:{},stars:0,comment:'',form:null,step:0};
let view='',vid='';
const sv=(r,c='')=>`<button class="rnd sv ${c}" data-a="fav" data-v="${esc(r.id)}" aria-label="Simpan ${esc(r.title)}" aria-pressed="false">${ic('book')}</button>`;
const cariBar=()=>{const c=$('chp');if(!c)return;const l=landing();c.hidden=l;const b=$('qb');if(b._l!==l){b._l=l;b.innerHTML=ic(l?'search':'back');b.tabIndex=l?-1:0}$('qx').style.display=U.q?'':'none'};
const marks=()=>{cariBar();return document.querySelectorAll('.sv').forEach(b=>{const o=isFav(b.dataset.v);b.classList.toggle('on',o);b.setAttribute('aria-pressed',o)})};
const ptag=`<span class="tag pt">${ic('star')}Premium</span>`;
const card=r=>{const s=score(r.id);return`<div class="cw"><a class="card" href="#resepi-${esc(r.id)}"><div class="ph">${img(r).replace('<img',U.seen?'<img':'<img loading="lazy"')}${S.mine.some(m=>m.id==r.id)?'<span class="tag">Peribadi</span>':isPR(r)?ptag:''}</div><h3>${esc(r.title)}</h3><div class="meta"><span>${ic('clock')}${mins(r.time)}</span>${s?`<span>${ic('star','star')}${s.a}</span>`:''}<span>${esc(who(r))}</span></div></a>${sv(r)}</div>`};
const heroIn=()=>`<img src="${Art.wok()}" alt="Kuali atas api dengan ayam, udang, cili dan sayur melambung"><div class="in"><h1>Ukir senyuman <img src="${Art.dish('mi','t')}" alt=""> orang yang tersayang dengan <img src="${Art.dish('nasi','t')}" alt=""> menu masakan sedap.</h1><p>Simpan resepi keluarga di satu tempat, dan kongsi yang terbaik dengan semua.</p>`;
const slider=(t,go,c='')=>`<button class="slide ${c}" data-go="${esc(go)}" aria-label="${t}"><em></em><span>${t}</span><b>${ic('next')}</b></button>`;
const front=(pop,mn)=>{pop=pop.filter(r=>!PRO_RESEPI.includes(r.id));const r=pop[new Date().getDate()%pop.length];return`<section class="front in" aria-label="Skrin depan"><div class="lab">Idea ${mn}</div>
  <div class="stage"><div class="foto">${img(r)}${PLATE[r.art]?`<img class="spin" style="--d:${PLATE[r.art]}%" src="${Art.dish(r.art)}" alt="">`:''}</div><svg class="badge" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="60" fill="#14110a"/><defs><path id="ring" d="M60 60m-43 0a43 43 0 1 1 86 0a43 43 0 1 1 -86 0"/></defs><g><text fill="#f2dc74" font-size="13.500" font-weight="700"><textPath href="#ring" textLength="262">Simpan · Masak · Kongsi · </textPath></text></g><circle cx="60" cy="60" r="25" fill="#f2dc74"/><g transform="translate(45 44) scale(1.25)" fill="none" stroke="#14110a" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"><path d="${P.bowl}"/></g></svg>
  <a class="today" href="#resepi-${r.id}"><span>${ic('clock')}Hari ini, ${mins(r.time)}</span><strong>${esc(r.title)}</strong><span><i>${esc(r.cat)}</i><i>Untuk ${r.serve} orang</i></span></a></div>
  <h1>Jom masak <span class="trio">${['nasi','merah','kangkung'].map(k=>`<img src="${Art.dish(k,'t')}" alt="">`).join('')}</span> di rumah.</h1><p>Simpan resepi keluarga, kongsi yang terbaik, dan masak langkah demi langkah.</p>${slider('Jom Mula Masak','front')}</section>`};
const NM={premium:'Premium',profil:'Profil',bahan:'Checklist',kalendar:'Kalendar',utama:'Utama',cari:'Carian',simpanan:'Simpanan',tambah:'Borang'};
const prev=()=>trail[trail.length-2]||'#utama';
const bk=()=>{const n=NM[prev().slice(1)]||'Kembali';return`<button class="bk" data-a="back" aria-label="Kembali${n=='Kembali'?'':' ke '+n}">${ic('back')}<span>${n}</span></button>`};
const hdr=(t,x='',tab=1)=>`<div class="hdr"><button class="rnd ${tab?'rt':''}" data-a="back" aria-label="Kembali">${ic('back')}</button><h1 class="h1">${t}</h1>${x}</div>`;
const BLN=['Januari','Februari','Mac','April','Mei','Jun','Julai','Ogos','September','Oktober','November','Disember'],HARI=['Ahad','Isnin','Selasa','Rabu','Khamis','Jumaat','Sabtu'],SLOT=['Sarapan','Tengah hari','Petang','Malam'];
const ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,today=()=>ymd(new Date()),dt=t=>{const[y,m,d]=t.split('-').map(Number);return new Date(y,m-1,d)};
const K={sel:today(),y:new Date().getFullYear(),m:new Date().getMonth(),slot:1,rid:'',q:'',dir:0};
const plans=d=>S.plan.filter(x=>x.date==d).sort((a,b)=>a.slot-b.slot||(a.at||0)-(b.at||0));
function month(){
  const by={};S.plan.forEach(x=>(by[x.date]??=[]).push(x));
  const n=new Date(K.y,K.m+1,0).getDate(),pad=(new Date(K.y,K.m,1).getDay()+6)%7,t=today();
  return`<div class="kmo"><h2>${BLN[K.m]} ${K.y}</h2>${K.sel!=t||t.slice(0,7)!=ymd(new Date(K.y,K.m,1)).slice(0,7)?'<button class="txt" data-a="kt">Hari ini</button>':''}<button class="rnd" data-a="km" data-v="-1" aria-label="Bulan sebelum">${ic('back')}</button><button class="rnd" data-a="km" data-v="1" aria-label="Bulan seterusnya">${ic('next')}</button></div>
  <div class="kgr" id="kgr">${['I','S','R','K','J','S','A'].map(x=>`<span aria-hidden="true">${x}</span>`).join('')}${'<i></i>'.repeat(pad)}${Array.from({length:n},(_,i)=>{const d=ymd(new Date(K.y,K.m,i+1)),l=(by[d]||[]).sort((a,b)=>a.slot-b.slot),r=l.map(x=>find(x.rid)).find(Boolean);
    return`<button data-a="kd" data-v="${d}" class="${d==K.sel?'on':''} ${d==t?'now':''}" aria-pressed="${d==K.sel}" aria-label="${i+1} ${BLN[K.m]}${l.length?`, ${l.length} masakan`:''}"><u>${i+1}</u>${l.length>1||l.length&&!r?`<em>${l.length>1?'+'+(l.length-1):'•'}</em>`:''}${r?img(r,'','t'):''}</button>`}).join('')}${'<i></i>'.repeat((7-(pad+n)%7)%7)}</div>`}
function dayBox(){const d=dt(K.sel),l=plans(K.sel);
  return`<header><b>${HARI[d.getDay()]}</b><span>${d.getDate()} ${BLN[d.getMonth()]}</span></header><div class="bd">${l.length?SLOT.map((n,i)=>{const z=l.filter(x=>x.slot==i);return z.length?`<h3>${n}</h3>${z.map(x=>{const r=find(x.rid),b=`${r?img(r,'','t'):`<em class="nt">${ic('edit')}</em>`}<span><b>${esc(r?r.title:x.title)}</b><small>${r?mins(r.time):'Catatan sendiri'}</small></span>`;return`<div class="pr">${r?`<a href="#resepi-${esc(r.id)}">${b}</a>`:`<div>${b}</div>`}<button class="rnd" data-a="kx" data-v="${esc(x.id)}" aria-label="Buang ${esc(r?r.title:x.title)}">${ic('x')}</button></div>`}).join('')}`:''}).join('')+`<button class="btn" style="width:100%;margin-top:8px" data-a="plan">${ic('plus')}Tambah masakan</button>`
  :`<div class="emp"><p class="mut">Belum ada masakan pada tarikh ini.</p><button class="btn" data-a="plan">${ic('plus')}Tambah</button></div>`}</div>`}
const slots=()=>`<div class="sl">${SLOT.map((n,i)=>`<button data-a="ks" data-v="${i}" class="${K.slot==i?'on':''}" aria-pressed="${K.slot==i}">${n}</button>`).join('')}</div>`;
function picks(){const q=K.q.toLowerCase().trim(),f=new Set(S.favs.map(x=>x.id)),l=all().filter(r=>!shut(r)&&(r.title+' '+r.cat+' '+arr(r.ing).join(' ')).toLowerCase().includes(q)).sort((a,b)=>f.has(b.id)-f.has(a.id));
  return l.map(r=>`<button class="pr" data-a="kadd" data-v="${esc(r.id)}">${img(r,'','t')}<span><b>${esc(r.title)}</b><small>${mins(r.time)}${f.has(r.id)?', dalam Simpanan':''}</small></span></button>`).join('')+(q?`<button class="pr" data-a="knote" style="padding:14px 16px">${ic('plus')}<span><b>Tulis “${esc(K.q.trim())}” sebagai catatan</b><small>Tanpa resepi, contohnya makan luar</small></span></button>`:'')}
function sheet(){const r=K.rid&&find(K.rid),d=dt(K.sel);$('pk').innerHTML=`<div class="top2"><div tabindex="-1" autofocus style="outline:0"><h2>${r?esc(r.title):'Tambah masakan'}</h2><span class="mut">${r?'Bila nak masak?':`${HARI[d.getDay()]}, ${d.getDate()} ${BLN[d.getMonth()]}`}</span></div><button class="rnd" data-a="kc" aria-label="Tutup">${ic('x')}</button></div>${r?`<input type="date" id="pd" aria-label="Tarikh" value="${K.sel}">`:''}${slots()}${r?`<button class="btn" data-a="kadd" data-v="${esc(r.id)}">Masukkan ke Kalendar</button>`:`<input id="pq" aria-label="Cari resepi" placeholder="Cari resepi atau tulis sendiri" value="" autocomplete="off"><div id="pl">${picks()}</div>`}`}
const TK={},TM={},have=x=>TK[x.id]||arr(x.have);
const B={day:'',only:false},menu=d=>plans(d).map(x=>({x,r:find(x.rid)})).filter(z=>z.r&&arr(z.r.ing).length);
const tally=m=>{let n=0,h=0;m.forEach(({x,r})=>{const s=new Set(have(x));n+=r.ing.length;h+=r.ing.filter(t=>s.has(t)).length});return{n,h}};
const dayName=d=>{const t=today(),e=new Date();e.setDate(e.getDate()+1);return d==t?'hari ini':d==ymd(e)?'esok':HARI[dt(d).getDay()]+', '+dt(d).getDate()+' '+BLN[dt(d).getMonth()]};
const idea=()=>{const m=MEAL()[0],p=START.filter(r=>r.meal.includes(m)&&!shut(r));return p[new Date().getDate()%p.length]};
function sumBox(m){const{n,h}=tally(m);return`<strong>${h==n?'Semua bahan ada. Jom masak!':h?`${n-h} bahan lagi belum ada`:`${n} bahan untuk disemak`}</strong><div class="mtr" role="progressbar" aria-valuenow="${h}" aria-valuemin="0" aria-valuemax="${n}" aria-label="Bahan yang ada"><i style="--w:${n?h/n:0}"></i></div><span>${h} daripada ${n} bahan ada</span><div class="act">${h==n?`<a class="btn" href="#masak-${esc(m[0].r.id)}">${ic('play')}Mula masak</a>`:`<button class="btn" data-a="bcopy">${ic('copy')}Salin yang belum ada</button>`}${h?'<button class="btn w" data-a="bclr">Kosongkan tick</button>':''}</div>`}
const cnt=(x,r)=>{const s=new Set(have(x)),h=r.ing.filter(t=>s.has(t)).length;return`<em class="${h==r.ing.length?'ok':''}">${h==r.ing.length?'Lengkap':h+'/'+r.ing.length}</em>`};
function lists(m){return m.map(({x,r})=>{const s=new Set(have(x)),k=serve(r)/(+r.serve||1),l=r.ing.map((t,i)=>[t,i]).filter(([t])=>!B.only||!s.has(t));
  return`<section class="grp" data-g="${esc(x.id)}"><a href="#resepi-${esc(r.id)}">${img(r,'','t')}<div><b>${esc(r.title)}</b><small>${SLOT[x.slot]||''}, untuk ${serve(r)} orang</small></div>${cnt(x,r)}</a>${l.map(([t,i])=>`<label class="tk"><input type="checkbox" data-p="${esc(x.id)}" data-n="${i}" ${s.has(t)?'checked':''}><span>${qty(scale(t,k))}</span></label>`).join('')||'<div class="tk">Semua bahan dah ada.</div>'}</section>`}).join('')}
function bahan(){const d=B.day||today(),m=menu(d);
  if(!m.length){const r=idea();return`<div class="none"><img src="${Art.dish(r.art)}" alt=""><div><h2 style="margin:0">Belum ada menu ${dayName(d)}</h2><p>${plans(d).length?'Menu hari itu hanya catatan sendiri, jadi tiada bahan untuk disenaraikan.':'Pilih menu dahulu, dan bahannya terus tersenarai di sini.'}</p></div><div class="act"><button class="btn" data-a="bidea" data-v="${esc(r.id)}">Guna ${esc(r.title)}</button><button class="btn w" data-a="bpick">Pilih menu lain</button></div></div>`}
  return`<div class="sum" id="bsum">${sumBox(m)}</div><div id="blst">${lists(m)}</div><button class="btn w" data-a="bpick">${ic('plus')}Tambah menu</button>`}
const bchips=()=>{const e=new Date();e.setDate(e.getDate()+1);const t=today(),d=B.day||t,o=[t,ymd(e)];if(!o.includes(d))o.push(d);return o.map(x=>{const n=dayName(x);return`<button data-a="bday" data-v="${x}" class="${x==d?'on':''}" aria-pressed="${x==d}">${n[0].toUpperCase()+n.slice(1)}</button>`}).join('')+`<button data-a="bonly" class="${B.only?'on':''}" aria-pressed="${B.only}">Belum ada sahaja</button>`};
function menuCard(){const l=plans(today()),m=menu(today()),{n,h}=tally(m);
  return m.length?`<a class="mn" href="#bahan" data-a="btoday"><div class="st">${m.slice(0,3).map(z=>img(z.r,'','t')).join('')}</div><div><b>${m.length>1?m.length+' menu hari ini':esc(m[0].r.title)}</b><div class="mtr"><i style="--w:${n?h/n:0}"></i></div><small>${h==n?'Semua bahan ada':`${h} daripada ${n} bahan ada`}</small></div>${ic('next')}</a>`
  :`<a class="mn" href="#bahan" data-a="btoday"><div class="ico">${ic('list')}</div><div><b>Checklist bahan hari ini</b><small>${l.length?'Tiada bahan untuk disemak':'Pilih menu, kemudian tick bahan yang ada'}</small></div>${ic('next')}</a>`}
/* ----- profil ----- */
const COV=['#c94a20','#14110a','#f2dc74','#3f6b3a','#b5567f','#2f6f86'],cov=c=>COV.includes(c)?c:COV[0];
const news=()=>{const my=new Set(S.shared.filter(r=>r.by==S.me).map(r=>r.id));return[...S.reviews.filter(x=>my.has(x.rid)&&x.by!=S.me).map(x=>({at:x.at||0,by:x.by,rid:x.rid,t:`memberi ${+x.stars||0} bintang pada ${find(x.rid)?.title||'resepi anda'}`})),...S.follows.filter(f=>f.id!=S.me&&arr(f.to).includes(S.me)).map(f=>({at:+f.when?.[S.me]||0,by:f.id,t:'mula mengikuti anda'})),...(boss()?S.premreq.filter(x=>!proId(x.id)).map(x=>({at:x.at||0,by:x.id,t:'minta akses Premium'})):S.premium.filter(x=>x.id==S.me&&x.on===true).map(x=>({at:x.at||0,by:S.me,t:'Premium anda sudah aktif'})))].sort((a,b)=>b.at-a.at).slice(0,40)};
const unread=()=>news().filter(n=>n.at>ls.get('bell',0)).length;
const pillIn=()=>`<a href="#profil" aria-label="Profil saya">${av(S.me)}</a><button data-a="bell" aria-label="Pemberitahuan">${ic('bell')}<i></i></button>`;
const pill=()=>`<div class="pp">${pillIn()}</div>`;
function tops(){document.body.classList.toggle('gst',tier()=='guest');$('vgb').hidden=!S.view;const d=$('tpd');if(d)put1(d,pill());const u=unread();document.querySelectorAll('.pp').forEach(e=>{const h=pillIn();if(e._p!==h){if(e._p)e.innerHTML=h;e._p=h}e.classList.toggle('new',u>0)})}
function prof(id){const me=id==S.me,p=pf(id),l=recs(id),rv=S.reviews.filter(x=>x.by==id&&find(x.rid)).sort((a,b)=>(b.at||0)-(a.at||0)),F=fans(id).length,G=fol(id),n=nameOf(id,me?'Tukang masak':''),c=cov(p.cover),tab=U.pt;
  const T=me?[[!!p.img,'cam','Tambah foto','Biar rakan mudah kenal anda.','Tambah foto','pedit'],[!!p.bio,'chat','Tambah bio','Cerita serba sedikit tentang masakan anda.','Tambah bio','pedit'],[l.length>0,'bowl','Resepi pertama','Simpan atau kongsi satu resepi.','Tambah resepi','#tambah'],[G.length>0,'users','Cari rakan','Ikuti orang yang masakannya anda suka.','Cari rakan','friends']]:[],ok=T.filter(t=>t[0]).length;
  return`<div class="cv" style="background:${c}"><img src="${Art.dish('nasi')}" alt=""><img src="${Art.dish('merah')}" alt=""><button class="rnd" data-a="back" aria-label="Kembali">${ic('back')}</button></div>
  <div class="wrap"><div class="ph0">${me?`<button data-a="pedit" aria-label="Tukar foto">${av(id,'xl')}</button>`:av(id,'xl')}<div><h1>${duo(n)}</h1>${(me?isPro():proId(id))?`<em class="pbg">${ic('star')}Premium</em>`:me&&tier()=='guest'?'<em class="pbg g">Guest</em>':p.bio?'':`<p class="mut">${me?'Belum ada bio':'Ahli Resepikita'}</p>`}</div></div>
  ${p.bio?`<p class="bio">${esc(p.bio)}</p>`:''}
  <div class="nums"><button data-a="plist" data-v="fans"><b>${F}</b> Pengikut</button><button data-a="plist" data-v="fol"><b>${G.length}</b> Mengikuti</button><span><b>${l.length}</b> Resepi</span></div>
  <div class="pb">${me?`<button class="btn w" data-a="pedit">${ic(isPro()?'edit':'lock')}Edit</button>`:`<button class="btn ${fol(S.me).includes(id)?'w':''}" data-a="follow" data-v="${esc(id)}">${ic(fol(S.me).includes(id)?'check':'plus')}${fol(S.me).includes(id)?'Mengikuti':'Ikuti'}</button>`}<button class="btn w" data-a="pshare" data-v="${esc(id)}">${ic('share')}Kongsi</button></div>
  ${me&&tier()=='guest'?`<section class="upc"><div><h2>${ic('star')}Premium</h2><p>Buka resepi Premium, Kalendar dan Simpanan.</p></div><a class="btn" href="#premium">Naik taraf</a></section>`:''}${boss()?me?`<button class="ow" data-a="pman"><i>${ic('star')}</i><span><b>Urus Premium</b><small>${S.premium.filter(x=>x.on===true).length} ahli${(k=>k?`, ${k} permintaan baru`:'')(S.premreq.filter(x=>!proId(x.id)).length)}</small></span>${ic('next')}</button><button class="ow" data-a="vg"><i>${ic('users')}</i><span><b>Lihat sebagai Guest</b><small>Semak apa yang pengguna percuma nampak</small></span>${ic('next')}</button>`:`<button class="ow" data-a="pset" data-v="${esc(id)}"><i>${ic('star')}</i><span><b>${proId(id)?'Tarik balik Premium':'Beri Premium'}</b><small>Hanya anda nampak butang ini</small></span></button>`:''}
  ${me&&isPro()&&ok<4?`<section class="cmp"><h2>Lengkapkan profil anda</h2><p><b>${ok} daripada 4</b> lengkap</p><div class="mtr"><i style="--w:${ok/4}"></i></div><div class="cps scroll">${T.filter(t=>!t[0]).map(([,i,t,d,b,a])=>`<div><i>${ic(i)}</i><b>${t}</b><p>${d}</p>${a[0]=='#'?`<a class="btn k" href="${a}">${b}</a>`:`<button class="btn k" data-a="${a}">${b}</button>`}</div>`).join('')}</div></section>`:''}</div>
  <div class="tbs" role="tablist">${[['r',`Resepi (${l.length})`],['u',`Ulasan (${rv.length})`]].map(([k,t])=>`<button role="tab" data-a="ptab" data-v="${k}" class="${tab==k?'on':''}" aria-selected="${tab==k}">${t}</button>`).join('')}</div>
  <div class="wrap pbd">${tab=='r'?l.length?`<div class="grid">${l.map(card).join('')}</div>`:`<div class="zero"><i>${ic('bowl')}</i><h2>Belum ada resepi</h2><p>${me?'Resepi yang anda simpan atau kongsi akan muncul di sini.':'Belum ada resepi yang dikongsi.'}</p>${me?'<a class="btn" href="#tambah">Tambah resepi</a>':''}</div>`
   :rv.length?rv.map(x=>{const r=find(x.rid);return`<a class="rvw" href="#resepi-${esc(r.id)}">${img(r,'','t')}<div><b>${esc(r.title)}</b><small>${ic('star','star')}${+x.stars||0}</small><p>${esc(x.text)}</p></div></a>`}).join(''):`<div class="zero"><i>${ic('star')}</i><h2>Belum ada ulasan</h2><p>${me?'Dah cuba satu resepi? Beri bintang dan komen anda.':'Belum memberi ulasan.'}</p></div>`}</div>`}
/* helaian umum: edit profil, rakan, pemberitahuan */
const shOpen=(t,h)=>{$('sh').innerHTML=`<div class="top2"><div tabindex="-1" autofocus style="outline:0"><h2>${t}</h2></div><button class="rnd" data-a="shx" aria-label="Tutup">${ic('x')}</button></div><div class="shb">${h}</div>`;if(!$('sh').open)$('sh').showModal()};
const pers=(id,x='')=>`<div class="pr"><a href="#profil-${esc(id)}">${av(id)}<span><b>${esc(nameOf(id))}</b><small>${x||`${S.shared.filter(r=>r.by==id).length} resepi dikongsi`}</small></span></a>${id==S.me?'':`<button class="btn ${fol(S.me).includes(id)?'w':'k'}" data-a="follow" data-v="${esc(id)}">${fol(S.me).includes(id)?'Mengikuti':'Ikuti'}</button>`}</div>`;
const wait=()=>`<div class="wrap sec"><p class="mut">Menyemak akaun…</p></div>`;
const FEAT={kalendar:'kalendar',simpanan:'simpanan',tambah:'tambah',ubah:'tambah'};
function lockPage(v){const[i,t,d]=CIRI[FEAT[v]],h={kalendar:'Kalendar',simpanan:'Simpanan saya',tambah:'Tambah resepi',ubah:'Ubah resepi'}[v];
  return`<div class="wrap" style="padding-bottom:50px">${hdr(h,/kal|sim/.test(v)?pill():'',/kal|sim/.test(v)?1:0)}<section class="lkp"><div class="pls"><img src="${Art.dish('kabsah','c')}" alt=""><img src="${Art.dish('nasi','c')}" alt=""><img src="${Art.dish('ikan','c')}" alt=""></div><span class="pbg">${ic('star')}Premium</span><h2>${t} untuk ahli Premium</h2><p>${d}</p><a class="btn" href="#premium">Naik taraf ke Premium</a></section></div>`}
const page=(v,id)=>{const k=lk(v,id);return!k?V[v](id):v=='resepi'?V.resepi(id):k=='load'||v=='masak'?wait():lockPage(v)};
const TBL=[['Semua resepi percuma',1],['Checklist bahan',1],['Mod masak dan pemasa',1],['Ulasan dan ikut rakan',1],['Resepi Premium',0],['Kalendar menu',0],['Simpan resepi',0],['Tambah resepi sendiri',0],['Edit profil',0]];
const V={
 premium(){const pro=isPro(),q=S.premreq.some(x=>x.id==S.me),P0=BAYAR.pelan;U.pl=U.pl||P0[0].id;
  return`<div class="wrap prp">${hdr('Premium','',0)}<div class="ptop"><div class="pls"><img src="${Art.dish('kabsah','c')}" alt=""><img src="${Art.dish('hanith','c')}" alt=""><img src="${Art.dish('mandi','c')}" alt=""></div><h2>${pro?'Anda ahli Premium':'Buka semua ciri Resepikita'}</h2><p>${pro?'Semua ciri di bawah sudah terbuka untuk anda.':'Anda sedang guna akaun Guest. Naik taraf bila-bila masa.'}</p></div>
  <table><thead><tr><th scope="col">Ciri</th><th scope="col">Guest</th><th scope="col">Premium</th></tr></thead><tbody>${TBL.map(([t,g])=>`<tr><th scope="row">${t}</th><td>${g?ic('check')+'<span class="vh">Ada</span>':ic('lock')+'<span class="vh">Dikunci</span>'}</td><td>${ic('check')}<span class="vh">Ada</span></td></tr>`).join('')}</tbody></table>
  ${pro?'':`<div class="pln" role="radiogroup" aria-label="Pilih pelan">${P0.map(x=>`<button role="radio" data-a="pl" data-v="${x.id}" class="${U.pl==x.id?'on':''}" aria-checked="${U.pl==x.id}"><i></i><b>${x.nama}</b><span>${x.harga?esc(x.harga)+' '+x.tempoh:'Harga akan diumumkan'}</span></button>`).join('')}</div>
  <div class="cta">${q&&!BAYAR.aktif?`<p class="rq">${ic('check')}Permintaan dihantar. Tunggu kelulusan.</p>`:'<button class="btn" id="prq" data-a="bayar">Naik taraf ke Premium</button>'}<small class="mut">${BAYAR.aktif?'Bayaran selamat melalui Stripe.':'Pembayaran dalam talian belum dibuka.'}</small></div>`}
  <h2 class="ad2">Akan datang untuk Premium</h2><ul class="soon">${PRM.map(([t,d,k])=>`<li><img src="${Art.dish(k,'t')}" alt=""><span><b>${t}</b><small>${d}</small></span></li>`).join('')}</ul></div>`},
 profil(id){return`<div id="prf">${prof(id||S.me)}</div>`},
 bahan(){return`<div class="wrap bh">${hdr('Checklist bahan')}<div class="chips scroll" id="bch" style="padding-top:0">${bchips()}</div><div id="bhn">${bahan()}</div></div>`},
 kalendar(){return`<div class="wrap kal">${hdr('Kalendar',`<button class="btn" data-a="plan">${ic('plus')}Tambah</button>`)}<div class="two2"><div id="kal">${month()}</div><section class="day" id="kday" aria-live="polite">${dayBox()}</section></div></div>`},
 utama(){
  const [m,mn,hi]=MEAL(),pop=START.filter(r=>r.meal.includes(m)),rest=START.filter(r=>!pop.includes(r)),nm=nameOf(S.me,' ').trim();
  const sh=[...S.shared].sort((a,b)=>(b.at||0)-(a.at||0)).slice(0,8);
  return`${U.intro?'':front(pop,mn)}
  <div class="wrap"><div class="tp"><a class="logo" href="#utama"><b>${ic('bowl')}</b>Resepikita</a>${pill()}</div><div class="hi"><div class="me">${hi},<b>${duo(nm||'Tukang masak')}</b></div></div>
  <h1 class="ask">Nak masak apa hari ini?</h1></div>
  <div class="wrap"><section class="hero wide">${innerWidth<900?'<div class="in">':heroIn()}<a class="pill" href="#tambah">Kongsi resepi<b>${ic('bowl')}</b></a></div></section>
  <form class="sbar" id="hs"><b>${ic('bowl')}</b><input id="hq" aria-label="Cari resepi" placeholder="Cari resepi atau bahan"><button aria-label="Cari">${ic('search')}</button></form>
  ${menuCard()}
  <div class="cats scroll">${CATS.map(([c,a])=>`<button data-a="cat" data-v="${c}"><img src="${Art.dish(a,'t')}" alt="">${c}</button>`).join('')}</div></div>
  <section class="peach"><div class="wrap"><div class="hd"><h2>Untuk ${mn}</h2><span><button class="rnd" data-a="car" data-v="-1" aria-label="Sebelum">${ic('back')}</button><button class="rnd" data-a="car" data-v="1" aria-label="Seterusnya">${ic('next')}</button></span></div>
  <div class="car scroll" id="car" tabindex="0" aria-label="Resepi untuk ${mn}">${pop.map(r=>`<div class="ci"><a href="#resepi-${r.id}">${img(r,'','c')}${isPR(r)?ptag:''}<h3>${esc(r.title)}</h3><p>${esc(r.desc.split('. ')[0].replace(/\.$/,''))}.</p><span class="btn">Jom masak</span></a>${sv(r)}</div>`).join('')}</div></div></section>
  <section class="sec wrap"><div class="ad" role="img" aria-label="Coming soon: 30 menu masakan 10 minit untuk sahur"><div class="sky">${[[8,18],[24,93],[37,12],[52,82],[61,26],[93,14],[96,66],[44,8]].map(([x,y],i)=>`<i style="left:${x}%;top:${y}%;--n:${i}"></i>`).join('')}</div><div class="txt"><span class="cs">Coming soon</span><h2><b>30</b> menu masakan <br>10 minit untuk sahur</h2><p>Bangun, masak, siap sebelum imsak.</p></div><div class="pl"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M63 6A46 46 0 1 0 94 70 38 38 0 1 1 63 6z" fill="#f2dc74"/></svg>${['mi','goreng','kangkung'].map(k=>`<img loading="lazy" src="${Art.dish(k)}" alt="">`).join('')}</div></div></section>
  ${sh.length?`<section class="sec wrap" style="padding-top:0"><h2>Dikongsi komuniti</h2><div class="grid">${sh.map(card).join('')}</div></section>`:''}
  <section class="sec wrap" style="padding-top:0"><h2>Lagi untuk dicuba</h2><div class="grid">${rest.map(card).join('')}</div></section>`},
 cari(){return`<div class="wrap" style="padding-bottom:50px">${hdr('Cari resepi',pill())}<div class="stk"><div class="sbar"><button type="button" data-a="land" id="qb" aria-label="Kembali ke halaman carian">${ic('search')}</button><input id="q" type="search" enterkeyhint="search" autocomplete="off" aria-label="Cari resepi atau bahan" placeholder="Taip bahan atau nama resepi" value="${esc(U.q)}"><button type="button" data-a="clr" id="qx" aria-label="Kosongkan carian">${ic('x')}</button></div></div>
  <div class="chips scroll" id="chp" ${landing()?'hidden':''}>${['',...CATS.map(c=>c[0])].map(c=>`<button data-a="fcat" data-v="${c}" class="${U.cat==c?'on':''}" aria-pressed="${U.cat==c}">${c||'Semua'}</button>`).join('')}</div><div id="res">${results()}</div></div>`},
 simpanan(){return`<div class="wrap" style="padding-bottom:50px">${hdr('Simpanan saya',pill())}<div class="chips" style="padding-top:0">${[['suka','Disimpan'],['saya','Resepi saya']].map(([k,t])=>`<button data-a="tab" data-v="${k}" class="${U.tab==k?'on':''}" aria-pressed="${U.tab==k}">${t}</button>`).join('')}</div><div id="sav">${saved()}</div></div>`},
 resepi(id){const r=find(id);if(!r)return`<div class="wrap sec">${S.mode=='load'?'<p>Memuatkan resepi…</p>':'<h1 class="h1">Resepi ini tiada</h1><p class="mut">Mungkin sudah dipadam atau dijadikan peribadi.</p><br><a class="btn" href="#cari">Cari resepi lain</a>'}</div>`;
  const pv=S.mine.some(m=>m.id==id),v=/^https:\/\//.test(r.video||'')?r.video:'';
  return`<div class="dt"><div class="bar">${bk()}<strong aria-hidden="true">${esc(r.title)}</strong>${sv(r).replace('<button','<button id="fav"')}<button class="rnd" data-a="plan" data-v="${esc(id)}" aria-label="Tambah ke kalendar">${ic('cal')}</button><button class="rnd" data-a="copy" aria-label="Salin resepi untuk dikongsi">${ic('copy')}</button></div><div class="cols"><div class="pic"${src(r.img)?'':` style="background:url(${Art.dish(r.art||CART[r.cat]||'nasi','s')}) 50%/cover"`}>${img(r,r.title,'w')}${['Manisan','Kuih'].includes(r.cat)?'':'<div class="steam"><i></i><i></i><i></i></div>'}</div>
  <div class="sheet"><div class="ttl"><h1>${esc(r.title)}</h1><span id="sco">${sco(id)}</span></div>${r.desc?`<p class="mut">${esc(r.desc)}</p>`:''}
  <div class="two"><div class="box">${ic('clock')}<div><span class="mut">Masa</span><b>${mins(r.time)}</b></div></div><div class="box">${ic('dish')}<div><span class="mut">Kategori</span><b>${esc(r.cat)}</b></div></div></div>
  <div class="box who">${r.starter?`<div class="av">${ic('bowl')}</div>`:`<a href="#profil-${esc(isMine(r)?S.me:r.by)}" aria-label="Profil ${esc(who(r))}">${av(isMine(r)?S.me:r.by)}</a>`}<div><b>${r.starter?'Resepikita':`<a href="#profil-${esc(isMine(r)?S.me:r.by)}">${esc(who(r))}</a>`}</b><br><span class="mut">${r.starter?'Resepi permulaan':pv?'Peribadi, hanya anda nampak':'Dikongsi'}</span></div>${isMine(r)?`<a class="rnd" href="#ubah-${esc(id)}" aria-label="Ubah resepi">${ic('edit')}</a><button class="rnd" data-a="del" aria-label="Padam resepi">${ic('trash')}</button>`:''}</div>
  ${v?`<a class="btn k" href="${esc(v)}" target="_blank" rel="noopener">${ic('play')}Tonton video</a>`:''}
  ${boss()?`<button class="ow prs ${isPR(r)?'on':''}" data-a="prset" role="switch" aria-checked="${isPR(r)}"><i><b class="ry"></b>${ic('star')}</i><span><b>Resepi Premium</b><small id="prt">${PRT(isPR(r))}</small></span><em class="sw"></em></button>`:''}
  ${lk('resepi',id)?`<div class="box lkr"><div class="hd"><h2>Bahan</h2></div><ul id="ing">${arr(r.ing).slice(0,3).map(x=>`<li>${qty(x)}</li>`).join('')}</ul>${lk('resepi',id)=='load'?'<p class="mut">Menyemak akaun…</p>':`<div class="upc"><div><h2>${ic('star')}Resepi Premium</h2><p>${r.ing.length-3} bahan lagi dan ${r.steps.length} langkah masak dibuka untuk ahli Premium.</p></div><a class="btn" href="#premium">Naik taraf</a></div>`}</div></div></div></div>`:`<div class="box"><div class="hd"><h2>Bahan</h2><div class="srv"><button data-a="srv" data-v="-1" aria-label="Kurangkan hidangan">${ic('minus')}</button><output id="srv">${serve(r)} orang</output><button data-a="srv" data-v="1" aria-label="Tambah hidangan">${ic('plus')}</button></div></div><div class="ing" id="ing">${ings(r)}</div></div>
  <div class="box"><div class="hd"><h2>Cara masak</h2></div><ol class="stp">${arr(r.steps).map(s=>`<li><span>${esc(s)}</span></li>`).join('')}</ol></div>
  ${pv?'':`<div class="box"><h2>Dah cuba? Beri ulasan</h2><div class="rate" id="rate">${rate()}</div><textarea id="cm" rows="2" maxlength="600" aria-label="Komen" placeholder="Apa yang jadi, apa yang anda ubah?">${esc(U.comment)}</textarea><div style="margin:12px 0 18px"><button class="btn k" data-a="rev">Hantar ulasan</button></div><div id="rvs">${revs(id)}</div></div>`}
  </div></div>${arr(r.steps).length?`${slider('Jom Mula Masak','masak-'+id,'go')}`:''}</div>`}`},
 tambah(){return form()},ubah(){return form()},
 masak(id){const r=find(id);if(!r)return V.resepi(id);const n=arr(r.steps).length,i=U.step=Math.min(U.step,n-1),t=r.steps[i],m=t.match(/(\d+)(?:\s*[-–]\s*\d+)?\s*(minit|jam|saat)\b(?:\s+(\d+)\s*minit\b)?/i),u=m&&m[2].toLowerCase(),sec=m?m[1]*({jam:3600,minit:60,saat:1})[u]+(u=='jam'?(m[3]||0)*60:0):0;
  return`<div class="cook"><header><button class="rnd" data-a="back" aria-label="Kembali ke resepi">${ic('back')}</button><div>${esc(r.title)}</div></header><div class="prog">${r.steps.map((_,k)=>`<i class="${k<=i?'on':''} ${k==i?'now':''}"></i>`).join('')}</div>
  <section class="${U.dir}"><p>Langkah ${i+1} daripada ${n}</p><h1>${esc(t)}</h1>${sec||T.left?`<div class="ringt" id="rg" style="--r:${T.left/(T.sec||1)}" ${T.left?'':'hidden'}><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44"/><circle cx="50" cy="50" r="44" pathLength="100"/></svg><span>${T.clk()}</span></div><button class="btn tm" id="tm" data-a="tm" data-v="${sec}">${T.txt(sec)}</button>`:''}</section><footer><button class="btn w" data-a="st" data-v="-1" ${i?'':'disabled'}>Sebelum</button><button class="btn" data-a="st" data-v="1">${i==n-1?'Siap':'Seterusnya'}</button></footer></div>`}
};
const T={left:0,clk:()=>`${T.left>=3600?Math.floor(T.left/3600)+':'+String(Math.floor(T.left%3600/60)).padStart(2,'0'):Math.floor(T.left/60)}:${String(T.left%60).padStart(2,'0')}`,id:0,end:0,sec:0,done:0,
 txt(s){return T.done?'Masa tamat. Tekan untuk ulang':T.left?'Hentikan pemasa':`Mula pemasa ${s>=60?mins(s/60):s+' saat'}`},
 go(s){if(T.left){T.stop()}else if(s){T.done=0;T.sec=s;T.end=Date.now()+s*1000;T.left=s;T.id=setInterval(()=>{T.left=Math.max(0,Math.round((T.end-Date.now())/1000));if(!T.left){T.stop();T.done=1;toast('Pemasa tamat!');burst(innerWidth/2,innerHeight*.5,26);navigator.vibrate?.([300,150,300])}T.draw()},500)}T.draw()},
 stop(){clearInterval(T.id);T.left=0;T.done=0},draw(){const b=$('tm');if(b)b.textContent=T.txt(+b.dataset.v||T.sec);const g=$('rg');if(g){g.hidden=!T.left;g.style.setProperty('--r',T.left/(T.sec||1));g.lastChild.textContent=T.clk()}}};
const serve=r=>U.serve[r.id]||+r.serve||1;
const ings=r=>arr(r.ing).map((t,i)=>`<label><input type="checkbox" data-k="${i}" ${U.tick[r.id+i]?'checked':''}><span>${qty(scale(t,serve(r)/(+r.serve||1)))}</span></label>`).join('');
const sco=id=>{const s=score(id);return s?`${ic('star','star')}${s.a} <span class="mut" style="font-weight:400;padding:0">(${s.n})</span>`:''};
const rate=()=>[1,2,3,4,5].map(i=>`<button data-a="star" data-v="${i}" aria-label="${i} bintang" aria-pressed="${U.stars>=i}">${ic('star',U.stars>=i?'star':'')}</button>`).join('');
const revs=id=>S.reviews.filter(x=>x.rid==id).sort((a,b)=>(b.at||0)-(a.at||0)).map(x=>`<div class="rv"><b>${esc(nameOf(x.by))}</b> <span class="meta" style="display:inline-flex"><span>${ic('star','star')}${+x.stars||0}</span></span><p>${esc(x.text)}</p></div>`).join('')||'<p class="mut">Belum ada ulasan.</p>';
const landing=()=>!U.q.trim()&&!U.cat&&!U.max&&!U.all;
const SEG=[['Ayam','merah'],['Ikan','ikan'],['Udang','mi'],['Nasi','goreng'],['Sayur','kangkung'],['Kuih & snek','cucur','Kuih'],['Manisan','kek','Manisan'],['Minuman','teh','Minuman']];
const BNS=[['y','#kalendar','Seminggu masak apa?','Susun menu ikut hari dan waktu makan.','Buka Kalendar',['ayam','mi']],['','#bahan','Bahan dah cukup?','Tick yang ada, nampak apa perlu dibeli.','Buka Checklist',['kangkung','ikan']],['k','','30 menu 10 minit untuk sahur','Koleksi khas untuk bulan puasa.','Coming soon',['goreng','teh']]];
const PRM=[['Menu sahur 10 minit','30 idea sebelum imsak','goreng'],['Pelan menu seminggu','Siap senarai bahan','merah'],['Resepi kenduri','Untuk 50 orang ke atas','nasi']];
const FRESH=['s-air-jamu','s-kari-kandar','s-kari-kambing','s-kari-kepala-ikan','s-asam-pedas-tetel','s-popia-pisang-milo','s-nasi-ayam-hainan','s-teh-tarik','s-kek-batik','s-cucur-udang','s-nasi-goreng-kampung'];
const fresh=()=>[...[...S.shared].sort((a,b)=>(b.at||0)-(a.at||0)),...FRESH.map(find).filter(Boolean)].slice(0,10);
function land(){return`<div class="bns scroll" id="bn" aria-label="Pilihan utama">${BNS.map(([c,h,t,d,b,im])=>`<a class="${c}" ${h?`href="${h}"`:'href="#cari" data-a="soon"'}>${im.map(k=>`<img src="${Art.dish(k)}" alt="">`).join('')}<h2>${t}</h2><p>${d}</p><em>${b}</em></a>`).join('')}</div><div class="dots" id="bd" aria-hidden="true">${BNS.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</div>
  <section class="blk"><header><h2>Nak masak dengan apa?</h2></header><div class="seg2">${SEG.map(([n,k,c])=>`<button data-a="seg" data-v="${c?'c:'+c:'q:'+n.toLowerCase()}"><b>${n}</b><img src="${Art.dish(k,'c')}" alt="" loading="lazy"></button>`).join('')}</div></section>
  <section class="prm"><header><h2>${ic('star')}Premium</h2>${isPro()?'':'<a href="#premium">Naik taraf</a>'}</header>${all().filter(isPR).slice(0,3).map(r=>`<a class="ro" href="#resepi-${esc(r.id)}">${img(r,'','t')}<div><b>${esc(r.title)}</b><small>${mins(r.time)}, untuk ${+r.serve||1} orang</small></div>${ic(shut(r)?'lock':'next')}</a>`).join('')}</section>
  <section class="blk"><header><h2>Menu terbaru</h2><button class="rnd" data-a="every" aria-label="Lihat semua resepi">${ic('next')}</button></header><div class="nw scroll">${fresh().map(r=>`<div class="cw"><a class="card" href="#resepi-${esc(r.id)}"><div class="ph">${img(r)}</div><div class="tx"><div class="by"><i>${r.starter?ic('bowl'):esc((who(r)[0]||'A').toUpperCase())}</i>${esc(who(r))}</div><h3>${esc(r.title)}</h3></div></a>${sv(r)}</div>`).join('')}</div></section>`}
/* banner bertukar sendiri, tetapi berhenti bila disentuh */
let bnT=0;const bnI=()=>{const e=$('bn');return e?Math.round(e.scrollLeft/(e.firstElementChild.offsetWidth+12)):0};
document.addEventListener('scroll',e=>{if(e.target.id=='bn'){const i=bnI();[...$('bd').children].forEach((d,k)=>d.classList.toggle('on',k==i))}},true);
document.addEventListener('pointerdown',e=>{if(e.target.closest('#bn'))bnT=Date.now()},{passive:true});
setInterval(()=>{const e=$('bn');if(!e||view!='cari'||document.hidden||matchMedia('(prefers-reduced-motion:reduce)').matches||Date.now()-bnT<9000||scrollY>260||e.scrollWidth<=e.clientWidth+4||document.querySelector('.und'))return;const n=(bnI()+1)%BNS.length,w=e.firstElementChild.offsetWidth+12,end=e.scrollLeft+e.clientWidth>=e.scrollWidth-6;e.scrollTo({left:end?0:n*w,behavior:'smooth'})},5000);
function results(){
  if(landing())return land();
  const q=U.q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  let l=all().filter(r=>(!U.cat||r.cat==U.cat)&&(!U.max||+r.time<=U.max)&&q.every(w=>(r.title+' '+r.cat+' '+arr(r.ing).join(' ')).toLowerCase().includes(w)));
  if(U.sort=='cepat')l.sort((a,b)=>a.time-b.time);else if(U.sort=='nilai')l.sort((a,b)=>(score(b.id)?.a||0)-(score(a.id)?.a||0));else l.sort((a,b)=>(b.at||0)-(a.at||0));
  return`<div class="row"><b>${l.length} resepi</b><select id="so" aria-label="Susun atau tapis">${[['baru','Terbaru'],['cepat','Paling cepat'],['nilai','Nilaian tertinggi'],['30','Bawah 30 minit']].map(([v,t])=>`<option value="${v}" ${(U.max?'30':U.sort)==v?'selected':''}>${t}</option>`).join('')}</select></div>`+(l.length?`<div class="grid">${l.map(card).join('')}</div>`:`<div class="zero"><i>${ic('search')}</i><h2>Tiada resepi sepadan</h2><p>Cuba satu bahan sahaja, contohnya ayam atau santan.</p><button class="btn k" data-a="rst">Tunjuk semua resepi</button></div>`);
}
function saved(){
  const l=U.tab=='suka'?[...S.favs].sort((a,b)=>(b.at||0)-(a.at||0)).map(f=>find(f.id)).filter(Boolean):all().filter(isMine).sort((a,b)=>(b.at||0)-(a.at||0));
  if(l.length)return`<div class="grid">${l.map(card).join('')}</div>`;
  return U.tab=='suka'?`<div class="none"><img src="${Art.dish('ikan')}" alt=""><div><h2 style="margin:0">Simpan resepi yang anda suka</h2><p>Tekan ikon penanda pada mana-mana resepi, dan ia terus masuk ke sini.</p></div><a class="btn" href="#cari">Cari resepi</a></div>`
  :`<div class="none"><img src="${Art.dish('nasi')}" alt=""><div><h2 style="margin:0">Simpan resepi pertama anda</h2><p>Resepi emak, nota dalam WhatsApp, atau ciptaan sendiri.</p></div><a class="btn" href="#tambah">Tambah resepi</a></div>`;
}
const blank=()=>({id:'',title:'',desc:'',cat:'Lauk',time:'30',serve:'4',ing:'',steps:'',video:'',vis:'mine',img:'',from:''});
function form(){
  if(view=='ubah'&&U.form?.id!=vid){const r=find(vid);if(!r||!isMine(r))return V.resepi(vid);U.form={...blank(),...r,ing:arr(r.ing).join('\n'),steps:arr(r.steps).join('\n'),time:String(r.time),serve:String(r.serve),vis:S.mine.some(m=>m.id==vid)?'mine':'shared'};U.form.from=U.form.vis;U.blob=null;U.prev='';U.dirty=0}
  if(view=='tambah'&&(!U.form||U.form.id)){U.form=blank();U.blob=null;U.prev='';U.dirty=0}
  const f=U.form,p=U.prev||src(f.img),F=(k,l,x,h='')=>`<label>${l}${h?`<small>${h}</small>`:''}${x}</label>`;
  return`<div class="wrap" style="padding-bottom:50px">${hdr(f.id?'Ubah resepi':'Tambah resepi','',0)}<form class="f" id="fm" novalidate>
  <div class="drop">${p?`<img src="${esc(p)}" alt="Foto resepi">`:`<span>${ic('cam')}Tambah foto masakan<small>Tanpa foto, app guna foto contoh ikut kategori</small></span>`}<input type="file" id="fimg" accept="image/*" aria-label="Foto masakan"></div>
  ${F('title','Nama resepi',`<input id="f-title" maxlength="90" value="${esc(f.title)}" placeholder="Contoh: Asam pedas Muar">`)}
  ${F('desc','Cerita ringkas',`<textarea id="f-desc" rows="2" maxlength="400" placeholder="Apa yang istimewa tentang resepi ini?">${esc(f.desc)}</textarea>`)}
  <div class="three">${F('cat','Kategori',`<select id="f-cat">${CATS.map(([c])=>`<option ${c==f.cat?'selected':''}>${c}</option>`).join('')}</select>`)}${F('time','Masa (minit)',`<input id="f-time" type="number" inputmode="numeric" min="1" max="2880" value="${esc(f.time)}">`)}${F('serve','Untuk berapa orang',`<input id="f-serve" type="number" inputmode="numeric" min="1" max="100" value="${esc(f.serve)}">`)}</div>
  ${F('ing','Bahan',`<textarea id="f-ing" rows="7" placeholder="1 ekor ayam&#10;2 sudu besar cili kisar&#10;½ cawan santan">${esc(f.ing)}</textarea>`,'Satu bahan setiap baris. Mulakan dengan kuantiti supaya sukatan boleh digandakan.')}
  ${F('steps','Cara masak',`<textarea id="f-steps" rows="7" placeholder="Tumis bahan kisar 10 minit sampai naik minyak.&#10;Masukkan ayam dan gaul rata.">${esc(f.steps)}</textarea>`,'Satu langkah setiap baris. Tulis “10 minit” dan pemasa muncul sendiri.')}
  ${F('video','Pautan video (pilihan)',`<input id="f-video" type="url" value="${esc(f.video)}" placeholder="https://">`)}
  <div class="lb">Siapa boleh nampak<div class="seg">${[['mine','Simpan peribadi','Hanya anda'],['shared','Kongsi','Semua yang buka app ini']].map(([v,a,b])=>`<button type="button" data-a="vis" data-v="${v}" class="${f.vis==v?'on':''}" aria-pressed="${f.vis==v}">${a}<small>${b}</small></button>`).join('')}</div></div>
  <p class="err" id="ferr" role="alert"></p><div class="act"><button class="btn" id="fsv">${f.id?'Simpan perubahan':'Simpan resepi'}</button><button type="button" class="btn w" data-a="batal">Batal</button></div></form></div>`;
}

/* ===== Aliran ===== */
function render(top){
  const h=(location.hash||'#utama').slice(1),m=h.match(/^(resepi|masak|ubah|profil)-(.+)$/),v=m?m[1]:V[h]&&!['resepi','masak','ubah'].includes(h)?h:'utama',id=m?m[2]:'';
  if(view!=v||vid!=id){if(!(v=='masak'&&view=='resepi')&&!(v=='resepi'&&view=='masak')){U.stars=0;U.comment='';}if(v=='masak'){U.step=0;U.dir=''}else T.stop();}
  if(v!='utama')U.intro=1;view=v;vid=id;const H=page(v,id);app._lk=lk(v,id);app._p=v=='premium'?H:'';if(v=='masak'&&app._lk=='lock')setTimeout(()=>jump('#resepi-'+id));homeH=v=='utama'?H:'';app.innerHTML=H;app.className='pg-'+v;eyes();marks();tops();const w=document.querySelector('.pic>img');w?.decode().then(()=>w.parentNode.style.backgroundImage='none').catch(()=>{});
  document.querySelector('.dock').style.display=['resepi','masak','tambah','ubah','premium'].includes(v)||document.querySelector('.front')?'none':'';
  const di=['utama','cari','bahan','','kalendar','simpanan'].indexOf(v);$('ind').style.translate=Math.max(0,di)*100+'%';
  document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')=='#'+v));
  if(top){scrollTo(0,0);if(top!=3)enter();else U.seen=1}
}
/* hentikan animasi yang tidak kelihatan */
const io=new IntersectionObserver(l=>l.forEach(e=>e.target.classList.toggle('off',!e.isIntersecting)));
function eyes(){io.disconnect();document.querySelectorAll('.ad,.wide,.pic').forEach(e=>io.observe(e))}
/* animasi masuk hanya bila bertukar halaman, bukan bila data dikemas kini */
const still=matchMedia('(prefers-reduced-motion:reduce)');
let et;function enter(){document.querySelectorAll('.cats button,.ci,.cw,.sheet>*,.f>*').forEach(e=>e.style.setProperty('--n',Math.min(9,[...e.parentNode.children].indexOf(e))));app.classList.remove('enter');void app.offsetWidth;app.classList.add('enter');clearTimeout(et);et=setTimeout(()=>{app.classList.remove('enter');U.seen=1},1500)}
const pos={};let hit=null,lastHash='',popped=false,swap=false;
const here=()=>location.hash||'#utama';
const jump=h=>{swap=true;location.replace(location.href.split('#')[0]+h)};
function goBack(){const to=prev(),at=here();if(at=='#utama'&&trail.length<2)return;
  if(trail.length>1){history.back();setTimeout(()=>{if(here()==at)jump(to)},400)}else jump('#utama')}
function track(){const h=here(),n=trail.length;popped=false;if(swap){swap=false;trail[n-1]=h;if(trail[n-2]==h)trail.pop()}else if(trail[n-2]==h){trail.pop();popped=true}else if(trail[n-1]!=h)trail.push(h)}
const solid=()=>{document.querySelector('.hdr')?.classList.toggle('up',scrollY>6);document.querySelector('.stk')?.classList.toggle('up',scrollY>70);const b=document.querySelector('.bar');if(b)b.classList.toggle('solid',scrollY>Math.min(innerHeight*.46,430)-90)};
addEventListener('scroll',solid,{passive:true});
let turn=0;
const EZ='cubic-bezier(.22,1,.36,1)';
/* Foto sentiasa bersaiz seperti di halaman resepi. Hanya transform (skala) dan clip-path (bentuk) yang bergerak, jadi susun atur halaman tidak dikira semula. */
const box=e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e).borderTopLeftRadius;return{x:r.left,y:r.top,w:r.width,h:r.height,round:c=='50%',rad:parseFloat(getComputedStyle(e.closest('.pic,.ph')||e).borderTopLeftRadius)||0}};
const shape=(big,sm)=>{const k=sm.h/big.h,cut=Math.max(0,(big.w-sm.w/k)/2);return{t:`translate(${sm.x-big.x-cut*k}px,${sm.y-big.y}px) scale(${k})`,c:`inset(0px ${cut}px round ${sm.round?sm.h/k/2:sm.rad/k}px)`}};
const seen=r=>r.width>0&&r.bottom>90&&r.top<innerHeight-40;
function photo(src,low,big){const g=new Image();g.className='gh';g.alt='';g.src=src;Object.assign(g.style,{left:big.x+'px',top:big.y+'px',width:big.w+'px',height:big.h+'px',background:`url("${low}") 50%/auto 100% no-repeat`});return g}
function morph(g,a,b,ms){const o={duration:ms,easing:'cubic-bezier(.32,.72,0,1)',fill:'both'};g.animate([{clipPath:a.c},{clipPath:b.c}],o);return g.animate([{transform:a.t},{transform:b.t}],o).finished.catch(()=>{})}
/* halaman lama dialihkan ke lapisan atas dan pudar, sementara halaman baharu sudah sedia di bawahnya */
function lift(cls=''){const o=document.createElement('div'),y=scrollY;o.className='old '+cls;const t=document.createElement('div');t.style.height=app.offsetTop+'px';o.append(t,...app.childNodes);const f=document.createElement('div');f.style.height='100vh';o.append(f);const d=document.querySelector('.dock');if(!cls&&getComputedStyle(d).display!='none'){const c=d.cloneNode(true);c.setAttribute('aria-hidden','true');o.append(c)}document.body.append(o);o.scrollTop=y;return o}
let instant=false;
function go(){
  const me=++turn,ov=view,oi=vid,h=hit;hit=null;lastHash=location.hash||'#utama';
  document.querySelectorAll('.gh,.over,.old,.und').forEach(e=>e.remove());document.querySelectorAll('.hid').forEach(e=>e.classList.remove('hid'));
  const TB=/^(utama|cari|bahan|kalendar|simpanan)$/,tabs=TB.test(ov)&&TB.test(lastHash.slice(1));
  const back=ov=='resepi'&&/^#(utama|cari|simpanan|kalendar|bahan|profil.*)$/.test(lastHash),pop=popped;
  const draw=()=>{render(back||pop||tabs?3:1);if((back||pop)&&pos[lastHash])scrollTo(0,pos[lastHash]);solid()};
  if(instant||still.matches){instant=false;return draw()}
  const m=lastHash.match(/^#(resepi|masak)-(.+)$/),r=m&&find(m[2]);
  if(m?.[1]=='masak'&&r){ /* mod masak naik dari bawah menutup halaman */
    const o=document.createElement('div');o.className='over';U.step=0;U.dir='';o.innerHTML=V.masak(m[2]);document.body.append(o);
    o.animate([{transform:'translateY(100%)'},{transform:'none'}],{duration:520,easing:EZ}).finished.catch(()=>{}).then(()=>{if(me==turn){draw();document.querySelector('.cook')?.classList.add('st');o.remove()}});return}
  if(ov=='masak'){ /* mod masak turun semula */
    const c=document.querySelector('.cook');const o=document.createElement('div');o.className='over';if(c){c.classList.add('st');o.append(c)}document.body.append(o);draw();
    o.animate([{transform:'none'},{transform:'translateY(100%)'}],{duration:380,easing:'cubic-bezier(.5,0,.8,.4)',fill:'forwards'}).finished.catch(()=>{}).then(()=>o.remove());return}
  if(m?.[1]=='resepi'&&r&&h&&seen(h.getBoundingClientRect())){ /* buka resepi */
    const sm=box(h),low=h.src,o=lift();h.style.visibility='hidden';render(3);solid();
    const to=document.querySelector('.pic>img');if(!to){o.remove();return}
    const big=box(to),g=photo(to.src,low,big);to.parentNode.style.background='none';to.classList.add('hid');to.parentNode.append(g);
    /* lapisan lama menutup halaman, jadi foto diletak di atasnya sehingga ia pudar */
    g.classList.remove('in');document.body.append(g);
    const E='cubic-bezier(.22,1,.36,1)',sh=document.querySelector('.sheet');
    o.animate([{opacity:1},{opacity:0}],{duration:190,easing:'ease-out',fill:'forwards'}).finished.catch(()=>{}).then(()=>o.remove());
    sh.animate([{opacity:0,transform:'translateY(56px)'},{opacity:1,transform:'none'}],{duration:520,delay:170,easing:E,fill:'backwards'});
    document.querySelectorAll('.bar>button,.slide.go').forEach(e=>e.animate([{opacity:0},{opacity:1}],{duration:320,delay:200,easing:'ease-out',fill:'backwards'}));
    sh.style.zIndex=16;sh.style.isolation='isolate';
    morph(g,shape(big,sm),shape(big,{...big,rad:big.rad}),520).then(()=>{to.classList.remove('hid');requestAnimationFrame(()=>{g.remove();sh.style.zIndex=''})});return}
  const pi=back&&document.querySelector('.pic>img');
  if(pi&&seen(pi.getBoundingClientRect())){ /* kembali ke senarai */
    const big=box(pi),src=pi.src,o=lift('dt0');pi.classList.add('hid');draw();
    const to=document.querySelector(`#app :is(.card,.car a,.pr a)[href="#resepi-${CSS.escape(oi)}"] img`),tr=to?.getBoundingClientRect();
    o.querySelector('.sheet')?.animate([{transform:'none',opacity:1},{transform:'translateY(70px)',opacity:0}],{duration:150,easing:'ease-out',fill:'forwards'});
    o.animate([{opacity:1},{opacity:0}],{duration:200,easing:'ease-out',fill:'forwards'}).finished.catch(()=>{}).then(()=>o.remove());
    const g=photo(src,src,big);document.body.append(g);
    if(!to||tr.bottom<0||tr.top>innerHeight)return g.animate([{opacity:1},{opacity:0}],{duration:240,fill:'forwards'}).finished.catch(()=>{}).then(()=>g.remove());
    to.classList.add('hid');morph(g,shape(big,big),shape(big,box(to)),460).then(()=>{to.classList.remove('hid');requestAnimationFrame(()=>g.remove())});return}
  /* halaman lain: pudar keluar, pudar masuk (kandungan sahaja, bukan bekas #app) */
  Promise.all([...app.children].map(e=>e.animate([{opacity:1},{opacity:0}],{duration:130,easing:'ease-out',fill:'forwards'}).finished.catch(()=>{}))).then(()=>{if(me!=turn)return;draw();
    if(back||pop||tabs)[...app.children].forEach(e=>e.animate([{opacity:0},{opacity:1}],{duration:tabs?300:380,easing:'ease-out'}))});
}
function burst(x,y,k=14){if(still.matches)return;const c=['#e23d00','#ff8a47','#f2dc74','#3f8f33','#fff'];for(let i=0;i<k;i++){const e=document.createElement('i'),a=Math.random()*6.283,d=50+Math.random()*k*6;e.className='bit';e.style.background=c[i%5];document.body.append(e);
  e.animate([{transform:`translate(${x}px,${y}px) scale(0)`},{transform:`translate(${x+Math.cos(a)*d}px,${y+Math.sin(a)*d-30}px) rotate(${a*90}deg) scale(1)`,offset:.45},{transform:`translate(${x+Math.cos(a)*d*1.15}px,${y+Math.sin(a)*d+120}px) rotate(${a*200}deg) scale(.6)`,opacity:0}],{duration:900+Math.random()*500,easing:'cubic-bezier(.2,.7,.4,1)'}).onfinish=()=>e.remove()}}
const bump=e=>{if(e){e.classList.remove('b');void e.offsetWidth;e.classList.add('b')}};
let rq=0;const refresh=()=>{if(!rq)rq=requestAnimationFrame(()=>{rq=0;paint()})};
const put1=(e,h)=>{if(e&&e._h!==h){e._h=h;e.innerHTML=h}};
let homeH='';
function paint(){upd();marks();tops()}
function upd(){if((location.hash||'#utama').slice(1)!==view+(vid?'-'+vid:''))return; /* kemas kini tanpa mengganggu apa yang sedang ditaip */
  if(lk(view,vid)!==app._lk)return render();if(app._lk&&view!='resepi')return;
  if(view=='cari'){if(document.activeElement?.id!='so')put1($('res'),results())}
  else if(view=='bahan'){put1($('bch'),bchips());put1($('bhn'),bahan())}
  else if(view=='kalendar'){put1($('kal'),month());put1($('kday'),dayBox())}
  else if(view=='profil')put1($('prf'),prof(vid||S.me))
  else if(view=='simpanan')put1($('sav'),saved())
  else if(view=='resepi'){if(!$('ing')||!find(vid))return render();const q=document.querySelector('.prs'),o=isPR(find(vid));if(!q!==!boss())return render();if(q&&!q.dataset.w&&q.classList.contains('on')!=o){q.classList.toggle('on',o);q.setAttribute('aria-checked',o);$('prt').textContent=PRT(o)}put1($('sco'),sco(vid));put1($('rvs'),revs(vid));}
  else if(view=='utama'){if(document.querySelector('.front')?.offsetHeight||V.utama()===homeH)return;if(document.activeElement?.id!='hq'){const x=$('car')?.scrollLeft||0,q=$('hq')?.value||'';render();if(x)$('car').scrollLeft=x;$('hq').value=q}}
  else if(view=='premium'){const h=V.premium();if(app._p!==h){render();app._p=h}}
  else if((view=='ubah'||view=='masak')&&!$('fm')&&!document.querySelector('.cook'))render();
}
async function shrink(file,max,q){
  const u=URL.createObjectURL(file);try{const i=new Image();i.src=u;await i.decode();const k=Math.min(1,max/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=i.naturalWidth*k;c.height=i.naturalHeight*k;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);return await new Promise((a,b)=>c.toBlob(z=>z?a(z):b(),'image/jpeg',q))}finally{URL.revokeObjectURL(u)}
}
const toURL=b=>new Promise((a,x)=>{const f=new FileReader();f.onload=()=>a(f.result);f.onerror=x;f.readAsDataURL(b)});
async function save(){
  if(!isPro())return A.prem('tambah');
  const f=U.form,L=t=>t.split('\n').map(x=>x.replace(/^\s*(?:[-•*]\s+|\d+[.)]\s+)/,'').trim()).filter(Boolean),ing=L(f.ing),steps=L(f.steps);
  const bad=!f.title.trim()?['title','Masukkan nama resepi.']:!ing.length?['ing','Masukkan sekurang-kurangnya satu bahan.']:!steps.length?['steps','Masukkan sekurang-kurangnya satu langkah.']:!(+f.time>0)?['time','Masa mesti lebih daripada 0 minit.']:!(+f.serve>0)?['serve','Bilangan orang mesti lebih daripada 0.']:f.video.trim()&&!/^https:\/\//.test(f.video.trim())?['video','Pautan video mesti bermula dengan https://']:0;
  if(bad){$('ferr').textContent=bad[1];$('f-'+bad[0]).focus();return}
  const b=$('fsv');b.disabled=true;b.textContent='Menyimpan…';$('ferr').textContent='';
  try{
    let im=f.img||'';
    if(U.blob){if(S.mode=='db'&&!(S.loc&&f.vis=='mine')){if(!S.assets)throw{msg:'Akaun ini tak boleh muat naik foto. Simpan tanpa foto, atau minta pemilik beri akses.'};im=(await S.assets.upload(U.blob)).id}else im=U.prev;f.img=im;U.blob=null}
    const old=f.id&&find(f.id),id=f.id||'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
    await put(f.vis,id,{title:f.title.trim(),desc:f.desc.trim(),cat:f.cat,time:+f.time,serve:+f.serve,ing,steps,video:f.video.trim(),img:im,by:S.me,at:old?.at||Date.now()});
    if(f.id&&f.from!=f.vis)await del(f.from,id);
    delete U.serve[id];U.form=null;U.prev='';U.dirty=0;toast(f.vis=='shared'?'Resepi dikongsi':'Resepi disimpan');prev()=='#resepi-'+id?goBack():jump('#resepi-'+id);
  }catch(e){if($('ferr')){$('ferr').textContent=e?.msg||((S.mode=='local'||S.loc)&&e?.code=='quota_exceeded'?'Ruang pelayar penuh. Cuba tanpa foto.':why(e));b.disabled=false;b.textContent='Cuba simpan lagi'}}
}
let ev=null;
const kshow=()=>{put1($('kal'),month());put1($('kday'),dayBox())};
/* tick dipapar serta-merta, disimpan sekali selepas jari berhenti */
function setHave(x,l){TK[x.id]=l;clearTimeout(TM[x.id]);TM[x.id]=setTimeout(()=>keep(x.id),450)}
async function keep(id){const x=S.plan.find(y=>y.id==id),l=TK[id];if(!x||!l)return;const{id:_,...d}=x;try{await put('plan',id,{...d,have:l});if(TK[id]===l)delete TK[id]}catch(e){if(TK[id]===l){delete TK[id];refresh()}toast(why(e))}}
addEventListener('pagehide',()=>Object.keys(TK).forEach(keep));
function tick(t){const m=menu(B.day||today()),z=m.find(q=>q.x.id==t.dataset.p);if(!z)return;const{x,r}=z,i=r.ing[+t.dataset.n],l=new Set(have(x));t.checked?l.add(i):l.delete(i);setHave(x,[...l]);
  if(B.only){leave(t.closest('.tk'),'30px',260,160).then(undo=>{paint();undo?.()});return}
  const g=t.closest('.grp').querySelector('em'),q=tally(m);g.outerHTML=cnt(x,r);const o=document.createElement('div');o.innerHTML=sumBox(m);const b=$('bsum');b.querySelector('strong').textContent=o.querySelector('strong').textContent;b.querySelector('.mtr i').style.setProperty('--w',q.n?q.h/q.n:0);b.querySelector('.mtr').setAttribute('aria-valuenow',q.h);b.querySelector('span').textContent=o.querySelector('span').textContent;b.querySelector('.act').innerHTML=o.querySelector('.act').innerHTML;
  $('bhn')._h=bahan();if(q.h==q.n&&t.checked)burst(innerWidth/2,innerHeight*.35,30)}
const leave=(e,to,ms,delay=0)=>{if(still.matches||!e)return Promise.resolve();const a=e.animate([{},{opacity:0,translate:to}],{duration:ms,delay,easing:'ease-in',fill:'forwards'});return a.finished.catch(()=>{}).then(()=>()=>a.cancel())};
const on=(e,v,n)=>{const q=parseFloat(e?.style.translate)||0;return(v>0?Math.min(-n,q-50):Math.max(n,q+50))+'px'};
const calm=f=>{f();if(still.matches)return;const e=$('res')||$('sav')||$('kal')||$('bhn');e?.animate([{opacity:.25},{opacity:1}],{duration:320,easing:'ease-out'})};
const A={
  cat(v){U.cat=v;U.q='';location.hash='cari'},
  fcat(v){U.cat=v;U.all=1;document.querySelectorAll('.chips button').forEach(b=>{b.classList.toggle('on',b.dataset.v==v);b.setAttribute('aria-pressed',b.dataset.v==v)});calm(()=>{put1($('res'),results());marks()})},
  rst(){U.q='';U.cat='';U.max=0;U.sort='baru';U.all=1;render()},
  every(){U.all=1;scrollTo(0,0);calm(()=>{put1($('res'),results());marks()})},
  land(){if(landing())return $('q').focus();U.q='';U.cat='';U.max=0;U.sort='baru';U.all=0;$('q').value='';$('q').blur();scrollTo(0,0);document.querySelectorAll('#chp button').forEach(b=>b.classList.toggle('on',!b.dataset.v));calm(()=>{put1($('res'),results());marks()})},
  seg(v){const[k,x]=[v[0],v.slice(2)];U.q=k=='q'?x:'';U.cat=k=='c'?x:'';U.all=1;$('q').value=U.q;document.querySelectorAll('#chp button').forEach(b=>b.classList.toggle('on',b.dataset.v==U.cat));scrollTo(0,0);calm(()=>{put1($('res'),results());marks()})},
  soon(){toast('Coming soon. Koleksi ini sedang disediakan.')},
  clr(){U.q='';$('q').value='';$('q').focus();(put1($('res'),results()),marks())},
  prem(k){const t=tier();if(t=='load')return toast('Sekejap, akaun sedang disemak.');if(t=='premium')return;const[i,n,d]=CIRI[k]||CIRI.resepi;
    shOpen('Ciri Premium',`<div class="pf1"><i>${ic(i)}</i><b>${n}</b><p>${d}</p></div><a class="btn" href="#premium">Naik taraf ke Premium</a><button class="btn w" data-a="shx">Nanti dulu</button>`)},
  pl(v){U.pl=v;document.querySelectorAll('.pln button').forEach(b=>{const o=b.dataset.v==v;b.classList.toggle('on',o);b.setAttribute('aria-checked',o)})},
  async bayar(){const t=tier();if(t=='load')return toast('Sekejap, akaun sedang disemak.');if(S.view)return toast('Ini paparan Guest sahaja.');
    if(BAYAR.aktif){const p=BAYAR.pelan.find(x=>x.id==U.pl);if(S.me=='local')return toast('Log masuk dahulu supaya Premium masuk ke akaun anda.');if(!/^https:\/\//.test(p?.pautan||''))return toast('Pelan ini belum dibuka.');const u=new URL(p.pautan);u.searchParams.set('client_reference_id',S.me);open(u.href,'_blank','noopener');return}
    if(S.mode!='db'||S.me=='local')return toast('Pembayaran belum dibuka. Cuba lagi nanti.');
    const b=$('prq');b.disabled=true;try{await put('premreq',S.me,{at:Date.now(),pelan:U.pl});toast('Permintaan dihantar.')}catch(e){b.disabled=false;toast(e?.code=='invalid_argument'?'Pembayaran belum dibuka. Cuba lagi nanti.':why(e))}},
  vg(){S.view=S.view?0:1;U.form=null;toast(S.view?'Anda sedang melihat sebagai Guest.':'Kembali ke akaun pemilik.');refresh()},
  async prset(){const b=document.querySelector('.prs');if(!boss()||!b||b.dataset.w)return;const id=vid,old=S.prorec,on=!isPR(find(id)),d={on,at:Date.now()};b.dataset.w=1;
    const show=(on,say)=>{b.classList.toggle('on',on);b.setAttribute('aria-checked',on);if(still.matches){$('prt').textContent=PRT(on);return}
      const st=b.querySelector('svg'),t=$('prt');b.animate([{scale:1},{scale:.965,offset:.3},{scale:1.012,offset:.65},{scale:1}],{duration:460,easing:'ease-out'});
      st.animate(on?[{rotate:'0deg',scale:1},{rotate:'100deg',scale:.45,offset:.3},{rotate:'330deg',scale:1.45,offset:.68},{rotate:'360deg',scale:1}]:[{rotate:'0deg',scale:1},{rotate:'-70deg',scale:.7,offset:.45},{rotate:'0deg',scale:1}],{duration:on?760:480,easing:'cubic-bezier(.3,.7,.3,1)'});
      if(on&&say){b.querySelector('.ry').animate([{opacity:.9,scale:.7},{opacity:0,scale:2.1}],{duration:720,delay:180,easing:'ease-out'});setTimeout(()=>{if(b.isConnected){const q=b.querySelector('i').getBoundingClientRect();burst(q.x+q.width/2,q.y+q.height/2,14)}},300);matchMedia('(pointer:coarse)').matches&&navigator.vibrate?.(15)}
      t.animate([{opacity:1,translate:'0 0'},{opacity:0,translate:on?'0 -7px':'0 7px'}],{duration:150,easing:'ease-in',fill:'forwards'}).finished.then(a=>{t.textContent=PRT(b.classList.contains('on'));a.cancel();t.animate([{opacity:0,translate:on?'0 7px':'0 -7px'},{opacity:1,translate:'0 0'}],{duration:260,easing:'ease-out'})}).catch(()=>{})};
    S.prorec=[...old.filter(x=>x.id!=id),{id,...d}];show(on,1);
    try{await put('prorec',id,d)}catch(e){S.prorec=old;if(b.isConnected)show(!on);toast(why(e))}setTimeout(()=>delete b.dataset.w,420)},
  pman(){if(!S.owner)return;U.fl='pman';const rq=S.premreq.filter(x=>!proId(x.id)).map(x=>x.id),o=[...new Set([...rq,...S.premium.filter(x=>x.on===true).map(x=>x.id),...S.people.map(x=>x.id),...S.shared.map(r=>r.by),...S.follows.map(x=>x.id),...S.reviews.map(x=>x.by)])].filter(x=>x&&x!=S.me&&x!='local');
    shOpen('Urus Premium',o.length?o.map(id=>`<div class="pr"><a href="#profil-${esc(id)}">${av(id)}<span><b>${esc(nameOf(id))}</b><small>${proId(id)?'Ahli Premium':rq.includes(id)?'Minta Premium':'Ahli percuma'}</small></span></a><button class="btn ${proId(id)?'w':'k'}" data-a="pset" data-v="${esc(id)}">${proId(id)?'Tarik balik':'Beri'}</button></div>`).join(''):`<div class="zero"><i>${ic('star')}</i><h2>Belum ada ahli lain</h2><p>Orang yang minta Premium akan muncul di sini untuk anda luluskan.</p></div>`)},
  async pset(id){if(!S.owner)return;const on=!proId(id);try{await put('premium',id,{on,at:Date.now()});toast(on?nameOf(id)+' kini Premium':'Premium ditarik balik');if($('sh').open&&U.fl=='pman')A.pman()}catch(e){toast(why(e))}},
  ptab(v){U.pt=v;paint()},
  shx(){$('sh').close()},
  bell(){const l=news(),t=ls.get('bell',0);shOpen('Pemberitahuan',l.length?l.map(n=>`<div class="pr ${n.at>t?'nw1':''}"><a href="${n.rid?'#resepi-'+esc(n.rid):'#profil-'+esc(n.by)}">${av(n.by)}<span><b>${esc(nameOf(n.by))}</b><small>${esc(n.t)}</small></span></a></div>`).join(''):`<div class="zero"><i>${ic('bell')}</i><h2>Tiada pemberitahuan</h2><p>Ulasan pada resepi anda dan pengikut baharu akan muncul di sini.</p></div>`);ls.set('bell',Date.now());tops()},
  friends(){U.fl='friends';const l=[...new Set([...S.shared.map(r=>r.by),...S.people.map(x=>x.id)])].filter(x=>x&&x!=S.me);shOpen('Cari rakan',l.length?l.map(x=>pers(x)).join(''):`<div class="zero"><i>${ic('users')}</i><h2>Belum ada ahli lain</h2><p>Bila orang lain mula berkongsi resepi, anda boleh ikuti mereka di sini.</p></div>`)},
  plist(v){U.fl=v;const id=vid||S.me,l=v=='fans'?fans(id):fol(id);shOpen(v=='fans'?'Pengikut':'Mengikuti',l.length?l.map(x=>pers(x)).join(''):`<div class="zero"><i>${ic('users')}</i><h2>${v=='fans'?'Belum ada pengikut':'Belum mengikuti sesiapa'}</h2>${v=='fol'&&id==S.me?'<button class="btn" data-a="friends">Cari rakan</button>':''}</div>`)},
  async follow(id){const old=S.follows,f=old.find(x=>x.id==S.me)||{id:S.me,to:[],when:{}},on=!arr(f.to).includes(id),to=on?[...arr(f.to),id]:arr(f.to).filter(x=>x!=id),when={...f.when};on?when[id]=Date.now():delete when[id];
    S.follows=[...old.filter(x=>x.id!=S.me),{id:S.me,to,when}];paint();const again=()=>{if($('sh').open)(U.fl=='friends'?A.friends():A.plist(U.fl))};again();
    try{await put('follows',S.me,{to,when});toast(on?'Mengikuti '+nameOf(id):'Berhenti mengikuti '+nameOf(id))}catch(e){S.follows=old;paint();again();toast(why(e))}},
  async pshare(id){const t=`${id==S.me?'Jom tengok resepi saya':'Jom tengok resepi '+nameOf(id)} di Resepikita:\n${window.claude?'https://claude.ai/artifact/UefKoxLg9nQ13fChZ3JVzN':location.origin+location.pathname}${/^[\w-]+$/.test(id)&&id!='local'?'#profil-'+id:''}`;try{await navigator.clipboard.writeText(t);toast('Pautan profil disalin.')}catch{toast('Pelayar tak benarkan salinan.')}},
  pedit(){if(!isPro())return A.prem('profil');const p=pf(S.me);U.pc=cov(p.cover);U.pb=null;U.pi=p.img||'';shOpen('Edit profil',`<form id="pfm" class="f" novalidate><div class="pav"><label>${av(S.me,'xl')}<b>${ic('cam')}</b><input type="file" id="pimg" accept="image/*" aria-label="Foto profil"></label></div><label>Nama paparan<input id="p-name" maxlength="40" autocomplete="off" value="${esc(p.name||S.names[S.me]||'')}" placeholder="Nama anda"></label><label>Bio<textarea id="p-bio" rows="3" maxlength="160" placeholder="Contoh: Suka masakan Johor dan kuih tradisional">${esc(p.bio||'')}</textarea></label><div class="lb">Warna latar<div class="sws">${COV.map(c=>`<button type="button" data-a="pcol" data-v="${c}" class="${U.pc==c?'on':''}" style="background:${c}" aria-label="Warna ${c}"></button>`).join('')}</div></div><p class="err" id="perr" role="alert"></p><button class="btn" id="psv">Simpan profil</button><small>${S.mode=='db'?'Nama, foto dan bio boleh dilihat orang lain yang membuka app ini.':'Profil disimpan dalam pelayar ini sahaja.'}</small></form>`)},
  pcol(v){U.pc=v;document.querySelectorAll('.sws button').forEach(b=>b.classList.toggle('on',b.dataset.v==v))},
  async psave(){if(!isPro())return A.prem('profil');const n=$('p-name').value.trim(),b=$('psv');if(!n){$('perr').textContent='Masukkan nama paparan.';$('p-name').focus();return}b.disabled=true;b.textContent='Menyimpan…';
    try{let im=U.pi;const can=S.mode=='db'&&S.assets&&!S.loc;if(U.pb)im=can?(await S.assets.upload(U.pb)).id:await toURL(U.pb);const d={name:n,bio:$('p-bio').value.trim(),cover:U.pc,img:im,at:Date.now()};
      if(S.mode=='db'&&String(im).startsWith('data:')){if(!ls.set('pf',d))throw{code:'quota_exceeded'}}
      else try{await put('people',S.me,d)}catch(e){if(e?.code!='invalid_argument')throw e;if(!ls.set('pf',d))throw{code:'quota_exceeded'}}
      $('sh').close();toast('Profil dikemas kini');paint()}catch(e){$('perr').textContent=e?.message||why(e);b.disabled=false;b.textContent='Cuba lagi'}},
  btoday(){B.day='';B.only=false},
  bday(v){B.day=v==today()?'':v;calm(paint)},
  bonly(){B.only=!B.only;calm(paint)},
  bpick(){K.sel=B.day||today();A.plan('',1)},
  bidea(v){K.sel=B.day||today();const h=now();K.slot=h<10?0:h<14?1:h<17?2:3;$('pk').innerHTML='';A.kadd(v)},
  bclr(){menu(B.day||today()).forEach(({x})=>setHave(x,[]));calm(paint)},
  async bcopy(){const d=B.day||today(),t=menu(d).map(({x,r})=>{const s=new Set(have(x)),k=serve(r)/(+r.serve||1),l=r.ing.filter(i=>!s.has(i));return l.length?`*${r.title}*\n${l.map(i=>'- '+scale(i,k)).join('\n')}`:''}).filter(Boolean).join('\n\n');try{await navigator.clipboard.writeText('Bahan yang belum ada, '+dayName(d)+'\n\n'+t);toast('Senarai disalin. Tampal di WhatsApp.')}catch{toast('Pelayar tak benarkan salinan.')}},
  km(v){const d=new Date(K.y,K.m+ +v,1);K.y=d.getFullYear();K.m=d.getMonth();const g=$('kgr');const f=()=>{put1($('kal'),month());still.matches||$('kgr').animate([{opacity:0,translate:v>0?'28px':'-28px'},{}],{duration:420,easing:'cubic-bezier(.22,1,.36,1)'})};leave(g,on(g,v,20),150).then(undo=>{undo?.();if(view=='kalendar'&&$('kgr'))f()})},
  kt(){const d=new Date();K.sel=today();K.y=d.getFullYear();K.m=d.getMonth();calm(kshow)},
  kd(v){if(v==K.sel)return;K.sel=v;kshow();still.matches||$('kday').lastElementChild.animate([{opacity:0,translate:'0 12px'},{}],{duration:420,easing:'cubic-bezier(.22,1,.36,1)'})},
  plan(v,open){if(!open&&!isPro())return A.prem('kalendar');const h=now();K.rid=v||'';K.q='';if(v&&K.sel<today())K.sel=today();K.slot=h<10?0:h<14?1:h<17?2:3;if(!v){const u=plans(K.sel).map(x=>x.slot);if(u.includes(K.slot))K.slot=[0,1,2,3].find(i=>!u.includes(i))??K.slot}sheet();$('pk').showModal()},
  kc(){$('pk').close()},
  ks(v){K.slot=+v;document.querySelectorAll('#pk .sl button').forEach((b,i)=>{b.classList.toggle('on',i==v);b.setAttribute('aria-pressed',i==v)})},
  kadd(v){const r=find(v);if(shut(r))return A.prem('resepi');if(r)A.ksave({rid:v,title:r.title})},
  knote(){A.ksave({rid:'',title:K.q.trim().slice(0,80)})},
  async ksave(x){const pd=$('pd');if(pd){if(!pd.value)return toast('Pilih tarikh dahulu.');K.sel=pd.value}const d=dt(K.sel);K.y=d.getFullYear();K.m=d.getMonth();$('pk').close();
    try{await put('plan','k'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),{...x,date:K.sel,slot:K.slot,at:Date.now()});toast(!isPro()?'Menu ditambah ke Checklist':`Masuk ke Kalendar, ${HARI[d.getDay()]} ${d.getDate()} ${BLN[d.getMonth()]}`)}catch(e){toast(why(e))}},
  async kx(v){const e=ev.closest('.pr');const old=S.plan.find(x=>x.id==v),undo=await leave(e,e.style.translate?'-105%':'40px',220);try{await del('plan',v);toast(isPro()?'Dibuang daripada Kalendar':'Menu dibuang',old&&(()=>{const{id,...d}=old;put('plan',id,d).catch(x=>toast(why(x)))}))}catch(x){undo?.();toast(why(x))}},
  tab(v){U.tab=v;calm(render)},
  car(v){$('car').scrollBy({left:v*300,behavior:'smooth'})},
  back(){if((view=='tambah'||view=='ubah')&&U.dirty)toast('Draf disimpan. Buka semula borang untuk sambung.');goBack()},
  batal(){U.form=null;U.blob=null;U.prev='';U.dirty=0;goBack()},
  async fav(id){if(!isPro())return A.prem('simpanan');const old=S.favs,on=!isFav(id);S.favs=on?[...old,{id,at:Date.now()}]:old.filter(f=>f.id!=id);view=='simpanan'?calm(paint):paint();
    const b=document.querySelector(`.sv[data-v="${CSS.escape(id)}"]`),q=ev?.getBoundingClientRect?.()||b?.getBoundingClientRect();if(on){bump(ev||b);if(q)burst(q.x+23,q.y+23,10)}toast(on?'Masuk ke Simpanan':'Dibuang daripada Simpanan');
    try{on?await put('favs',id,{at:Date.now()}):await del('favs',id)}catch(e){S.favs=old;refresh();toast(why(e))}},
  async copy(){const r=find(vid);if(shut(r))return A.prem('resepi');const k=serve(r)/(+r.serve||1),t=`*${r.title}*\n${mins(r.time)}, untuk ${serve(r)} orang\n\n*Bahan*\n${r.ing.map(x=>'- '+scale(x,k)).join('\n')}\n\n*Cara masak*\n${r.steps.map((x,i)=>`${i+1}. ${x}`).join('\n')}`;try{await navigator.clipboard.writeText(t);toast('Resepi disalin. Tampal terus di WhatsApp.')}catch{toast('Pelayar tak benarkan salinan.')}},
  srv(v){const r=find(vid);U.serve[vid]=Math.min(100,Math.max(1,serve(r)+ +v));$('srv').textContent=serve(r)+' orang';bump($('srv'));$('ing').innerHTML=ings(r)},
  star(v){U.stars=+v;$('rate').innerHTML=rate();[...$('rate').children].slice(0,U.stars).forEach((e,i)=>setTimeout(()=>bump(e),i*60))},
  async rev(){if(!U.stars)return toast('Pilih bintang dahulu.');try{await put('reviews',vid+'~'+S.me,{rid:vid,by:S.me,stars:U.stars,text:U.comment.trim(),at:Date.now()});U.comment='';U.stars=0;$('cm').value='';$('rate').innerHTML=rate();toast('Terima kasih atas ulasan!')}catch(e){toast(why(e))}},
  del(){$('dlg').showModal()},
  vis(v){U.dirty=1;U.form.vis=v;document.querySelectorAll('.seg button').forEach(b=>{b.classList.toggle('on',b.dataset.v==v);b.setAttribute('aria-pressed',b.dataset.v==v)})},
  st(v){const n=find(vid).steps.length;if(U.step+ +v>=n){toast('Siap! Selamat menjamu selera.');burst(innerWidth/2,innerHeight*.45,44);prev()=='#resepi-'+vid?goBack():jump('#resepi-'+vid);return}U.dir=v>0?'fwd':'bwd';U.step+= +v;T.done=0;const e=document.querySelector('.cook section');if(still.matches||e.dataset.x){render();return}e.dataset.x=1;leave(e,on(e,v,28),190).then(undo=>{if(view=='masak'&&e.isConnected)render();undo?.()})},
  tm(v){T.go(+v)}
};
document.addEventListener('click',e=>{const a=e.target.closest('a[href="#tambah"],a[href^="#ubah-"]');if(a&&!isPro()){e.preventDefault();e.stopImmediatePropagation();A.prem('tambah')}},true);
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b){ev=b;A[b.dataset.a](b.dataset.v)}});
/* butang geser: seret tombol ke kanan; Enter juga berfungsi pada papan kekunci */
let G=null;
function slid(b){b.style.setProperty('--x',b.clientWidth-b.querySelector('b').offsetWidth-12+'px');b.style.setProperty('--p',1);matchMedia('(pointer:coarse)').matches&&navigator.vibrate?.(20);
  if(b.dataset.go=='front'){U.intro=1;setTimeout(()=>b.parentNode?.classList.add('bye'),140);enter();setTimeout(()=>{if(view=='utama'){b.closest('.front')?.remove();document.querySelector('.dock').style.display='';refresh()}},820)}else setTimeout(()=>location.hash=b.dataset.go,260)}
document.addEventListener('pointerdown',e=>{const b=e.target.closest('.slide');if(b&&e.button==0){G={b,x:e.clientX,t:performance.now(),d:0,m:b.clientWidth-b.querySelector('b').offsetWidth-12};b.setPointerCapture(e.pointerId);b.classList.remove('nudge');b.classList.add('drag')}});
document.addEventListener('pointermove',e=>{if(G){G.d=Math.max(0,Math.min(G.m,e.clientX-G.x));G.b.style.setProperty('--x',G.d+'px');G.b.style.setProperty('--p',G.d/G.m)}});
const drop=e=>{if(!G)return;const{b,d,m,t}=G,v=d/(performance.now()-t);G=null;b.classList.remove('drag');if(e.type=='pointerup'&&(d>m*.5||d>50&&v>.55))return slid(b);if(e.type=='pointerup'&&d<6)return slid(b);b.style.setProperty('--x','0px');b.style.setProperty('--p',0)};
document.addEventListener('pointerdown',e=>{const a=e.target.closest('#app a[href^="#resepi-"]'),r=a&&find(a.getAttribute('href').slice(8));if(r){new Image().src=src(r.img)||Art.dish(r.art||CART[r.cat]||'nasi','w')}},{passive:true});
document.addEventListener('pointerup',drop);document.addEventListener('pointercancel',drop);
document.addEventListener('click',e=>{const b=e.target.closest('.slide');if(b&&e.detail==0)slid(b)});
document.addEventListener('animationend',e=>e.target.closest('.slide')?.classList.remove('nudge'));
document.addEventListener('input',e=>{const t=e.target;if(t.id=='pq'){K.q=t.value;$('pl').innerHTML=picks()}else if(t.id=='q'){U.q=t.value;(put1($('res'),results()),marks())}else if(t.id=='cm')U.comment=t.value;else if(t.id.startsWith('f-')){U.form[t.id.slice(2)]=t.value;U.dirty=1;snap()}});
document.addEventListener('change',async e=>{const t=e.target;
  if(t.id=='so'){U.max=t.value=='30'?30:0;U.sort=t.value=='30'?'baru':t.value;t.blur();(put1($('res'),results()),marks())}
  else if(t.dataset.p)tick(t);
  else if(t.dataset.k)U.tick[vid+t.dataset.k]=t.checked;
  else if(t.id=='pimg'&&t.files[0]){try{U.pb=await shrink(t.files[0],420,.82);const u=await toURL(U.pb),a=t.closest('label').querySelector('.av');a.innerHTML='';const i=new Image();i.src=u;i.alt='';a.append(i)}catch{toast('Foto tak dapat dibaca. Guna JPG atau PNG.')}}
  else if(t.id=='fimg'&&t.files[0]){try{const L=S.mode=='local'||S.loc;U.blob=await shrink(t.files[0],L?900:1500,L?.7:.84);U.prev=await toURL(U.blob);if($('fm')){const d=document.querySelector('.drop');d.querySelector('img,span')?.remove();const i=new Image();i.src=U.prev;i.alt='Foto resepi';d.prepend(i)}}catch{toast('Foto tak dapat dibaca. Guna JPG atau PNG.')}}});
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id=='hs'){U.q=$('hq').value;U.cat='';location.hash='cari'}else if(e.target.id=='fm')save();else if(e.target.id=='pfm')A.psave()});
addEventListener('keydown',e=>{if(e.key=='Escape'&&!document.querySelector('dialog[open]')&&view!='utama')goBack()});
$('sh').addEventListener('click',e=>{if(e.target==$('sh'))$('sh').close()});
$('pk').addEventListener('click',e=>{if(e.target==$('pk'))$('pk').close()});
$('no').onclick=()=>$('dlg').close();
$('yes').onclick=async()=>{$('dlg').close();const id=vid;try{await del(S.mine.some(m=>m.id==id)?'mine':'shared',id);U.tab='saya';jump('#simpanan');toast('Resepi dipadam')}catch(e){toast(why(e))}};
const tabTo=h=>{if(view=='utama')location.hash=h.slice(1);else if(h=='#utama'&&/^#?(utama)?$/.test(prev()))goBack();else jump(h)};
document.addEventListener('click',e=>{const a=e.target.closest('nav a[href^="#"]');if(!a||e.metaKey||e.ctrlKey)return;const h=a.getAttribute('href');
  if(h=='#cari'){if(view=='cari'){e.preventDefault();if(!landing())return A.land()}else{U.q='';U.cat='';U.max=0;U.all=0}}
  if(h==here()||h=='#'+view){e.preventDefault();return scrollTo({top:0,behavior:still.matches?'auto':'smooth'})}
  if(h=='#tambah'||view=='utama'||!/^(cari|bahan|kalendar|simpanan)$/.test(view))return;
  e.preventDefault();tabTo(h)});
addEventListener('hashchange',()=>{$('pk').close();$('sh').close();track();go();setTimeout(hint,700)});
document.addEventListener('click',e=>{const a=e.target.closest('#app a[href^="#resepi-"]');pos[location.hash||'#utama']=scrollY;hit=a?.classList.contains('today')?document.querySelector('.foto .spin,.foto img'):a?.querySelector('img')||null},true);
/* ===== Gerak isyarat jari =====
   Setiap gerak isyarat: start() sediakan, move(d) ikut jari, end(ok,d) selesaikan atau pulihkan. */
const TABS=['utama','cari','bahan','kalendar','simpanan'],SLOTI=[0,1,2,4,5];
let F=null,busy=false,tap=0,tapXY=[0,0];
const kids=()=>[...app.children];
const glide=(els,prop,to,ms=300)=>new Promise(r=>{els.forEach(e=>{e.style.transition=`${prop} ${ms}ms cubic-bezier(.22,1,.36,1)`;void e.offsetWidth;e.style[prop]=to});setTimeout(r,ms+20)});
const tidy=els=>els.forEach(e=>{e.style.transition=e.style.translate=''});
/* halaman lain dilukis di bawah/di sebelah semasa jari masih bergerak */
function under(hash,y,cls=''){const m=hash.slice(1).match(/^(resepi|ubah|masak|profil)-(.+)$/),v=m?m[1]:hash.slice(1);if(!V[v]||v=='ubah'||v=='tambah')return null;
  const u=document.createElement('div'),t=document.createElement('div');u.className='und '+cls+' pg-'+v;u.setAttribute('aria-hidden','true');t.style.height=app.offsetTop+'px';if(!$('note').hidden){const n=$('note').cloneNode(true);n.id='';t.append(n)}
  const top=prev()==hash?trail.pop():null;u.append(t);u.insertAdjacentHTML('beforeend',page(v,m?m[2]:''));if(top)trail.push(top);u.querySelector('.bar')?.classList.toggle('solid',(y||0)>Math.min(innerHeight*.46,430)-90);u.querySelector('.hdr')?.classList.toggle('up',(y||0)>6);const f=document.createElement('div');f.style.height='100vh';u.append(f);document.body.append(u);u.scrollTop=y||0;marks();return u}
const GES={
  back:{ok:d=>d>0,start(){const h=prev(),e=this.e=app.firstElementChild;this.u=under(h,pos[h]);const r=e.getBoundingClientRect();e.style.setProperty('--fb',r.bottom-innerHeight+'px');e.classList.add('dragp')},
    move(d){this.e.style.translate=Math.max(0,d)+'px'},far:.28,
    async end(ok){if(ok){await glide([this.e],'translate',innerWidth+30+'px',260);if((view=='tambah'||view=='ubah')&&U.dirty)toast('Draf disimpan. Buka semula borang untuk sambung.');instant=true;goBack()}
      else{await glide([this.e],'translate','0px');tidy([this.e]);this.e.classList.remove('dragp');this.u?.remove()}}},
  tab:{ok:()=>true,start(d){this.i=TABS.indexOf(view);this.k=d<0?1:-1;this.t=TABS[this.i+this.k];this.els=kids();if(this.t){this.u=under('#'+this.t,0,'up');this.u.style.translate=this.k*innerWidth+'px'}document.querySelector('.dock').classList.add('dr')},
    move(d){const w=innerWidth;if(!this.t||d*this.k>0)d=!this.t?d*.22:0;this.els.forEach(e=>e.style.translate=d+'px');if(this.t){this.u.style.translate=this.k*w+d+'px';const a=SLOTI[this.i],b=SLOTI[this.i+this.k];$('ind').style.translate=(a+(b-a)*Math.min(1,Math.abs(d)/w))*100+'%'}},far:.26,
    async end(ok){const D=document.querySelector('.dock');D.classList.remove('dr');if(ok&&this.t){$('ind').style.translate=SLOTI[this.i+this.k]*100+'%';glide(this.els,'translate',-this.k*innerWidth+'px',280);await glide([this.u],'translate','0px',280);instant=true;if(this.t=='bahan'){B.day='';B.only=false}tabTo('#'+this.t)}
      else{$('ind').style.translate=SLOTI[this.i]*100+'%';if(this.u)glide([this.u],'translate',this.k*innerWidth+'px');await glide(this.els,'translate','0px');tidy(this.els);this.u?.remove()}}},
  month:{ok:()=>true,start(){this.e=$('kgr')},move(d){this.e.style.translate=d*.7+'px'},far:.18,async end(ok,d){if(ok)A.km(d<0?1:-1);else{await glide([this.e],'translate','0px');tidy([this.e])}}},
  row:{ok:d=>d<0,start(){},move(d){this.e.style.translate=Math.min(0,d)+'px'},far:.34,async end(ok){if(ok){ev=this.e.querySelector('[data-a=kx]');A.kx(ev.dataset.v)}else{await glide([this.e],'translate','0px');tidy([this.e])}}},
  step:{ok:()=>true,start(){this.e=document.querySelector('.cook section')},move(d){if(d>0&&!U.step)d*=.22;this.e.style.translate=d+'px'},far:.2,async end(ok,d){if(ok&&(d<0||U.step))A.st(d<0?1:-1);else{await glide([this.e],'translate','0px');tidy([this.e])}}},
  exit:{y:1,ok:d=>d>0,start(){this.e=document.querySelector('.cook');const h='#resepi-'+vid;this.u=under(h,prev()==h?pos[h]:0,'lo');this.e.style.borderRadius='28px 28px 0 0'},move(d){this.e.style.translate='0 '+Math.max(0,d)+'px'},far:.2,
    async end(ok){if(ok){await glide([this.e],'translate','0 '+innerHeight+'px',280);instant=true;goBack()}else{await glide([this.e],'translate','0 0');tidy([this.e]);this.e.style.borderRadius='';this.u?.remove()}}},
  sheet:{y:1,ok:d=>d>0,start(){this.e=document.querySelector('dialog[open]')},move(d){this.e.style.translate='0 '+Math.max(0,d)+'px'},far:.14,async end(ok){if(ok){await glide([this.e],'translate','0 100%',240);this.e.close()}else await glide([this.e],'translate','0 0');tidy([this.e])}}
};
function choose(t,x){ /* gerak isyarat yang mungkin untuk tempat ini, ikut keutamaan */
  if($('pk').open||$('sh').open)return t.closest('.top2')?[['sheet']]:[];
  if($('dlg').open||innerWidth>=900||x<=22||t.closest('.front,.stk,.slide,input:not([type=checkbox]),textarea,select,.scroll,.srv,.rate,.dock'))return[];
  if(view=='masak')return t.closest('header,.prog')?[['exit']]:[['step']];
  if(view=='resepi'||view=='tambah'||view=='ubah'||view=='profil'||view=='premium')return[['back']];
  if(!TABS.includes(view))return[];
  const r=t.closest('.day .pr');return[...(t.closest('.kgr')?[['month']]:[]),...(r?[['row',r]]:[]),['tab']];
}
document.addEventListener('touchstart',e=>{if(busy||e.touches.length>1){if(F?.g)finish(false);F=null;return}const t=e.touches[0],c=choose(e.target,t.clientX);F=c.length?{c,x:t.clientX,y:t.clientY,d:0,h:[[e.timeStamp,0]]}:null},{passive:true});
document.addEventListener('touchmove',e=>{if(!F)return;const t=e.touches[0],dx=t.clientX-F.x,dy=t.clientY-F.y;
  if(!F.g){if(Math.max(Math.abs(dx),Math.abs(dy))<9)return;const hor=Math.abs(dx)>Math.abs(dy)*1.25,n=F.c.find(([k])=>{const g=GES[k];return g.y?!hor&&g.ok(dy):hor&&g.ok(dx)});if(!n){F=null;return}
    F.g=Object.create(GES[n[0]]);F.g.e=n[1];F.o=F.g.y?dy:dx;F.g.start(F.o);clearTimeout(et);app.classList.remove('enter')}
  F.d=(F.g.y?dy:dx)-F.o;F.h.push([e.timeStamp,F.d]);if(F.h.length>6)F.h.shift();F.g.move(F.d)},{passive:true});
async function finish(can){const f=F;F=null;const a=f.h[0],z=f.h[f.h.length-1],v=(z[1]-a[1])/Math.max(1,z[0]-a[0]),s=Math.sign(f.d),size=f.g.y?innerHeight:innerWidth;
  const ok=can&&f.g.ok(f.d)&&(Math.abs(f.d)>size*f.g.far&&v*s>-.25||Math.abs(f.d)>28&&v*s>.45);busy=true;try{await f.g.end(ok,f.d)}finally{busy=false}}
document.addEventListener('touchend',e=>{if(F?.g)return finish(true);F=null;
  /* tekan dua kali pada foto untuk simpan */
  const t=e.changedTouches[0];if(view=='resepi'&&e.target.closest('.pic')){if(e.timeStamp-tap<320&&Math.hypot(t.clientX-tapXY[0],t.clientY-tapXY[1])<40){tap=0;if(!isPro())return A.prem('simpanan');const b=document.createElement('div');b.className='big';b.innerHTML=ic('book');b.style.left=t.clientX+'px';b.style.top=t.clientY+'px';document.body.append(b);b.animate([{opacity:0,scale:.4},{opacity:1,scale:1.15,offset:.3},{opacity:1,scale:1,offset:.7},{opacity:0,scale:1.1}],{duration:800,easing:'ease-out'}).finished.then(()=>b.remove());ev=$('fav');isFav(vid)?toast('Sudah ada dalam Simpanan'):A.fav(vid)}else{tap=e.timeStamp;tapXY=[t.clientX,t.clientY]}}});
document.addEventListener('touchcancel',()=>{if(F?.g)finish(false);F=null});
/* petua ringkas, sekali sahaja untuk setiap jenis halaman */
function hint(){if(!matchMedia('(pointer:coarse)').matches||innerWidth>=900)return;const k=view=='resepi'?'r':view=='masak'?'m':view=='cari'||view=='bahan'?'t':'',H={r:'Leret ke kanan untuk kembali.'+(isPro()?' Tekan foto dua kali untuk simpan.':''),m:'Leret untuk tukar langkah. Tarik ke bawah untuk keluar.',t:'Leret kiri atau kanan untuk tukar halaman.'};if(!k||ls.get('h'+k,0))return;const v=view;setTimeout(()=>{if(view==v&&!ls.get('h'+k,0)){ls.set('h'+k,1);toast(H[k])}},1100)}
const snap=()=>window.claude?.hot?.snapshot?.(()=>({form:U.form,step:U.step,comment:U.comment}));
function start(d){document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=ic(e.dataset.i)+(e.dataset.l?`<small>${e.dataset.l}</small>`:''));if(d?.form)U.form=d.form;if(d?.comment)U.comment=d.comment;snap();lastHash=here();if(lastHash!='#utama')trail[0]=lastHash;render();enter();connect()}
if(window.claude?.hot?.ready)window.claude.hot.ready(start);else start(window.claude?.hot?.data??{});

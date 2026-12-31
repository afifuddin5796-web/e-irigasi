// Grafik curah hujan di halaman utama (data: hujan.json).
let HJ=null,HJT=null,HJM=null;

const HJU=['Purwosari','Purwodadi','Telebuk','Tutur'],HJW=['#d9632b','#d4a017','#9b7ed9','#2f7fd1'],HJB=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
async function grafikHujan(){
  const g=document.querySelector('#gf');if(!g)return;
  const el=document.createElement('section');el.id='hjg';g.previousElementSibling.before(el);
  if(!HJ){try{const r=await fetch('hujan.json');if(!r.ok)throw 0;HJ=await r.json()}catch(e){el.innerHTML='<h2>Curah hujan</h2><p class="note">Data curah hujan belum dapat dimuat.</p>';return}}
  hjGambar(el)}
const hjJml=a=>a.reduce((s,v)=>s+(v||0),0);
// grafik garis; nilai null memutus garis
function hjGaris(label,seri,W,aria){
  const H=230,ml=38,mr=10,mt=12,mb=24,n=label.length,mx=Math.max(1,...seri.flatMap(s=>s.v.filter(v=>v!=null))),st_=mx>1000?400:100,top=Math.ceil(mx/st_)*st_,
  x=i=>ml+6+i*(W-ml-mr-6)/(n-1||1),y=v=>mt+(H-mt-mb)*(1-v/top),lompat=Math.ceil(n/((W-ml)/24));
  let g='';
  for(let i=0;i<=4;i++){const v=top*i/4;g+=`<line x1="${ml}" x2="${W-mr}" y1="${y(v)}" y2="${y(v)}" stroke="#2a3b5c" stroke-width=".7"/><text x="${ml-7}" y="${y(v)+4}" text-anchor="end" font-size="11" fill="#93a6c4">${n1(v,0)}</text>`}
  label.forEach((l,i)=>{if((n-1-i)%lompat==0)g+=`<text x="${x(i)}" y="${H-6}" text-anchor="middle" font-size="11" fill="#93a6c4">${l}</text>`});
  seri.forEach(s=>{let d='',p=false;s.v.forEach((v,i)=>{if(v==null){p=false;return}d+=(p?'L':'M')+x(i)+' '+y(v);p=true});
    g+=`<path d="${d}" fill="none" stroke="${s.w}" stroke-width="2" stroke-linejoin="round"/>`;
    s.v.forEach((v,i)=>{if(v!=null)g+=`<circle cx="${x(i)}" cy="${y(v)}" r="2.5" fill="${s.w}"><title>${esc(s.nama)}, ${label[i]}: ${n1(v)} mm</title></circle>`})});
  return `<svg viewBox="0 0 ${W} ${H}" style="display:block;width:100%;height:auto" role="img" aria-label="${aria}">${g}</svg>`}
function hjGambar(el){
  const S=Object.values(HJ.st).map(s=>({nama:s.nama.replace(/ \(.*\)/,''),th:s.th})).sort((a,b)=>HJU.indexOf(a.nama)-HJU.indexOf(b.nama));
  const th=[...new Set(S.flatMap(s=>Object.keys(s.th)))].sort();
  if(!th.includes(HJT))HJT=th[th.length-1];
  S.forEach((s,i)=>{s.w=HJW[i%HJW.length];s.b=s.th[HJT]?s.th[HJT].map(hjJml):null});
  const ada=S.filter(s=>s.b),rata=HJB.map((b,m)=>hjJml(ada.map(s=>s.b[m]))/ada.length),
  W=Math.max(300,Math.min(900,el.clientWidth-28)),
  kartu='background:var(--s1);border:1px solid #22d3ee66;border-radius:14px;padding:14px 13px;margin-bottom:12px',
  leg='<div class="leg" style="margin:8px 0">'+S.map(s=>`<span><i style="background:${s.w}"></i>${esc(s.nama)}</span>`).join('')+'</div>',
  td='style="text-align:right;white-space:nowrap"',nm='style="position:sticky;left:0;background:var(--s1);white-space:nowrap"',
  baris=(nama,v,tebal,n=12)=>`<tr${tebal?' style="font-weight:800"':''}><td ${nm}>${esc(nama)}</td>${(v||Array(n).fill(null)).map(x=>`<td ${td}>${x==null?'–':n1(x)}</td>`).join('')}<td ${td}><b>${v?n1(hjJml(v)):'–'}</b></td></tr>`;
  // harian: bulan terpilih, awalnya bulan terakhir yang ada hujan
  if(HJM==null){HJM=11;while(HJM>0&&!ada.some(s=>s.th[HJT][HJM].some(v=>v>0)))HJM--}
  const nh=new Date(+HJT,HJM+1,0).getDate(),tgl=Array.from({length:nh},(_,i)=>i+1),
  hari=S.map(s=>({nama:s.nama,w:s.w,v:s.th[HJT]?s.th[HJT][HJM]:null})),
  rh=tgl.map((_,i)=>{const v=hari.map(s=>s.v&&s.v[i]).filter(x=>x!=null);return v.length?hjJml(v)/v.length:null}),
  pilih=(id,isi)=>`<select id="${id}" style="background:var(--bg);border:1px solid var(--ln);border-radius:8px;color:var(--tx);padding:7px 10px;font:inherit;margin-left:6px">${isi}</select>`,
  harian=`<div style="${kartu}"><b>Curah hujan harian (mm)</b><div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:8px;color:var(--mu);font-size:13px"><label>Bulan ${pilih('hjm',HJB.map((b,i)=>`<option value="${i}"${i===HJM?' selected':''}>${b}</option>`).join(''))}</label><label>Tahun ${pilih('hjt2',th.slice().reverse().map(y=>`<option${y===HJT?' selected':''}>${y}</option>`).join(''))}</label></div>`+leg+
   hjGaris(tgl,hari.filter(s=>s.v),W,'Curah hujan harian '+HJB[HJM]+' '+HJT)+
   '<div class="wrap" style="border:1px solid var(--ln);border-radius:10px;margin-top:10px"><table style="font-size:13px"><thead><tr><th '+nm+'>STASIUN</th>'+tgl.map(t=>`<th ${td}>${t}</th>`).join('')+`<th ${td}>TOTAL</th></tr></thead><tbody>`+
   hari.map(s=>baris(s.nama,s.v,false,nh)).join('')+baris('Rerata',rh,true,nh)+'</tbody></table></div></div>';
  el.innerHTML=`<h2>Data curah hujan</h2><div style="${kartu}"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>Curah hujan bulanan (mm)</b>`+
   '<label style="color:var(--mu);font-size:13px">Tahun <select id="hjt" style="background:var(--bg);border:1px solid var(--ln);border-radius:8px;color:var(--tx);padding:7px 10px;font:inherit;min-width:96px;margin-left:6px">'+th.slice().reverse().map(y=>`<option${y===HJT?' selected':''}>${y}</option>`).join('')+'</select></label></div>'+leg+
   hjGaris(HJB,ada.map(s=>({nama:s.nama,w:s.w,v:s.b})),W,'Curah hujan bulanan '+HJT)+
   '<div class="wrap" style="border:1px solid var(--ln);border-radius:10px;margin-top:10px"><table style="font-size:13px"><thead><tr><th '+nm+'>STASIUN</th>'+HJB.map(b=>`<th ${td}>${b.toUpperCase()}</th>`).join('')+`<th ${td}>TOTAL</th></tr></thead><tbody>`+
   S.map(s=>baris(s.nama,s.b)).join('')+baris('Rerata',rata,true)+'</tbody></table></div></div>'+harian+
   `<div style="${kartu}"><b>Total curah hujan tahunan (mm)</b>`+leg+
   hjGaris(th,S.map(s=>({nama:s.nama,w:s.w,v:th.map(y=>s.th[y]?hjJml(s.th[y].map(hjJml)):null)})),W,'Total curah hujan tahunan')+'</div>';
  const ganti=f=>e=>{f(e.target.value);const p=scrollY;hjGambar(el);scrollTo(0,p)};
  el.querySelector('#hjt').onchange=el.querySelector('#hjt2').onchange=ganti(v=>{HJT=v;HJM=null});
  el.querySelector('#hjm').onchange=ganti(v=>{HJM=+v})}

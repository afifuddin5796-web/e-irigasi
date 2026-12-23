// Grafik curah hujan di halaman utama (data: hujan.json).
let HJ=null,HJT=null;
const HJW=['#22d3ee','#fbbf24','#a3e635','#fb7185','#c4b5fd','#fb923c'],HJB=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
async function grafikHujan(){
  const g=document.querySelector('#gf');if(!g)return;
  const el=document.createElement('section');el.id='hjg';g.previousElementSibling.before(el);
  if(!HJ){try{const r=await fetch('hujan.json');if(!r.ok)throw 0;HJ=await r.json()}catch(e){el.innerHTML='<h2>Curah hujan</h2><p class="note">Data curah hujan belum dapat dimuat.</p>';return}}
  hjGambar(el)}
function hjGambar(el){
  const S=Object.values(HJ.st),th=[...new Set(S.flatMap(s=>Object.keys(s.th)))].sort();
  if(!th.includes(HJT))HJT=th[th.length-1];
  const D=S.map((s,i)=>({nama:s.nama,w:HJW[i%HJW.length],b:s.th[HJT]&&s.th[HJT].map(m=>m.reduce((a,v)=>a+(v||0),0))}));
  const ada=D.filter(d=>d.b),mx=Math.max(1,...ada.flatMap(d=>d.b)),top=Math.ceil(mx/200)*200;
  const bw=13,grp=bw*D.length+14,W=grp*12,H=260,mt=34,mb=24,ph=H-mt-mb,yy=v=>mt+ph*(1-v/top);
  let sb='',g='';
  for(let i=0;i<=4;i++){const v=top*i/4,y=yy(v);
    sb+=`<text x="36" y="${y+4}" text-anchor="end" font-size="11" fill="#93a6c4">${n1(v,0)}</text>`;
    g+=`<line x1="0" x2="${W}" y1="${y}" y2="${y}" stroke="#2a3b5c"/>`}
  sb+='<text x="36" y="14" text-anchor="end" font-size="11" fill="#93a6c4">mm</text>';
  HJB.forEach((b,m)=>{const x0=m*grp+7;
    D.forEach((d,i)=>{if(!d.b)return;const v=d.b[m],x=x0+i*bw,y=yy(v);
      g+=`<rect x="${x+1}" y="${y}" width="${bw-2}" height="${mt+ph-y}" rx="2" fill="${d.w}"><title>${esc(d.nama)}, ${b} ${HJT}: ${n1(v)} mm</title></rect>`;
      g+=`<text transform="translate(${x+bw/2+3.5},${y-3}) rotate(-90)" font-size="10" fill="#eaf1fb">${Math.round(v)}</text>`});
    g+=`<text x="${x0+bw*D.length/2}" y="${H-7}" text-anchor="middle" font-size="12" fill="#93a6c4">${b}</text>`});
  el.innerHTML='<h2>Curah hujan per bulan</h2>'+
   '<div class="tabs" id="hjt" style="overflow-x:auto;margin:0 0 10px">'+th.map(y=>`<button type="button" data-y="${y}" aria-selected="${y===HJT}" style="flex:0 0 auto;padding:8px 14px">${y}</button>`).join('')+'</div>'+
   '<div class="leg">'+D.map(d=>`<span><i style="background:${d.w}"></i>${esc(d.nama)}: <b style="color:var(--tx)">${d.b?n1(d.b.reduce((a,v)=>a+v,0),0)+' mm':'tidak ada data'}</b></span>`).join('')+'</div>'+
   `<div style="display:flex;background:var(--s1);border:1px solid var(--ln);border-radius:12px;padding:8px 4px"><svg width="40" height="${H}" style="flex:0 0 40px" aria-hidden="true">${sb}</svg><div id="hjs" style="overflow-x:auto;flex:1"><svg viewBox="0 0 ${W} ${H}" style="display:block;width:100%;min-width:${W}px;height:${H}px" preserveAspectRatio="xMinYMid meet" role="img" aria-label="Curah hujan bulanan ${HJT} per stasiun">${g}</svg></div></div>`+
   '<p class="note">Geser grafik ke samping untuk melihat semua bulan. Angka di atas batang dalam mm. Data tahun berjalan bisa belum lengkap.</p>';
  const t=el.querySelector('#hjt'),a=t.querySelector('[aria-selected=true]');
  t.scrollLeft=a.offsetLeft-t.offsetLeft-t.clientWidth/2+a.offsetWidth/2;
  t.querySelectorAll('button').forEach(b=>b.onclick=()=>{HJT=b.dataset.y;hjGambar(el)})}

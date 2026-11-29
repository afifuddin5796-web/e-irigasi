"""Membuat skema gabungan UPT dari satu berkas DXF besar (peta per juru dan peta seluruh UPT).
Pemakaian: python tools/bangun_gabungan.py "data_sumber/SKEMA_GABUNGAN_....dxf" [folder_keluaran=skema/gabungan]
Hasil: index.json dan satu berkas JSON per lembar, dibaca langsung oleh aplikasi."""
import os,re,sys,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import dxf_reader as dxf2, skema_extract as se
src=sys.argv[1]; out=sys.argv[2] if len(sys.argv)>2 else 'skema/gabungan'
B=dxf2.parse(src); prims=se.flatten(B,B.get('*ENTITIES',[]))
R=set()
for k,l,v in prims:
    if k=='L' and len(v)==5 and abs(v[0][0]-v[4][0])<.01 and abs(v[0][1]-v[4][1])<.01:
        xs=[p[0] for p in v]; ys=[p[1] for p in v]
        R.add((round(min(xs)),round(min(ys)),round(max(xs)),round(max(ys))))
os.makedirs(out,exist_ok=True)
def tulis(k,sh):
    json.dump(sh,open(os.path.join(out,k+'.json'),'w'),ensure_ascii=False,separators=(',',':')); return os.path.getsize(os.path.join(out,k+'.json'))
idx=dict(upt=[],juru={}); tot=0
# 1) peta besar seluruh UPT: persegi sekitar 4800 x 3300 yang memuat judul PETA atau PLOTING
JUD=[('PETA SKEMA DAERAH IRIGASI','upt-daerah-irigasi','Peta skema daerah irigasi'),('PETA SKEMA KONSTRUKSI','upt-konstruksi','Peta skema konstruksi'),('PETA SKEMA SOSIOHIDRO','upt-sosiohidro','Peta skema sosiohidro'),('PLOTING TENAGA PEKARYA','upt-pekarya','Ploting tenaga pekarya'),('PLOTING TENAGA POB DAN PPA','upt-pob-ppa','Ploting tenaga POB dan PPA')]
T=[(v[0],v[1],v[2],re.sub(r'\s+',' ',v[4]).upper()) for k,l,v in prims if k=='T']
big=[r for r in R if 4000<r[2]-r[0]<6000 and 2800<r[3]-r[1]<3800]
for kunci,k,judul in JUD:
    fr=[r for r in big if any(r[0]<=t[0]<=r[2] and r[1]<=t[1]<=r[3] and t[2]>=60 and kunci in t[3] for t in T)]
    if not fr: print('lembar tidak ditemukan:',judul); continue
    r=fr[0]; sh=se.sheet(prims,r,r,0); sh['judul']=judul; n=tulis(k,sh); tot+=n
    idx['upt'].append(dict(k=k,judul=judul,w=sh['w'],h=sh['h'])); print(f'{judul}: {len(sh["T"])} teks, {n//1024} KB')
# 2) peta per juru: sel persegi sekitar 1545 x 1150 pada tabel tiga kolom (PSK, PSE, SOSIOHIDRO)
cells=sorted([r for r in R if 1500<r[2]-r[0]<1560 and 1100<r[3]-r[1]<1250],key=lambda r:(r[1],r[0]))
rows={}
for r in cells: rows.setdefault(round(r[1]/1000),[]).append(r)
rowfr=sorted([r for r in R if 5900<r[2]-r[0]<6100 and 2100<r[3]-r[1]<2250],key=lambda r:r[1])
KOL=['PSK','PSE','Sosiohidro']
for i,fr in enumerate(rowfr):
    cs=sorted([c for c in cells if fr[1]<=c[1] and c[3]<=fr[3]],key=lambda c:c[0])
    nm=[t[3] for t in T if t[2]>=70 and fr[1]<=t[1]<=fr[3] and 'JURU' in t[3]]
    if len(cs)!=3 or not nm: print('baris dilewati:',fr,len(cs),nm); continue
    juru=re.sub(r'\s*\d{4}$','',nm[0].replace('JURU','').strip()).title()
    lst=[]
    for c,kol in zip(cs,KOL):
        k=f'juru-{juru.lower()}-{kol.lower()}'; sh=se.sheet(prims,c,c,0); sh['judul']=f'{kol} · Juru {juru}'; n=tulis(k,sh); tot+=n
        lst.append(dict(k=k,judul=kol,w=sh['w'],h=sh['h']))
    idx['juru'][juru]=lst; print(f'Juru {juru}: 3 lembar')
json.dump(idx,open(os.path.join(out,'index.json'),'w'),ensure_ascii=False,indent=1)
print('total',round(tot/1e6,1),'MB |',len(idx['upt']),'peta UPT |',len(idx['juru']),'juru')

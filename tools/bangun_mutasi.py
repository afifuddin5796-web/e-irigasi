"""Membaca Excel 'Daftar Mutasi Baku Sawah' (Formulir B3) menjadi mutasi.json.
Pemakaian: python tools/bangun_mutasi.py "data_sumber/MUTASI_BAKU_SAWAH....xlsx" [mutasi.json]
Isi: total UPT, per kecamatan, per desa, dan per daerah irigasi (baku tahun awal, perluasan, penyusutan, usulan tahun berikut)."""
import re,sys,json
from openpyxl import load_workbook
def num(x):
    try: return float(x)
    except: return 0.0
def baca(path):
    wb=load_workbook(path,data_only=True,read_only=True)
    nm=[s for s in wb.sheetnames if re.search(r'UPT',s,re.I)][-1]; rows=list(wb[nm].iter_rows(values_only=True))
    thn=None
    for r in rows[:8]:
        for c in r:
            m=isinstance(c,str) and re.search(r'TAHUN\s+(\d{4})\s+KE\s+TAHUN\s+(\d{4})',c,re.I)
            if m: thn=(int(m.group(1)),int(m.group(2)))
    def vals(r):
        g=lambda a,b:[num(r[i]) for i in range(a,b)]
        return dict(t26=g(5,8),tb=g(9,12),kr=g(12,15),t27=g(15,18))
    det=[];DI={};DS={};KC={};tot=None;pend=[]
    for r in rows[11:]:
        if len(r)<19: continue
        c2=str(r[2] or '').strip(); c1=str(r[1] or '').strip()
        if 'JUMLAH TOTAL' in c1.upper() or 'JUMLAH TOTAL' in c2.upper():
            tot=vals(r); continue
        if c2.lower().startswith('jumlah'):
            desa=str(r[3] or '').strip(); kec=str(r[4] or '').strip()
            for d in pend:
                v=d['v']; a=DI.setdefault(d['di'],{'n':d['di'],'t26':[0]*3,'tb':[0]*3,'kr':[0]*3,'t27':[0]*3,'desa':{}})
                for k in('t26','tb','kr','t27'): a[k]=[x+y for x,y in zip(a[k],v[k])]
                dd=a['desa'].setdefault(desa,{'kec':kec,'t26':0,'t27':0}); dd['t26']+=sum(v['t26']); dd['t27']+=sum(v['t27'])
                s=DS.setdefault((desa,kec),{'t26':0,'tb':0,'kr':0,'t27':0}); s['t26']+=sum(v['t26']); s['tb']+=sum(v['tb']); s['kr']+=sum(v['kr']); s['t27']+=sum(v['t27'])
                q=KC.setdefault(kec,{'t26':[0]*3,'tb':[0]*3,'kr':[0]*3,'t27':[0]*3})
                for k in('t26','tb','kr','t27'): q[k]=[x+y for x,y in zip(q[k],v[k])]
            pend=[]; continue
        if c1 and c2 and not c1.isdigit() and not c1.lower().startswith(('daerah','jumlah')):
            v=vals(r)
            if any(sum(v[k]) for k in v): pend.append(dict(di=c1,v=v))
    S=lambda l:dict(teknis=l[0],semi=l[1],sederhana=l[2],total=sum(l))
    cmp=lambda v:dict(t26=S(v['t26']),tambah=S(v['tb']),kurang=S(v['kr']),t27=S(v['t27']))
    di=[]
    for a in sorted(DI.values(),key=lambda a:a['n']):
        o=cmp(a); o['nama']=a['n']; o['desa']=[dict(desa=k,kec=v['kec'],t26=round(v['t26'],1),t27=round(v['t27'],1)) for k,v in sorted(a['desa'].items(),key=lambda kv:-kv[1]['t27'])]; di.append(o)
    kec=[dict(nama=k,**cmp(v)) for k,v in sorted(KC.items())]
    desa=[dict(desa=k[0],kec=k[1],t26=round(v['t26'],1),tambah=round(v['tb'],1),kurang=round(v['kr'],1),t27=round(v['t27'],1)) for k,v in sorted(DS.items())]
    total=cmp(tot) if tot else None
    return dict(tahun_awal=thn[0] if thn else None,tahun_usulan=thn[1] if thn else None,total=total,kec=kec,desa=desa,di=di)
if __name__=='__main__':
    m=baca(sys.argv[1]); out=sys.argv[2] if len(sys.argv)>2 else 'mutasi.json'
    json.dump(m,open(out,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
    T=m['total']; print('tahun',m['tahun_awal'],'->',m['tahun_usulan'],'| DI',len(m['di']),'| kecamatan',len(m['kec']),'| desa',len(m['desa']))
    if T: print('total Excel: 2026',T['t26']['total'],'| perluasan',T['tambah']['total'],'| penyusutan',T['kurang']['total'],'| usulan',T['t27']['total'])
    s=lambda k:sum(d[k]['total'] for d in m['di']); print('jumlah dari baris rinci: 2026',s('t26'),'| perluasan',s('tambah'),'| penyusutan',s('kurang'),'| usulan',s('t27'))
    print('per kecamatan:',[(k['nama'],k['t26']['total'],k['t27']['total']) for k in m['kec']])

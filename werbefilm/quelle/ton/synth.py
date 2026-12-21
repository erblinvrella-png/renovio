"""Kleines Tonstudio: Sampler über echte Einzelaufnahmen (CC0), Saitenmodell, Räume, Busse. Alles 48 kHz, Stereo float32."""
import json, os, re, numpy as np, soxr
from scipy.signal import lfilter, butter, sosfilt, oaconvolve
SR=48000; ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); F=ROOT+'/ton/klaenge'
IDX={r['id']:r for r in json.load(open(ROOT+'/ton/klaenge.json'))}; SEG={}
rng=np.random.default_rng(20)
KB1,KA1=[1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585]; KB2,KA2=[1.,-2.,1.],[1,-1.99004745483398,.99007225036621]
kw=lambda y: lfilter(KB2,KA2,lfilter(KB1,KA1,y))
db=lambda x: 10**(x/20)
def rms_k(y): return float(np.sqrt(np.mean(kw(y)**2))+1e-9)
DYN={'ppp':0,'pp':1,'p':2,'mp':3,'mf':4,'f':5,'ff':6,'fff':7,'loud':6,'medium':4}
def vel_layer(t):
    m=re.search(r'_v(\d)',t);
    if m: return float(m.group(1))*2
    m=re.search(r'_(ppp|pp|p|mp|mf|f|ff|fff|loud|medium)(?:_|\.)',t); return float(DYN[m.group(1)]) if m else 4.
class Buses:
    def __init__(s,dur): s.n=int(dur*SR); s.b={}
    def add(s,name,y,t,gain=1.,pan=0.):
        if y.ndim==1:
            a=(pan+1)*np.pi/4; y=np.stack([y*np.cos(a),y*np.sin(a)])*1.4142*.8
        b=s.b.setdefault(name,np.zeros((2,s.n),np.float32)); i=int(round(t*SR)); j=0
        if i<0: j=-i; i=0
        k=min(y.shape[1]-j,s.n-i)
        if k>0: b[:,i:i+k]+=(y[:,j:j+k]*gain).astype(np.float32)
    def get(s,name): return s.b.setdefault(name,np.zeros((2,s.n),np.float32))
_raw={}; _res={}
def raw(i):
    if i not in _raw:
        y=np.load(f'{F}/cache/{i}.npy').astype(np.float32); e=np.sqrt(np.convolve(y[:int(.4*SR)]**2,np.ones(96)/96,'same')); m=e.max(); on=int(np.argmax(e>m*.32)); _raw[i]=(y,on)
    return _raw[i]
def shift(i,semi):
    k=(i,round(semi*50))
    if k not in _res: y,on=raw(i); r=2**(semi/12); _res[k]=(soxr.resample(y,SR*r,SR,quality='HQ').astype(np.float32) if abs(semi)>.004 else y, int(on/r))
    return _res[k]
SETS={}; WEG=set(json.load(open(ROOT+'/ton/weg.json'))) if os.path.exists(ROOT+'/ton/weg.json') else set(); KORR=json.load(open(ROOT+'/ton/korr.json')) if os.path.exists(ROOT+'/ton/korr.json') else {}
for r in IDX.values():
    if r['id'] in WEG: continue
    if 'pit' in r: r['pit']=KORR.get(r['id'],r['pit']); SETS.setdefault(r['inst'],[]).append(dict(id=r['id'],p=r['pit'],v=vel_layer(r['title']),t=r['title']))
SETS['BassN']=[s for s in SETS['Bass'] if '_Normal_' in s['t']]; SETS['BassF']=[s for s in SETS['Bass'] if '_Finger_' in s['t']]; SETS['BassB']=[s for s in SETS['Bass'] if '_Bartok_' in s['t']]
SETS['TimpHit']=[s for s in SETS['Timpani'] if '_Hit_' in s['t']]; SETS['TimpRoll']=[s for s in SETS['Timpani'] if '_Roll_' in s['t']]
_rr={}; _lev={}
def pick(inst,m,vel):
    S=SETS[inst]; d=np.array([abs(s['p']-m) for s in S]); near=d.min(); C=[s for s,x in zip(S,d) if x<=near+.6]; vs=sorted({s['v'] for s in C}); want=vs[min(len(vs)-1,int(vel*len(vs)))]; C=[s for s in C if s['v']==want]; k=(inst,round(m),want); _rr[k]=_rr.get(k,-1)+1; return C[_rr[k]%len(C)]
def level(i,y,on,span=.22):
    k=(i,len(y))
    if k not in _lev: _lev[k]=rms_k(y[on:on+int(span*SR)])
    return _lev[k]
SUST={'Cello Section - vibrato sustain','Viola Section - vibrato sustain','Solo Violin - vibrato sustain','F Horn - sustain','F Horn - muted sustain','Cello Section - tremolo','Viola Section - tremolo','Violin Section - tremolo','Solo Violin - tremolo','TimpRoll'}
def note(B,bus,inst,t,m,vel=.7,dur=None,pan=0.,rel=.09,gain=0.,cents=0.,att=None,hum=.004,cut=None,offs=0.):
    """gain in dB, vel 0..1; Lautheit jedes Tons wird auf denselben Bezug gebracht, damit Instrumente vergleichbar sind"""
    s=pick(inst,m,vel); y,on=shift(s['id'],m+cents/100-s['p']); sus=inst in SUST; lv=level(s['id'],y,on,.9 if sus else .22); a=max(0,on-int(.012*SR)) if not sus else int(offs*SR); y=y[a:].copy(); lead=(on-a)/SR if not sus else 0.
    if dur is not None:
        n=int((dur+lead)*SR); r=int(rel*SR); y=y[:n+r]; k=len(y)-r
        if len(y)>r: y[-r:]*=np.cos(np.linspace(0,np.pi/2,r))**2
    n=min(int(.0015*SR),len(y)); y[:n]*=np.linspace(0,1,n)
    if att: n=min(int(att*SR),len(y)); y[:n]*=np.sin(np.linspace(0,np.pi/2,n))**2
    if cut: y=lp(y,cut)
    g=.1/lv*db(gain-24*(1-vel)); B.add(bus,y,t-lead+(rng.normal(0,hum) if hum else 0),g*(1+(rng.normal(0,.04) if hum else 0)),pan)
def lp(y,f,o=2): return sosfilt(butter(o,min(f,23000)/(SR/2),output='sos'),y).astype(np.float32)
def hp(y,f,o=2): return sosfilt(butter(o,f/(SR/2),'high',output='sos'),y).astype(np.float32)
def bp(y,a,b,o=2): return sosfilt(butter(o,[a/(SR/2),b/(SR/2)],'band',output='sos'),y).astype(np.float32)
def env(y,fi=.002,fo=.03):
    y=y.copy(); a,b=max(1,int(fi*SR)),max(1,int(fo*SR)); a=min(a,len(y)); b=min(b,len(y)); y[:a]*=np.linspace(0,1,a); y[-b:]*=np.linspace(1,0,b)**1.5; return y
def cut(i,a=0.,d=None,fi=.002,fo=.03,semi=0.,h=None,l=None,rev=False,norm=True):
    """Ausschnitt einer Geräuschaufnahme, auf gleiche Lautheit gebracht"""
    y=raw(i)[0]; y=y[int(a*SR):] if d is None else y[int(a*SR):int((a+d)*SR)];
    if semi: y=soxr.resample(y,SR*2**(semi/12),SR,quality='HQ').astype(np.float32)
    if h: y=hp(y,h)
    if l: y=lp(y,l)
    if rev: y=y[::-1]
    y=env(y,fi,fo)
    if norm:
        w=int(.05*SR); e=kw(y)**2; m=np.sqrt(np.convolve(e,np.ones(w)/w,'same').max()+1e-12) if len(y)>w else np.sqrt(e.mean()+1e-12); y=y/m*.1
    return y
def fit(i,a,d0,d,**k):
    """Strich der Länge d0 auf die Länge d dehnen/stauchen (ohne Tonhöhenbindung: Geräusch darf mitwandern, höchstens +-5 Halbtöne)"""
    semi=float(np.clip(12*np.log2(d0/d),-5,5)); need=d*2**(semi/12); return cut(i,a,min(need,d0+.05),semi=semi,**k)
def noise(d,seed=0,beta=0.):
    n=int(d*SR); r=np.random.default_rng(seed); X=np.fft.rfft(r.standard_normal(n)); f=np.fft.rfftfreq(n,1/SR); f[0]=1; X*=(f/1000)**(-beta/2); y=np.fft.irfft(X,n); return (y/np.sqrt((y**2).mean())).astype(np.float32)
def saite(m,d,t60=2.6,pos=.21,B=.00012,gl=90,gt=.045,damp=.55,seed=0,nmax=60):
    """Gezupfte, straff gespannte Schnur: Teiltöne mit Steifigkeit, Zupfstelle, hoher Anfangsspannung (Ton sinkt in gt s um gl Cent)"""
    n=int(d*SR); t=np.arange(n)/SR; f0=440*2**((m-69)/12); r=np.random.default_rng(seed); dev=gl/1200*np.exp(-t/gt); ph=2*np.pi*np.cumsum(2**dev)/SR; y=np.zeros(n)
    for k in range(1,nmax):
        f=k*f0*np.sqrt(1+B*k*k)
        if f>15000: break
        a=np.sin(k*np.pi*pos)/k**.92; y+=a*np.exp(-t*6.9/(t60/(1+damp*(k-1)*.35)))*np.sin(ph*f+r.uniform(0,.6))
    return (y/np.abs(y).max()).astype(np.float32)
def raum(rt,n,vor=.012,hell=.45,seed=1,frueh=14,fd=.055,fg=.55):
    """Künstlicher Raum: frühe Rückwürfe + dichter Nachhall, Höhen klingen schneller ab"""
    N=int(n*SR); r=np.random.default_rng(seed); t=np.arange(N)/SR; out=[]
    for c in range(2):
        x=r.standard_normal(N).astype(np.float32); y=np.zeros(N)
        for (a,b,q) in ((60,250,1.12),(250,1200,1.0),(1200,4500,.80),(4500,14000,hell)): y+=bp(x,a,b,1)*np.exp(-6.9*t/(rt*q))
        y*=1-np.exp(-t/.018); y/=np.sqrt((y**2).sum()); e=np.zeros(N)
        for i in range(frueh): k=int((.004+fd*(i+r.uniform(0,1))/frueh)*SR); e[k]+=r.choice([-1,1])*np.exp(-i/6)
        e=lp(e,6500,1); e/=np.sqrt((e**2).sum()); z=np.zeros(N); v=int(vor*SR); z[v:]=(y*(1-fg)+e*fg)[:N-v]; out.append(z/np.sqrt((z**2).sum()))
    return np.stack(out).astype(np.float32)
def hall(x,ir): return np.stack([oaconvolve(x[c],ir[c])[:x.shape[1]] for c in (0,1)]).astype(np.float32)
def leiern(x,d):
    """Zeitachse verbiegen: y(t)=x(t+d(t)) – die Musik wird schief wie die Linie"""
    n=x.shape[1]; q=np.arange(n)+d*SR; i=np.clip(np.floor(q).astype(np.int64),1,n-3); f=(q-i).astype(np.float32); out=np.empty_like(x)
    for c in range(2):
        a,b,g,h=x[c][i-1],x[c][i],x[c][i+1],x[c][i+2]; out[c]=b+.5*f*(g-a+f*(2*a-5*b+4*g-h+f*(3*(b-g)+h-a)))
    return out

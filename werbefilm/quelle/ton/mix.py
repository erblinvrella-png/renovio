"""Mischung: Klangformung je Spur, zwei Räume, Absenken unter der Stimme, Summe auf Sendepegel."""
import json, sys, numpy as np, soundfile as sf, pyloudnorm as pyln
from concurrent.futures import ThreadPoolExecutor
from pedalboard import Pedalboard, Compressor, HighpassFilter, LowpassFilter, PeakFilter, LowShelfFilter, HighShelfFilter, Limiter, Gain
from scipy.signal import resample_poly
from synth import *
S=ROOT+'/ton/'; N=json.load(open(S+'stems/liste.json')); TM=json.load(open(ROOT+'/film/timing.json')); L=int(TM['dur']*SR)
hpf,lpf,pk,ls,hs,co=lambda f:HighpassFilter(f),lambda f:LowpassFilter(f),lambda f,g,q=.8:PeakFilter(f,g,q),lambda f,g:LowShelfFilter(f,g),lambda f,g:HighShelfFilter(f,g),lambda th,r,a,re:Compressor(th,r,a,re)
# Pegel, Klangformung, Anteil Saal, Anteil Zimmer
SP={'bass':(4,[hpf(38),pk(240,-2.5),pk(800,2),co(-26,3,12,120)],.05,.03),'kick':(6,[hpf(36),lpf(6000)],.04,.08),'perc':(13,[hpf(200),pk(3000,1.5)],.12,.22),'sand':(15,[hpf(2200)],.05,.12),
 'mar':(4,[hpf(140),pk(420,-1.5),hs(5000,2)],.22,.05),'pizz':(2,[hpf(110),pk(300,-1.5),pk(2800,2),co(-20,2.2,6,90)],.24,.05),'spic':(1,[hpf(120)],.28,0),'harp':(1,[hpf(75),hs(5000,2)],.32,0),'bell':(2,[hpf(500),pk(3000,-2)],.38,0),
 'str':(-4.5,[hpf(70),pk(320,-2),hs(7000,2.5)],.34,0),'horn':(-2,[hpf(80)],.40,0),'brass':(0,[hpf(80)],.40,0),'timp':(1,[hpf(38)],.30,0),'wood':(2,[hpf(110),pk(1400,1)],.22,.05),
 'hit':(0,[hpf(36),co(-14,2.5,4,80)],.20,.12),'saite':(4,[hpf(50)],.30,.05),'sub':(0,[hpf(30),lpf(400)],0,0),'dust':(2,[hpf(900)],.15,.2),'fol':(5.5,[hpf(100)],.05,.30),'ui':(5,[hpf(200)],.10,.14),'amb':(0,[],0,0)}
FX={'fol','ui','dust','amb'}
def one(n):
    g,ch,h,z=SP[n]; x=np.load(f'{S}stems/{n}.npy')*db(g); x=Pedalboard(ch)(x,SR,reset=True) if ch else x
    if n=='hit': x=np.tanh(x*2.2)/1.25           # Sättigung: dichter Schlag ohne höhere Spitze
    return n,x.astype(np.float32),h,z
def env_vo(v,att=.05,rel=.32,vor=.09):
    h=480; e=np.sqrt(np.maximum(0,np.convolve(kw(v)**2,np.ones(1920)/1920,'same')[::h])); on=(20*np.log10(e+1e-9)>-44).astype(float); y=np.zeros_like(on); a,r=np.exp(-h/SR/att),np.exp(-h/SR/rel); k=0.
    for i,x in enumerate(on): c=a if x>k else r; k=c*k+(1-c)*x; y[i]=k
    s=int(vor*SR/h); y=np.concatenate([y[s:],np.zeros(s)]); return np.interp(np.arange(len(v)),np.arange(len(y))*h,y).astype(np.float32)
def stimme():
    v,_=sf.read(S+'stimme.flac',dtype='float32'); v=v[:L] if len(v)>=L else np.pad(v,(0,L-len(v)))
    # Sätze untereinander angleichen (gewichtete Lautheit der gesprochenen Teile, höchstens 3 dB)
    q={}; k=kw(v)
    for i,o in TM['vo'].items(): z=k[int(o['t']*SR):int((o['t']+o['d'])*SR)]; w=np.convolve(z**2,np.ones(2400)/2400,'same')[::480]; q[i]=10*np.log10(np.mean(w[w>w.max()*.03]))
    m=np.median(list(q.values())); pt=[(0,0.)]; 
    for i,o in TM['vo'].items(): g=float(np.clip(.85*(m-q[i]),-3,3)); pt+=[(o['t']-.06,g),(o['t']+o['d']+.06,g)]
    v=(v*db(np.interp(np.arange(L)/SR,[x[0] for x in pt],[x[1] for x in pt]))).astype(np.float32); stimme.q={i:round(float(m-x),1) for i,x in q.items()}
    b=Pedalboard([hpf(66),pk(150,1.3,.8),pk(420,-1.2,1.),pk(3300,1.6,.8),hs(10000,1.2),co(-23,2.2,8,120)])(v,SR,reset=True)
    # Zischlaute zähmen
    s=bp(b,5200,11000); e=np.sqrt(np.convolve(s**2,np.ones(480)/480,'same')); t=np.percentile(e[e>1e-4],88); g=np.minimum(1,(t/(e+1e-9)))**.6; g=np.convolve(g,np.ones(240)/240,'same'); y=(b-s*(1-g)).astype(np.float32); a=np.abs(y)>.004; r=np.sqrt((y[a]**2).mean()); return grenze(np.stack([y,y]),20*np.log10(r)+12.5,.002,.06)[0][0]
def misch(vo_an=True,duck=True,raus=None):
    with ThreadPoolExecutor(2) as ex: R=list(ex.map(one,N))
    saal,zi=raum(1.75,2.6,.022,.42,seed=11),raum(.42,.7,.004,.55,seed=12,frueh=18,fd=.022,fg=.6); n=R[0][1].shape[1]; mus=np.zeros((2,n),np.float32); fxs=np.zeros((2,n),np.float32); sh=np.zeros((2,n),np.float32); sz=np.zeros((2,n),np.float32); shf=np.zeros((2,n),np.float32); acc=np.zeros((2,n),np.float32)
    for k,x,h,z in R:
        if k=='hit': acc+=x; sh+=x*h; sz+=x*z
        elif k in FX: fxs+=x; shf+=x*h; sz+=x*z
        else: mus+=x; sh+=x*h; sz+=x*z
    H=hall(np.stack([hp(sh[0],160),hp(sh[1],160)]),saal); H=np.stack([lp(c,7500,1) for c in H]); mus+=H*.95; fxs+=hall(sz,zi)*.8+hall(shf,saal)*.8; mus,fxs,acc=mus[:,:L],fxs[:,:L],acc[:,:L]*db(3.5)
    v=stimme(); lv=pyln.Meter(SR).integrated_loudness(v.astype(float)); v*=db(-17.0-lv); e=env_vo(v)
    t=np.arange(L)/SR; P=lambda pts: db(np.interp(t,[p[0] for p in pts],[p[1] for p in pts])).astype(np.float32)
    mus*=P([(0,1),(.9,2),(1.6,10),(3.0,11),(4.72,12),(4.78,3),(5.1,3),(5.6,1),(6.2,3),(8.3,2.5),(11.8,2.5),(12.4,4),(14.8,4),(15.35,5),(16.0,8.5),(16.47,12),(16.6,8),(19.1,9),(19.18,3),(19.6,2),(20.8,0),(21.6,1.5),(23.9,1.5),(24.0,3.8),(26.45,4.2),(26.9,4),(38.2,4),(38.38,5),(39.0,4.5),(39.4,3.2),(46.2,3.5),(46.8,4),(49.1,3),(49.18,3.5),(49.6,2.5),(50.2,1.5),(50.6,3.5),(55.8,3),(57.5,3.5),(57.6,4),(58.95,4.4),(59.05,6),(59.3,5),(59.5,-1.5),(60.05,-1.5),(60.2,1.2),(61.0,1),(61.3,.5),(62.4,1),(62.6,3),(67.2,3)])
    fxs*=P([(0,-1),(.9,-1),(1.3,6),(4.7,8),(4.8,3),(5.5,3),(5.9,8),(7.6,7),(8.2,9),(8.7,7),(9.3,5),(10.5,6),(11.9,6),(12.5,9),(14.8,8),(15.1,4),(15.4,5),(16.47,8),(16.55,6),(16.7,5),(19.1,6),(19.22,2.5),(23.9,3),(24.0,6.5),(26.0,6.5),(26.4,8),(28.2,8),(28.5,9),(31.2,9),(31.7,12),(32.9,11),(33.9,11),(34.9,8),(36.5,5.5),(38.3,5),(38.5,5.5),(39.2,7),(41.3,8),(43.0,6),(43.3,5),(45,7),(46.4,12),(47.5,11),(48.8,12),(49.15,8),(49.22,2),(49.32,3),(49.5,5),(50.8,11),(52.6,10),(54.6,9),(57.0,7),(57.5,6),(57.6,4),(60.2,4),(60.45,1),(60.9,-1),(61.3,-1),(62.5,7),(63.6,7),(64.5,3),(67.2,3)])
    # Musikbus: leicht verdichten
    mus=Pedalboard([co(-20,1.8,25,180),hs(9000,1.0)])(mus,SR,reset=True)
    if duck:
        lo,hi=np.stack([lp(c,260,2) for c in mus]),np.stack([hp(c,5200,2) for c in mus]); mi=mus-lo-hi; mus=lo*db(-4.0*e)+mi*db(-7.5*e)+hi*db(-4.0*e); fxs=fxs*db(-3.0*e)
    mus=mus+acc*np.interp(t,[0,49,49.1,50,50.2,67.2],[1,1,1.35,1.35,1,1]).astype(np.float32)          # Schläge werden nie abgesenkt
    vr=hall(np.stack([v,v])*.7,zi)*.09; V=np.stack([v,v])*1.0+vr
    x=(mus+fxs+(V if vo_an else 0)).astype(np.float32)
    return x,mus,fxs,V,e
def grenze(y,tp,vor=.003,rel=.09):
    from scipy.ndimage import minimum_filter1d
    up=np.abs(resample_poly(y,4,1,axis=1)).max(0); n=y.shape[1]; p=up[:n*4].reshape(n,4).max(1); g=np.minimum(1,db(tp)/(p+1e-9)); w=int(vor*SR)*2+1; g=minimum_filter1d(g,w); h=48; q=minimum_filter1d(g,h)[::h]; k=np.exp(-h/SR/rel); z=1.; out=np.empty_like(q)
    for i,x in enumerate(q): z=x if x<z else 1-(1-z)*k if 1-(1-z)*k<x else x; out[i]=z
    r=np.minimum(np.interp(np.arange(n),np.arange(len(q))*h,out),g); b=np.hanning(w); r=np.convolve(np.pad(r,w//2,'edge'),b/b.sum(),'valid'); return (y*r).astype(np.float32),r
def fertig(x,ziel=-14.0,tp=-1.5):
    m=pyln.Meter(SR); g=ziel-m.integrated_loudness(x.T.astype(float)); 
    for _ in range(4): y,r=grenze(x*db(g),tp); g+=ziel-m.integrated_loudness(y.T.astype(float))
    print('Verstärkung',round(g,2),'dB · Begrenzung max',round(20*np.log10(r.min()),1),'dB · Anteil >1 dB',round(100*np.mean(r<db(-1)),1),'%'); return y
if __name__=='__main__':
    x,mus,fxs,V,e=misch(); y=fertig(x); f=int(.55*SR); y[:,-f:]*=np.cos(np.linspace(0,np.pi/2,f))**2; sf.write(S+'mix.wav',y.T,SR,subtype='PCM_24'); g=db(pyln.Meter(SR).integrated_loudness(y.T.astype(float))-pyln.Meter(SR).integrated_loudness(x.T.astype(float)))
    m2,_,_,_,_=misch(False,False); sf.write(S+'musik.wav',(m2*g*.9).T.clip(-1,1),SR,subtype='PCM_24')
    M=pyln.Meter(SR); T4=np.abs(resample_poly(y,4,1,axis=1)).max(); print('Gesamt',round(M.integrated_loudness(y.T.astype(float)),2),'LUFS  Spitze',round(20*np.log10(T4),2),'dBTP  Dauer',round(y.shape[1]/SR,3))
    import balance as ba
    print('Abschnitt '+' '.join(f'{k[:8]:>8s}' for k in ba.SEC));
    for nm,q in (('Mischung',y),('Musik',mus*g),('Geräusch',fxs*g),('Stimme',V*g)): print(f'{nm:9s} '+' '.join(f'{ba.lufs(q,a,b):8.1f}' for a,b in ba.SEC.values()))
    # Abstand Stimme zu allem anderen, Satz für Satz
    out=[]
    for i,q in TM['vo'].items(): a,b=q['t'],q['t']+q['d']; out.append(f"{i}:{ba.lufs(V*g,a,b)-ba.lufs((mus+fxs)*g,a,b):.1f}")
    print('Abstand Stimme–Rest (LU):',' '.join(out))

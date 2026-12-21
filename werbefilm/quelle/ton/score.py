"""Musik und Geräusche zu „Die Linie“. 100 bpm, D-Dur. Leitmotiv = leere Saiten D–A–E, dann Fis: die Schnur ist das Instrument.
   Schreibt Einzelspuren nach ton/stems/*.npy (Stereo float32, 48 kHz)."""
import json, sys, os, numpy as np, soxr
from synth import *
TM=json.load(open(ROOT+'/film/timing.json')); VO=TM['vo']; DUR=68.0; B=Buses(DUR); E=.3; S=.15; BAR=2.4
w=lambda i,k: VO[i]['t']+VO[i]['w'][k][1]; we=lambda i,k: VO[i]['t']+VO[i]['w'][k][2]; vs=lambda i: VO[i]['t']; ve=lambda i: VO[i]['t']+VO[i]['d']; bar=lambda n: n*BAR
CP,VP,SP='Cello Section - tight pizzicato','Violin Section - pizzicato','Solo Violin - pizzicato'; VA='Viola Section - pizzicato'
CS,VS,SV='Cello Section - vibrato sustain','Viola Section - vibrato sustain','Solo Violin - vibrato sustain'; CT,VT,NT,ST='Cello Section - tremolo','Viola Section - tremolo','Violin Section - tremolo','Solo Violin - tremolo'
CX,VX,NX='Cello Section - spiccato','Viola Section - spiccato','Violin Section - spiccato'; HN,HM='F Horn - sustain','F Horn - muted sustain'; BN,CL,FL='Bassoon - staccato','Clarinet - staccato','Flute - staccato'; MA,XY,GL,HP='Marimba','Xylophone','Glockenspiel','Harp'

# ---------- Spielhilfen ----------
def curve(n,pts):
    t=np.arange(n)/SR; return np.interp(t,[p[0] for p in pts],[db(p[1]) if p[1]>-90 else 0. for p in pts]).astype(np.float32)
def sus(bus,inst,t,m,d,pts=None,pan=0.,g=0.,vel=.6,offs=.0,cents=0.,rel=.35,att=.06,cut_=None):
    """Haltetöne mit freier Lautstärkekurve pts=[(zeit,dB)…]"""
    s=pick(inst,m,vel); y,on=shift(s['id'],m+cents/100-s['p']); lv=level(s['id'],y,on,1.2); y=y[int(offs*SR):int((offs+d+rel)*SR)].copy(); r=min(len(y),int(rel*SR)); y[-r:]*=np.cos(np.linspace(0,np.pi/2,r))**2; a=int(att*SR); y[:a]*=np.sin(np.linspace(0,np.pi/2,a))**2
    if pts: y*=curve(len(y),pts)
    if cut_: y=lp(y,cut_)
    B.add(bus,y,t,.1/lv*db(g),pan)
def gliss(bus,inst,t,m0,m1,d,pts,pan=0.,g=0.,vel=.6,form=1.6,offs=.3):
    s=pick(inst,(m0+m1)/2,vel); y,on=raw(s['id']); n=int(d*SR); u=(np.arange(n)/n)**form; m=m0+(m1-m0)*u; pos=np.cumsum(2**((m-s['p'])/12))+offs*SR; pos=np.clip(pos,0,len(y)-2); i=pos.astype(int); f=pos-i; z=(y[i]*(1-f)+y[i+1]*f).astype(np.float32); B.add(bus,env(z,.05,.02)*curve(n,pts),t,.1/level(s['id'],y,on,1.2)*db(g),pan)
def ch(bus,inst,t,ms,vel=.6,dur=.25,pan=0.,g=0.,rel=.08,spread=0.,hum=.003,**k):
    for i,m in enumerate(ms): note(B,bus,inst,t+i*spread,m,vel*(1-.03*i),dur,pan,rel,g,hum=hum,**k)
_c={}
def rr(name,L): _c[name]=_c.get(name,-1)+1; return L[_c[name]%len(L)]
def fx(bus,y,t,g=0.,pan=0.): B.add(bus,y,t,db(g),pan)
def move(bus,y,t,g,p0,p1):
    a=(np.linspace(p0,p1,len(y))+1)*np.pi/4; B.add(bus,np.stack([y*np.cos(a),y*np.sin(a)])*1.13,t,db(g))
def sinus(f0,f1,d,tau,k=30.):
    t=np.arange(int(d*SR))/SR; f=f1+(f0-f1)*np.exp(-t*k); return (np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/tau)).astype(np.float32)
def kick(t,v=.8,bus='kick'):
    y=env(sinus(135,50,.36,.105,38),.0015,.05); fx(bus,y,t,-13-20*(1-v)); fx(bus,cut('144946',0,.055,l=1100),t,-9-22*(1-v))
SNAPS=[('364730',0,.22,0),('364730',0,.22,-.7),('364730',0,.22,.6)]; CLAPS=['388543','388544','432910']
def schnipp(t,v=.7,clap=False,pan=.12):
    i,a,d,s=rr('sn',SNAPS); fx('perc',cut(i,a,d,semi=s,h=500),t,-7-22*(1-v),pan)
    if clap: fx('perc',cut(rr('cl',CLAPS),0,.2,h=350),t+.004,-12-22*(1-v),-pan)
SAND=[(.75,.17),(.95,.18),(1.15,.18),(1.36,.17),(3.16,.18),(3.36,.17),(3.54,.17),(3.74,.18),(3.93,.18),(4.53,.18)]
def sand(t,v=.5,pan=-.3,d=.11): a,x=rr('sd',SAND); fx('sand',cut('412253',a+.01,min(d,x),h=2600,fi=.008,fo=.05,semi=2),t-.008,-17-20*(1-v),pan+rng.uniform(-.05,.05))
HOLZ=['406273','406272','406278','406275','406276','406274','406277']
def holz(t,v=.6,semi=0.,k=None,pan=.25,bus='perc'): fx(bus,cut(HOLZ[k] if k is not None else rr('hz',HOLZ),0,.2,semi=semi),t,-13-22*(1-v),pan)
def dust(t,g,d=.9,seed=1,lo=1800,hi=9500):
    for c,p in ((0,-.8),(1,.8)):
        y=bp(noise(d,seed+c,.4),lo,hi); u=np.arange(len(y))/SR; y*=(1-np.exp(-u/.012))*(.75*np.exp(-u/.10)+.25*np.exp(-u/(d*.33))); fx('dust',env(y,.001,.1)*.1,t,g,p)
def schlag(t,gross=0.):
    """Schlagschnur: Bartók-Pizzicato (Saite schnalzt aufs Griffbrett), Schnurmodell, Schlag auf die Wand, Staub"""
    p=int(np.argmax(np.abs(raw('394099')[0])))/SR; fx('hit',cut('394099',max(0,p-.10),.34,fi=.05),t-min(p,.10),-3+gross)
    fx('hit',cut('364730',0,.22,semi=-4),t,-3+gross); fx('hit',cut('386224',0,.24,l=5200),t,-8+gross); fx('hit',cut('401198',3.70,.30,l=420),t,-1+gross)
    fx('sub',env(sinus(170,43,.7,.17,26),.001,.1),t,-7+gross)
    note(B,'hit','BassB',t,38,1,1.7,rel=.5,gain=5+gross,hum=0); note(B,'hit','BassB',t,50,1,1.3,rel=.4,gain=1+gross,hum=0)
    for m,p_,g in ((38,-.2,2),(45,.15,0),(50,-.1,1),(57,.2,-1)): note(B,'hit',CP,t,m,1,.9,p_,.3,g+gross,hum=0)
    note(B,'hit',SP,t,62,1,.8,.25,.3,-1+gross,hum=0)
    fx('saite',saite(38,3.2,3.0,gl=120,gt=.05,seed=3),t,-17+gross,-.1); fx('saite',saite(50,2.8,2.2,gl=90,seed=4),t,-19+gross,.15); fx('saite',saite(62,2.0,1.3,gl=70,seed=5),t,-25+gross,.3)
    dust(t+.012,-3+gross,1.1,seed=int(t*10))

# ---------- Akkorde ----------
D_,Bm,G_,Em,As,A7,Fs=[62,69,74,78],[62,66,71,74],[62,67,71,78],[64,67,71,74],[62,67,69,76],[61,67,69,76],[62,66,69,74]
P16=[0,2,1,2,3,2,1,2,0,2,1,2,3,2,1,2]; AC={0:1,3:.8,6:.9,8:.85,11:.8,14:.9}
def ost(t0,C,vel=.5,n=16,i0=0,bus='mar',okt=0,inst=MA,dichte=1):
    for i in range(i0,i0+n):
        if dichte==2 and i%2: continue
        v=vel*(AC.get(i,.62) if dichte==1 else (.95 if i%4==0 else .75)); note(B,bus,inst,t0+i*S,C[P16[i%16]]+okt,v,.24,-.28+.18*(P16[i%16]-1.5),.07,gain=-2 if inst==MA else 0,hum=.004)
def bass(t,m,v=.7,d=.3,inst='BassN',g=0.,rel=.07): note(B,'bass',inst,t,m,v,d,0,rel,g,hum=.003)
def groove(t0,bs=1.,kick2=True,clap=False,sd=.5,n=16):
    """Takt aus Werkstattgeräuschen: Klopfen, Schnipsen, Schleifpapier, Holz"""
    for i in range(n):
        t=t0+i*S
        if i in (0,8) or (kick2 and i==11): kick(t,.80*bs if i!=11 else .55*bs)
        if i in (4,12): schnipp(t,.72*bs,clap)
        if sd: sand(t,sd*(1. if i%4==2 else .72 if i%2==0 else .48))
        if i in (3,10): holz(t,.42*bs,semi=0 if i==3 else 3,k=2 if i==3 else 1,pan=.4 if i==3 else -.45)

# ========== 1 · Dunkel: die Schnur spannt sich (0–4,8) ==========
fx('fol',cut('262510',6.79,.62,l=7000),.585,-4,.1); fx('fol',cut('414763',0,.16),.60,-6,.1); fx('fol',cut('262510',.35,1.9,fi=.02,fo=1.2,h=1500),.64,-24,.2)
for k,(a,b) in enumerate(((.675,.75),(.80,.84))): fx('fol',cut('242866',0,.12,semi=3+k*2),a,-19,.1)
note(B,'harp',HP,.60,38,.62,3.6,0,.5,2,hum=0); note(B,'bass','BassN',.60,38,.5,2.6,0,.6,0,hum=0); fx('sub',env(sinus(75,37,2.4,.7,9),.01,.6),.60,-17)
CUT0=4.725
for m,p,g in ((38,-.25,-7),(45,.2,-9),(50,0,-10)): sus('str',CT,1.05,m,CUT0-1.05,[(0,-60),(.5,-15),(2.2,-8),(3.4,0),(3.67,3)],p,g,vel=.4,rel=.015,offs=.1)
gliss('str',ST,1.6,62,69,CUT0-1.6,[(0,-60),(.6,-20),(1.9,-10),(2.9,-1),(3.12,3)],.35,-10,vel=.4,form=2.2); gliss('str',NT,2.4,69,76,CUT0-2.4,[(0,-60),(1.2,-20),(2.1,-4),(2.32,2)],-.35,-13,vel=.4,form=2.4)
for i,t in enumerate((2.02,2.92,3.60,4.08,4.38,4.56)): fx('fol',cut('340577',(0.,.15,.31)[i%3],.085,semi=-3+i*.9,h=300),t,-25+i*1.6,-.4+.16*i)
fx('fol',cut('402245',.2,1.5,rev=True,fi=.9,fo=.02,h=500),CUT0-1.5,-20)

# ========== 2 · Erster Schlag und der sichere Gang (4,8–12) ==========
schlag(TM['snap1']); note(B,'timp','TimpHit',4.80,38,.95,2.2,0,.6,-1,hum=0); ch('str',CS,4.80,[38,50],.6,.9,0,-9,.7);
RA=[(8,38,.85,.30),(11,50,.55,.10),(12,48,.7,.22),(14,45,.75,.24)]
for i,m,v,d in RA: bass(bar(2)+i*S,m,v,d)
for i,m,v,d in ((0,38,.9,.32),(3,38,.55,.10),(4,38,.6,.12),(6,41,.75,.13),(7,43,.8,.15)): bass(bar(3)+i*S,m,v,d)
for t in (6.30,6.90,7.50,8.10):
    ch('pizz',VA,t,[57,62],.42,.16,-.25); ch('pizz',VP,t,[62,67],.40,.16,.25)
for i,m,v,d in RA: note(B,'pizz',CP,bar(2)+i*S,m+(12 if m<44 else 0),v*.8,d,-.2,.06,-1)
for i,m,v in ((0,50,.8),(3,50,.5),(6,53,.7),(7,55,.75)): note(B,'pizz',CP,bar(3)+i*S,m,v*.8,.16,-.2,.06,-1)
for i,m in ((10,74),(13,72),(14,69)): note(B,'mar',MA,bar(2)+i*S,m,.5,.2,.3)
for i,m in ((2,74),(5,77),(6,79)): note(B,'mar',MA,bar(3)+i*S,m,.5,.2,.3)
for t in (6.0,6.75,7.2,7.65): kick(t,.8 if t in (6.0,7.2) else .6)
for t in (6.6,7.8): schnipp(t,.75)
for i in range(15): sand(6.0+i*S,.46*(1. if i%4==2 else .75 if i%2==0 else .5))
for t,k,s in ((6.15,2,0),(6.45,1,3),(7.05,2,0),(7.35,1,3),(7.95,0,5)): holz(t,.45,s,k,pan=.45 if k==2 else -.4)
def stab(t,low,mid,hi,v=.95,g=0.,d=.24):
    bass(t,low,v,d+.1,'BassF',2+g); ch('pizz',CP,t,mid,v,d,-.2,g,.12); ch('pizz',VP,t,hi,v*.95,d,.25,g,.12); ch('pizz',SP,t,hi[-1:],v,d,.1,g-2,.12)
    ch('spic',CX,t,mid[:2],v*.8,.2,-.3,-4+g,.09); ch('spic',NX,t,hi[:2],v*.8,.2,.3,-5+g,.09); ch('mar',MA,t,[mid[0],hi[0],hi[-1]],v,.4,-.15,-1+g); kick(t,.95); fx('sub',env(sinus(110,46,.3,.09,30),.001,.05),t,-15+g); holz(t,.8,-2,3,0.)
stab(8.40,38,[50,57],[62,69,74])
for i,m in ((13,38),(14,40),(15,42)): bass(bar(3)+i*S,m,.5+.1*(i-13),.13); note(B,'pizz',CP,bar(3)+i*S,m+12,.45+.1*(i-13),.12,-.2)
stab(9.60,43,[50,59],[62,67,71,79])
for i,m in ((5,43),(6,43),(7,44)): bass(bar(4)+i*S,m,.5+.1*(i-5),.13); note(B,'pizz',CP,bar(4)+i*S,m+12,.45+.1*(i-5),.12,-.2)
stab(10.80,45,[52,61],[64,67,73,76])
for i,m in enumerate((69,71,73,74,76,78,79,81,83,85,86,88)):
    t=10.95+i*.075; note(B,'mar',XY,t,m,.42+.035*i,.12,-.4+.07*i,.05,-5,hum=0); note(B,'pizz',SP,t,m,.42+.035*i,.10,.35-.05*i,.05,-4,hum=0)
for t,lo,mi in ((8.40,[38,50],[57,62,66]),(9.60,[43],[59,62,67]),(10.80,[45],[57,61,64])):      # Nachklang, damit die Stopps atmen statt abzureißen
    pts=[(0,0),(.35,-3),(.8,-9),(1.05,-20)]
    for m,p in zip(lo,(-.25,.2)): sus('str',CS,t,m,1.0,pts,p,-5,att=.03,rel=.25,offs=.1)
    for i,m in enumerate(mi): sus('str',VS,t,m,1.0,pts,(-.35,.3,.05)[i],-6,att=.04,rel=.25,offs=.12,cents=(-4,4,0)[i])
for t,v in ((8.70,.34),(8.85,.24),(9.0,.34),(9.15,.26),(9.30,.38),(9.45,.30),(9.90,.34),(10.05,.24),(10.20,.34),(10.35,.28),(10.50,.40),(10.65,.32),(11.1,.34),(11.25,.24),(11.4,.36),(11.55,.26)): sand(t,v)
note(B,'bell',GL,11.775,93,.62,1.6,.2,.4,-7,hum=0)
# Geräusche: Striche, Wasserwaage, Kelle, Zollstock
TICK=[('378400',13.64,.06),('378400',10.70,.05),('432642',2.25,.08),('432642',.86,.10),('210319',2.57,.10),('378400',9.64,.05),('432642',3.81,.10),('378400',13.07,.05),('210319',1.76,.10),('432642',.21,.10)]
for i in range(20):
    a,b,d=TICK[(i*3)%10]; q=i%5==4; fx('fol',cut(a,b,min(d,.07) if not q else d,semi=(-3 if q else rng.uniform(-1,2)),h=250),5.985+i*.075,-14.5 if q else -18,-.55+i*.055)
fx('fol',cut('386226',0,.28),8.375,-8,-.05); fx('fol',cut('392070',.88,.12,semi=-5),8.38,-19,.2); fx('fol',cut('406271',0,.1,semi=-7),8.40,-12,-.2); fx('fol',cut('402203',0,.45,l=3500),8.03,-22,.2)
y=cut('340608',.80,.86,fi=.10,fo=.16,semi=-1.5,h=350); move('fol',y*curve(len(y),[(0,-8),(.35,0),(.6,1),(.8,-4)]),9.38,-12.5,-.7,.6); fx('fol',cut('391767',2.09,.12,semi=-7),10.05,-16,.6); fx('fol',cut('391767',2.37,.10,semi=2),10.11,-22,.7)
for i in range(5): t=10.765+i*.055; fx('fol',cut(HOLZ[i],0,.14,semi=2+i*1.2),t,-12-i*.4,-.5+i*.22); fx('fol',cut('386207',0,.06,semi=i),t,-22,-.5+i*.22)
fx('fol',cut('432642',3.81,.14,h=300),11.765,-10,.2)

# ========== 3 · Der krumme Weg (12–19,2): dieselbe Musik, aber sie leiert ==========
b=bar(5)
for t,m,v,d in ((0,38,.8,.3),(.45,38,.5,.1),(.9,41,.7,.14),(1.35,44,.7,.2),(2.1,39,.7,.25),(2.85,38,.65,.2),(3.15,37,.6,.12)): note(B,'L_bass','BassN',b+t,m,v,d,0,.07,0,hum=.01)
for t,m,v in ((0,50,.7),(.45,50,.45),(.75,53,.6),(1.2,56,.65),(1.95,51,.6),(2.7,50,.6),(3.0,49,.6),(3.3,56,.65)): note(B,'L_wood',BN,b+t,m,v,.22,-.35,.07,1,cents=rng.uniform(-18,18),hum=.008)
for t,m,v in ((1.5,70,.5),(1.65,69,.5),(2.4,73,.5),(2.55,72,.5),(2.7,70,.45),(3.15,75,.5),(3.3,74,.5)): note(B,'L_wood',CL,b+t,m,v,.2,.35,.07,0,hum=.008)
for t,C in ((.3,[57,62]),(1.05,[56,62]),(1.8,[58,63]),(2.55,[57,61]),(2.98,[56,62])): ch('L_pizz',VA,b+t,C,.4,.15,-.2,hum=.012); ch('L_pizz',VP,b+t,[C[1],C[1]+6],.38,.15,.25,hum=.012)
for t in (0,1.3,2.15,2.9): fx('L_perc',env(sinus(120,50,.3,.09,34),.001,.05),b+t,-15); fx('L_perc',cut('144946',0,.055,l=1100),b+t,-15)
for t,k in ((.62,2),(1.52,1),(1.72,0),(2.33,2),(2.62,4),(3.05,1)): fx('L_perc',cut(HOLZ[k],0,.18,semi=rng.uniform(-4,3)),b+t,-21,rng.uniform(-.6,.6))
# Knäuel: elf Zettel, Telefon, Uhr, Ballung der Streicher
n0=ve('03')-.30; SCR=[(.27,.21),(.51,.20),(.73,.20),(1.16,.21),(1.38,.19),(1.82,.20),(2.03,.21),(2.25,.20),(2.47,.20),(2.90,.21),(3.12,.22)]; PX=[-.7,-.2,.5,-.75,.6,-.05,.7,-.6,-.55,.45,.15]
CHA=[74,75,79,80,71,72,77,81,82,85,87]
for i,(a,d) in enumerate(SCR):
    t=n0+i*.125; fx('fol',cut('412155',a,d,semi=rng.uniform(-3,2),h=350),t,-15.5+.3*i,PX[i]); note(B,'L_wood',(CL,FL,CL)[i%3] if CHA[i]>=69 else CL,t,CHA[i],.45+.03*i,.13,PX[i]*.6,.05,-1)
    if i%2: note(B,'L_pizz',SP,t+.06,CHA[i]-6,.5+.02*i,.1,-PX[i]*.6,.05,-2)
STOP=16.50
for inst,m,p,g in ((CT,50,-.4,-7),(CT,51,.3,-8),(VT,57,-.15,-9),(VT,58,.35,-9),(NT,69,-.3,-11),(NT,75,.4,-11),(ST,81,.1,-14)): sus('L_str',inst,14.25,m,STOP-14.25,[(0,-60),(.7,-18),(1.4,-7),(2.0,1),(2.25,3)],p,g,vel=.6,rel=.02,offs=.15)
for m,p,g in ((38,-.3,-3),(39,.3,-4),(45,0,-6)): sus('L_str',CT,15.0,m,STOP-15.0,[(0,-50),(.4,-16),(.9,-6),(1.3,1),(1.5,4)],p,g,vel=.6,rel=.02,offs=.1)
sus('timp','TimpRoll',15.15,43,STOP-15.15,[(0,-40),(.5,-15),(1.0,-4),(1.35,3)],0,-5,vel=.6,rel=.02)
y=hp(lp(raw('369839')[0][int(.01*SR):int(1.12*SR)],3800),90); y=env(y,.02,.05)/rms_k(y)*.1; fx('fol',env(y[:int(.52*SR)],.01,.04),15.36,-19,-.35); fx('fol',env(y[:int(.44*SR)],.01,.03),16.02,-20,-.35)
for t in (15.62,16.12): fx('fol',cut('415576',0,.42,h=300),t,-23,.5)
fx('fol',cut('353108',1.48,.45,h=1500),15.2,-27,.6); fx('fol',cut('353108',2.76,.2,h=1500),15.75,-26,-.6); fx('fol',cut('353108',3.05,.22,h=1500),16.15,-25,.6)
for a,d0,t,d,p in ((8.98,.59,15.30,.52,-.5),(9.68,.66,15.80,.55,.4)): fx('fol',fit('17860',a,d0,d,h=250,fi=.02,fo=.06),t,-17,p)
y=cut('365892',3.81,1.0,fi=.2,fo=.3,h=400); fx('fol',y,12.75,-20,.2); fx('fol',cut('365892',.46,.85,fi=.2,fo=.3,h=400),13.7,-20,.3); fx('fol',cut('365892',7.02,.7,fi=.2,fo=.2,h=400),14.5,-18,.3)
fx('hit',cut('401198',5.55,.3,l=500),STOP-.01,-9); fx('sub',env(sinus(90,40,.6,.16,20),.001,.1),STOP-.01,-13)
# Stille, Uhr tickt: „Zeit, …“
for i,t in enumerate((16.8,17.4,18.0,18.6)): fx('fol',cut('406273' if i%2==0 else '406272',0,.1,semi=4 if i%2==0 else 1,h=500),t,-15.5,-.15 if i%2 else .15); fx('fol',cut('242866',0,.08,semi=5,h=900),t,-25)
sus('str',ST,16.6,81,2.5,[(0,-40),(.5,-9),(1.6,-5),(2.5,3)],.25,-18,vel=.2,rel=.02,offs=.2); sus('str',CT,17.2,38,1.92,[(0,-60),(.6,-13),(1.4,-3),(1.92,5)],-.2,-10,vel=.3,rel=.015,offs=.1); gliss('str',ST,17.7,62,74,1.42,[(0,-60),(.5,-15),(1.1,-2),(1.42,5)],.3,-11,vel=.4,form=2.0)
sus('timp','TimpRoll',17.9,45,1.22,[(0,-40),(.7,-12),(1.22,2)],0,-9,vel=.5,rel=.015); fx('fol',cut('402245',.2,1.4,rev=True,fi=.9,fo=.015,h=400),19.12-1.4,-14)

# ========== 4 · Zweiter Schlag: gerade. Renovio. (19,2–24) ==========
schlag(TM['snap2'],1.5); note(B,'timp','TimpHit',19.2,38,1,2.4,0,.8,1,hum=0); fx('perc',cut(next(r['id'] for r in IDX.values() if 'crash_hit' in r['title'] or 'susp_hit_softmall_f' in r['title']),0,3.4,fo=2.),19.2,-21,.2)
for j in range(3): dust(19.23+j*.03,-10,1.5,seed=60+j,lo=700,hi=5200)
def pad(t,d,lows,mids,his,g=0.,att=.05,rel=.5,hrn=None,pts=None):
    for m,p in zip(lows,(-.3,.2,0)): sus('str',CS,t,m,d,pts,p,-5+g,vel=.5,att=att,rel=rel,offs=.1)
    for i,m in enumerate(mids): sus('str',VS,t,m,d,pts,(-.35,.35,.1)[i%3],-6+g,vel=.5,att=att*1.2,rel=rel,offs=.12,cents=(-4,4,0)[i%3]); sus('str',VS,t+.02,m,d,pts,(.3,-.3,-.1)[i%3],-10+g,vel=.2,att=att*1.5,rel=rel,offs=.5,cents=(6,-5,3)[i%3])
    for i,m in enumerate(his): sus('str',SV,t,m,d,pts,(-.25,.3)[i%2],-12+g,vel=.3,att=att*2,rel=rel,offs=.35,cents=3)
    for i,m in enumerate(hrn or []): sus('horn',HN if m<60 else HM,t,m,d,pts,(.2,-.2)[i%2],-9+g,vel=.4,att=att*1.5,rel=rel)
pad(19.24,2.36,[38,50],[57,66,69],[74],2.,att=.09,hrn=[50,57],pts=[(0,0),(.7,0),(1.2,-5),(2.4,-6)])
pad(21.6,1.2,[43,50],[59,66,71],[74],-3,att=.15,hrn=[55]); pad(22.8,1.2,[45,52],[57,62,64],[76],-3,att=.15,pts=[(0,0),(.7,1),(1.2,4)])
G0=[50,54,57,62,64,66,69,74,76,78,81,86]
for i,m in enumerate(G0): note(B,'harp',HP,19.95+i*.052,m,.42+.03*i,1.6,-.5+i*.09,.5,-1,hum=.003)
LOGO=[74,81,88,90]
def logo(t,st,v=.75,g=0.,inst=(GL,HP,MA,SP),lang=2.2):
    for i,m in enumerate(LOGO):
        u=t+i*st; L=lang if i==3 else max(.5,st*2.2); p=(-.3,.25,-.1,.15)[i]; q=v*(1 if i==3 else .86)
        if GL in inst: note(B,'bell',GL,u,m+(0 if m>=79 else 12),q,L,p,.6,-7+g,hum=0)
        if HP in inst: note(B,'harp',HP,u,m,q,L,-p,.6,0+g,hum=0); note(B,'harp',HP,u,m-12,q*.8,L,-p,.6,-3+g,hum=0)
        if MA in inst: note(B,'mar',MA,u,m-12,q,.5,p,.2,-3+g,hum=0)
        if SP in inst: note(B,'pizz',SP,u,m,q,.4,p,.2,-3+g,hum=0)
logo(21.0,S,.85,1.)
bass(19.2+E*4,38,.6,.5); bass(21.6,43,.75,.9); bass(22.65,43,.5,.12); bass(22.8,45,.75,.7); bass(23.55,45,.5,.12); bass(23.7,37,.6,.2)
for t in (20.4,21.6,22.8): kick(t,.62)
for t in (21.0,22.2,23.4): schnipp(t,.5)
for i in range(16): sand(21.6+i*S,.34*(1. if i%4==2 else .7 if i%2==0 else .45))
ost(21.6,G_,.38,8); ost(22.8,As,.40,8)

# ========== 5 · Das Haus: acht Striche, acht Töne (24–26,4) ==========
HM8=[69,71,66,62,69,74,71,69]; STR=[('231453',3.71,.24),('231454',1.25,.21),('231453',3.98,.24),('231454',4.03,.25),('231453',4.37,.31),('231454',4.30,.28),('231453',4.75,.29),('231454',5.07,.25)]; HX_=[-.35,-.1,.2,-.1,0,.05,-.15,.15]
for i,m in enumerate(HM8):
    t=TM['house']+i*E; note(B,'pizz',SP,t,m+12,.78,.26,HX_[i],.1,1,hum=0); note(B,'mar',MA,t,m,.7,.3,HX_[i],.1,-1,hum=0); note(B,'bell',GL,t,m+12,.5,.5,-HX_[i],.25,-9,hum=0); note(B,'pizz',VP,t,m,.5,.2,-HX_[i],.1,-3,hum=0)
    a,q,d=STR[i]; fx('fol',fit(a,q,d,.235,h=180,fo=.05),t-.004,-10.5,HX_[i]*1.4)
for i,(m,C) in enumerate(((38,[57,62]),(35,[59,62]),(43,[59,62]),(45,[61,64]))): bass(24.0+i*.6,m,.7,.3); ch('pizz',VA,24.3+i*.6,C,.36,.15,-.25); note(B,'pizz',CP,24.3+i*.6,C[1]-12+4*(i==2),.35,.14,.25)
for i in range(16): sand(24.0+i*S,.30*(1. if i%4==2 else .7 if i%2==0 else .45))
for t in (24.6,25.8): schnipp(t,.42)
kick(24.0,.6); kick(25.2,.6)
for i,t in enumerate((26.10,26.165,26.23)): a,q,d=TICK[i*2]; fx('fol',cut(a,q,d,h=400,semi=2),t,-19,-.1)
note(B,'bell',GL,26.40,86,.7,2.,.1,.6,-5,hum=0); note(B,'bell',GL,26.40,93,.55,2.,.1,.6,-9,hum=0); note(B,'harp',HP,26.40,74,.6,1.6,0,.5,0,hum=0); fx('fol',cut('242866',0,.1,semi=-4),26.38,-22)

# ========== 6 · So geht’s: leichter Gang (26,4–38,4) ==========
def gang(n,C,R,Q,v=1.,ob=None,kl=True,sd=.42,dichte=1):
    t=bar(n); bass(t,R,.80*v,.38); bass(t+6*S,R,.55*v,.12); bass(t+8*S,Q,.72*v,.30); bass(t+11*S,R,.5*v,.10); bass(t+14*S,ob or Q,.6*v,.13)
    ost(t,C,.50*v,dichte=dichte);
    for i in (3,6,11,14): ch('pizz',VA,t+i*S,[C[0]-5 if C[0]>62 else C[0],C[1]],.34*v,.13,-.3); ch('pizz',VP,t+i*S,[C[2],C[3]],.33*v,.13,.3)
    groove(t,.82*v,sd=sd,clap=False)
gang(11,D_,38,45,.95,ob=37); gang(12,Bm,35,42,.95,ob=33); gang(13,G_,43,38,.95,ob=42); gang(14,Em,40,47,.97,ob=44);
t=bar(15); bass(t,45,.8,.38); bass(t+6*S,45,.55,.12); bass(t+8*S,45,.75,.12); bass(t+10*S,45,.7,.12); bass(t+12*S,45,.8,.12); bass(t+14*S,47,.8,.12); bass(t+15*S,49,.85,.12); ost(t,As,.52,8); ost(t+1.2,A7,.58,8); groove(t,.85)
for i in (3,6): ch('pizz',VA,t+i*S,[57,62],.36,.13,-.3); ch('pizz',VP,t+i*S,[67,69],.35,.13,.3)
for k,i in enumerate((8,10,12,13,14,15)): ch('pizz',VP,t+i*S,[61,67,76],.36+.05*k,.12,.25); ch('pizz',CP,t+i*S,[57],.4+.05*k,.12,-.25)
pad(26.4,2.4,[50],[57,66],[],-11,att=.3); pad(28.8,2.4,[47],[54,62],[],-11,att=.3); pad(31.2,2.4,[43],[59,66],[],-9,att=.3); pad(33.6,2.4,[40],[55,62],[],-10,att=.3); pad(36.0,2.3,[45],[62,64],[],-9,att=.3,pts=[(0,0),(1.2,1),(2.3,6)])
fx('fol',cut('398491',2.84,.24,h=300),26.54,-20,-.2); fx('fol',cut('398491',3.14,.3,h=300),26.72,-20,-.15)
for i,(t,wi,d,p) in enumerate(((26.5,'402204',.97,.7),(26.72,'402192',.88,-.5),(26.94,'402194',.78,.8))):
    q=('1.59','7.05','10.71')[i]; fx('fol',cut('319154',float(q),.15,h=250),t+.02,-15,0); y=cut(wi,0,d,fi=.15,fo=.1); pk=int(np.argmax(np.convolve(np.abs(y),np.ones(2400)/2400,'same')))/SR; move('fol',y,t+.98-pk,-13,0.,p)
fx('fol',cut('319154',12.35,.15,h=250),27.53,-15,.05); fx('fol',cut('388281',0,.28),27.75,-20,.1); fx('fol',cut('427393',.02,.2,l=3000),28.30,-17,.1); fx('fol',cut('406275',0,.12,semi=-4),28.30,-20,.1)
note(B,'pizz',SP,28.35,74,.5,.3,.1,.1,-2);
for t,m,a in ((w('06',7),78,(.86,.10)),(w('06',8),81,(3.81,.14)),(w('06',10),86,(.21,.16))):
    fx('fol',cut('432642',a[0],a[1],h=350),t-.20,-17,.35); note(B,'pizz',SP,t,m,.78,.35,.35,.12,1,hum=0); note(B,'bell',GL,t,m if m>=79 else m+12,.5,.9,.3,.3,-9,hum=0); note(B,'mar',MA,t,m-12,.6,.3,.3,.1,-2,hum=0)
def melo(L,g=0.):
    for t,m,v,d in L: note(B,'pizz',SP,t,m,v,d,.12,.1,1+g); note(B,'mar',MA,t,m,v*.9,.3,-.1,.1,-2+g); note(B,'bell',GL,t,m if m>=79 else m+12,v*.6,.6,.2,.3,-10+g)
melo([(31.2,74,.7,.3),(31.5,81,.75,.3),(31.8,83,.75,.16),(31.95,81,.7,.16),(32.1,78,.75,.4)])      # Schwenk zum Telefon
melo([(35.7,79,.7,.16),(35.85,78,.65,.16),(36.0,76,.75,.3),(36.3,74,.65,.2)],-1)                   # vor „Und schickst …“
y=cut('425704',0,.5,fi=.12,fo=.15); move('fol',y,31.84,-13,.9,.4); fx('fol',cut('389665',.41,.3,l=1400),32.36,-11,.4); fx('fol',cut('406276',0,.1,semi=-9,l=2500),32.38,-21,.4)
# Telefon: Tippen in der Tonart
def blip(t,m,g=-20,p=.4,d=.09): y=np.sin(2*np.pi*np.cumsum(np.full(int(d*SR),440*2**((m-69)/12)))/SR).astype(np.float32); fx('ui',env(y,.003,d*.85)*.1,t,g+8,p)
def tippen(t,g=-14,p=.45): fx('ui',cut('410427',rr('tp',[.42,.60,1.56,1.75,2.39,2.65]),.08,h=300),t,g,p)
tf=w('07',7)+.02; ta=w('07',10)-.06; snd=TM['send']; fl=w('07',4)-.02
fx('ui',cut('388281',0,.25,semi=3,h=900),fl,-15,.45); tippen(tf,-11); blip(tf+.10,81,-17); tippen(ta,-11); fx('ui',cut('402209',0,.35,semi=2,h=900),ta+.08,-19,.45)
for i in range(6): tippen(ta+.505+i*(snd-.62-ta-.5)/6,-14.5+rng.uniform(-1,1))
tippen(snd-.46,-13); blip(snd-.44,78,-19); tippen(snd-.06,-9)

# ========== 7 · Abgeschickt, dann reden zwei miteinander (38,4–46,8) ==========
y=cut('402238',.0,.95,fi=.02,fo=.3,semi=3,h=350); move('fol',y,38.40,-10,.2,.95); kick(38.4,.85); fx('sub',env(sinus(95,45,.4,.12,24),.001,.08),38.4,-15)
for i,m in enumerate((74,78,81,86,90)): note(B,'harp',HP,38.40+i*.05,m,.7,1.2,.1+.15*i,.4,0,hum=0); note(B,'bell',GL,38.40+i*.05,m+(12 if m<79 else 0),.5,1.,.1+.15*i,.4,-9,hum=0)
AC_,FM,GG=[61,69,73,76],[61,66,69,76],[62,67,71,74]
def halb(t,C,R,v=.8,fuell=None,sd=.36,ob=True):
    """Halber Takt Gang: Bass, Marimba-Laufwerk, nachschlagende Zupfstreicher, Werkstattschlagzeug"""
    bass(t,R,.78*v,.42); bass(t+6*S,R,.52*v,.12)
    if fuell: bass(t+7*S,fuell,.56*v,.13)
    ost(t,C,.46*v,8)
    if ob:
        for i in (3,6): ch('pizz',VA,t+i*S,[C[0],C[1]],.34*v,.13,-.3); ch('pizz',VP,t+i*S,[C[2],C[3]],.33*v,.13,.3)
    kick(t,.7*v); schnipp(t+4*S,.6*v); holz(t+3*S,.36*v,0,2,.4); holz(t+7*S,.28*v,3,1,-.45)
    for i in range(8): sand(t+i*S,sd*(1. if i%4==2 else .72 if i%2==0 else .46))
def linie(L,g=-9.):
    """gesungene Mittelstimme der Streicher"""
    for t,m,d in L: sus('str',VS,t,m,d,[(0,-7),(.25,0),(max(.3,d-.2),-1),(d,-5)],-.15,g,vel=.5,att=.12,rel=.35,offs=.1); sus('str',VS,t+.015,m,d,[(0,-9),(.3,0),(d,-4)],.3,g-3,vel=.2,att=.16,rel=.35,offs=.45,cents=5)
pad(38.4,1.15,[38,50],[57,66],[],-7,att=.05); pad(39.6,1.15,[49],[57,64],[],-9,att=.2); pad(40.8,1.15,[47],[54,62],[],-9,att=.2); pad(42.0,1.15,[42],[57,61],[],-9,att=.2); pad(43.2,1.15,[43],[59,62],[],-8,att=.2); pad(44.4,1.15,[42],[57,62],[],-8,att=.2); pad(45.6,1.15,[40],[59,67],[],-8,att=.2); pad(46.8,1.15,[45],[62,64],[],-9,att=.2)
linie([(38.7,78,.85),(39.6,76,1.15),(40.8,74,1.15),(42.0,73,1.15),(43.2,71,1.15),(44.4,69,.85),(45.3,71,.25),(45.6,74,1.1),(46.8,76,1.1)])
for a,d,t in ((2.84,.26,38.60),(3.14,.40,38.88)): fx('fol',cut('398491',a,d,h=300),t,-19,.7)
halb(38.4,D_,38,.78,37); halb(39.6,AC_,37,.82); halb(40.8,Bm,35,.86,40); halb(42.0,FM,42,.86); halb(43.2,G_,43,.9); halb(44.4,Fs,42,.9); halb(45.6,Em,40,.92,42); halb(46.8,As,45,.82,46)
for t,R,C in ((w('08',5),47,[62,66,71]),(w('08',6),42,[61,66,69]),(w('08',7),43,[62,67,71]),(w('08',8),42,[62,66,74])):   # Preis · Termin · Details · Alles
    ch('pizz',VP,t,C,.72,.22,.1,1,hum=0); note(B,'pizz',CP,t,R,.75,.25,-.1,.1,2,hum=0); note(B,'mar',MA,t,C[-1]+12,.68,.35,-.1,.1,0,hum=0); holz(t,.6,-1,3,0.); kick(t,.7)
z=w('08',6)+.56; CHAT=[w('08',3)-.05,w('08',5)+.06,w('08',6)-.02,z+.05,w('08',7)+.06]
def plopp(t,m,p,g=-13): y=sinus(440*2**((m-69)/12)*.55,440*2**((m-69)/12),.13,.035,60); fx('ui',env(y,.002,.05)*.12,t,g+9,p); fx('ui',cut('434143',1.42,.10,semi=5,h=250),t,g-6,p)
FR=[[74,78,81],[83,78],[78,81,85],[79,83,86],[74,79,83]]
for i,t in enumerate(CHAT):
    ich=i in (1,3); p=.55 if ich else -.45; plopp(t,(81,86)[ich],.6,-12)
    for k,m in enumerate(FR[i]): note(B,'harp' if ich else 'mar',HP if ich else MA,t+.02+k*.075,m,.7,.6 if ich else .3,p,.25,1 if ich else 1,hum=0)
    if ich:
        for k,m in enumerate(FR[i]): note(B,'pizz',SP,t+.02+k*.075,m,.55,.25,p,.1,-3,hum=0)
tippen(z,-11,.5)
def zip_(t,r): y=bp(noise(.3,int(t*7)),900,5200)*np.linspace(.2,1,int(.3*SR))**1.3; q=sinus(500 if r>0 else 1100,1100 if r>0 else 500,.3,.3,5)*.35; move('ui',env((y*.1+q*.05).astype(np.float32),.03,.06),t,-21,-.5*r,.5*r)
for r,t in ((1,CHAT[0]-.27),(-1,CHAT[1]-.02),(1,CHAT[2]-.27),(-1,CHAT[3]),(1,CHAT[4]-.27)): zip_(t,r)
melo([(46.2,81,.6,.16),(46.35,83,.6,.16),(46.5,81,.65,.2),(46.8,76,.65,.35)],-2)
y=cut('425704',0,.5,fi=.12,fo=.15); move('fol',y,46.55,-17,-.3,.6)

# ========== 8 · Gewerbeschein und Preis (46,8–57,6) ==========
t=bar(20); bass(t,47,.78,.4); bass(t+4*S,45,.6,.2); bass(t+6*S,43,.6,.12); ost(t,Bm,.42,7); kick(t,.65); schnipp(t+.6,.55); pad(48.0,1.1,[47],[54,62],[],-8,att=.12,rel=.08); linie([(48.0,74,1.02)],-9)
for i in (3,6): ch('pizz',VA,t+i*S,[62,66],.32,.13,-.3); ch('pizz',VP,t+i*S,[71,74],.31,.13,.3)
for i in range(7): sand(t+i*S,.32*(1. if i%4==2 else .7 if i%2==0 else .42))
st=TM['stamp']; y=cut('402197',0,.3,fi=.12,fo=.03,semi=-3); fx('fol',y,st-.27,-13,-.5)
fx('hit',cut('401198',7.40,.29,l=1600),st,5,-.15); fx('hit',cut('386224',0,.24,semi=-4,l=5200),st,2,-.2); fx('hit',cut('389665',.41,.37),st-.005,1,-.15); fx('hit',cut('406274',0,.16,semi=-8),st,0,.1); fx('sub',env(sinus(140,40,.6,.16,24),.001,.1),st,-5.5); note(B,'timp','TimpHit',st,42,.95,1.6,-.1,.6,3,hum=0)
bass(st,42,.95,.6,'BassF',4); ch('pizz',CP,st,[50,57],.95,.3,-.2,3,.2); ch('pizz',VP,st,[66,69,74],.9,.3,.2,3,.2); ch('spic',CX,st,[42,54],.8,.25,-.3,-3,.1); ch('mar',MA,st,[54,66,74],.8,.4,0,0); dust(st+.02,-13,.7,seed=91)
fx('fol',cut('430710',1.38,.13,h=300),st+.10,-15,-.25); fx('fol',cut('402196',0,.28,semi=-2),st+.14,-20,-.6)
note(B,'bell',GL,st+.6,86,.5,1.2,-.3,.4,-8); note(B,'bell',GL,st+.75,93,.5,1.4,-.2,.4,-8)
pad(49.22,1.1,[42,54],[57,62,69],[74],-3,att=.03,rel=.4,pts=[(0,2),(.3,-2),(.8,-6),(1.1,-9)]); note(B,'harp',HP,st,42,.8,1.4,-.1,.5,2,hum=0); note(B,'harp',HP,st+.3,81,.5,1.2,-.35,.4,0,hum=0)
halb(50.4,G_,43,.86); halb(51.6,Fs,42,.86); halb(52.8,Em,40,.9,42); halb(54.0,As,45,.9,46); pad(50.4,1.15,[43],[59,62],[],-9,att=.2); pad(51.6,1.15,[42],[57,62],[],-9,att=.2); pad(52.8,1.15,[40],[59,67],[],-9,att=.2); pad(54.0,1.15,[45],[62,64],[],-9,att=.2)
linie([(50.4,71,1.15),(51.6,69,1.15),(52.8,71,1.15),(54.0,74,1.1)],-10)
pr=w('09',5)+.06
for i,m in enumerate((67,71,74,79,83)): note(B,'harp',HP,pr+i*.12,m,.55+.05*i,1.,-.4+.2*i,.4,0,hum=0)
note(B,'bell',GL,pr+.58,86,.6,1.4,.4,.5,-6,hum=0); y=cut('389270',.4,.60,fi=.1,fo=.2,h=700); move('fol',y,pr,-20,-.5,.6)
T0,T1=TM['tick0'],TM['tick1']; SK=[74,76,79,81,83,86,88]
for i in range(31):
    t=T0+(T1-T0)*i/30; a,q,d=TICK[i%10]; g5=i%5==0; fx('fol',cut(a,q,min(d,.055),semi=-2+i*.22,h=500),t,-16 if g5 else -20.5,-.75+i*.05)
    if g5: k=i//5; note(B,'mar',XY,t,SK[k],.58+.04*k,.25,-.6+k*.2,.08,-4,hum=0); note(B,'pizz',SP,t,SK[k],.6+.04*k,.2,-.6+k*.2,.08,-1,hum=0)
    else: holz(t,.22,5+i*.12,i%3,-.75+i*.05,'fol')
note(B,'bell',GL,T1+.02,88,.6,1.3,.5,.4,-7,hum=0)
# „Ohne automatische Verlängerung“: offen, dann Anlauf
t=bar(23); halb(t,Bm,47,.84); pad(55.2,1.15,[47],[54,62,66],[],-8,att=.15); linie([(55.2,78,1.1)],-10); pad(56.4,1.13,[45],[57,61,64],[76],-6,att=.12,rel=.03,pts=[(0,0),(.5,3),(1.13,8)]); ost(t+1.2,A7,.48,8)
for i in range(8): v=.35+.075*i; ch('pizz',VP,t+1.2+i*S,[61,67,69],v,.11,.2); note(B,'pizz',CP,t+1.2+i*S,45 if i<6 else (47,49)[i-6],v,.11,-.2,.05,1); bass(t+1.2+i*S,45 if i<6 else (47,49)[i-6],v+.1,.12)
for i in range(8,16): sand(t+i*S,.30+.02*i)
for i in range(8): holz(t+1.2+i*S,.3+.07*i,-3+i*.8,k=2)
for i in range(8): holz(t+1.8+i*S/2,.3+.08*i,2+i*.6,k=1,pan=-.3)
sus('timp','TimpRoll',56.1,45,1.46,[(0,-40),(.8,-10),(1.46,3)],0,-7,vel=.6,rel=.015); fx('fol',cut('402245',.2,1.45,rev=True,fi=.9,fo=.015,h=400),57.58-1.45,-13)
for i,m in enumerate((57,61,64,67,69,73,76,79,81,85,88,91)): note(B,'harp',HP,56.85+i*.06,m,.4+.04*i,.9,-.5+i*.09,.3,0,hum=.002)
fx('fol',cut('402203',0,.45,semi=-4,l=4500),57.18,-15,-.7)

# ========== 9 · Finale: fünf Bahnen, ein Name (57,6–67,2) ==========
FIN=[(38,[50,57],[62,66,69,74]),(40,[52,59],[62,67,71,76]),(42,[54,57],[62,66,69,78]),(43,[50,59],[62,67,71,79]),(45,[52,57],[62,64,69,81])]
for i,(lo,mi,hi) in enumerate(FIN):
    t=TM['roll']+i*E; stab(t,lo,mi,hi,.92+.015*i,1.); ch('brass',HN,t,[mi[0],mi[1]],.7,.2,.15,-6,.1); ch('harp',HP,t,[hi[-1],hi[-1]-12],.8,.6,-.2,0,.2); note(B,'timp','TimpHit',t,lo,.8,.35,0,.15,-2,hum=0); schnipp(t+S,.55,True)
    y=fit('383444',1.3+i*.62,.40,.285,l=2600,h=120,fi=.05,fo=.07); n=len(y); f=np.linspace(0,1,n); y=(y*(.55+.45*np.sin(np.pi*f))).astype(np.float32); fx('fol',y,t,-9,-.55+i*.25); fx('fol',cut('430710',(.43,1.61,1.71,.43,1.71)[i],.18,h=700),t+.05,-18,-.55+i*.25); fx('fol',cut('401198',9.24,.16,l=350),t,-12,-.5+i*.25)
    for k in (0,1): sand(t+k*S,.5)
t=59.1; schl=next(r['id'] for r in IDX.values() if 'crash' in r['title'] and '_f' in r['title'].lower()) if any('crash' in r['title'] and '_f' in r['title'].lower() for r in IDX.values()) else next(r['id'] for r in IDX.values() if r['inst']=='Cymbals')
stab(t,38,[50,57],[62,66,69,74],1.,2.5,.5); note(B,'timp','TimpHit',t,38,1,2.4,0,.8,1.5,hum=0); fx('perc',cut(schl,0,3.,fo=1.8),t,-20,.15); fx('sub',env(sinus(120,38,.9,.24,18),.001,.2),t,-9)
pad(59.1,2.1,[38,50],[57,66,69],[74,81],3.5,att=.03,rel=.4,hrn=[50,57,66],pts=[(0,1),(.35,-1),(.7,-6),(1.6,-8),(2.1,-7)])
for i,m in enumerate(G0): note(B,'harp',HP,58.80+i*.027,m,.4+.035*i,1.8,-.5+i*.09,.5,1,hum=0)
# danach leicht weiter
bass(60.0,38,.7,.38); bass(60.9,38,.5,.12); bass(61.2,43,.78,.5); bass(61.8,45,.78,.45); ost(60.0,D_,.42,8); ost(61.2,G_,.36,4); ost(61.8,As,.38,4)
for t_ in (60.0,61.2,61.8): kick(t_,.62)
for t_ in (60.6,): schnipp(t_,.5)
for i in range(16): sand(60.0+i*S,.32*(1. if i%4==2 else .7 if i%2==0 else .42))
pad(61.2,.6,[43],[59,62,66],[],-6,att=.08,rel=.12); pad(61.8,.6,[45],[57,62,64],[],-6,att=.08,rel=.12,pts=[(0,0),(.6,3)])
logo(60.15,S,.8,0.)
pk=TM['peel']; y=fit('235502',.64,1.0,.93,h=350,fi=.06,fo=.05); move('fol',y*curve(len(y),[(0,-5),(.3,0),(.8,3)]),pk+.01,-9.5,-.7,.8); fx('fol',cut('235502',2.44,.10,h=350),pk+.93,-8,.75); fx('fol',cut('245194',0,.12,h=300,semi=2),pk,-19,-.7)
# „hier.“ = Grundton, dann das Motiv
bass(62.4,38,.85,1.0,g=1); pad(62.4,2.3,[38,50],[57,66,69],[],-1,att=.05,rel=1.2,hrn=[50],pts=[(0,0),(.8,-3),(2.3,-9)]); ch('pizz',VP,62.4,[62,66,69],.7,.25,.2,0,.2); note(B,'pizz',CP,62.4,50,.75,.3,-.2,.15,1); kick(62.4,.7); ost(62.4,D_,.40,8)
for i in range(8): sand(62.4+i*S,.32*(1. if i%4==2 else .7 if i%2==0 else .42))
schnipp(63.0,.5); logo(62.7,E,.9,2.5,lang=3.4)
bt=ve('10')+.20; y=cut('409608',.64,.52,fi=.08,fo=.12,h=500); move('fol',y,bt,-21,-.6,.0); fx('fol',cut('242866',0,.09,semi=2,h=600),bt+.55,-20,-.4)
fx('saite',saite(38,3.6,3.6,gl=60,seed=8),63.6,-21); fx('saite',saite(50,3.4,3.0,gl=50,seed=9),63.6,-23,.1); note(B,'bass','BassN',63.6,38,.85,2.8,0,.8,1,hum=0); kick(63.6,.7); note(B,'harp',HP,63.6,38,.7,3.,-.1,.8,2,hum=0); note(B,'harp',HP,63.6,57,.6,3.,.1,.8,0,hum=0)
# Schlusspunkt
bass(64.8,38,.62,.25,'BassF',0); note(B,'pizz',CP,64.8,50,.6,.2,-.1,.15,0,hum=0); note(B,'pizz',SP,64.8,74,.55,.25,.15,.2,-1,hum=0); holz(64.8,.55,-2,3,0.); kick(64.8,.5)

# ---------- Raumton ----------
n=B.n; r=noise(DUR,501,1.2); l=noise(DUR,502,1.2); a=np.stack([lp(r,2200,1),lp(l,2200,1)])*db(-63); t=np.arange(n)/SR; hum=sum(np.sin(2*np.pi*f*t+p)*g for f,p,g in ((100,0,1),(200,1,.5),(300,2,.35),(400,1.3,.2),(700,.4,.1)))*db(-60); h=np.interp(t,[0,.6,.62,.70,.76,.82,.9,4.6,4.72,4.8,6,8],[0,0,.7,.1,1,.3,1,1,.0,0,.25,0]); a+=np.stack([hum*h,hum*h*.9]); br=sum(np.sin(2*np.pi*100*k*t+k*k*.7)/k**.75 for k in range(1,34)); br=(lp(hp(br.astype(np.float32),180),3600)); br/=np.sqrt((br**2).mean()); fl=np.clip(.55+.9*np.sin(t*31)*np.sin(t*7.7),.05,2)   # dieselbe Formel wie das Lampenflackern im Bild
kn=np.interp(t,[13.4,14.8,16.4,16.55,18.9,19.12],[0,.55,.7,1,.9,0]); a+=np.stack([br*fl*kn,br*fl*kn*.8])*db(-46); a[:, :int(.02*SR)]*=np.linspace(0,1,int(.02*SR)); B.get('amb')[:]=a.astype(np.float32)[:, :n]

# ---------- Leiern: im krummen Teil verbiegt sich die Zeitachse der Musik ----------
A=np.interp(t,[12.4,13.4,14.6,15.4,16.5],[0,.35,.9,1.15,1.3]); per=np.interp(t,[12.4,15.4,16.5],[1.55,1.05,.8]); ph=2*np.pi*np.cumsum(1/per)/SR; d=A*.0125*np.sin(ph-ph[int(12.4*SR)]); fin=np.interp(t,[15.9,16.5],[0,1]); d=d-fin**2*.05
for k in [k for k in B.b if k.startswith('L_')]:
    x=B.b.pop(k); y=leiern(x,d); e=np.interp(t,[STOP-.012,STOP],[1,0]).astype(np.float32); z=k[2:]; B.get(z)[:]+=y*e
os.makedirs(ROOT+'/ton/stems',exist_ok=True)
for k,v in B.b.items(): np.save(f'{ROOT}/ton/stems/{k}.npy',v)
json.dump(sorted(B.b),open(ROOT+'/ton/stems/liste.json','w')); print({k:round(20*np.log10(np.abs(v).max()+1e-9),1) for k,v in B.b.items()})

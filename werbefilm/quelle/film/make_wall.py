"""Kachelbare Putzwand: Höhe, Normalen, Helligkeit (4 m x 4 m auf 4096 px) plus Feinstruktur (0.5 m auf 2048 px)."""
import numpy as np, cv2, time
from numpy.fft import rfft2, irfft2, fftfreq, rfftfreq
import sys
Q=int(sys.argv[1]) if len(sys.argv)>1 else 1   # 2 = halbe Auflösung für Tests
rng=np.random.default_rng(7); OUT=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/tex/'
def noise(n,beta,lo=1,hi=None,seed=0,aniso=(1,1)):
    r=np.random.default_rng(seed); w=rfft2(r.standard_normal((n,n)).astype(np.float32))
    fy=fftfreq(n)[:,None]*n*aniso[1]; fx=rfftfreq(n)[None]*n*aniso[0]; f=np.sqrt(fx*fx+fy*fy); f[0,0]=1
    a=f**(-beta/2); a[f<lo]=0
    if hi: a*=np.exp(-(f/hi)**2)
    x=irfft2(w*a,s=(n,n)); x-=x.mean(); return (x/x.std()).astype(np.float32)
def wrapblur(x,s):
    p=int(s*3)+2; y=np.pad(x,p,mode='wrap'); y=cv2.GaussianBlur(y,(0,0),s); return y[p:-p,p:-p]
def strokes(n,count,seed,L=(500,1500),W=(110,260),q=1):
    """Kellenzüge: breite, leicht gebogene Flächen; Grat nur an einer Kante, unterbrochen"""
    r=np.random.default_rng(seed); H=np.zeros((n,n),np.float32)
    for k in range(count):
        l=r.uniform(*L)/q; w=r.uniform(*W)/q; ang=r.normal(0.25,0.9); R=r.uniform(900,2600)/q*(1 if r.random()<.5 else -1)
        D=int(np.hypot(l,w*2.2))+6; yy,xx=np.mgrid[0:D,0:D].astype(np.float32); xx-=D/2; yy-=D/2
        c,sn=np.cos(ang),np.sin(ang); u=c*xx+sn*yy; v=-sn*xx+c*yy; v=v-u*u/(2*R)          # Bogen
        jag=np.interp(u[0]*0+np.linspace(-1,1,D),np.linspace(-1,1,64),wrapless(r,64))*0.05
        v=v/(w/2)+np.interp(u,np.linspace(-l/2,l/2,64),wrapless(r,64)*0.06)
        e=np.clip((1-np.abs(v))/0.16,0,1); e=e*e*(3-2*e); f=np.clip((1-np.abs(u)/(l/2))/0.22,0,1); f=f*f*(3-2*f); a=e*f
        gap=np.clip(np.interp(u,np.linspace(-l/2,l/2,40),wrapless(r,40))*0.9+0.35,0,1.3)
        ridge=np.exp(-((v-0.90)/0.075)**2)*f*gap*(r.uniform(.05,1.)**2.2)*1.5
        lines=np.interp(v,np.linspace(-1.3,1.3,160),wrapless(r,160))*0.022
        h=v*r.normal(0,0.55)+(u/l)*r.normal(0,0.9)+r.normal(0,0.5)+lines
        x0,y0=r.integers(0,n,2); g=np.ix_((y0+np.arange(D))%n,(x0+np.arange(D))%n); A=a*r.uniform(.5,.95); H[g]=H[g]*(1-A)+h*A+ridge*0.55
    return H
def wrapless(r,n):
    x=r.standard_normal(n+40); k=np.exp(-np.linspace(-2,2,9)**2); x=np.convolve(x,k/k.sum(),'same')[20:-20]; return x
t=time.time(); N=4096//Q; q=Q
wav=noise(N,3.8,1,26,1)
st=strokes(N,430,3,L=(420,1300),W=(150,330),q=q); st=(st-st.mean())/st.std()
st2=strokes(N,110,5,L=(260,700),W=(70,150),q=q); st2=(st2-st2.mean())/st2.std()
sand=noise(N,0.5,220,900,11); mid=noise(N,2.6,14,300,12); peel=noise(N,1.4,60,260,17)
pit=noise(N,1.1,50,300,13); pits=-np.clip(pit-2.55,0,1.3)
cr=noise(N,3.0,2,60,14); warp=noise(N,2.0,6,300,15)
crack=np.clip(np.exp(-((np.abs(cr+warp*0.07))/(0.0035*q))**2)*np.clip(noise(N,3,1,8,16)-0.7,0,1),0,1)
H=wav*3.6+st*0.95+st2*0.26+mid*0.42+peel*0.115+sand*0.085+wrapblur(pits,1.5/q)*1.7-wrapblur(crack,.8/q)*0.8   # mm
H=H.astype(np.float32)
gx=(np.roll(H,-1,1)-np.roll(H,1,1))/2/q; gy=(np.roll(H,-1,0)-np.roll(H,1,0))/2/q
nrm=np.dstack([-gx,gy,np.ones_like(H)]); nrm/=np.linalg.norm(nrm,axis=2,keepdims=True)
cav=H-wrapblur(H,14/q); cav=np.clip(cav/2.2*0.5+0.5,0,1)
stain=noise(N,3.2,1,60,21)*0.6+noise(N,2.2,6,500,22)*0.4
blot=noise(N,3.6,1,30,23); alb=np.clip(0.5+0.12*stain+0.07*blot+0.12*(cav-.5)*2-0.10*crack+0.075*sand+0.05*peel,0,1)
Hf=np.clip((H-wrapblur(H,40/q))/7+0.5,0,1)      # Höhe für Kreide-Haftung
rgba=np.dstack([nrm[...,0]*.5+.5,nrm[...,1]*.5+.5,Hf,alb]); rgba=(np.clip(rgba,0,1)*255+0.5).astype(np.uint8)
cv2.imwrite(OUT+'wall.png',cv2.cvtColor(rgba,cv2.COLOR_RGBA2BGRA),[cv2.IMWRITE_PNG_COMPRESSION,1])
# Feinstruktur
n=2048; g1=noise(n,0.7,60,900,31); g2=noise(n,1.6,12,300,32); gp=-np.clip(noise(n,1.0,40,260,33)-2.1,0,1.3); hF=g1*0.05+g2*0.10+wrapblur(gp,1.4)*0.8
gx=(np.roll(hF,-1,1)-np.roll(hF,1,1))/2; gy=(np.roll(hF,-1,0)-np.roll(hF,1,0))/2; k=3.2
nr=np.dstack([-gx*k,gy*k,np.ones_like(hF)]); nr/=np.linalg.norm(nr,axis=2,keepdims=True)
blue=noise(n,-0.6,40,None,34)
rgba=np.dstack([nr[...,0]*.5+.5,nr[...,1]*.5+.5,np.clip(hF/0.9+.5,0,1),np.clip(blue/6+.5,0,1)]); cv2.imwrite(OUT+'fine.png',cv2.cvtColor((np.clip(rgba,0,1)*255+.5).astype(np.uint8),cv2.COLOR_RGBA2BGRA),[cv2.IMWRITE_PNG_COMPRESSION,1])
# Vorschau mit Streiflicht
L=np.array([-0.9,0.35,0.42]); L/=np.linalg.norm(L); sh=np.clip(nrm@L,0,1)*(.3+alb); cv2.imwrite(OUT+'preview.png',np.clip(cv2.resize(sh,(1024,1024),interpolation=cv2.INTER_AREA)*420,0,255).astype(np.uint8)); cv2.imwrite(OUT+'preview_crop.png',np.clip(sh[:900,:900]*420,0,255).astype(np.uint8))
print('fertig %.0fs'%(time.time()-t), 'Steigung std',gx.std(), nrm[...,0].std())

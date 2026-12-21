"""Lautheit jeder Spur je Abschnitt (LUFS, K-gewichtet, nur Zeitfenster mit Signal)"""
import json, numpy as np
from synth import *
SEC={'dunkel':(1,4.7),'A Gang':(6,8.35),'A Stopp':(8.4,11.9),'B krumm':(12,16.4),'Stille':(16.8,19.1),'C Reno':(19.2,24),'D Haus':(24,26.4),'E Gang':(26.4,38.3),'F Chat':(38.4,46.8),'G Preis':(48,57.5),'H Rolle':(57.6,60),'Schluss':(60,65)}
def lufs(x,a,b):
    y=x[:,int(a*SR):int(b*SR)]; p=sum(kw(c)**2 for c in y); n=int(.4*SR); k=len(p)//(n//4)-3
    if k<1: return -99
    q=np.array([p[i*n//4:i*n//4+n].mean() for i in range(k)]); L=-.691+10*np.log10(q+1e-12); q=q[L>-60]
    if not len(q): return -99
    r=-.691+10*np.log10(q.mean())-10; q=q[-.691+10*np.log10(q)>r]; return -.691+10*np.log10(q.mean())
if __name__=='__main__':
    names=json.load(open('stems/liste.json')); print(' '*7+' '.join(f'{k[:7]:>7s}' for k in SEC))
    for n in names:
        x=np.load(f'stems/{n}.npy'); print(f'{n:7s}'+' '.join(f'{v:7.1f}' if v>-90 else '      .' for v in (lufs(x,a,b) for a,b in SEC.values())))

"""Alle Texte des Films als Dreiecksnetze (HarfBuzz-Satz, echte Manrope), Einheit: 1 = Schriftgröße (em)."""
import json, re, io, sys, numpy as np, uharfbuzz as hb, mapbox_earcut as earcut
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib.removeOverlaps import removeOverlaps
import os; D=os.path.dirname(os.path.abspath(__file__)); F=D+'/../schriften/'; OUT=D+'/tex/text.json'
_c={}
def font(name,w=None):
    k=(name,w)
    if k in _c: return _c[k]
    f=TTFont(F+name)
    if w: f=instantiateVariableFont(f,{'wght':w})
    f.flavor=None; b=io.BytesIO(); f.save(b); f=TTFont(io.BytesIO(b.getvalue())); removeOverlaps(f,ignoreErrors=True)  # sich selbst kreuzende Umrisse (r, 3) sonst falsch gefüllt
    f.flavor=None; b=io.BytesIO(); f.save(b); b=b.getvalue(); f=TTFont(io.BytesIO(b)); hf=hb.Font(hb.Face(b)); _c[k]=(f,f.getGlyphSet(),hf,f['head'].unitsPerEm,f.getGlyphOrder()); return _c[k]
def flat(pen,tol):
    cs=[];cur=[]
    for op,a in pen.value:
        if op=='moveTo': cur=[a[0]]
        elif op=='lineTo': cur.append(a[0])
        elif op=='qCurveTo':
            pts=list(a); p0=cur[-1]
            if pts[-1] is None:   # geschlossene Kontur ohne On-Curve
                pts=pts[:-1]; s=((pts[-1][0]+pts[0][0])/2,(pts[-1][1]+pts[0][1])/2); cur=[s]; p0=s; pts=pts+[s]
            off=pts[:-1]; end=pts[-1]
            for i,c in enumerate(off):
                e=end if i==len(off)-1 else ((c[0]+off[i+1][0])/2,(c[1]+off[i+1][1])/2)
                n=max(3,int(np.hypot(e[0]-p0[0],e[1]-p0[1])/tol)+2)
                for t in np.linspace(0,1,n+1)[1:]: cur.append(((1-t)**2*p0[0]+2*t*(1-t)*c[0]+t*t*e[0],(1-t)**2*p0[1]+2*t*(1-t)*c[1]+t*t*e[1]))
                p0=e
        elif op=='curveTo':
            p0=cur[-1]; c1,c2,e=a; n=max(4,int(np.hypot(e[0]-p0[0],e[1]-p0[1])/tol)+3)
            for t in np.linspace(0,1,n+1)[1:]: cur.append(tuple((1-t)**3*np.array(p0)+3*t*(1-t)**2*np.array(c1)+3*t*t*(1-t)*np.array(c2)+t**3*np.array(e)))
        elif op in('closePath','endPath'):
            if len(cur)>2:
                if cur[0]==cur[-1]: cur=cur[:-1]
                cs.append(np.array(cur,float))
            cur=[]
    return cs
area=lambda c:0.5*np.sum(c[:,0]*np.roll(c[:,1],-1)-np.roll(c[:,0],-1)*c[:,1])
def inside(p,c):
    x,y=p; a=c; b=np.roll(c,-1,0); t=((a[:,1]>y)!=(b[:,1]>y)); 
    with np.errstate(all='ignore'): xi=(b[:,0]-a[:,0])*(y-a[:,1])/(b[:,1]-a[:,1])+a[:,0]
    return np.sum(t&(x<xi))%2==1
def glyph_tris(fd,name):
    f,gs,_,upm,_o=fd; pen=DecomposingRecordingPen(gs); gs[name].draw(pen); cs=flat(pen,upm/90)
    if not cs: return np.zeros((0,2))
    big=max(cs,key=lambda c:abs(area(c))); sgn=np.sign(area(big)); outs=[c for c in cs if np.sign(area(c))==sgn]; holes=[c for c in cs if np.sign(area(c))!=sgn]; T=[]
    for o in outs:
        rs=[o]+[h for h in holes if inside(h[0],o)]; v=np.concatenate(rs).astype(np.float64); r=np.cumsum([len(x) for x in rs]).astype(np.uint32); T.append(v[earcut.triangulate_float64(v,r)])
    return np.concatenate(T)/upm
FONTS={'x':('Manrope-200_800-latin.woff2',800),'b':('Manrope-200_800-latin.woff2',700),'m':('Manrope-200_800-latin.woff2',500),'hand':('CaveatBrush-400-latin.woff2',None),'pen':('ReenieBeanie-400-latin.woff2',None),'grace':('CoveredByYourGrace-400-latin.woff2',None),'nanum':('NanumPenScript-400-latin.woff2',None),'mark':('PermanentMarker-400-latin.woff2',None),'kalam':('Kalam-700-latin.woff2',None)}
def mesh(text,fk='x',track=-0.03,feat=None):
    fd=font(*FONTS[fk]); f,gs,hf,upm,order=fd; buf=hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(hf,buf,feat or {'kern':True,'liga':False})
    x=0;out=[];let=[]; 
    for k,(i,p) in enumerate(zip(buf.glyph_infos,buf.glyph_positions)):
        t=glyph_tris(fd,order[i.codepoint])
        if len(t): out.append(np.column_stack([t[:,0]+x+p.x_offset/upm,t[:,1]+p.y_offset/upm,np.full(len(t),len(let))])); let.append([round(x,4),round(x+p.x_advance/upm,4),i.cluster])
        x+=p.x_advance/upm+track
    v=np.concatenate(out); return {'w':round(x-track,4),'n':len(let),'let':let,'v':[round(float(a),4) for a in v.ravel()]}
if __name__=='__main__':
    T=json.load(open(sys.argv[1] if len(sys.argv)>1 else D+'/texts.json')); R={}
    for k,o in T.items(): R[k]=mesh(o['t'],o.get('f','x'),o.get('tr',-0.03),{'kern':True,'liga':False,'tnum':bool(o.get('tnum'))}); R[k]['t']=o['t']
    json.dump(R,open(OUT,'w'),separators=(',',':')); print(len(R),'Texte',sum(len(r['v'])//9 for r in R.values()),'Dreiecke')

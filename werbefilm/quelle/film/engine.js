/* Renovio-Film „Die Linie“ – kleine WebGL2-Engine.
   Welt: Putzwand in der Ebene z = 0, Einheit Meter, Kamera steht bei z > 0.
   Pro Bild werden mehrere Teilbilder (Zeit, Objektiv, Lampe leicht versetzt) gemittelt:
   das ergibt echte Bewegungsunschärfe, Tiefenschärfe, weiche Schatten und Kantenglättung. */
'use strict';
const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]), norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
};
const M4 = {
  id: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  mul(a, b) { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
  persp(fovy, asp, n, f) { const t = 1 / Math.tan(fovy / 2); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]; },
  look(e, t, up) { const z = V.norm(V.sub(e, t)), x = V.norm(V.cross(up, z)), y = V.cross(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, e), -V.dot(y, e), -V.dot(z, e), 1]; },
  tr: (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1], sc: (x, y, z) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1],
  rx: a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; },
  ry: a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; },
  rz: a => { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; },
  chain: (...m) => m.reduce((a, b) => M4.mul(a, b)),
  inv(m) { const o = new Array(16), a = m, b00 = a[0] * a[5] - a[1] * a[4], b01 = a[0] * a[6] - a[2] * a[4], b02 = a[0] * a[7] - a[3] * a[4], b03 = a[1] * a[6] - a[2] * a[5], b04 = a[1] * a[7] - a[3] * a[5], b05 = a[2] * a[7] - a[3] * a[6], b06 = a[8] * a[13] - a[9] * a[12], b07 = a[8] * a[14] - a[10] * a[12], b08 = a[8] * a[15] - a[11] * a[12], b09 = a[9] * a[14] - a[10] * a[13], b10 = a[9] * a[15] - a[11] * a[13], b11 = a[10] * a[15] - a[11] * a[14]; let d = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06; d = 1 / d;
    o[0] = (a[5] * b11 - a[6] * b10 + a[7] * b09) * d; o[1] = (a[2] * b10 - a[1] * b11 - a[3] * b09) * d; o[2] = (a[13] * b05 - a[14] * b04 + a[15] * b03) * d; o[3] = (a[10] * b04 - a[9] * b05 - a[11] * b03) * d; o[4] = (a[6] * b08 - a[4] * b11 - a[7] * b07) * d; o[5] = (a[0] * b11 - a[2] * b08 + a[3] * b07) * d; o[6] = (a[14] * b02 - a[12] * b05 - a[15] * b01) * d; o[7] = (a[8] * b05 - a[10] * b02 + a[11] * b01) * d; o[8] = (a[4] * b10 - a[5] * b08 + a[7] * b06) * d; o[9] = (a[1] * b08 - a[0] * b10 - a[3] * b06) * d; o[10] = (a[12] * b04 - a[13] * b02 + a[15] * b00) * d; o[11] = (a[9] * b02 - a[8] * b04 - a[11] * b00) * d; o[12] = (a[5] * b07 - a[4] * b09 - a[6] * b06) * d; o[13] = (a[0] * b09 - a[1] * b07 + a[2] * b06) * d; o[14] = (a[13] * b01 - a[12] * b03 - a[14] * b00) * d; o[15] = (a[8] * b03 - a[9] * b01 + a[10] * b00) * d; return o; },
  pt(m, p) { const w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [(m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w, (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w, (m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]) / w]; }
};
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, lin = (t, a, b) => clamp((t - a) / (b - a));
const E = { io: x => x * x * (3 - 2 * x), io5: x => x < .5 ? 16 * x ** 5 : 1 - Math.pow(-2 * x + 2, 5) / 2, io3: x => x < .5 ? 4 * x ** 3 : 1 - Math.pow(-2 * x + 2, 3) / 2, out: x => 1 - (1 - x) ** 3, out5: x => 1 - (1 - x) ** 5, in: x => x ** 3, in2: x => x * x, back: x => { const c = 1.70158; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; }, expo: x => x >= 1 ? 1 : 1 - Math.pow(2, -10 * x) };
const srgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); };
function rng(seed) { let s = seed >>> 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };

const GLSL_NOISE = `
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float speck(vec2 p,float k){vec2 i=floor(p),f=fract(p);float a=h21(i),b=h21(i+31.7),c=h21(i+73.1);if(a>k)return 0.;float r=.16+.26*c;vec2 q=vec2(mix(r,1.-r,b),mix(r,1.-r,fract(b*17.3+c)));return smoothstep(r,r*.45,length(f-q))*(.55+.45*b);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
`;
const GLSL_LIGHT = `
uniform vec3 uEye,uL,uLcol,uLdir;uniform vec4 uSpot;uniform vec3 uFillDir,uFillCol,uAmb;uniform mat4 uLVP;uniform highp sampler2DShadow uShadow;uniform float uShadowOn;uniform vec4 uEvn;
float shadowAt(vec3 P,float bias){ if(uShadowOn<.5)return 1.; vec4 q=uLVP*vec4(P,1.);vec3 s=q.xyz/q.w*.5+.5; if(s.x<0.||s.x>1.||s.y<0.||s.y>1.||s.z>1.)return 1.; float r=0.;const float e=1./2048.; r+=texture(uShadow,vec3(s.xy+vec2(-.6,-.6)*e,s.z-bias));r+=texture(uShadow,vec3(s.xy+vec2(.6,-.6)*e,s.z-bias));r+=texture(uShadow,vec3(s.xy+vec2(-.6,.6)*e,s.z-bias));r+=texture(uShadow,vec3(s.xy+vec2(.6,.6)*e,s.z-bias));return r*.25;}
vec3 keyAt(vec3 P,out vec3 l){vec3 L=uL-P;float d2=dot(L,L);l=L/sqrt(d2);float c=dot(-l,uLdir);return uLcol*smoothstep(uSpot.y,uSpot.x,c)*uSpot.z/d2*clamp(1.+uEvn.z*(P.x-uEvn.x)-uEvn.w*(P.y-uEvn.y),.70,1.55);}
uniform float uHaze;
vec3 haze(vec3 a,vec3 b,float j){if(uHaze<=0.)return vec3(0);b=a+(b-a)*min(1.,(2.2*length(uL-a)+.5)/length(b-a));vec3 s=vec3(0),d=(b-a)/5.,l;for(int i=0;i<5;i++){vec3 q=a+d*(float(i)+j);vec3 L=uL-q;float d2=dot(L,L)+.02;l=L/sqrt(d2);float c=dot(-l,uLdir);s+=uLcol*smoothstep(uSpot.y,uSpot.x-.05,c)*uSpot.z/d2;}return s*length(d)*uHaze;}
float ggx(vec3 n,vec3 v,vec3 l,float r){vec3 h=normalize(v+l);float a=r*r,nh=max(dot(n,h),0.),d=nh*nh*(a*a-1.)+1.;float D=a*a/(3.14159*d*d);float k=(r+1.)*(r+1.)/8.,nv=max(dot(n,v),1e-3),nl=max(dot(n,l),1e-3);return D/(4.*(nv*(1.-k)+k)*(nl*(1.-k)+k));}
`;
const SH = {};
SH.quad = `#version 300 es
in vec2 p;out vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0,1);}`;

/* ---- Wand ---- */
SH.wall = `#version 300 es
precision highp float;in vec2 u;out vec4 o;
uniform mat4 uInv;uniform sampler2D uWall,uFine,uM0,uM1;uniform float uTime,uRelief,uGlowY;uniform vec3 uBase,uRed,uWhite;uniform vec4 uWarm[6];uniform int uNWarm;uniform vec3 uWarmCol;uniform float uClean,uWet,uOnRed;
${GLSL_NOISE}${GLSL_LIGHT}
void main(){
 vec4 a=uInv*vec4(u*2.-1.,-1,1),b=uInv*vec4(u*2.-1.,1,1);vec3 ro=a.xyz/a.w,rd=normalize(b.xyz/b.w-ro);
 float t=-ro.z/min(rd.z,-1e-3);vec3 P=ro+rd*min(t,60.);
 vec2 uv=P.xy*.25;vec4 w=texture(uWall,uv),f=texture(uFine,P.xy*2.+w.xy*.02);float px=length(fwidth(P.xy));
 vec4 m0=texture(uM0,u),m1=texture(uM1,u);
 float smoothK=m1.b,ende=step(uOnRed,P.x),wet=uWet*ende;
 vec2 nxy=(w.xy*2.-1.)*uRelief*(1.-.93*smoothK)*(1.-.35*uClean)+(f.xy*2.-1.)*(.55-.45*smoothK)*smoothstep(.0022,.0004,px);
 float grain=f.b*.55+f.a*.45,hf=w.b;
 // Kreide haftet auf den Spitzen des Putzes
 float tooth=(hf-.5)*1.3+(grain-.5)*2.2*smoothstep(.004,.0006,px)+(vn(P.xy*420.)-.5)*.5*smoothstep(.0016,.0004,px);
 float cw=smoothstep(.34,.66,m0.r+tooth*.42*step(.004,m0.r)),cr=smoothstep(.32,.62,m0.g+tooth*.40*step(.004,m0.g));
 // Kreidestaub: Körner statt Leuchten, dichter an der Linie
 float hb=m0.b*(.35+1.3*fbm(P.xy*vec2(13.,30.)));mat2 rt=mat2(.8,.6,-.6,.8);
 float sp1=max(speck(P.xy*330.,hb*.55),max(speck(rt*P.xy*610.,hb*.80),speck(rt*rt*P.xy*1150.,hb*.95)*smoothstep(.0013,.0005,px)));
 float du=clamp(sp1*.95+smoothstep(.10,.95,hb*(.45+1.1*clamp(.5+tooth,0.,1.)))*.62,0.,1.);
 float cp=smoothstep(.30,.70,m0.a+tooth*.50*step(.004,m0.a));
 // Farbe deckt, folgt aber dem Relief
 float en=(fbm(P.xy*90.)-.5)*.35+(grain-.5)*.3;
 float pw=smoothstep(.40,.60,m1.r+en*.35*step(.01,m1.r)*step(m1.r,.99)),pr=smoothstep(.42,.58,m1.g+en*.3*step(.01,m1.g)*step(m1.g,.99));
 pw*=mix(1.,pr,ende);pr*=1.-smoothstep(.45,.55,m1.a);
 vec3 alb=uBase*(.55+.95*w.a)*(.80+.4*fbm(P.xy*.9+3.));
 alb=mix(alb,uBase*1.45,smoothK*.75);
 float rough=mix(.92,.42,smoothK);
 vec2 stip=vec2(vn(P.xy*330.)-vn(P.xy*330.+vec2(3.1,0.)),vn(P.xy*330.+7.)-vn(P.xy*330.+vec2(7.,3.1)));
 alb=mix(alb,uRed*.95,clamp(du,0.,.82));
 alb=mix(alb,vec3(.42,.42,.44),cp*.8);
 alb=mix(alb,uWhite*.93,cw*.94);alb=mix(alb,uRed*1.04,cr*.96);
 nxy*=1.+.25*(cw+cr);
 float lap=vn(vec2(P.x*3.85+.5,P.y*.35))*.6+fbm(vec2(P.x*21.,P.y*1.3))*.4;alb=mix(alb,uRed*(.90+.17*lap),pr);rough=mix(rough,mix(.62,.24,wet),pr);nxy=mix(nxy,nxy*.50+(stip*.22+.10*vec2(vn(P.xy*150.)-vn(P.xy*150.+vec2(2.3,0.)),vn(P.xy*150.+5.)-vn(P.xy*150.+vec2(5.,2.3))))*smoothstep(.0022,.0005,px),pr);
 alb=mix(alb,uWhite,pw);rough=mix(rough,.7,pw);nxy=mix(nxy,nxy*.7,pw);
 vec3 n=normalize(vec3(nxy,1.));vec3 v=normalize(uEye-P),l;vec3 k=keyAt(P,l);float sh=shadowAt(P,.00002);
 float nl=max(dot(n,l),0.);
 vec3 c=alb*k*nl*sh;
 float sp=ggx(n,v,l,rough);c+=k*nl*sh*sp*mix(.02,.045,max(pr,smoothK));
 c+=alb*uFillCol*max(dot(n,uFillDir),0.)+alb*uAmb*(.6+.4*hf)*(.72+.28*n.y);
 // warmes Licht aus Fenstern
 for(int i=0;i<uNWarm;i++){vec3 D=vec3(uWarm[i].xy,.10)-P;float d2=dot(D,D)+.004;c+=alb*uWarmCol*uWarm[i].w*max(dot(n,D/sqrt(d2)),0.)*uWarm[i].z/d2;}
 c+=haze(uEye,P,.5);
 o=vec4(c,1);}`;

/* ---- Zeichnen auf der Wand: Kapsel-Segmente (Linien) ---- */
SH.segV = `#version 300 es
in vec2 q;in vec4 ab;in vec2 s;uniform mat4 uVP;uniform float uW;uniform vec2 uOff;out vec2 vP;flat out vec4 vAB;flat out vec2 vS;
void main(){vec2 a=ab.xy+uOff,b=ab.zw+uOff,d=b-a;float L=max(length(d),1e-6);d/=L;vec2 n=vec2(-d.y,d.x);vec2 P=mix(a,b,q.x*.5+.5)+d*q.x*uW+n*q.y*uW;vP=P;vAB=vec4(a,b);vS=s;gl_Position=uVP*vec4(P,0,1);}`;
SH.segF = `#version 300 es
precision highp float;in vec2 vP;flat in vec4 vAB;flat in vec2 vS;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
uniform vec4 uC0,uC1;uniform float uR,uHalo,uHaloA,uFrom,uTo,uA,uCord,uSoft,uDash,uRag;
${GLSL_NOISE}
void main(){vec2 a=vAB.xy,b=vAB.zw,d=b-a;float L2=max(dot(d,d),1e-12),ds=max(vS.y-vS.x,1e-7);
 float ha=clamp((uFrom-vS.x)/ds,0.,1.),hb=clamp((uTo-vS.x)/ds,0.,1.);if(uTo<=vS.x&&uTo<=uFrom||hb<=ha&&!(uTo>vS.x&&uFrom<vS.y))discard;
 float h=clamp(dot(vP-a,d)/L2,ha,hb);vec2 r=vP-a-d*h;float D=length(r),s=vS.x+h*ds,sd=sign(d.x*r.y-d.y*r.x);
 float aa=max(length(fwidth(vP))*.75,1e-5);float R=uR*(1.+uRag*(vn(vec2(s*70.,3.+sd*5.))-.5));
 float c=1.-smoothstep(R-aa,R+aa+uSoft,D);
 if(uDash>0.)c*=smoothstep(.44,.40,abs(fract(s/uDash)-.5));
 // Abdruck der gedrehten Schnur
 if(uCord>0.){float x=s*uCord+sd*D/uR*1.35;c*=mix(1.,.58+.5*smoothstep(.18,.62,abs(fract(x)-.5)*2.)+.25*(vn(vec2(s*900.,D*900.))-.5),smoothstep(uR*.9,uR*.2,aa));}
 float hl=0.;if(uHalo>0.){float st=.45+1.1*vn(vec2(s*150.,sd*3.+7.))*vn(vec2(s*37.,sd*9.));hl=uHaloA*(exp(-D/uHalo*2.6)*st*1.1+.5*exp(-D/uHalo*1.0)*smoothstep(.72,.93,vn(vec2(s*520.,sd*D*520.))));hl*=smoothstep(uHalo*2.4,uHalo*1.2,D);}
 o0=uC0*c*uA;o0.b=max(o0.b,hl*uA);o1=uC1*c*uA;}`;

/* ---- Text und Flächen ---- */
SH.txtV = `#version 300 es
in vec3 v;uniform mat4 uVP;uniform vec4 uT;uniform vec2 uCS;uniform float uP,uStag,uRise,uN,uJit;out float vA;out vec2 vL;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
void main(){float k=clamp((uP*(1.+uStag*(uN-1.))-v.z*uStag),0.,1.);float e=1.-pow(1.-k,3.);vec2 p=v.xy*uT.z;p.y+=(1.-e)*uRise*uT.z;if(uJit>0.)p+=uJit*uT.z*vec2(h1(v.z)-.5,h1(v.z+9.)-.5);
 vec2 P=uT.xy+vec2(uCS.x*p.x-uCS.y*p.y,uCS.y*p.x+uCS.x*p.y);vA=smoothstep(0.,.85,k);vL=v.xy;gl_Position=uVP*vec4(P,0,1);}`;
SH.txtF = `#version 300 es
precision highp float;in float vA;in vec2 vL;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;uniform vec4 uC0,uC1,uWipe;uniform float uA;
void main(){float a=vA*uA;a*=smoothstep(uWipe.x,uWipe.x-uWipe.y,vL.x)*smoothstep(uWipe.z,uWipe.z-uWipe.w,vL.y);if(a<=.002)discard;o0=uC0*a;o1=uC1*a;}`;

/* ---- Malerwalze: Farbbahnen und glatt gezogener Putz ---- */
SH.areaV = `#version 300 es
in vec2 q;uniform mat4 uVP;uniform vec4 uRect;out vec2 vP;out vec2 vQ;void main(){vec2 c=.5*(uRect.xy+uRect.zw),h=.5*(uRect.zw-uRect.xy)+vec2(.06);vP=c+q*h;vQ=q;gl_Position=uVP*vec4(vP,0,1);}`;
SH.areaF = `#version 300 es
precision highp float;in vec2 vP;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;uniform vec4 uRect,uC0,uC1;uniform float uEdge,uA,uSeed,uKind,uRad;
${GLSL_NOISE}
void main(){vec2 c=.5*(uRect.xy+uRect.zw),h=.5*(uRect.zw-uRect.xy),d=abs(vP-c)-h+uRad;float D=length(max(d,0.))+min(max(d.x,d.y),0.)-uRad;
 vec2 fq=uKind>1.5?vec2(95.,9.):uKind>.5?vec2(14.,90.):vec2(60.);float n=(fbm(vP*fq+uSeed)-.5)*2.;float k=smoothstep(uEdge,-uEdge,D+n*uEdge);
 if(uKind>.5&&uKind<1.5)k*=mix(1.,smoothstep(.22,.42,fbm(vP*vec2(40.,120.)+uSeed)+.35),smoothstep(-.03,.0,D));
 o0=uC0*k*uA;o1=uC1*k*uA;}`;

/* ---- Körper ---- */
SH.objV = `#version 300 es
in vec3 p,n;in vec2 t;uniform mat4 uVP,uM;uniform float uKindV;uniform vec4 uD0,uD1;out vec3 vP,vN,vO;out vec2 vT;
void main(){vec3 q=p,m=n;
 if(uKindV>.5&&uKindV<1.5){ // Kreppband: ab s>uD0.x um Radius uD0.y aufgerollt, Zugwinkel uD0.z
  float s=q.x,e=uD0.x,R=uD0.y,mx=uD0.z;if(s<e){float g=(e-s);float an=min(g/R,mx);vec2 c=vec2(e-sin(an)*R,R-cos(an)*R);vec2 tg=vec2(-cos(an),sin(an));float rest=g-an*R;c+=tg*rest;float w=sin(q.y*40.+s*9.)*.0012*smoothstep(0.,.1,rest);q=vec3(c.x,q.y*(1.-.04*smoothstep(0.,.2,rest))-.30*rest*smoothstep(0.,.25,rest),c.y+q.z+w);m=vec3(-sin(an),0.,-cos(an))*-1.;m=normalize(vec3(sin(an),0.,cos(an)));}}
 if(uKindV>1.5&&uKindV<2.5){ // Schnur: Auslenkung als Hüllkurve
  float x=q.x;float z=0.,y=0.;float a=uD0.x,ap=uD0.y;float tri=x<ap?clamp((x-uD1.x)/(ap-uD1.x),0.,1.):clamp((uD1.y-x)/(uD1.y-ap),0.,1.);tri=mix(tri,tri*tri*(3.-2.*tri),.12);z+=a*tri;float ph=3.14159*(x-uD1.x)/(uD1.y-uD1.x);z+=uD0.z*(sin(ph*5.)*.8+sin(ph*9.)*.45);y+=uD0.w*(sin(ph*7.)*.9+sin(ph*4.)*.5);q.z+=z+uD1.z;q.y+=y+uD1.w;}
 vec4 w=uM*vec4(q,1);vP=w.xyz;vN=normalize(mat3(uM)*m);vO=p;vT=t;gl_Position=uVP*w;}`;
SH.objF = `#version 300 es
precision highp float;in vec3 vP,vN,vO;in vec2 vT;out vec4 o;uniform int uMat;uniform vec3 uCol;uniform float uRough,uMetal,uEmit,uA,uTime;uniform sampler2D uTex;uniform vec4 uD0,uD1;uniform mat4 uM;uniform vec2 uDim;
${GLSL_NOISE}${GLSL_LIGHT}
vec3 env(vec3 r,float rough){float s=mix(60.,4.,rough);vec3 kd=normalize(uL-vP);float k=pow(max(dot(r,kd),0.),s)*mix(3.5,.6,rough);float win=smoothstep(.55,.95,r.z)*smoothstep(-.35,.6,r.y)*.10;return uLcol*(k*.35+win)*uSpot.z*.10+uAmb*(1.2+r.y)+uFillCol*max(dot(r,uFillDir),0.)*.8;}
// Umgebung für blankes Metall: weiche Lichtwanne links oben, dunkler Raum gegenüber
vec3 studio(vec3 r,float rough){float a=smoothstep(-.55,.75,dot(r,normalize(vec3(-.62,.55,.56))));float b=smoothstep(.55,.95,dot(r,normalize(vec3(-.35,.75,.55))));vec3 P0=uL-vP;float lv=clamp(uSpot.z/dot(P0,P0)*.55,0.,1.6);return uLcol*lv*(.10+.42*a*a+.55*b)+uFillCol*1.6*smoothstep(.1,.9,r.x);}
void main(){vec3 n=normalize(vN),v=normalize(uEye-vP);if(!gl_FrontFacing&&uMat==7)n=-n;vec3 alb=uCol;float rough=uRough,metal=uMetal,sssW=0.;vec3 em=vec3(0);float alpha=uA;
 if(uMat==1){ // gedrehte Baumwollschnur mit Kreide
  float tw=sin((vO.x*1500.+atan(vO.z,vO.y)*1.));n=normalize(n+.55*vec3(tw*.5,0.,0.));alb=mix(uCol,vec3(.72,.16,.12),.35+.35*vn(vec2(vO.x*300.,2.)));alb*=.72+.28*tw;}
 else if(uMat==2){ // gebürstetes Metall
  float g=vO.y/.0675,br=vn(vec2(vO.x*7.,vO.y*1400.))*.6+vn(vec2(vO.x*19.,vO.y*520.))*.4;alb*=(.10+.62*exp(-pow(abs(g+.42)*2.3,2.))+.16*smoothstep(-.1,1.,g))*(.80+.40*br);n=normalize(n+vec3(0.,.05*(br-.5),0.));}
 else if(uMat==3){ // Bildschirm / Karte mit Textur
  vec4 tx=texture(uTex,vT);em=tx.rgb*uEmit;alb=tx.rgb*(1.-min(uEmit,1.));alpha*=tx.a;}
 else if(uMat==4){ // Zollstock
  vec4 tx=texture(uTex,vT);alb=tx.rgb*(.9+.1*vn(vO.xy*vec2(60.,900.)));}
 else if(uMat==5){ // Libelle: Flüssigkeit, Blase
  float x=vT.x,y=vT.y;vec3 lq=mix(vec3(.42,.66,.03),vec3(.80,.95,.12),smoothstep(0.,1.,y));lq*=.65+.5*exp(-pow(abs(y-.72)*7.,2.));float bx=uD0.x;vec2 bd=(vec2(x,y)-vec2(bx,.56))/vec2(.155,.36);float bl=1.-smoothstep(.86,1.,length(bd));float rim=smoothstep(.62,.98,length(bd))*bl;lq=mix(lq,vec3(.93,1.,.62),bl*.72);lq=mix(lq,vec3(.20,.34,.02),rim*.6);lq+=bl*exp(-dot((bd-vec2(-.25,.42))*3.4,(bd-vec2(-.25,.42))*3.4))*1.1;float ln=smoothstep(.010,.005,abs(x-.335))+smoothstep(.010,.005,abs(x-.665));lq=mix(lq,vec3(.02),clamp(ln,0.,1.)*.92);alb=lq*.75;em=lq*.30*uEmit;rough=.12;}
 else if(uMat==6){ // Walzenflor
  float ff=fbm(vec2(vT.x*46.,vT.y*30.))+.6*vn(vec2(vT.x*190.,vT.y*150.));n=normalize(n+.75*vec3(vn(vT*vec2(150.,110.))-.5,vn(vT*vec2(150.,110.)+9.)-.5,0.));alb*=.62+.55*ff;rough=.42;}
 else if(uMat==7){ // Kreppband: feine Querfalten, Oberseite mit Farbe bestrichen
  float cr=vn(vec2(vO.x*900.,vO.y*60.))*.6+vn(vec2(vO.x*340.,vO.y*30.+4.))*.4;n=normalize(n+vec3((cr-.5)*.5,0.,0.));bool top=gl_FrontFacing;float pt=smoothstep(.012,-.012,vO.x-uD0.w+(fbm(vO.xy*vec2(30.,80.))-.5)*.05);vec3 tp=mix(uCol,uD1.rgb,pt*.97);alb=(top?tp:uCol*.93)*(.86+.22*cr);sssW=.25;rough=top?mix(.8,.35,pt):.85;}
 else if(uMat==8){ // Holzgriff
  float g=fbm(vec2(vO.x*14.,vO.y*160.+vO.z*160.));alb*=.62+.6*g;}
 else if(uMat==9){ // Kohle/Glas schwarz
  alb=uCol;}
 vec3 l;vec3 k=keyAt(vP,l);float sh=shadowAt(vP,.0016);float nl=dot(n,l);vec3 F0=mix(vec3(.04),alb,metal);
 vec3 c=alb*(1.-metal)*k*(max(nl,0.)*sh+sssW*max(nl+.5,0.)*.3);c+=F0*k*max(nl,0.)*sh*ggx(n,v,l,max(rough,.08));
 c+=alb*(1.-metal)*(uFillCol*max(dot(n,uFillDir)*.6+.4,0.)+uAmb*(.8+.3*n.y));
 float fr=pow(clamp(1.-dot(n,v),0.,1.),5.);vec3 r=reflect(-v,n);c+=env(r,rough)*mix(F0,vec3(1),fr*(1.-rough*.7));if(metal>.5)c+=studio(r,rough)*F0;
 c+=em;c+=haze(uEye,vP,.5);o=vec4(c*alpha,alpha);}`;
SH.depF = `#version 300 es
precision highp float;out vec4 o;void main(){o=vec4(1);}`;

/* ---- Staub ---- */
SH.dustV = `#version 300 es
in vec2 q;in vec3 p0,v0;in vec4 a;uniform mat4 uVP;uniform vec3 uR,uU,uEye,uL,uLcol,uLdir;uniform vec4 uSpot;uniform float uT,uDrag,uGrav,uScale,uFade,uSwirl;out vec2 vQ;out vec4 vC;out float vSd;out float vKind;
void main(){float t=max(uT-a.z*.06,0.);float k=uDrag*(.6+a.y);vec3 P=p0+v0*(1.-exp(-k*t))/k;P.y-=uGrav*(a.w>.5?.05:1.)*(t-(1.-exp(-2.2*t))/2.2)*.5;
 float f=a.w>.5?1.:.45;P+=uSwirl*f*min(t,2.)*vec3(sin(P.y*9.+a.z*40.+t*1.3),cos(P.x*7.+a.z*31.+t*1.1)+.35,sin(P.x*8.+a.z*17.+t)*.7+.3);
 float grow=a.w>.5?(.35+2.3*(1.-exp(-1.9*t))):1.;float sz=a.x*uScale*grow;P.z=max(P.z,sz*.25+.001);
 float life=a.w>.5?exp(-t*1.15)*smoothstep(0.,.05,t):smoothstep(2.6,.4,t)*smoothstep(0.,.02,t);
 vec3 L=uL-P;float d2=dot(L,L);vec3 l=L/sqrt(d2);float c=dot(-l,uLdir);vec3 K=uLcol*smoothstep(uSpot.y,uSpot.x,c)*uSpot.z/d2;float fw=.55+.8*pow(max(dot(normalize(P-uEye),l)*.5+.5,0.),2.);
 vC=vec4(K*fw,life*uFade*(a.w>.5?.16:.85));vQ=q;vSd=a.z;vKind=a.w;gl_Position=uVP*vec4(P+(uR*q.x+uU*q.y)*sz,1);if(uT<=0.)gl_Position=vec4(2,2,2,1);}`;
SH.dustF = `#version 300 es
precision highp float;in vec2 vQ;in vec4 vC;in float vSd;in float vKind;out vec4 o;uniform vec3 uCol;uniform vec3 uDAmb;
${GLSL_NOISE}
void main(){float r=length(vQ);if(r>1.)discard;float n=fbm(vQ*2.1+vSd*50.);float a=vKind<.5?vC.a*smoothstep(1.,.35,r):vC.a*pow(1.-r,1.4)*smoothstep(.16,.78,n+.22*(1.-r))*1.7;a=min(a,.95);o=vec4(uCol*(vC.rgb*.62+uDAmb)*a,a);}`;

/* ---- Schwebender Staub im Licht ---- */
SH.moteV = `#version 300 es
in vec2 q;in vec4 m;uniform mat4 uVP;uniform vec3 uR,uU,uL,uLcol,uLdir,uC;uniform vec4 uSpot,uBox;uniform float uT;out vec2 vQ;out vec4 vC;
void main(){vec3 P=m.xyz*vec3(uBox.xy,1.)*2.;P.x+=uT*.012*(m.w-.3)+.02*sin(uT*.5+m.w*40.);P.y+=.025*sin(uT*.37+m.w*61.)-uT*.006*m.w;P.xy=uC.xy+(fract((P.xy-uC.xy)/(uBox.xy*2.)+.5)-.5)*uBox.xy*2.;P.z=.02+m.z*uBox.z;
 vec3 L=uL-P;float d2=dot(L,L);vec3 l=L/sqrt(d2);float c=dot(-l,uLdir);vec3 K=uLcol*smoothstep(uSpot.y,uSpot.x,c)*uSpot.z/(d2+.05);vC=vec4(K,.22+.5*fract(m.w*7.3))*uBox.w;vQ=q;gl_Position=uVP*vec4(P+(uR*q.x+uU*q.y)*(.0006+.0016*fract(m.w*13.7)),1);}`;
SH.moteF = `#version 300 es
precision highp float;in vec2 vQ;in vec4 vC;out vec4 o;void main(){float r=dot(vQ,vQ);if(r>1.)discard;o=vec4(vC.rgb*vC.a*(1.-r)*.55,0.);}`;

/* ---- Nachbearbeitung ---- */
SH.copy = `#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D t;uniform float k;void main(){o=vec4(texture(t,u).rgb*k,1);}`;
SH.down = `#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D t;uniform vec2 d;uniform float th;void main(){vec3 c=vec3(0);c+=texture(t,u+d*vec2(-1,-1)).rgb;c+=texture(t,u+d*vec2(1,-1)).rgb;c+=texture(t,u+d*vec2(-1,1)).rgb;c+=texture(t,u+d*vec2(1,1)).rgb;c*=.25;if(th>0.){float m=max(c.r,max(c.g,c.b));c*=smoothstep(th,th+.7,m);c=min(c,vec3(6.));}o=vec4(c,1);}`;
SH.post = `#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D t,b1,b2,b3;uniform float uBloom,uExp,uVig,uGrain,uSeed,uFade,uAsp;uniform vec3 uTint;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 knee(vec3 x){vec3 y=min(x,vec3(.72));vec3 z=max(x-.72,0.);return y+.28*(1.-exp(-z/.28*.82));}
void main(){vec3 c=texture(t,u).rgb;vec3 b=texture(b1,u).rgb*.5+texture(b2,u).rgb*.32+texture(b3,u).rgb*.24;c+=b*uBloom;c*=uExp*uTint;vec2 q=(u-.5)*vec2(uAsp,1.);c*=mix(1.,smoothstep(1.25,.28,length(q)),uVig);
 c=knee(c);vec3 s=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));
 vec2 px=gl_FragCoord.xy;float g=(h(px+uSeed*vec2(17.3,9.1))+h(px*1.0+uSeed*vec2(3.7,29.9)+51.)-1.);float lu=dot(s,vec3(.3,.6,.1));s+=g*uGrain*(.35+.65*smoothstep(.0,.35,lu))*(1.-.55*smoothstep(.6,1.,lu));
 s*=uFade;s+=(h(px+uSeed*7.7+11.)-.5)/255.;o=vec4(s,1);}`;

class Engine {
  constructor(canvas, W, H) {
    this.W = W; this.H = H; canvas.width = W; canvas.height = H;
    const g = this.g = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    for (const e of ['EXT_color_buffer_float', 'EXT_float_blend', 'OES_texture_float_linear']) g.getExtension(e);
    this.aniso = g.getExtension('EXT_texture_filter_anisotropic');
    this.P = {}; const mk = (n, v, f) => { this.P[n] = this.program(v, f, n); };
    mk('wall', SH.quad, SH.wall); mk('seg', SH.segV, SH.segF); mk('txt', SH.txtV, SH.txtF); mk('area', SH.areaV, SH.areaF); mk('obj', SH.objV, SH.objF); mk('dep', SH.objV, SH.depF); mk('dust', SH.dustV, SH.dustF); mk('mote', SH.moteV, SH.moteF); mk('copy', SH.quad, SH.copy); mk('down', SH.quad, SH.down); mk('post', SH.quad, SH.post);
    this.tri = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, this.tri); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    this.sq = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, this.sq); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
    this.mask = this.fbo(W, H, [g.RGBA8, g.RGBA8]); this.scene = this.fbo(W, H, [g.RGBA16F], true); this.acc = this.fbo(W, H, [g.RGBA32F]);
    this.b0 = this.fbo(W >> 1, H >> 1, [g.RGBA16F]); this.b1 = this.fbo(W >> 2, H >> 2, [g.RGBA16F]); this.b2 = this.fbo(W >> 3, H >> 3, [g.RGBA16F]); this.b3 = this.fbo(W >> 5, H >> 5, [g.RGBA16F]); this.b2b = this.fbo(W >> 4, H >> 4, [g.RGBA16F]);
    this.shadow = this.depthFbo(2048); this.white = this.texData(1, 1, new Uint8Array([255, 255, 255, 255])); this.vao = g.createVertexArray(); g.bindVertexArray(this.vao); this.px = new Uint8Array(W * H * 4);
  }
  program(vs, fs, name) {
    const g = this.g, p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw new Error(name + ': ' + g.getShaderInfoLog(h)); g.attachShader(p, h); }
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(name + ': ' + g.getProgramInfoLog(p));
    const U = {}, A = {}; for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { const a = g.getActiveUniform(p, i), n = a.name.replace(/\[0\]$/, ''); U[n] = { l: g.getUniformLocation(p, a.name), t: a.type, a: a.size > 1 }; }
    for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_ATTRIBUTES); i++) { const a = g.getActiveAttrib(p, i); A[a.name] = g.getAttribLocation(p, a.name); } return { p, U, A };
  }
  use(n, u) { const g = this.g, P = this.P[n]; if (this.cur !== P) { g.useProgram(P.p); this.cur = P; } if (u) this.set(u); return P; }
  set(u) { const g = this.g, U = this.cur.U; for (const k in u) { const s = U[k], v = u[k]; if (!s || v == null) continue; const t = s.t; if (t === g.FLOAT) g.uniform1f(s.l, v); else if (t === g.FLOAT_VEC2) g.uniform2fv(s.l, v); else if (t === g.FLOAT_VEC3) g.uniform3fv(s.l, v); else if (t === g.FLOAT_VEC4) g.uniform4fv(s.l, v); else if (t === g.FLOAT_MAT4) g.uniformMatrix4fv(s.l, false, v); else g.uniform1i(s.l, v); } }
  bindTex(unit, tex) { const g = this.g; g.activeTexture(g.TEXTURE0 + unit); g.bindTexture(g.TEXTURE_2D, tex); }
  fbo(w, h, fmts, depth) {
    const g = this.g, f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); const t = fmts.map((F, i) => { const x = g.createTexture(); g.bindTexture(g.TEXTURE_2D, x); g.texStorage2D(g.TEXTURE_2D, 1, F, w, h); for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0 + i, g.TEXTURE_2D, x, 0); return x; });
    g.drawBuffers(fmts.map((_, i) => g.COLOR_ATTACHMENT0 + i)); if (depth) { const r = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, r); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT24, w, h); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, r); }
    if (g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE) throw new Error('fbo ' + w + 'x' + h); return { f, t, w, h };
  }
  depthFbo(n) { const g = this.g, f = g.createFramebuffer(), x = g.createTexture(); g.bindTexture(g.TEXTURE_2D, x); g.texStorage2D(g.TEXTURE_2D, 1, g.DEPTH_COMPONENT24, n, n); for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE], [g.TEXTURE_COMPARE_FUNC, g.LEQUAL]]) g.texParameteri(g.TEXTURE_2D, a, b); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, x, 0); g.drawBuffers([g.NONE]); g.readBuffer(g.NONE); return { f, t: [x], w: n, h: n }; }
  to(F) { const g = this.g; g.bindFramebuffer(g.FRAMEBUFFER, F ? F.f : null); g.viewport(0, 0, F ? F.w : this.W, F ? F.h : this.H); }
  texData(w, h, d) { const g = this.g, x = g.createTexture(); g.bindTexture(g.TEXTURE_2D, x); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, d); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.NEAREST); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.NEAREST); return x; }
  /* Bild oder Canvas als Textur; srgb=true für Farbbilder */
  texImage(src, { srgb = true, repeat = false, tex = null, mip = true, flip = true } = {}) {
    const g = this.g, x = tex || g.createTexture(); g.bindTexture(g.TEXTURE_2D, x); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, flip); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE);
    g.texImage2D(g.TEXTURE_2D, 0, srgb ? g.SRGB8_ALPHA8 : g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, src); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); if (mip) g.generateMipmap(g.TEXTURE_2D);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); const w = repeat ? g.REPEAT : g.CLAMP_TO_EDGE; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, w); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, w); if (this.aniso && mip) g.texParameterf(g.TEXTURE_2D, this.aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4); return x;
  }
  attr(P, name, buf, n, stride = 0, off = 0, div = 0) { const g = this.g, l = P.A[name]; if (l == null || l < 0) return; g.bindBuffer(g.ARRAY_BUFFER, buf); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, n, g.FLOAT, false, stride, off); g.vertexAttribDivisor(l, div); }
  clearAttr() { const g = this.g; for (let i = 0; i < 8; i++) { g.disableVertexAttribArray(i); g.vertexAttribDivisor(i, 0); } }
  buf(d, dyn) { const g = this.g, b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, d instanceof Float32Array ? d : new Float32Array(d), dyn ? g.DYNAMIC_DRAW : g.STATIC_DRAW); return b; }

  /* ---- Geometrie ---- */
  path(pts, dyn) { // Punkte [[x,y],…] -> Segmente mit Bogenlänge
    const d = new Float32Array((pts.length - 1) * 6); let s = 0; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); d.set([a[0], a[1], b[0], b[1], s, s + l], i * 6); s += l; } return { b: this.buf(d, dyn), n: pts.length - 1, len: s, pts };
  }
  repath(p, pts) { const g = this.g, d = p.d || (p.d = new Float32Array((pts.length - 1) * 6)); let s = 0; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = i * 6; d[k] = a[0]; d[k + 1] = a[1]; d[k + 2] = b[0]; d[k + 3] = b[1]; d[k + 4] = s; d[k + 5] = s + l; s += l; } g.bindBuffer(g.ARRAY_BUFFER, p.b); g.bufferData(g.ARRAY_BUFFER, d, g.DYNAMIC_DRAW); p.len = s; p.n = pts.length - 1; return p; }
  text(j) { const R = []; for (let i = 0; i < j.v.length / 3; i++) { const k = j.v[i * 3 + 2]; if (!R[k]) R[k] = [i, 0]; R[k][1]++; } return { b: this.buf(new Float32Array(j.v)), n: j.v.length / 3, w: j.w, k: j.n, let: j.let, R, t: j.t }; }
  /* Text entlang einer Kurve: f(s) -> [x, y, Winkel]; s in Metern ab Textbeginn */
  writeOn(t, f, size, o = {}) {
    const g = this.g, [c0, c1] = this.chan(o.ch || 'W', o.k == null ? 1 : o.k); let P = null; for (let k = 0; k < t.k; k++) { const [x0, x1, ci] = t.let[k], xc = (x0 + x1) / 2, a = o.la ? o.la(k, xc) : 1; if (a <= 0 || !t.R[k]) continue; const sp = o.ws ? (t.t.slice(0, ci).split(' ').length - 1) * o.ws : 0, [X, Y, A] = f((xc + sp) * size + (o.s0 || 0)), dy = (o.dy || 0), c = Math.cos(A), q = Math.sin(A), px = X - c * xc * size - q * dy, py = Y - q * xc * size + c * dy;
      P = this.use('txt', { uVP: this.vp, uT: [px, py, size, 0], uCS: [c, q], uP: 1, uStag: 0, uRise: 0, uN: 1, uJit: 0, uC0: c0, uC1: c1, uA: a * (o.a == null ? 1 : o.a), uWipe: [1e3, .5, 1e3, .3] }); if (!P._on) { this.clearAttr(); } this.attr(P, 'v', t.b, 3); g.drawArrays(g.TRIANGLES, t.R[k][0], t.R[k][1]); }
  }
  mesh(d) { return { b: this.buf(new Float32Array(d.v)), n: d.v.length / 8 }; }

  /* ---- Bildaufbau ---- */
  begin(cam, lamp, sub) {
    const g = this.g, asp = this.W / this.H; let e = cam.eye, t = cam.at; const up0 = [Math.sin(cam.roll || 0), Math.cos(cam.roll || 0), 0], z = V.norm(V.sub(e, t)), x = V.norm(V.cross(up0, z)), y = V.cross(z, x);
    if (cam.ap) { const r = Math.sqrt(sub.l0), a = sub.l1 * 6.28318, lx = sub.lx == null ? r * Math.cos(a) : sub.lx, ly = sub.ly == null ? r * Math.sin(a) : sub.ly; e = V.add(e, V.add(V.mul(x, lx * cam.ap), V.mul(y, ly * cam.ap))); if (cam.focus) t = cam.focus; }
    const pr = M4.persp(cam.fov, asp, .02, 80); pr[8] += (sub.jx * 2) / this.W; pr[9] += (sub.jy * 2) / this.H;
    if (cam.ap && cam.focus) { // Fokuspunkt bleibt an seiner Bildstelle
      const v0 = M4.look(cam.eye, cam.at, up0), f0 = M4.pt(M4.mul(pr, v0), cam.focus), v1 = M4.look(e, V.add(e, V.sub(cam.at, cam.eye)), up0), f1 = M4.pt(M4.mul(pr, v1), cam.focus); pr[8] -= (f0[0] - f1[0]); pr[9] -= (f0[1] - f1[1]); this.view = v1;
    } else this.view = M4.look(e, t, up0);
    this.vp = M4.mul(pr, this.view); this.inv = M4.inv(this.vp); this.eye = e; this.right = x; this.up = y; this.lamp = lamp; this.sub = sub;
    const Lj = V.add(lamp.pos, [(sub.s0 - .5) * 2 * lamp.size, (sub.s1 - .5) * 2 * lamp.size, 0]); this.Lp = Lj; this.Ld = V.norm(V.sub(lamp.at, lamp.pos));
    this.lvp = M4.mul(M4.persp(lamp.sfov || 1.0, 1, .15, 14), M4.look(Lj, lamp.sat || lamp.at, [0, 1, .01]));
    this.L = { uEye: e, uL: Lj, uLcol: lamp.col, uLdir: this.Ld, uSpot: [Math.cos(lamp.in), Math.cos(lamp.out), lamp.pow, 0], uFillDir: V.norm(lamp.fillDir), uFillCol: lamp.fill, uAmb: lamp.amb, uLVP: this.lvp, uEvn: lamp.even || [0, 0, 0, 0], uShadow: 5, uShadowOn: 0, uHaze: lamp.haze || 0 };
    this.meshes = []; this.dusts = []; this.warm = []; this.to(this.mask); g.clearBufferfv(g.COLOR, 0, [0, 0, 0, 0]); g.clearBufferfv(g.COLOR, 1, [0, 0, 0, 0]); g.disable(g.DEPTH_TEST); g.disable(g.CULL_FACE); g.enable(g.BLEND); g.blendEquation(g.MAX); g.blendFunc(g.ONE, g.ONE);
  }
  /* Linie zeichnen. ch: w=weiß r=rot p=Bleistift W=weiße Farbe R=rote Farbe */
  chan(ch, k = 1) { const c0 = [0, 0, 0, 0], c1 = [0, 0, 0, 0]; if (ch === 'w') c0[0] = k; else if (ch === 'r') c0[1] = k; else if (ch === 'p') c0[3] = k; else if (ch === 'W') c1[0] = k; else if (ch === 'R') c1[1] = k; else if (ch === 'S') c1[2] = k; else if (ch === 'M') c1[3] = k; return [c0, c1]; }
  stroke(p, o = {}) {
    const g = this.g, [c0, c1] = this.chan(o.ch || 'r', o.k == null ? 1 : o.k), r = (o.w || .008) / 2, halo = o.halo || 0, to = o.to == null ? p.len : o.to, from = o.from || 0; if (to <= from || o.a === 0) return;
    const P = this.use('seg', { uVP: this.vp, uW: Math.max(r * 1.8 + .002, halo * 2.4), uOff: o.off || [0, 0], uC0: c0, uC1: c1, uR: r, uHalo: halo, uHaloA: o.haloA == null ? .5 : o.haloA, uFrom: from, uTo: to, uA: o.a == null ? 1 : o.a, uCord: o.cord || 0, uSoft: o.soft || 0, uDash: o.dash || 0, uRag: o.rag == null ? .35 : o.rag });
    this.clearAttr(); this.attr(P, 'q', this.sq, 2); this.attr(P, 'ab', p.b, 4, 24, 0, 1); this.attr(P, 's', p.b, 2, 24, 16, 1); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, p.n);
  }
  write(t, x, y, size, o = {}) {
    const g = this.g, [c0, c1] = this.chan(o.ch || 'W'), a = o.rot || 0, w = t.w * size, ox = o.al === 'c' ? -w / 2 : o.al === 'r' ? -w : 0; if (o.a === 0 || o.p === 0) return;
    const P = this.use('txt', { uVP: this.vp, uT: [x + ox * Math.cos(a), y + ox * Math.sin(a), size, 0], uCS: [Math.cos(a), Math.sin(a)], uP: o.p == null ? 1 : o.p, uStag: o.st || 0, uRise: o.rise || 0, uN: t.k, uJit: o.jit || 0, uC0: c0, uC1: c1, uA: o.a == null ? 1 : o.a, uWipe: [o.wx == null ? 1e3 : o.wx, o.ws || .5, o.wy == null ? 1e3 : o.wy, o.wsy || .3] });
    this.clearAttr(); this.attr(P, 'v', t.b, 3); g.drawArrays(g.TRIANGLES, 0, t.n);
  }
  area(rect, o = {}) {
    const g = this.g, [c0, c1] = this.chan(o.ch || 'R', o.k == null ? 1 : o.k); if (rect[2] <= rect[0] || rect[3] <= rect[1] || o.a === 0) return;
    const P = this.use('area', { uVP: this.vp, uRect: rect, uC0: c0, uC1: c1, uEdge: o.edge || .004, uA: o.a == null ? 1 : o.a, uSeed: o.seed || 0, uKind: o.kind || 0, uRad: o.rad || 0 }); this.clearAttr(); this.attr(P, 'q', this.sq, 2); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
  }
  obj(m, M, o = {}) { this.meshes.push([m, M, o]); }
  dust(d, o) { this.dusts.push([d, o]); }
  drawObj(m, M, o, P, dep) {
    const g = this.g; this.set(Object.assign({ uVP: dep ? this.lvp : this.vp, uM: M, uKindV: o.kv || 0, uD0: o.d0 || [0, 0, 0, 0], uD1: o.d1 || [0, 0, 0, 0] }, dep ? {} : { uMat: o.mat || 0, uCol: o.col || [.5, .5, .5], uRough: o.rough == null ? .5 : o.rough, uMetal: o.metal || 0, uEmit: o.emit || 0, uA: o.a == null ? 1 : o.a, uTex: 6, uDim: o.dim || [1, 1] }));
    if (!dep) this.bindTex(6, o.tex || this.white); this.clearAttr(); this.attr(P, 'p', m.b, 3, 32, 0); this.attr(P, 'n', m.b, 3, 32, 12); this.attr(P, 't', m.b, 2, 32, 24); g.drawArrays(g.TRIANGLES, 0, m.n);
  }
  finishSub(o, weight, first) {
    const g = this.g; g.blendEquation(g.FUNC_ADD);
    const cast = this.meshes.filter(m => m[2].cast !== 0 && (m[2].a == null || m[2].a > .5));
    if (cast.length) { this.to(this.shadow); g.disable(g.BLEND); g.enable(g.DEPTH_TEST); g.depthMask(true); g.colorMask(false, false, false, false); g.clearDepth(1); g.clear(g.DEPTH_BUFFER_BIT); const P = this.use('dep'); for (const [m, M, q] of cast) this.drawObj(m, M, q, P, true); g.colorMask(true, true, true, true); }
    this.L.uShadowOn = cast.length ? 1 : 0;
    this.to(this.scene); g.disable(g.BLEND); g.disable(g.DEPTH_TEST); g.depthMask(true); g.clearDepth(1); g.clear(g.DEPTH_BUFFER_BIT);
    this.bindTex(0, o.wall); this.bindTex(1, o.fine); this.bindTex(2, this.mask.t[0]); this.bindTex(3, this.mask.t[1]); this.bindTex(5, this.shadow.t[0]);
    const wm = new Float32Array(24); this.warm.slice(0, 6).forEach((w, i) => wm.set(w, i * 4));
    let P = this.use('wall', Object.assign({ uInv: this.inv, uWall: 0, uFine: 1, uM0: 2, uM1: 3, uTime: o.t, uRelief: o.relief == null ? 1.15 : o.relief, uBase: o.base, uRed: o.red, uWhite: o.white, uWarm: wm, uNWarm: Math.min(6, this.warm.length), uWarmCol: o.warmCol || [1, .62, .28], uClean: o.clean || 0, uWet: o.wet || 0, uOnRed: o.onRed == null ? 1e6 : o.onRed }, this.L));
    this.clearAttr(); this.attr(P, 'p', this.tri, 2); g.drawArrays(g.TRIANGLES, 0, 3);
    if (this.meshes.length) { g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); P = this.use('obj', this.L); for (const [m, M, q] of this.meshes) this.drawObj(m, M, q, P, false); }
    for (const [d, q] of this.dusts) { g.enable(g.DEPTH_TEST); g.depthMask(false); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); P = this.use('dust', Object.assign({ uVP: this.vp, uR: this.right, uU: this.up, uT: q.t, uDrag: q.drag || 5, uGrav: q.grav == null ? .5 : q.grav, uScale: q.scale || 1, uFade: q.fade == null ? 1 : q.fade, uSwirl: q.swirl == null ? .02 : q.swirl, uCol: q.col || o.red, uDAmb: V.add(this.lamp.amb, V.mul(this.lamp.fill, .5)) }, this.L)); this.clearAttr(); this.attr(P, 'q', this.sq, 2); this.attr(P, 'p0', d.b, 3, 40, 0, 1); this.attr(P, 'v0', d.b, 3, 40, 12, 1); this.attr(P, 'a', d.b, 4, 40, 24, 1); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, d.n); g.depthMask(true); }
    if (o.motes) { if (!this.moteB) { const r = rng(77), d = []; for (let i = 0; i < 420; i++) d.push(r() - .5, r() - .5, r(), r()); this.moteB = this.buf(d); } g.enable(g.DEPTH_TEST); g.depthMask(false); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); P = this.use('mote', Object.assign({ uVP: this.vp, uR: this.right, uU: this.up, uC: o.motes.c, uBox: o.motes.box, uT: o.t }, this.L)); this.clearAttr(); this.attr(P, 'q', this.sq, 2); this.attr(P, 'm', this.moteB, 4, 16, 0, 1); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, o.motes.n || 420); g.depthMask(true); }
    // in den Sammelpuffer
    this.to(this.acc); g.disable(g.DEPTH_TEST); if (first) { g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); } g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); this.bindTex(0, this.scene.t[0]); P = this.use('copy', { t: 0, k: weight }); this.clearAttr(); this.attr(P, 'p', this.tri, 2); g.drawArrays(g.TRIANGLES, 0, 3); g.disable(g.BLEND);
  }
  full(P) { const g = this.g; this.clearAttr(); this.attr(P, 'p', this.tri, 2); g.drawArrays(g.TRIANGLES, 0, 3); }
  post(o) {
    const g = this.g; g.disable(g.BLEND); g.disable(g.DEPTH_TEST); let src = this.acc; for (const [d, th] of [[this.b0, o.th || .85], [this.b1, 0], [this.b2, 0], [this.b2b, 0], [this.b3, 0]]) { this.to(d); this.bindTex(0, src.t[0]); this.full(this.use('down', { t: 0, d: [1 / src.w, 1 / src.h], th })); src = d; }
    this.to(null); this.bindTex(0, this.acc.t[0]); this.bindTex(1, this.b1.t[0]); this.bindTex(2, this.b2.t[0]); this.bindTex(3, this.b3.t[0]);
    this.full(this.use('post', { t: 0, b1: 1, b2: 2, b3: 3, uBloom: o.bloom == null ? .55 : o.bloom, uExp: o.exp || 1, uVig: o.vig == null ? .55 : o.vig, uGrain: o.grain == null ? .028 : o.grain, uSeed: (o.frame || 0) % 997, uFade: o.fade == null ? 1 : o.fade, uAsp: this.W / this.H, uTint: o.tint || [1, 1, 1] }));
  }
  read() { const g = this.g; g.bindFramebuffer(g.FRAMEBUFFER, null); g.readPixels(0, 0, this.W, this.H, g.RGBA, g.UNSIGNED_BYTE, this.px); return this.px; }
}

/* ---- Netze ---- */
const Mesh = {
  tri(v, a, b, c) { for (const p of [a, b, c]) v.push(...p); },
  /* Quader mit runden Ecken in der Fläche (Radius r) und kleiner Fase f; UV der Vorderseite 0..1 */
  rbox(w, h, d, r, f = .0008, seg = 8) {
    const v = [], ring = []; r = Math.min(r, w / 2, h / 2); for (let q = 0; q < 4; q++) for (let i = 0; i <= seg; i++) { const a = (q + i / seg) * Math.PI / 2, cx = (q === 0 || q === 3 ? 1 : -1) * (w / 2 - r), cy = (q < 2 ? 1 : -1) * (h / 2 - r); ring.push([cx, cy, Math.cos(a), Math.sin(a)]); }
    const L = (k, z, nz) => { const [cx, cy, c, s] = ring[(k + ring.length) % ring.length]; return { c, s, p: g => [cx + c * (r - g), cy + s * (r - g), z] }; }; const n = ring.length, P = (k, g, z) => { const R = ring[k % n]; return [R[0] + R[2] * (r - g), R[1] + R[3] * (r - g), z]; };
    const vt = (p, nn) => [...p, ...nn, p[0] / w + .5, p[1] / h + .5];
    for (let k = 0; k < n; k++) { const k2 = (k + 1) % n, N1 = [ring[k][2], ring[k][3], 0], N2 = [ring[k2][2], ring[k2][3], 0], z1 = d / 2, z0 = -d / 2;
      Mesh.tri(v, vt([0, 0, z1], [0, 0, 1]), vt(P(k, f, z1), [0, 0, 1]), vt(P(k2, f, z1), [0, 0, 1])); Mesh.tri(v, vt([0, 0, z0], [0, 0, -1]), vt(P(k2, f, z0), [0, 0, -1]), vt(P(k, f, z0), [0, 0, -1]));
      const S = (ga, za, gb, zb, na, nb) => { const n1 = V.norm([N1[0] * na[0], N1[1] * na[0], na[1]]), n2 = V.norm([N2[0] * na[0], N2[1] * na[0], na[1]]), n3 = V.norm([N1[0] * nb[0], N1[1] * nb[0], nb[1]]), n4 = V.norm([N2[0] * nb[0], N2[1] * nb[0], nb[1]]); Mesh.tri(v, vt(P(k, ga, za), n1), vt(P(k, gb, zb), n3), vt(P(k2, gb, zb), n4)); Mesh.tri(v, vt(P(k, ga, za), n1), vt(P(k2, gb, zb), n4), vt(P(k2, ga, za), n2)); };
      S(f, z1, 0, z1 - f, [.35, 1], [1, .35]); S(0, z1 - f, 0, z0 + f, [1, 0], [1, 0]); S(0, z0 + f, f, z0, [1, -.35], [.35, -1]); }
    return { v };
  },
  /* Ebene in der Vorderseite (für Bildschirm) mit runden Ecken */
  rplane(w, h, r, seg = 10) { const v = []; const ring = []; for (let q = 0; q < 4; q++) for (let i = 0; i <= seg; i++) { const a = (q + i / seg) * Math.PI / 2, cx = (q === 0 || q === 3 ? 1 : -1) * (w / 2 - r), cy = (q < 2 ? 1 : -1) * (h / 2 - r); ring.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } const vt = p => [p[0], p[1], 0, 0, 0, 1, p[0] / w + .5, p[1] / h + .5]; for (let k = 0; k < ring.length; k++) Mesh.tri(v, vt([0, 0]), vt(ring[k]), vt(ring[(k + 1) % ring.length])); return { v }; },
  /* Rohr entlang x (Schnur) */
  rod(x0, x1, r, nx, na = 10) { const v = []; const P = (i, j) => { const x = x0 + (x1 - x0) * i / nx, a = j / na * 2 * Math.PI; return [x, r * Math.cos(a), r * Math.sin(a), 0, Math.cos(a), Math.sin(a), i / nx, j / na]; }; for (let i = 0; i < nx; i++) for (let j = 0; j < na; j++) { const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1); Mesh.tri(v, a, b, c); Mesh.tri(v, a, c, d); } return { v }; },
  /* Zylinder entlang x mit Kappen */
  cyl(L, r, na = 40, cap = true) { const v = []; for (let j = 0; j < na; j++) { const a = j / na * 2 * Math.PI, b = (j + 1) / na * 2 * Math.PI, A = [Math.cos(a), Math.sin(a)], B = [Math.cos(b), Math.sin(b)], p = (x, q, t) => [x, q[0] * r, q[1] * r, 0, q[0], q[1], x / L + .5, t]; Mesh.tri(v, p(-L / 2, A, j / na), p(L / 2, A, j / na), p(L / 2, B, (j + 1) / na)); Mesh.tri(v, p(-L / 2, A, j / na), p(L / 2, B, (j + 1) / na), p(-L / 2, B, (j + 1) / na)); if (cap) for (const s of [-1, 1]) Mesh.tri(v, [s * L / 2, 0, 0, s, 0, 0, 0, 0], [s * L / 2, A[0] * r, A[1] * r, s, 0, 0, 0, 0], [s * L / 2, B[0] * r, B[1] * r, s, 0, 0, 0, 0]); } return { v }; },
  /* Rohr entlang beliebiger 3D-Punkte */
  tube(pts, r, na = 12) { const v = [], T = pts.map((p, i) => V.norm(V.sub(pts[Math.min(i + 1, pts.length - 1)], pts[Math.max(i - 1, 0)]))); let u = Math.abs(T[0][1]) < .9 ? [0, 1, 0] : [1, 0, 0]; const F = T.map(t => { const b = V.norm(V.cross(t, u)); u = V.cross(b, t); return [u, b]; }); const P = (i, j) => { const a = j / na * 2 * Math.PI, d = V.add(V.mul(F[i][0], Math.cos(a)), V.mul(F[i][1], Math.sin(a))); return [...V.add(pts[i], V.mul(d, r)), ...d, i / pts.length, j / na]; }; for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < na; j++) { const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1); Mesh.tri(v, a, b, c); Mesh.tri(v, a, c, d); } return { v }; },
  /* Band entlang x (0..L), Breite w, fein unterteilt zum Aufrollen */
  strip(L, w, nx, z = .0004) { const v = []; const P = (i, j) => [L * i / nx, w * (j - .5), z, 0, 0, 1, i / nx, j]; for (let i = 0; i < nx; i++) { const a = P(i, 0), b = P(i + 1, 0), c = P(i + 1, 1), d = P(i, 1); Mesh.tri(v, a, b, c); Mesh.tri(v, a, c, d); } return { v }; }
};
/* Staubteilchen entlang der Linie */
function dustCloud(eng, o) {
  const r = rng(o.seed || 1), n = o.n + (o.puffs || 0), d = new Float32Array(n * 10), gs = () => { let s = 0; for (let i = 0; i < 4; i++) s += r(); return (s - 2) * 1.0; };
  for (let i = 0; i < n; i++) { const puff = i >= o.n, x = mix(o.x0, o.x1, r()), y = o.y ? o.y(x, r) : 0, sp = (o.v || .5) * (.25 + 1.5 * r() * r()) * (puff ? .55 : 1), up = r() < .5 ? -1 : 1, a = Math.abs(gs()) * .9; d.set([x, y, .002 + r() * .004, gs() * sp * .5, up * sp * (.35 + a), sp * (.25 + 1.1 * r()) * (o.vz || 1), puff ? (.020 + .060 * r() * r()) * (o.ps || 1) : (.0006 + .0019 * r() * r()) * (o.gs || 1), r(), r(), puff ? 1 : 0], i * 10); }
  return { b: eng.buf(d), n };
}

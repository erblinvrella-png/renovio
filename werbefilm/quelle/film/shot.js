/* node shot.js <seite.html> <teilbilder> <ausgabeordner> t1 t2 … [--w 1920 --h 1080] */
const S=require('./serve.js');(async()=>{const a=process.argv.slice(2),o={page:a[0]};let w=1920,h=1080;const ts=[];for(let i=3;i<a.length;i++){if(a[i]==='--w')w=+a[++i];else if(a[i]==='--h')h=+a[++i];else ts.push(a[i]);}
const s=await S.start({page:a[0],w,h});s.on((b,n)=>S.png(b,w,h,`${a[2]}/${n}.png`));for(const t of ts){const ms=await s.pg.evaluate(([t,n,nm])=>window.shot(t,n,{name:nm}),[+t,+a[1],'t'+t]);console.log('t='+t,Math.round(ms)+' ms');}await s.close();})();

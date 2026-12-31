// P2P rooms: the host phone/PC runs the match
function makeNet(host,code,info){
const H={},on=(e,f)=>H[e]=f,fire=(e,d)=>H[e]&&H[e](d),net={id:'host',on};
const peer=host?new Peer('tfps-'+code):new Peer();
peer.on('error',e=>{const t=e.type==='peer-unavailable'?'الكود غلط أو الغرفة مسكرة':'خطأ اتصال: '+e.type;if(playing)say(t);else{alert(t);location.reload()}});
if(!host){let c;peer.on('open',id=>{net.id=id;c=peer.connect('tfps-'+code);c.on('open',()=>c.send({e:'join',d:info}));c.on('data',m=>fire(m.e,m.d));c.on('close',()=>say('انقطع الاتصال بالمضيف'))});
 net.emit=(e,d)=>c&&c.open&&c.send({e,d})}
else{const P={},conns={},loot={};let left=180,round=1,pause=0;
 const to=(id,e,d)=>id==='host'?fire(e,d):conns[id]&&conns[id].send({e,d}),all=(e,d,not)=>Object.keys(P).forEach(id=>id!==not&&to(id,e,d));
 function handle(id,e,d){const p=P[id];if(!d&&d!==0)return;
  if(e==='join'){if(p||Object.keys(P).length>=8)return;P[id]={id,name:String(d.name||'Player').slice(0,12),team:d.team?1:0,x:0,y:0,z:0,ry:0,hp:250,armor:0,k:0,d:0,last:0};return to(id,'welcome',{map:info.map,teams:info.teams})}
  if(!p)return;
  if(e==='state')for(const k of['x','y','z','ry','c'])p[k]=+d[k]||0;
  if(e==='shot')all('shot',d,id);
  if(e==='hit'){const t=P[d.id],g=WEAPONS[d.w],now=Date.now();if(!t||!g||t===p||p.hp<=0||t.hp<=0||now-p.last<g.gap*700||pause||(info.teams&&p.team===t.team))return;p.last=now;
   const dmg=d.head?g.head:g.dmg,soak=Math.min(t.armor,dmg/2);t.armor-=soak;t.hp-=dmg-soak;
   if(t.hp<=0){t.hp=0;p.k++;t.d++;all('kill',{id,a:p.name,b:t.name,head:d.head});setTimeout(()=>{t.hp=250;t.armor=0;to(t.id,'respawn')},3000)}}
  if(e==='loot'){if(!(d>=0&&d<6)||p.hp<=0||loot[d]>Date.now())return;loot[d]=Date.now()+15000;const type=['hp','armor','ammo'][d%3];if(type==='hp')p.hp=Math.min(250,p.hp+80);if(type==='armor')p.armor=100;to(id,'got',type);all('taken',d)}}
 function tick(){if(pause){if(!--pause){left=180;round++;for(const p of Object.values(P)){p.k=p.d=p.armor=0;p.hp=250}}return}all('time',{s:--left,r:round});if(left>0)return;pause=8;const l=Object.values(P);let w;if(info.teams){const t=[0,1].map(n=>l.filter(p=>p.team===n).reduce((a,p)=>a+p.k,0));w=t[0]===t[1]?'تعادل':t[0]>t[1]?'الفريق الأزرق':'الفريق الأحمر'}else{const s=l.sort((a,b)=>b.k-a.k);w=s[1]&&s[0].k===s[1].k?'تعادل':s[0].name}all('over',w)}
 net.emit=(e,d)=>handle('host',e,d);
 peer.on('open',()=>{handle('host','join',info);setInterval(()=>all('snap',Object.values(P)),50);setInterval(tick,1000)});
 peer.on('connection',c=>{conns[c.peer]=c;c.on('data',m=>m&&handle(c.peer,m.e,m.d));c.on('close',()=>{delete P[c.peer];delete conns[c.peer]})})}
net.volatile={emit:(e,d)=>net.emit(e,d)};return net}

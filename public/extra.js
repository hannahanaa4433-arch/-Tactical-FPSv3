const P=load('profile',{name:'',money:0,own:['m4','scout','p1'],eq:{ar:'m4',sn:'scout',pi:'p1'}}),keep=()=>store('profile',P);
function equip(id){const w=WEAPONS[id];P.eq[w.slot]=id;GUN[w.slot]={...w,id};ammo[w.slot]=w.mag;keep()}
Object.values(P.eq).forEach(equip);
// mouse: each button does only its bound action
let mb=0;function buttons(bits){for(const[b,n]of[[1,0],[2,2],[4,1]]){const a=action('Mouse'+n);if(!a)continue;if(bits&b&&!(mb&b)){press(a);keys[a]=1}if(!(bits&b)&&mb&b)keys[a]=0}mb=bits}
const ok=()=>playing&&el.hidden&&!free&&!$('over');
for(const t of['pointerdown','pointermove','pointerup'])addEventListener(t,e=>{if(e.pointerType==='mouse'&&(ok()||t==='pointerup'))buttons(e.buttons)});
window.nm=(x,y,b)=>{if(!ok())return;$('touch').hidden=true;look(x,y);buttons(b)};
lock=()=>{if(window.Native)Native.capture(true);else if($('touch').hidden&&R.domElement.requestPointerLock)R.domElement.requestPointerLock()};
const exit=document.exitPointerLock;document.exitPointerLock=()=>{window.Native&&Native.capture(false);exit&&exit.call(document)};
// settings extras
const baseRender=render;render=()=>{baseRender();el.insertAdjacentHTML('afterbegin','<label>حساسية اللمس <input id="ts" type="range" min="1" max="6" step=".5" value="'+(O.tsens||2)+'"></label><label>شفافية الأزرار <input id="op" type="range" min=".2" max="1" step=".1" value="'+(O.op||.8)+'"></label>');
 $('ts').oninput=e=>{O.tsens=+e.target.value;apply()};$('op').oninput=e=>{O.op=+e.target.value;$('touch').style.opacity=O.op;apply()}};$('touch').style.opacity=O.op||.8;
// UI
document.head.insertAdjacentHTML('beforeend','<style>#menu{background:radial-gradient(circle at 50% 0,#8a2c12ee,#090b12 70%)}#menu h2{font-size:48px;margin:0;color:#ffb020;text-shadow:0 0 30px #ff5a00;letter-spacing:4px}#mode,#go{display:none}#menu button{background:linear-gradient(#ff7a1a,#b3300a);border:0;font-weight:700;clip-path:polygon(6% 0,100% 0,94% 100%,0 100%)}#bar{position:fixed;left:50%;bottom:8px;width:240px;height:16px;margin-left:-120px;background:#0009;border:1px solid #fff6;pointer-events:none}#bar i{display:block;height:100%}#blood{position:fixed;inset:0;pointer-events:none;box-shadow:inset 0 0 120px #c00;opacity:0}.full{position:fixed;inset:0;z-index:10;background:#000e;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;overflow:auto}.full b{font-size:60px;color:#ffb020}.full button{padding:10px 28px;background:#b3300a;color:#fff;border:0;border-radius:8px}</style>');
document.body.insertAdjacentHTML('beforeend','<div id="bar" hidden><i></i></div><div id="blood"></div>');
$('name').value=P.name;$('name').oninput=()=>{P.name=$('name').value;keep()};$('code').placeholder='حط كود جماعي';
function full(id,html){$(id)&&$(id).remove();const d=document.createElement('div');d.id=id;d.className='full';d.innerHTML=html;document.body.append(d);return d}
const btn=(t,f,before)=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;$('menu').insertBefore(b,before||$('go'));return b};
const run=m=>{$('mode').value=m;$('go').disabled=false;$('go').click();if(playing)lock()};
btn('🎯 تدريب',()=>run('train'));btn('👑 إنشاء غرفة',()=>run('host'));btn('🔗 دخول بالكود',()=>run('join'));
function shop(){const d=full('shop','<h3>المتجر | رصيدك $'+P.money+'</h3>'+Object.entries(WEAPONS).map(([id,w])=>'<button data-w="'+id+'">'+w.n+' | ضرر '+w.dmg+' | '+(P.eq[w.slot]===id?'✔ مجهز':P.own.includes(id)?'جهّز':'$'+w.price)+'</button>').join('')+'<button id="sx">رجوع</button>');
 d.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{const id=b.dataset.w,w=WEAPONS[id];if(!P.own.includes(id)){if(P.money<w.price)return alert('رصيدك ما يكفي');P.money-=w.price;P.own.push(id)}equip(id);model();shop()});$('sx').onclick=()=>d.remove()}
btn('🛒 المتجر',shop);
function showCode(code){const d=full('over','<p>كود الغرفة، أرسله لجماعتك</p><b>'+code+'</b><button>ابدأ</button>');d.querySelector('button').onclick=()=>{d.remove();lock()}}
function onKill(k){if(k.id===sock.id){P.money+=100;keep();say('+$100')}}
function onOver(w){free=true;document.exitPointerLock();const d=full('over','<p>انتهى الراوند، الفائز</p><b id="w"></b><p>الراوند الجاي بعد 8 ثواني</p>');$('w').textContent=w;setTimeout(()=>{d.remove();free=false;spawn();lock()},8000)}
let clock='';function onTime(t){clock='⏱ '+(t.s/60|0)+':'+String(t.s%60).padStart(2,'0')+' | راوند '+t.r}
// map props
const baseBuild=build;build=map=>{baseBuild(map);for(const[x,z]of[[-20,-10],[20,-14],[-24,14],[24,16],[4,-6],[-4,14]]){box(x,0,z,1.4,1.4,1.4,'wood');box(x+1.5,0,z,1.4,1.4,1.4,'wood');box(x+.7,1.4,z,1.2,1.2,1.2,'wood')}
 for(const x of[-30,-15,15,30])for(const z of[-32,32]){box(x,0,z,.2,4,.2,'blue');const l=new THREE.Mesh(new THREE.SphereGeometry(.25),new THREE.MeshBasicMaterial({color:0xfff0b0}));l.position.set(x,4.2,z);S.add(l)}};
// vfx + sound
const parts=[],pg=new THREE.BoxGeometry(.07,.07,.07);
function burst(p,c){const m=new THREE.MeshBasicMaterial({color:c});for(let i=0;i<12;i++){const o=new THREE.Mesh(pg,m);o.position.copy(p);o.u=new V(Math.random()*4-2,Math.random()*4,Math.random()*4-2);o.t=.5;S.add(o);parts.push(o)}}
const tone=sound;sound=(f,d,v,type='sawtooth',pan=0)=>{tone(f,d,v,type,pan);if(!AC||type!=='sawtooth')return;const n=AC.sampleRate*d*1.5|0,b=AC.createBuffer(1,n,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/n,4);const s=AC.createBufferSource(),g=AC.createGain(),l=AC.createBiquadFilter();l.type='lowpass';l.frequency.value=f*12;g.gain.value=v*2.5;s.buffer=b;s.connect(l).connect(g).connect(AC.destination);s.start()};
let lastHp=250,hurtT=0,prevT=performance.now();
(function tick(now){requestAnimationFrame(tick);const dt=Math.max(0,Math.min(.05,(now-prevT)/1000||0));prevT=now;
 for(let i=parts.length-1;i>=0;i--){const o=parts[i];o.u.y-=12*dt;o.position.addScaledVector(o.u,dt);if((o.t-=dt)<0){S.remove(o);parts.splice(i,1)}}
 if(hp<lastHp){hurtT=1;sound(90,.2,.2,'square')}lastHp=hp;hurtT=Math.max(0,hurtT-dt*2);$('blood').style.opacity=Math.max(hurtT,playing&&hp<70?.4:0);
 $('bar').hidden=!playing;const i=$('bar').firstChild;i.style.width=Math.max(0,hp/2.5)+'%';i.style.background=hp>120?'#3d5':hp>60?'#fa2':'#e33';
 if(playing&&clock)$('x').dataset.c=clock,document.title=clock,$('timer').textContent=clock+' | $'+P.money;
 view.rotation.x=reload>0?-Math.sin((1.6-reload)/1.6*Math.PI)*.9:Math.max(0,cd)*(GUN[gun].kick*3)})(prevT);
document.body.insertAdjacentHTML('beforeend','<div id="timer" style="position:fixed;top:56px;width:100%;text-align:center;pointer-events:none"></div>');
R.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&ok()&&!document.pointerLockElement){$('touch').hidden=true;lock()}});

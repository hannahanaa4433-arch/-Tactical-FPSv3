const load=(k,d)=>{try{return{...d,...JSON.parse(localStorage.getItem(k))}}catch(e){return d}},store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const NAMES={KeyW:'قدام',KeyS:'ورا',KeyA:'يسار',KeyD:'يمين',Space:'قفز',KeyC:'انحناء',ShiftLeft:'ركض',KeyR:'تلقيم',fire:'إطلاق',ads:'منظار',Digit1:'سلاح 1',Digit2:'سلاح 2',Digit3:'سلاح 3'};
const DEF={};for(const k in NAMES)DEF[k]=k;DEF.fire='Mouse0';DEF.ads='Mouse2';
let B=load('binds',DEF),O=load('opts',{sens:3,gfx:'high',size:62}),pos=load('pos',{}),waiting=null,editing=false,free=false;
const action=code=>Object.keys(B).find(k=>B[k]===code);
const el=document.createElement('div');el.id='set';el.hidden=true;document.body.append(el);
const done=document.createElement('button');done.id='done';done.textContent='تم';done.hidden=true;document.body.append(done);
function apply(){sens=O.sens;R.setPixelRatio(O.gfx==='low'?.75:O.gfx==='mid'?1:Math.min(devicePixelRatio,2));sun.castShadow=O.gfx!=='low';onresize();
 document.querySelectorAll('#touch button').forEach(b=>{b.style.width=b.style.height=O.size+'px';const p=pos[b.dataset.k];if(p)Object.assign(b.style,{left:p[0]*100+'%',top:p[1]*100+'%',right:'auto',bottom:'auto'})});store('opts',O)}
function render(){el.innerHTML='<h3>الإعدادات</h3><label>الحساسية <input id="s" type="range" min="1" max="8" step=".5" value="'+O.sens+'"></label><label>الرسومات <select id="q"><option value="low">واطية</option><option value="mid">وسط</option><option value="high">عالية</option></select></label><label>حجم أزرار اللمس <input id="z" type="range" min="44" max="96" value="'+O.size+'"></label><button id="mv">حرّك أزرار اللمس</button>'+Object.keys(NAMES).map(k=>'<button data-b="'+k+'">'+NAMES[k]+': '+(waiting===k?'اضغط الزر...':B[k])+'</button>').join('')+'<button id="rs">الافتراضي</button><button id="cl">رجوع للعبة</button>';
 $('q').value=O.gfx;$('s').oninput=e=>{O.sens=+e.target.value;apply()};$('q').onchange=e=>{O.gfx=e.target.value;apply()};$('z').oninput=e=>{O.size=+e.target.value;apply()};
 el.querySelectorAll('[data-b]').forEach(b=>b.onclick=e=>{e.stopPropagation();setTimeout(()=>{waiting=b.dataset.b;render()})});
 $('rs').onclick=()=>{B={...DEF};pos={};store('binds',B);store('pos',pos);location.reload()};$('cl').onclick=()=>toggle(false);
 $('mv').onclick=()=>{editing=true;el.hidden=true;done.hidden=false;$('touch').hidden=false}}
function toggle(v){el.hidden=!v;waiting=null;for(const k in keys)keys[k]=0;if(v){render();document.exitPointerLock&&document.exitPointerLock()}else{free=false;lock()}}
function lock(){if($('touch').hidden&&R.domElement.requestPointerLock)R.domElement.requestPointerLock()}
done.onclick=()=>{editing=false;done.hidden=true;store('pos',pos);toggle(true)};
function bind(code){B[waiting]=code;waiting=null;store('binds',B);render()}
addEventListener('keydown',e=>{if(!playing)return;if(waiting){e.preventDefault();e.stopImmediatePropagation();return bind(e.code)}
 if(e.code==='Escape'){e.stopImmediatePropagation();toggle(el.hidden)}if(e.code==='F2'){e.preventDefault();free=!free;free?document.exitPointerLock():lock();document.body.classList.toggle('free',free)}},true);
addEventListener('mousedown',e=>{if(waiting){e.stopImmediatePropagation();bind('Mouse'+e.button)}},true);
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&playing&&!free&&el.hidden)toggle(true)});
addEventListener('pointerdown',e=>{const b=e.target;if(!editing||!b.dataset.k)return;e.stopImmediatePropagation();
 const mv=m=>{const p=pos[b.dataset.k]=[(m.clientX-O.size/2)/innerWidth,(m.clientY-O.size/2)/innerHeight];apply()};
 const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up)};addEventListener('pointermove',mv);addEventListener('pointerup',up)},true);
const gear=document.createElement('button');gear.id='gear';gear.textContent='⚙';gear.onclick=()=>playing&&toggle(true);document.body.append(gear);

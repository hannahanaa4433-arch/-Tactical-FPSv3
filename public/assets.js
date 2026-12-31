const MODELS={},loader=new THREE.GLTFLoader();
const fail=()=>say('تعذر تحميل مجسم');
function loadOBJ(n){new THREE.MTLLoader().setPath('assets/').load(n+'.mtl',m=>{m.preload();new THREE.OBJLoader().setMaterials(m).setPath('assets/').load(n+'.obj',o=>{o.traverse(c=>{if(c.isMesh)c.castShadow=c.receiveShadow=true});MODELS[n]=o;ready(n)},undefined,fail)},undefined,fail)}
// weapons: barrel points +X in the files
const flashMesh=new THREE.Mesh(new THREE.SphereGeometry(.05,8,6),new THREE.MeshBasicMaterial({color:0xffcc55,transparent:true,blending:THREE.AdditiveBlending}));
const baseModel=model;
model=function(){baseModel();const{file:n,len}=GUN[gun],src=MODELS[n];if(!src)return;view.children.slice(0,4).forEach(c=>view.remove(c));
 const o=src.clone(),b=new THREE.Box3().setFromObject(o),s=b.getSize(new V()),c=b.getCenter(new V()),k=len/s.x,w=new THREE.Group();o.position.copy(c).negate();w.add(o);w.scale.setScalar(k);w.rotation.y=Math.PI/2;view.add(w);
 flashMesh.position.set(0,.03,-len/2-.03);view.add(flashMesh)};
// buildings: [file, x, z, width, depth, height] in file units
const HOUSE=[['1Story_Sign_Mat',2.15,2.15,1.79],['2Story_Balcony_Mat',2.16,2.53,2.94],['2Story_Columns_Mat',2.16,2.49,2.77],['3Story_Small_Mat',1.91,2.06,3.85],['4Story_Mat',2.42,2.53,5.09],['6Story_Stack_Mat',2.16,2.5,7.8]],K=2.6,placed=[];
function house(i,x,z,ry,solid){const[n,w,d,h]=HOUSE[i];placed.push({n,x,z,ry});if(solid){const sx=w*K,sz=d*K;solids.push({x,y:0,z,w:sx,h:h*K,d:sz});
  const hit=new THREE.Mesh(new THREE.BoxGeometry(sx,h*K,sz),new THREE.MeshBasicMaterial({visible:false}));hit.position.set(x,h*K/2,z);hit.updateMatrixWorld();S.add(hit);meshes.push(hit)}ready(n)}
function ready(n){for(const p of placed)if(p.n===n&&MODELS[n]&&!p.done){p.done=1;const o=MODELS[n].clone();o.scale.setScalar(K);o.position.set(p.x,0,p.z);o.rotation.y=p.ry;S.add(o)}
 if(GUN[gun].file===n)model()}
function scenery(map){if(map==='town')[-22,-8,8,22].forEach((x,i)=>{house(i,x,2,0,true);house((i+2)%6,x,20,Math.PI,true)});
 for(let i=-4;i<=4;i++){const p=i*9;house((i+10)%6,p,-42,0);house((i+13)%6,p,42,Math.PI);house((i+11)%6,-42,p,Math.PI/2);house((i+14)%6,42,p,-Math.PI/2)}}
// soldiers
let GLTF=null;loader.load('assets/Soldier.glb',g=>GLTF=g,undefined,fail);
const hidden=new THREE.MeshBasicMaterial({visible:false}),live=[];
function dress(g){const col=g.children.find(c=>c.isMesh).material.color.clone();g.children.forEach(c=>{c.traverse(m=>{if(m.isMesh){m.material=hidden;m.castShadow=false}})});
 const m=THREE.SkeletonUtils.clone(GLTF.scene);m.traverse(c=>{if(c.isMesh){c.castShadow=true;c.frustumCulled=false;c.material=c.material.clone();c.material.color.lerp(col,.45);c.raycast=()=>{}}});g.add(m);
 const mixer=new THREE.AnimationMixer(m),a={};for(const n of['Idle','Walk','Run']){a[n]=mixer.clipAction(GLTF.animations.find(x=>x.name===n));a[n].play();a[n].weight=n==='Idle'?1:0}
 g.model=m;live.push({g,mixer,a,last:g.position.clone(),v:0})}
// sky dome
S.add(new THREE.Mesh(new THREE.SphereGeometry(150,24,12),new THREE.ShaderMaterial({side:THREE.BackSide,fog:false,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){float h=max(normalize(p).y,0.);gl_FragColor=vec4(mix(vec3(.75,.8,.85),vec3(.15,.35,.7),pow(h,.5)),1.);}'})));
let prev=performance.now(),lastK=0,streak=0;
(function anim(now){requestAnimationFrame(anim);const dt=Math.min(.05,Math.max(.001,(now-prev)/1000||.016));prev=now;
 if(GLTF)for(const g of[...Object.values(others),...bots])if(!g.model)dress(g);
 for(let i=live.length-1;i>=0;i--){const s=live[i];if(!s.g.parent){live.splice(i,1);continue}const d=s.g.position.distanceTo(s.last);s.last.copy(s.g.position);s.v+=(Math.min(10,d/dt)-s.v)*Math.min(1,dt*8);
  const want=s.v<.4?'Idle':s.v<6?'Walk':'Run';for(const n in s.a)s.a[n].weight+=((n===want?1:0)-s.a[n].weight)*Math.min(1,dt*8);s.mixer.update(dt)}
 flashMesh.visible=flash.intensity>.8;flashMesh.scale.setScalar(.6+Math.random());
 if(hp<=0)streak=0;if(kills>lastK){streak+=kills-lastK;say(['قتلة!','دبل كيل!','تربل كيل!','ما أحد يوقفك!','أسطوري!'][Math.min(streak,5)-1])}lastK=kills})(prev);
Object.values(WEAPONS).forEach(w=>loadOBJ(w.file));HOUSE.forEach(h=>loadOBJ(h[0]));

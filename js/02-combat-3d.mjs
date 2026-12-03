import * as THREE from 'three';
import {forgeModel,releaseForge} from './forge-models.mjs';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
const host=document.getElementById('threeArena'), msg=document.getElementById('modelStatus');
try{
const scene=new THREE.Scene();scene.background=new THREE.Color(0x524d50);scene.fog=new THREE.Fog(0x524d50,46,90);
const mobileGraphics=matchMedia("(pointer: coarse)").matches||(/iPhone|iPad|iPod/.test(navigator.userAgent));
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,mobileGraphics?1:1.7));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.4;host.prepend(renderer.domElement);
const camera=new THREE.PerspectiveCamera(43,1,.1,100);camera.position.set(0,17,19);camera.lookAt(0,0,0);
scene.add(new THREE.HemisphereLight(0xffe5bd,0x58403a,2.2));const sun=new THREE.DirectionalLight(0xffdbaf,3);sun.position.set(-8,14,8);sun.castShadow=true;const shadowSize=mobileGraphics?1024:2048;sun.shadow.mapSize.set(shadowSize,shadowSize);Object.assign(sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19,far:55});scene.add(sun);const fill=new THREE.DirectionalLight(0x8caaff,1.5);fill.position.set(8,6,-9);scene.add(fill);
const mat=(color,metalness=0,roughness=.8)=>new THREE.MeshStandardMaterial({color,metalness,roughness});const sand=mat(0xb28a54),stone=mat(0x806043),dark=mat(0x3b2821),gold=mat(0xd4a24c,.6,.35);
function mesh(geo,m,parent=scene){let o=new THREE.Mesh(geo,m);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
// V34: expanded medieval amphitheatre. All environmental randomness is independent of combat.
let arenaSeed=91827;const arand=()=>{arenaSeed=(Math.imul(arenaSeed,1664525)+1013904223)>>>0;return arenaSeed/4294967296;};
const arx=12.35,arz=7.55;
function groundY(x,z){const r=Math.hypot(x/arx,z/arz);return -.03+.036*Math.sin(x*.85+z*.28)*Math.cos(z*1.03)+.025*Math.sin(x*1.65-z*.62)+.13*Math.pow(Math.min(1,r),5);}
function sandMap(){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d'),im=g.createImageData(512,512);for(let y=0;y<512;y++)for(let x=0;x<512;x++){let k=(y*512+x)*4,v=(arand()-.5)*30+6*Math.sin(x*.075+y*.035)+5*Math.cos(y*.13-x*.025);im.data[k]=193+v;im.data[k+1]=151+v*.8;im.data[k+2]=97+v*.65;im.data[k+3]=255;}g.putImageData(im,0,0);for(let i=0;i<2600;i++){g.fillStyle=i%2?'#6d4d2d35':'#ffe3ac55';g.fillRect(arand()*512,arand()*512,1+arand()*2,1+arand());}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;}
const sandTex=sandMap();const sandSurface=mat(0xffffff,0,.98);sandSurface.map=sandTex;sandSurface.bumpMap=sandTex;sandSurface.bumpScale=.035;
const terrainGeo=new THREE.BufferGeometry(),terrainVertices=[0,groundY(0,0),0],terrainUV=[0,0],terrainIndices=[];const terrainSides=144,terrainRows=48;
for(let j=1;j<=terrainRows;j++)for(let i=0;i<=terrainSides;i++){let a=i/terrainSides*Math.PI*2,r=j/terrainRows,x=Math.cos(a)*arx*r,z=Math.sin(a)*arz*r;terrainVertices.push(x,groundY(x,z),z);terrainUV.push(x/3,z/3);if(i<terrainSides){let b=1+(j-1)*(terrainSides+1)+i;if(j===1)terrainIndices.push(0,b+1,b);else{let p=b-terrainSides-1;terrainIndices.push(p,p+1,b,b,p+1,b+1);}}}
terrainGeo.setAttribute('position',new THREE.Float32BufferAttribute(terrainVertices,3));terrainGeo.setAttribute('uv',new THREE.Float32BufferAttribute(terrainUV,2));terrainGeo.setIndex(terrainIndices);terrainGeo.computeVertexNormals();const arenaFloor=mesh(terrainGeo,sandSurface);arenaFloor.castShadow=false;
const foundation=mesh(new THREE.CylinderGeometry(1,1,.45,112),sand);foundation.scale.set(arx,1,arz);foundation.position.y=-.30;
const earth=mesh(new THREE.CylinderGeometry(1,1,.5,96),mat(0x5b4735));earth.scale.set(18.2,1,13);earth.position.y=-.62;
// Architecture batches share geometry and materials, keeping draw calls low.
const arenaBox=new THREE.BoxGeometry(1,1,1),arenaCylinder=new THREE.CylinderGeometry(1,1,1,10),arenaSphere=new THREE.SphereGeometry(1,9,7),arenaCone=new THREE.ConeGeometry(1,1,8);const architecture=new Map(),arenaDummy=new THREE.Object3D(),arenaColor=new THREE.Color();
function archPart(geo,material,x,y,z,sx,sy,sz,ry=0,rx=0,rz=0,color=null){let key=geo.uuid+material.uuid;if(!architecture.has(key))architecture.set(key,{geo,material,parts:[]});arenaDummy.position.set(x,y,z);arenaDummy.rotation.set(rx,ry,rz);arenaDummy.scale.set(sx,sy,sz);arenaDummy.updateMatrix();architecture.get(key).parts.push({matrix:arenaDummy.matrix.clone(),color});}
const ashlar=mat(0xffffff,0,.91),mortar=mat(0x625344),trimStone=mat(0xb19a7a),timber=mat(0x61402c),iron=mat(0x3c444a,.77,.41),brass=mat(0xc49b58,.65,.4),darkGate=mat(0x201e20),cloth=mat(0xffffff,0,.86),stepMat=mat(0x887663),seatMat=mat(0x76543a);
const gateAngles=[0,Math.PI/2,Math.PI,Math.PI*1.5];const angleDist=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));const isGate=a=>gateAngles.some(b=>angleDist(a,b)<.16);
function ellipse(a,rx=12.48,rz=7.68){return [Math.cos(a)*rx,Math.sin(a)*rz];}
function wallSegment(a,b,rx,rz,y,h,depth,material,geo=arenaBox,color=null){const [x1,z1]=ellipse(a,rx,rz),[x2,z2]=ellipse(b,rx,rz);archPart(geo,material,(x1+x2)/2,y,(z1+z2)/2,Math.hypot(x2-x1,z2-z1)+.035,h,depth,-Math.atan2(z2-z1,x2-x1),0,0,color);}
const N=80;for(let i=0;i<N;i++){const a=i/N*Math.PI*2,b=(i+1)/N*Math.PI*2,mid=(a+b)/2;if(isGate(mid))continue;wallSegment(a,b,12.48,7.68,1.09,2.28,.54,mortar);for(let row=0;row<5;row++){let y=.24+row*.43;wallSegment(a+.004,b-.004,12.26,7.46,y,.398,.16,ashlar,arenaBox,[0xab967a,0x9c866b,0xb29b7c,0x93816d,0xc0a78b][Math.floor(arand()*5)]);}wallSegment(a,b,12.45,7.65,2.27,.18,.74,trimStone);wallSegment(a,b,12.45,7.65,.12,.18,.72,trimStone);if(i%4===0){let [x,z]=ellipse(mid,12.2,7.4);let rot=Math.atan2(-x,-z);archPart(arenaBox,trimStone,x,1.18,z,.34,2.34,.35,rot);archPart(arenaBox,trimStone,x,2.38,z,.52,.17,.55,rot);}}
// Four stone archways with metal portcullises, timber backing and iron studs.
const movingGates=[];for(const a of gateAngles){const gateGroup=new THREE.Group();scene.add(gateGroup);movingGates.push(gateGroup);const [x,z]=ellipse(a);const tangent=new THREE.Vector3(-Math.sin(a),0,Math.cos(a)),normal=new THREE.Vector3(Math.cos(a),0,Math.sin(a));const rot=Math.atan2(-tangent.z,tangent.x);const at=(u,y,d,geo,material,sx,sy,sz,roll=0)=>archPart(geo,material,x+tangent.x*u+normal.x*d,y,z+tangent.z*u+normal.z*d,sx,sy,sz,rot,0,roll);const gatePart=(u,y,d,geo,material,sx,sy,sz,roll=0)=>{const o=new THREE.Mesh(geo,material);o.position.set(x+tangent.x*u+normal.x*d,y,z+tangent.z*u+normal.z*d);o.scale.set(sx,sy,sz);o.rotation.set(0,rot,roll);o.castShadow=true;o.receiveShadow=true;gateGroup.add(o);};const hw=(Math.abs(Math.cos(a))>.5?7.68:12.48)*Math.sin(.155)+.10;const spring=1.68,rad=hw;
 at(0,1.1,.36,arenaBox,darkGate,hw*2+.12,2.2,.22);at(0,spring,.36,arenaSphere,darkGate,hw,.94,.12);for(let side of [-1,1]){for(let j=0;j<6;j++)at(side*(hw+.16),.19+j*.31,0,arenaBox,trimStone,.36,.29,.83);at(side*(hw+.16),.10,0,arenaBox,trimStone,.49,.20,.94);}
 for(let j=0;j<13;j++){let t=(j+.5)/13*Math.PI;at(Math.cos(t)*(rad+.16),spring+Math.sin(t)*.84,0,arenaBox,trimStone,.34,.33,.77,t-Math.PI/2);}
 for(let j=-5;j<=5;j++){let u=j*hw/6,top=spring+.78*Math.sqrt(1-(u/hw)**2);gatePart(u,top/2,-.06,arenaBox,iron,.061,top,.072);gatePart(u,.17,-.06,arenaCone,iron,.07,.24,.07,Math.PI);}
 for(let h of [.42,1.12,1.64])gatePart(0,h,-.095,arenaBox,iron,hw*1.95,.105,.10);for(let side of [-1,1]){at(side*(hw+.05),1.0,-.15,arenaBox,timber,.15,2.0,.14);at(side*(hw+.05),2.73,-.10,arenaBox,brass,.31,.20,.24);}at(0,2.82,-.10,arenaBox,timber,.65,.30,.13);at(0,2.82,-.19,arenaBox,brass,.26,.18,.04);}
// Tiered seating with aisles at each gate, railings, pillars and cloth banners.
for(let i=0;i<N;i++){let a=i/N*Math.PI*2,b=(i+1)/N*Math.PI*2,mid=(a+b)/2;if(isGate(mid))continue;for(let row=0;row<4;row++){let rx=13.0+row*.88,rz=8.2+row*.88,h=.53+row*.49;wallSegment(a,b,rx,rz,(2.0+h)/2,2.0+h,.98,stepMat);wallSegment(a,b,rx,rz,2.0+h+.065,.13,.94,seatMat);}wallSegment(a,b,16.2,11.4,2.16,4.32,.42,mortar);wallSegment(a,b,16.2,11.4,4.38,.16,.55,trimStone);if(i%5===2){let [x,z]=ellipse(mid,16.1,11.3);let rot=Math.atan2(-x,-z);archPart(arenaBox,trimStone,x,4.15,z,.39,1.5,.39,rot);archPart(arenaBox,brass,x,4.98,z,.52,.13,.52,rot);archPart(arenaBox,timber,x,4.77,z,.82,.07,.08,rot);archPart(arenaBox,cloth,x,4.28,z,.63,.85,.045,rot,0,0,[0x8d3b37,0x315d80,0x46694e,0xa57e3c][i%4]);}}
// Grassy tufts and small rocks sit mostly along the sand's perimeter.
const grassGeo=new THREE.BufferGeometry();grassGeo.setAttribute('position',new THREE.Float32BufferAttribute([-.045,0,0,.045,0,0,.018,.21,.02,0,0,-.045,0,0,.045,-.015,.17,.018],3));grassGeo.computeVertexNormals();const grassMat=new THREE.MeshStandardMaterial({color:0xffffff,side:THREE.DoubleSide,roughness:.99});
for(let i=0;i<78;i++){let a=arand()*Math.PI*2,r=.79+arand()*.19;if(isGate(a)&&r>.91)continue;let x=Math.cos(a)*arx*r,z=Math.sin(a)*arz*r;for(let j=0;j<13;j++){let xx=x+(arand()-.5)*.46,zz=z+(arand()-.5)*.46;if(Math.hypot(xx/arx,zz/arz)>.995)continue;archPart(grassGeo,grassMat,xx,groundY(xx,zz),zz,.75+arand()*.6,.45+arand()*.9,.8,arand()*6.28,0,0,[0x68743b,0x858b43,0x4f6538,0x9c9857][j%4]);}if(i%3===0)archPart(arenaSphere,ashlar,x,groundY(x,z)+.035,z,.07+arand()*.08,.05,.09,arand()*6.28,0,0,0x8d8069);}
for(const {geo,material,parts} of architecture.values()){const m=new THREE.InstancedMesh(geo,material,parts.length);for(let i=0;i<parts.length;i++){m.setMatrixAt(i,parts[i].matrix);if(parts[i].color!==null)m.setColorAt(i,arenaColor.setHex(parts[i].color));else if(material===ashlar||material===cloth||material===grassMat)m.setColorAt(i,arenaColor.setHex(0xffffff));}m.castShadow=geo!==grassGeo;m.receiveShadow=true;scene.add(m);}
architecture.clear();
// Stylised spectators use shared, animated instance pools instead of expensive individual rigs.
const crowd=[];for(let row=0;row<4;row++){let count=44+row*8;for(let i=0;i<count;i++){let a=(i+.5*(row%2))/count*Math.PI*2;if(isGate(a)||gateAngles.some(b=>angleDist(a,b)<.22))continue;let [x,z]=ellipse(a,13.0+row*.88,8.2+row*.88);crowd.push({x,z,y:2.0+.53+row*.49+.13,rot:Math.atan2(-x,-z),phase:arand()*6.28,rate:.8+arand()*.75,kind:Math.floor(arand()*4),scale:.85+arand()*.22,tunic:[0x476e9b,0x9a4c38,0x71843d,0xc0a16b,0x775c8e,0x675344][Math.floor(arand()*6)],skin:[0xd4a47f,0xb97e55,0x82563f,0xe1b998,0x6899c8][Math.floor(arand()*5)],hair:[0x593d2a,0x392d29,0xb3a18c,0x8c5835][Math.floor(arand()*4)]});}}
const crowdMat=mat(0xffffff,0,.86);function crowdPool(geo,n){let m=new THREE.InstancedMesh(geo,crowdMat,n);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;m.castShadow=false;m.receiveShadow=true;scene.add(m);return m;}
const crowdHeads=crowdPool(arenaSphere,crowd.length),crowdBodies=crowdPool(arenaBox,crowd.length),crowdArms=crowdPool(arenaCylinder,crowd.length*2),crowdLegs=crowdPool(arenaBox,crowd.length*2),crowdHats=crowdPool(arenaSphere,crowd.length);let crowdClock=0;
let crowdColorsReady=false;
const crowdUp=new THREE.Vector3(0,1,0),crowdDir=new THREE.Vector3();function crowdPlace(pool,i,c,x,y,z,sx,sy,sz,color,armAngle=null){let co=Math.cos(c.rot),si=Math.sin(c.rot),s=c.scale;arenaDummy.position.set(c.x+(x*co+z*si)*s,c.y+y*s,c.z+(-x*si+z*co)*s);arenaDummy.rotation.set(0,c.rot,0);if(armAngle!==null){crowdDir.set(Math.sin(armAngle)*co,Math.cos(armAngle),-Math.sin(armAngle)*si);arenaDummy.quaternion.setFromUnitVectors(crowdUp,crowdDir);}arenaDummy.scale.set(sx*s,sy*s,sz*s);arenaDummy.updateMatrix();pool.setMatrixAt(i,arenaDummy.matrix);if(!crowdColorsReady)pool.setColorAt(i,arenaColor.setHex(color));}
function updateCrowd(dt){crowdClock+=dt;for(let i=0;i<crowd.length;i++){let c=crowd[i],t=crowdClock*c.rate+c.phase,cheer=running?1:.35,bob=c.kind===0?Math.max(0,Math.sin(t*5))*.13*cheer:Math.sin(t*2)*.025;crowdPlace(crowdBodies,i,c,0,.48+bob,0,.29,.36,.18,c.tunic);crowdPlace(crowdHeads,i,c,0,.77+bob,.01,.145,.157,.135,c.skin);crowdPlace(crowdHats,i,c,0,.86+bob,-.025,.149,.075,.14,c.hair);for(let j=0;j<2;j++){let sign=j?1:-1,ang=c.kind===0?sign*(.25+.55*Math.sin(t*4)):c.kind===1?sign*(1.1+.70*Math.sin(t*6)):c.kind===2?sign*(.45+1.4*Math.sin(t*3+j)):sign*(2.65+.15*Math.sin(t*2+j));ang=sign*2.65+(ang-sign*2.65)*cheer;crowdPlace(crowdArms,2*i+j,c,sign*.16+Math.sin(ang)*.16,.60+bob+Math.cos(ang)*.16,.035,.065,.32,.065,c.tunic,ang);crowdPlace(crowdLegs,2*i+j,c,sign*.085,.15+bob/2,0,.12,.30+bob,.14,0x423833);}}for(const m of [crowdHeads,crowdBodies,crowdArms,crowdLegs,crowdHats]){m.instanceMatrix.needsUpdate=true;if(!crowdColorsReady)m.instanceColor.needsUpdate=true;}crowdColorsReady=true;}
// Warm wall torches with animated layered flames, soft glow and flickering point lights.
const torches=[];const flameCanvas=document.createElement('canvas');flameCanvas.width=64;flameCanvas.height=128;const flameCtx=flameCanvas.getContext('2d');let grad=flameCtx.createRadialGradient(32,83,2,32,78,35);grad.addColorStop(0,'rgba(255,255,210,1)');grad.addColorStop(.32,'rgba(255,210,70,.95)');grad.addColorStop(.68,'rgba(255,91,15,.68)');grad.addColorStop(1,'rgba(255,60,5,0)');flameCtx.save();flameCtx.scale(1,1.6);flameCtx.translate(0,-24);flameCtx.fillStyle=grad;flameCtx.beginPath();flameCtx.moveTo(32,16);flameCtx.bezierCurveTo(50,46,62,73,49,97);flameCtx.bezierCurveTo(28,120,7,93,13,67);flameCtx.bezierCurveTo(18,47,25,41,32,16);flameCtx.fill();flameCtx.restore();const flameTex=new THREE.CanvasTexture(flameCanvas);flameTex.colorSpace=THREE.SRGBColorSpace;
for(let i=0;i<16;i++){let a=(i+.5)/16*Math.PI*2;if(isGate(a))continue;let [x,z]=ellipse(a,11.94,7.14);let holder=mesh(new THREE.CylinderGeometry(.105,.064,.20,9),iron);holder.position.set(x,1.78,z);let shaft=mesh(new THREE.CylinderGeometry(.039,.055,.47,8),timber);shaft.position.set(x,1.46,z);let flames=[];for(let j=0;j<2;j++){let s=new THREE.Sprite(new THREE.SpriteMaterial({map:flameTex,color:j?0xffac42:0xfff3a0,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));s.position.set(x,2.02,z);s.scale.set(.48,.86,1);scene.add(s);flames.push(s);}let light=null;if(i%4===0){light=new THREE.PointLight(0xffa34a,4.0,5.2,2);light.position.set(x,2.1,z);scene.add(light);}torches.push({x,z,flames,light,phase:arand()*6.28});}
function updateTorches(t){for(const o of torches){let f=.82+.18*Math.sin(t*13+o.phase)+.09*Math.sin(t*24+o.phase*2);for(let j=0;j<2;j++){let s=o.flames[j],p=t*(j?9:13)+o.phase;s.position.set(o.x+Math.sin(p)*.038,1.94+.095*f+j*.065,o.z+Math.cos(p*.87)*.025);s.scale.set((j?.55:.34)*f,(j?.88:.67)*f,1);s.material.rotation=Math.sin(p*.7)*.13;s.material.opacity=.75+.2*Math.sin(p);}if(o.light)o.light.intensity=3.9*f;}}
// V76: environment variants inside the original THREE module, independent of combat.
const arena76Original=scene.children.filter(o=>!o.isLight&&o!==arenaFloor&&o!==foundation&&o!==earth);
const arena76Lights=scene.children.filter(o=>o.isLight).map(o=>({o,visible:o.visible,color:o.color?.clone(),ground:o.groundColor?.clone(),intensity:o.intensity}));
const arena76Home={bg:scene.background.clone(),fog:scene.fog.color.clone(),near:scene.fog.near,far:scene.fog.far,surface:sandSurface.color.clone(),sand:sand.color.clone(),map:sandSurface.map,bump:sandSurface.bumpMap,rough:sandSurface.roughness,exposure:renderer.toneMappingExposure};
let arena76Decor=null,arena76Active='',arena76Weather=null,arena76Texture=null;
const arena76Themes={inferno:[0x401719,0x73291f,0x534039,0xff9c52,0xed6136,0x321c1a],frozen:[0x91c6e5,0xb0d5e8,0xe1f0fa,0xd9f0ff,0x81c8ff,0x90acc7],forest:[0x587b63,0x446b4b,0x8d985b,0xe0e5a3,0x6aba7c,0x5a4936],underground:[0x181522,0x302633,0x68616a,0xd9af86,0x7e78bd,0x3e3541],sky:[0x69b9ed,0xc8e9ff,0xe1d8b4,0xfff4d4,0x9acfff,0xb8c7da],forgotten:[0xb99566,0xc1a075,0xc9aa76,0xffd59b,0xbca474,0x8d7152],royal:[0x665244,0x8d6e56,0xd1ad76,0xffe0ad,0xa4b9df,0x7d634c]};
function arena76Restore(){if(arena76Decor){scene.remove(arena76Decor);const geometries=new Set(),materials=new Set();arena76Decor.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)materials.add(o.material);});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());arena76Decor=null;}if(arena76Texture){arena76Texture.dispose();arena76Texture=null;}arena76Weather=null;for(const o of arena76Original)o.visible=true;for(const a of arena76Lights){a.o.visible=a.visible;if(a.color)a.o.color.copy(a.color);if(a.ground)a.o.groundColor.copy(a.ground);a.o.intensity=a.intensity;}scene.background.copy(arena76Home.bg);scene.fog.color.copy(arena76Home.fog);scene.fog.near=arena76Home.near;scene.fog.far=arena76Home.far;sandSurface.color.copy(arena76Home.surface);sand.color.copy(arena76Home.sand);sandSurface.map=arena76Home.map;sandSurface.bumpMap=arena76Home.bump;sandSurface.roughness=arena76Home.rough;sandSurface.needsUpdate=true;earth.visible=true;renderer.toneMappingExposure=arena76Home.exposure;}
function arena76Apply(key){if(key===arena76Active)return;arena76Restore();arena76Active=key;const t=arena76Themes[key];if(!t)return;
 const [sky,fog,ground,daylight,accent,rock]=t;scene.background.setHex(sky);scene.fog.color.setHex(fog);scene.fog.near=key==='underground'?19:26;scene.fog.far=key==='underground'?56:83;sun.color.setHex(daylight);sun.intensity=key==='underground'?1.65:3.1;fill.color.setHex(accent);fill.intensity=key==='underground'?1.3:1.65;renderer.toneMappingExposure=key==='underground'?1.22:1.4;
 // Scenic objects never enter the original combat movement area.
 const original=key==='royal';for(const o of arena76Original)o.visible=original||movingGates.includes(o);for(const a of arena76Lights)if(a.o.isPointLight)a.o.visible=original;earth.visible=key!=='sky';
 arena76Decor=new THREE.Group();scene.add(arena76Decor);let seed=8372;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const box=new THREE.BoxGeometry(1,1,1),cone=new THREE.ConeGeometry(1,1,7),cyl=new THREE.CylinderGeometry(1,1,1,12),ball=new THREE.IcosahedronGeometry(1,1),sphere=new THREE.SphereGeometry(1,14,10),crystal=new THREE.OctahedronGeometry(1,0);
 const materials=new Map();function material(c,glow=0,metal=0){const k=c+':'+glow+':'+metal;if(!materials.has(k))materials.set(k,new THREE.MeshStandardMaterial({color:c,roughness:.85,metalness:metal,emissive:c,emissiveIntensity:glow}));return materials.get(k);}
 function obj(g,c,x,y,z,sx,sy,sz,ry=0,glow=0){const o=new THREE.Mesh(g,material(c,glow));o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.y=ry;o.castShadow=false;o.receiveShadow=true;arena76Decor.add(o);return o;}
 function ring(rx,rz,y,c,thick=.45){for(let i=0;i<48;i++){let a=(i+.5)*Math.PI/24,x=Math.cos(a)*rx,z=Math.sin(a)*rz;obj(box,c,x,y,z,Math.hypot(rx*Math.sin(a),rz*Math.cos(a))*Math.PI/24+.04,thick,.65,-Math.atan2(rz*Math.cos(a),-rx*Math.sin(a)));}}
 const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');const base=new THREE.Color(ground);g.fillStyle=base.getStyle();g.fillRect(0,0,512,512);for(let i=0;i<14000;i++){g.fillStyle=r()<.5?'rgba(255,255,255,.075)':'rgba(0,0,0,.09)';g.fillRect(r()*512,r()*512,1+r()*4,1+r()*3);}if(['royal','sky','underground'].includes(key)){g.strokeStyle='#27262655';g.lineWidth=3;for(let y=0;y<512;y+=64){g.beginPath();g.moveTo(0,y);g.lineTo(512,y);g.stroke();for(let x=(y/64%2)*32;x<512;x+=64){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+64);g.stroke();}}}else if(key==='frozen'||key==='inferno'){g.strokeStyle=key==='frozen'?'#80bdd488':'#ef6b3455';g.lineWidth=2;for(let i=0;i<28;i++){let x=r()*512,y=r()*512;g.beginPath();g.moveTo(x,y);for(let j=0;j<5;j++){x+=(r()-.5)*65;y+=(r()-.5)*65;g.lineTo(x,y);}g.stroke();}}arena76Texture=new THREE.CanvasTexture(c);arena76Texture.colorSpace=THREE.SRGBColorSpace;arena76Texture.wrapS=arena76Texture.wrapT=THREE.RepeatWrapping;sandSurface.map=arena76Texture;sandSurface.bumpMap=arena76Texture;sandSurface.color.setHex(0xffffff);sandSurface.roughness=key==='frozen'?.38:.94;sandSurface.needsUpdate=true;sand.color.setHex(rock);
 if(key==='inferno'){obj(cyl,0xe94c08,0,-.65,0,22,.13,16,0,1.25);ring(12.65,7.85,.32,0x453b36,.68);for(let i=0;i<24;i++){let a=i*Math.PI/12,x=Math.cos(a)*(15+r()*4),z=Math.sin(a)*(10+r()*3);obj(ball,0x342927,x,.5,z,1+r()*2,1+r()*3,1+r()*2,a);obj(crystal,0xff6617,x,1+r(),z,.25,.75+r(),.3,a,1.2);}for(let i=0;i<7;i++){let a=i*Math.PI*2/7;obj(cone,0x51302d,Math.cos(a)*25,2,Math.sin(a)*22,4+r()*3,6+r()*6,4,a);}}
 if(key==='frozen'){ring(12.7,7.9,.3,0xa8d8ec,.55);for(let i=0;i<36;i++){let a=i*Math.PI/18,x=Math.cos(a)*(15+r()*5),z=Math.sin(a)*(10+r()*4);obj(ball,0xe5f5ff,x,.1,z,1.4+r()*2,.5+r()*1.5,1+r()*2,a);obj(crystal,0x91d8f1,x,1.2,z,.45+r()*.8,1+r()*3,.55,a,.12);}for(let i=0;i<9;i++){let a=i*Math.PI*2/9;obj(cone,0xb1cde5,Math.cos(a)*25,2,Math.sin(a)*22,4+r()*3,8+r()*9,5,a);}}
 if(key==='forest'){ring(12.8,7.95,.25,0x5b5138,.48);for(let i=0;i<27;i++){let a=i*Math.PI*2/27,x=Math.cos(a)*(15+r()*5),z=Math.sin(a)*(10+r()*5),h=3+r()*4;obj(cyl,0x55402a,x,h/2,z,.35,h,.38,a);for(let j=0;j<3;j++)obj(ball,[0x427743,0x2e5d37,0x69914a][j],x+(r()-.5)*1.5,h-.3+j*.65,z+(r()-.5)*1.5,2.0,1.65,1.9,a);if(i%2===0){obj(cyl,0xd5c2a0,x+1,.25,z,.18,.5,.18);obj(sphere,0x416eae,x+1,.62,z,.52,.24,.52);}}}
 if(key==='underground'){ring(12.7,7.9,.7,0x59515e,1.5);for(let i=0;i<32;i++){let a=i*Math.PI/16,x=Math.cos(a)*15,z=Math.sin(a)*10;obj(ball,0x4a414f,x,2,z,2.8,3+r()*3,2.3,a);let o=obj(cone,0x675764,x,6.3,z,.6,2+r()*2,.6,a);o.rotation.x=Math.PI;if(i%3===0){obj(crystal,0x8e66dc,x*.92,.8,z*.92,.45,1.1,.4,a,.6);}}}
 if(key==='sky'){ring(12.6,7.8,.17,0xc3c3af,.35);for(let i=0;i<12;i++){let a=i*Math.PI/6,x=Math.cos(a)*(20+r()*8),z=Math.sin(a)*(17+r()*8);obj(cyl,0xc3c8c4,x,-2,z,2.5,.5,2.4);let o=obj(cone,0x6e899c,x,-4,z,2.7,4,2.6,a);o.rotation.x=Math.PI;obj(box,0xf2e5c9,x,0,z,.55,3,.55,a);obj(ball,0xf9fcff,x,-6,z,5,1.1,3,a);}let underside=obj(cone,0x9aa5ac,0,-3.2,0,1,6,1);underside.scale.set(12.3,6,7.5);underside.rotation.x=Math.PI;}
 if(key==='forgotten'){ring(12.7,7.9,.25,0xa78b63,.48);for(let i=0;i<22;i++){let a=i*Math.PI/11,x=Math.cos(a)*15,z=Math.sin(a)*10,h=1+r()*4;obj(box,0xb9a180,x,.3,z,1.5,.6,1.5,a);obj(cyl,0xb19a73,x,h/2+.6,z,.58,h,.58,a);obj(box,0xb9a180,x,h+.65,z,1.2,.25,1.2,a);if(i%3===0)obj(box,0x8f7958,x+1.1,.4,z+1.1,1.6,.7,.8,a);}}
 if(key==='royal'){for(let i=0;i<12;i++){let a=(i+.5)*Math.PI/6,x=Math.cos(a)*13.1,z=Math.sin(a)*8.5;obj(cyl,0xd7ae55,x,2.9,z,.32,3.4,.32,a,.12);obj(sphere,0xf1c665,x,4.7,z,.52,.52,.52,a,.18);}}
 // Small in-world weather effects, not a 2D overlay.
 if(['frozen','inferno','forest','forgotten','sky'].includes(key)){const count=key==='frozen'?240:key==='sky'?80:130,pos=new Float32Array(count*3);for(let i=0;i<count;i++){pos[i*3]=(r()-.5)*36;pos[i*3+1]=r()*10;pos[i*3+2]=(r()-.5)*25;}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));const p=new THREE.Points(geo,new THREE.PointsMaterial({color:key==='frozen'?0xffffff:key==='inferno'?0xffb246:key==='forest'?0x94c47d:key==='sky'?0xe6f6ff:0xdac198,size:key==='sky'?.13:.065,transparent:true,opacity:.64,depthWrite:false}));arena76Decor.add(p);arena76Weather=p;}
}
function arena76Frame(dt){arena76Apply(lRules.arena76Active||'mushroom');if(!arena76Weather)return;const a=arena76Weather.geometry.attributes.position;for(let i=0;i<a.count;i++){let x=a.getX(i),y=a.getY(i),z=a.getZ(i);if(arena76Active==='inferno')y+=dt*.7;else if(arena76Active==='sky')x+=dt*.35;else {y-=dt*(arena76Active==='frozen'?.85:.35);x+=dt*(arena76Active==='forgotten'?2.6:.2);}if(y<.05)y=10;if(y>10)y=.05;if(x>18)x=-18;a.setXYZ(i,x,y,z);}a.needsUpdate=true;}

// Footprints are a bounded pool. Teleports and discontinuous position updates never draw a trail.
const printCanvas=document.createElement('canvas');printCanvas.width=64;printCanvas.height=128;const pc=printCanvas.getContext('2d');pc.fillStyle='rgba(87,60,34,.60)';pc.beginPath();pc.ellipse(32,43,17,30,-.10,0,Math.PI*2);pc.ellipse(34,91,13,20,.09,0,Math.PI*2);pc.fill();pc.fillStyle='rgba(249,214,154,.42)';pc.beginPath();pc.ellipse(47,45,3,23,-.10,0,Math.PI*2);pc.fill();for(let i=0;i<5;i++){pc.fillStyle='rgba(80,51,28,.20)';pc.fillRect(20,23+i*10,23,2);}const printTex=new THREE.CanvasTexture(printCanvas);printTex.colorSpace=THREE.SRGBColorSpace;
const PRINT_CAP=480,footprints=[],printMesh=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:printTex,color:0xffffff,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,side:THREE.DoubleSide}),PRINT_CAP);printMesh.count=0;printMesh.frustumCulled=false;printMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(printMesh);
function clearFootprints(){footprints.length=0;printMesh.count=0;}
function walkPrint(m,a,x,z){const prev=m.printPrev;if(!prev||!running||!a||a.hp<=0){m.printPrev={x,z,carry:0,side:1};return;}let dx=x-prev.x,dz=z-prev.z,d=Math.hypot(dx,dz);if(d>1.0||a.blinkPose>0){m.printPrev={x,z,carry:0,side:1};return;}if(d<.001)return;let spacing=.36,carry=prev.carry;for(let dist=spacing-carry;dist<=d;dist+=spacing){let u=dist/d,side=prev.side;prev.side*=-1;let px=prev.x+dx*u+dz/d*.11*side,pz=prev.z+dz*u-dx/d*.11*side;if(footprints.length>=PRINT_CAP)footprints.shift();footprints.push({x:px,z:pz,angle:Math.atan2(dx,dz),age:0,side});}prev.carry=(carry+d)%spacing;prev.x=x;prev.z=z;}
function updateFootprints(dt){for(let i=footprints.length-1;i>=0;i--){footprints[i].age+=dt;if(footprints[i].age>19)footprints.splice(i,1);}for(let i=0;i<footprints.length;i++){const p=footprints[i],fade=Math.min(1,(19-p.age)/4);arenaDummy.position.set(p.x,groundY(p.x,p.z)+.026,p.z);const normal=crowdDir.set(-(groundY(p.x+.03,p.z)-groundY(p.x-.03,p.z))/.06,1,-(groundY(p.x,p.z+.03)-groundY(p.x,p.z-.03))/.06).normalize();arenaDummy.quaternion.setFromUnitVectors(crowdUp,normal);arenaDummy.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(crowdUp,p.angle));arenaDummy.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-Math.PI/2));arenaDummy.scale.set(.16*fade,.30*fade,1);arenaDummy.updateMatrix();printMesh.setMatrixAt(i,arenaDummy.matrix);}printMesh.count=footprints.length;printMesh.instanceMatrix.needsUpdate=true;}
updateCrowd(0);


// V16: stylised green impact particles. Rendered in world space, visible in all cameras.
// Fixed-size instance pools avoid allocating a mesh/material per hit.
const SPLASH_LIMIT=320, MARK_LIMIT=150, FLOOR_Y=-.03;
const splashDrops=[], floorMarks=[];
const dropletMesh=new THREE.InstancedMesh(new THREE.SphereGeometry(1,7,5),new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false}),SPLASH_LIMIT);
dropletMesh.count=0;dropletMesh.frustumCulled=false;dropletMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(dropletMesh);
// A soft, irregular puddle with smaller satellite spots, using a shared procedural texture.
const splatCanvas=document.createElement('canvas');splatCanvas.width=splatCanvas.height=128;const splatCtx=splatCanvas.getContext('2d');
const splatRand=()=>Math.random();
splatCtx.fillStyle='rgba(255,255,255,.91)';splatCtx.beginPath();
for(let i=0;i<42;i++){let a=i/42*Math.PI*2,r=22+splatRand()*9+(i%5===0?12:0),x=64+Math.cos(a)*r,y=64+Math.sin(a)*r*.73;i?splatCtx.lineTo(x,y):splatCtx.moveTo(x,y);}splatCtx.closePath();splatCtx.fill();
for(let i=0;i<12;i++){let a=splatRand()*Math.PI*2,r=30+splatRand()*25;splatCtx.beginPath();splatCtx.ellipse(64+Math.cos(a)*r,64+Math.sin(a)*r*.85,2+splatRand()*4,1.4+splatRand()*2.6,a,0,Math.PI*2);splatCtx.fill();}
const splatTexture=new THREE.CanvasTexture(splatCanvas);splatTexture.colorSpace=THREE.SRGBColorSpace;
const markMesh=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:0xffffff,map:splatTexture,transparent:true,alphaTest:.12,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1}),MARK_LIMIT);
markMesh.count=0;markMesh.frustumCulled=false;markMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(markMesh);
const fxDummy=new THREE.Object3D(),fxColor=new THREE.Color();const dropPalette=[0x45b917,0x75d42b,0x309d25,0x9cdb38],markPalette=[0x397d20,0x438e24,0x4e982b];
let floorMarksChanged=false;
function clearGreenFX(){floorMarksChanged=false;splashDrops.length=0;floorMarks.length=0;dropletMesh.count=markMesh.count=0;}
function addFloorMark(x,z,size){if((x/12.1)**2+(z/7.3)**2>1)return;floorMarksChanged=true;if(floorMarks.length>=MARK_LIMIT)floorMarks.shift();floorMarks.push({x,z,size,angle:splatRand()*Math.PI*2,color:markPalette[Math.floor(splatRand()*markPalette.length)]});}
function spawnGreenSplash(e){const count=e.heavy?13:e.broken?10:7;const x=(e.x-480)/48-e.dx*.20,z=(e.y-275)/48-e.dy*.20;let stain=splatRand()<(e.heavy?.66:.28);let stainIndex=stain?Math.floor(splatRand()*count):-1;
 for(let i=0;i<count;i++){let a=(splatRand()-.5)*2.35,dx=e.dx*Math.cos(a)-e.dy*Math.sin(a),dz=e.dy*Math.cos(a)+e.dx*Math.sin(a),speed=(.75+splatRand()*1.65)*(e.heavy?1.3:1),r=(.045+splatRand()*.038)*(e.heavy?1.22:1);if(splashDrops.length>=SPLASH_LIMIT)splashDrops.shift();splashDrops.push({x:x+(splatRand()-.5)*.12,y:groundY(x,z)+e.height+(splatRand()-.5)*.14,z:z+(splatRand()-.5)*.12,vx:dx*speed,vy:.3+splatRand()*1.4,vz:dz*speed,r,life:1.2,stain:i===stainIndex,markSize:(e.heavy?.62:.37)+splatRand()*.18,color:dropPalette[Math.floor(splatRand()*dropPalette.length)]});}}
function updateGreenFX(dt){for(let e of greenHits.splice(0))spawnGreenSplash(e);
 for(let i=splashDrops.length-1;i>=0;i--){let p=splashDrops[i];p.life-=dt;p.vy-=7.8*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<=groundY(p.x,p.z)+p.r){if(p.stain)addFloorMark(p.x,p.z,p.markSize);splashDrops.splice(i,1);}else if(p.life<=0)splashDrops.splice(i,1);}
 for(let i=0;i<splashDrops.length;i++){let p=splashDrops[i];fxDummy.position.set(p.x,p.y,p.z);fxDummy.rotation.set(0,0,0);fxDummy.scale.set(p.r,p.r,p.r);fxDummy.updateMatrix();dropletMesh.setMatrixAt(i,fxDummy.matrix);dropletMesh.setColorAt(i,fxColor.setHex(p.color));}dropletMesh.count=splashDrops.length;dropletMesh.instanceMatrix.needsUpdate=true;if(dropletMesh.instanceColor)dropletMesh.instanceColor.needsUpdate=true;
 if(!floorMarksChanged)return;
 floorMarksChanged=false;
 for(let i=0;i<floorMarks.length;i++){let p=floorMarks[i];fxDummy.position.set(p.x,groundY(p.x,p.z)+.019+i*.000025,p.z);fxDummy.rotation.set(-Math.PI/2,0,p.angle);fxDummy.scale.set(p.size,p.size,1);fxDummy.updateMatrix();markMesh.setMatrixAt(i,fxDummy.matrix);markMesh.setColorAt(i,fxColor.setHex(p.color));}markMesh.count=floorMarks.length;markMesh.instanceMatrix.needsUpdate=true;if(markMesh.instanceColor)markMesh.instanceColor.needsUpdate=true;
}

// Retain the original game simulation, progression, audio and roster; replace rendering only.
async function loadModelAsset94(path){
 if(mobileGraphics&&path.startsWith('assets/models/'))path=path.replace('assets/models/','assets/models/mobile/');
 for(let attempt=0;attempt<2;attempt++){
  let response;
  try{
   response=await fetch(path);
   if(!response.ok)throw new Error('Could not load '+path+' ('+response.status+')');
   return new Uint8Array(await response.arrayBuffer());
  }catch(error){
   const temporary=!response||response.ok||response.status>=500||response.status===408||response.status===429;
   if(attempt===1||!temporary)throw error;
   await new Promise(resolve=>setTimeout(resolve,500));
  }
 }
}
const bytes=await loadModelAsset94('assets/models/papaherb.glb');const gltf=await new GLTFLoader().parseAsync(bytes.buffer,'');
const stickBytes=await loadModelAsset94('assets/models/training-stick.glb');const stickGLTF=await new GLTFLoader().parseAsync(stickBytes.buffer,'');const stickTemplate=stickGLTF.scene;stickTemplate.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});const deathBytes=await loadModelAsset94('assets/audio/papaherb-death.m4a');let deathBufferPromise=null;const activeVoices=new Set();
function prepareDeathAudio(){try{ac??=new (window.AudioContext||window.webkitAudioContext)();ac.resume();if(!deathBufferPromise)deathBufferPromise=ac.decodeAudioData(deathBytes.buffer.slice(0)).catch(e=>{deathBufferPromise=null;console.warn('Death audio decode failed',e);return null});return deathBufferPromise;}catch(e){return Promise.resolve(null)}}
$('battle').addEventListener('click',prepareDeathAudio);
window.playDeathVoice=async f=>{if(muted||f.voicePlayed||isMage(f.w)||(f.w?.characterId&&f.w.characterId!=='papa-herb'))return;f.voicePlayed=true;const x=(f.x-480)/48,z=(f.y-275)/48;const buffer=await prepareDeathAudio();if(!buffer||muted||!fighters.includes(f))return;const voice=ac.createBufferSource(),pan=ac.createPanner(),gain=ac.createGain();voice.buffer=buffer;pan.panningModel='HRTF';pan.distanceModel='inverse';pan.refDistance=2;pan.maxDistance=40;pan.rolloffFactor=.8;pan.positionX.value=x;pan.positionY.value=1.2;pan.positionZ.value=z;gain.gain.value=window.sfxFactor57?.()??1;voice.connect(pan);pan.connect(gain);gain.connect(ac.destination);activeVoices.add(voice);voice.onended=()=>{activeVoices.delete(voice);voice.disconnect();pan.disconnect();gain.disconnect()};voice.start();};
$('sound').addEventListener('click',()=>{if(muted)for(const v of activeVoices){try{v.stop()}catch(e){}}});
$('battle').addEventListener('click',()=>{for(const v of activeVoices){try{v.stop()}catch(e){}}});
const listenerDirection=new THREE.Vector3(),listenerUp=new THREE.Vector3();function updateSpatialListener(){if(!ac)return;camera.getWorldDirection(listenerDirection);listenerUp.set(0,1,0).applyQuaternion(camera.quaternion);const l=ac.listener,t=ac.currentTime;for(const [key,v] of [['position',camera.position],['forward',listenerDirection],['up',listenerUp]]){for(const axis of ['X','Y','Z'])l[key+axis].setValueAtTime(v[axis.toLowerCase()],t);}}
const shroomBytes=await loadModelAsset94('assets/models/shroomette.glb');const shroomGLTF=await new GLTFLoader().parseAsync(shroomBytes.buffer,'');const pitchClip=shroomGLTF.animations.find(c=>/pitch/i.test(c.name));
const ganBytes=await loadModelAsset94('assets/models/ganjalf.glb');const ganGLTF=await new GLTFLoader().parseAsync(ganBytes.buffer,'');const ganPitch=ganGLTF.animations.find(c=>/pitch/i.test(c.name));const greenBytes=await loadModelAsset94('assets/models/greenbeard.glb');const greenGLTF=await new GLTFLoader().parseAsync(greenBytes.buffer,'');const budBytes=await loadModelAsset94('assets/models/budette.glb');const budGLTF=await new GLTFLoader().parseAsync(budBytes.buffer,'');const hazeBytes=await loadModelAsset94('assets/models/lady-haze.glb');const hazeGLTF=await new GLTFLoader().parseAsync(hazeBytes.buffer,'');const purpleBytes=await loadModelAsset94('assets/models/purple-haze.glb');const purpleGLTF=await new GLTFLoader().parseAsync(purpleBytes.buffer,'');const alfBytes=await loadModelAsset94('assets/models/alfredo-hemp.glb');const alfGLTF=await new GLTFLoader().parseAsync(alfBytes.buffer,'');const source=gltf.scene;const clips=Object.fromEntries(gltf.animations.map(c=>[c.name,c]));const models=[];const overlay=document.getElementById('labels');let currentFighters=null;
// V22: rest-relative retargeting. Local bone axes differ between the two exported rigs.
const boneKey=n=>n.replace(/^.*(?:mixamorig[:_]?)/i,'').replace(/^.*:/,'');
function rigRest(root){root.updateMatrixWorld(true);const out=new Map();root.traverse(b=>{if(b.isBone)out.set(boneKey(b.name),{bone:b,q:b.quaternion.clone(),world:b.getWorldQuaternion(new THREE.Quaternion())});});return out;}
const papaRigRest=rigRest(source);
function retargetMageClip(clip,rig){const c=clip.clone(),out=[];for(const t of c.tracks){if(!/\.quaternion$/i.test(t.name))continue;const key=boneKey(t.name.slice(0,-11)),from=papaRigRest.get(key),to=rig.get(key);if(!from||!to)continue;const values=t.values, basis=to.world.clone().invert().multiply(from.world),basisInv=basis.clone().invert(), inv=from.q.clone().invert(), q=new THREE.Quaternion();for(let i=0;i<values.length;i+=4){q.fromArray(values,i).premultiply(inv);q.premultiply(basis).multiply(basisInv).premultiply(to.q).normalize().toArray(values,i);}t.name=to.bone.name+'.quaternion';out.push(t);}c.tracks=out;return c;}
function mageIdleClip(rig){const tracks=[];for(const {bone,q} of rig.values())tracks.push(new THREE.QuaternionKeyframeTrack(bone.name+'.quaternion',[0,1],[q.x,q.y,q.z,q.w,q.x,q.y,q.z,q.w]));return new THREE.AnimationClip('mage_rest_idle',1,tracks);}
function rigBud(source){
 // V73: The original sculpt has overlapping/fused hands and lower face.
 // Retain its textured head, hair, skirt, boots and body. Replace the fused
 // front section with rigid anatomical parts mounted on independent bones.
 const group=new THREE.Group();let original;source.traverse(o=>{if(o.isMesh&&!original)original=o;});if(!original)throw Error('Budette mesh missing');
 const g=original.geometry.clone(),offset=.0314,pos=g.attributes.position;const kept=[];const idx=g.index;
 for(let i=0;i<(idx?idx.count:pos.count);i+=3){const a=idx?idx.getX(i):i,b=idx?idx.getX(i+1):i+1,c=idx?idx.getX(i+2):i+2;const x=(pos.getX(a)+pos.getX(b)+pos.getX(c))/3,y=(pos.getY(a)+pos.getY(b)+pos.getY(c))/3,z=(pos.getZ(a)+pos.getZ(b)+pos.getZ(c))/3;const front=y>.485?.106+(y-.485)*1.65:.055+Math.max(0,.40-y)*.6;if(y>.372&&y<.535&&z>front&&Math.abs(x)<.133)continue;kept.push(a,b,c);}
 g.setIndex(kept);g.translate(0,offset,0);g.computeBoundingBox();g.computeBoundingSphere();
 const bones=[],rest=[],segments=[],lookup={};
 function add(name,p,parent,end){const b=new THREE.Bone();b.name='mixamorig'+name;const at=V(...p);at.y+=offset;b.position.copy(at);if(parent!==null){b.position.sub(rest[parent]);bones[parent].add(b);}else group.add(b);const i=bones.length;bones.push(b);rest.push(at);lookup[name]=i;const q=V(...end);q.y+=offset;segments.push([at,q]);return i;}
 const hip=add('Hips',[0,.32,-.025],null,[0,.38,-.025]),spine=add('Spine2',[0,.38,-.015],hip,[0,.48,-.012]),head=add('Head',[0,.47,-.025],spine,[0,.76,-.02]);
 const limbs=[];for(const [side,s] of [['Right',-1],['Left',1]]){const shoulder=[s*.092,.45,.015],elbow=[s*.139,.367,.075],wrist=[s*.137,.404,.158],tip=[s*.137,.407,.208];const upper=add(side+'Arm',shoulder,spine,elbow),fore=add(side+'ForeArm',elbow,upper,wrist),hand=add(side+'Hand',wrist,fore,tip);const thigh=[s*.067,.305,-.008],knee=[s*.085,.18,.008],ankle=[s*.10,.048,-.012],toe=[s*.10,.005,.085];const leg=add(side+'UpLeg',thigh,hip,knee),shin=add(side+'Leg',knee,leg,ankle),foot=add(side+'Foot',ankle,shin,toe);limbs.push({leg,shin,foot});}
 const indices=new Uint16Array(pos.count*4),weights=new Float32Array(pos.count*4),p=V();function ds(a,b,p){const d=b.clone().sub(a),t=THREE.MathUtils.clamp(p.clone().sub(a).dot(d)/Math.max(1e-8,d.lengthSq()),0,1);return p.distanceTo(a.clone().addScaledVector(d,t));}
 for(let i=0;i<pos.count;i++){p.fromBufferAttribute(pos,i);const y=p.y-offset,l=limbs[p.x<0?0:1];let ids;if(y<.29)ids=[hip,l.leg,l.shin,l.foot];else if(y>.49)ids=[head];else if(y>.38)ids=[spine];else ids=[hip,spine];const near=ids.map(id=>[id,ds(...segments[id],p)]).sort((a,b)=>a[1]-b[1]).filter((v,i,a)=>v[1]<a[0][1]+.035).slice(0,3);let sum=0;for(let j=0;j<near.length;j++){indices[i*4+j]=near[j][0];weights[i*4+j]=Math.exp(-(near[j][1]-near[0][1])/.011);sum+=weights[i*4+j];}for(let j=0;j<near.length;j++)weights[i*4+j]/=sum;}
 g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(indices,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weights,4));const mesh=new THREE.SkinnedMesh(g,original.material);group.add(mesh);group.updateMatrixWorld(true);mesh.bind(new THREE.Skeleton(bones));mesh.frustumCulled=false;
 const palette={skin:0x138ce2,gold:0xe0a23e,bronze:0xa66522,leather:0x4f293f,purple:0x733b9b,gem:0xce53df,mouth:0x203155,lip:0x247cb8};const materials={};for(const [k,color] of Object.entries(palette))materials[k]=new THREE.MeshStandardMaterial({color,flatShading:true,roughness:k==='gold'||k==='bronze'?.42:.76,metalness:k==='gold'||k==='bronze'?.48:.03});
 const parts=[{"b":"Head","c":[0,0.493,0.052],"r":[0.076,0.052,0.079],"mat":"skin","d":null},{"b":"Head","c":[0,0.475,0.095],"r":[0.047,0.023,0.033],"mat":"skin","d":null},{"b":"Head","c":[0,0.486,0.126],"r":[0.025,0.0035,0.005],"mat":"mouth","d":null},{"b":"Head","c":[0,0.48,0.125],"r":[0.022,0.0045,0.006],"mat":"lip","d":null},{"b":"Spine2","c":[0,0.441,0.02],"r":[0.041,0.055,0.041],"mat":"skin","d":null},{"b":"Spine2","c":[0,0.402,0.034],"r":[0.097,0.06,0.072],"mat":"leather","d":null},{"b":"Spine2","c":[0,0.418,0.081],"r":[0.086,0.043,0.026],"mat":"gold","d":null},{"b":"Spine2","c":[0,0.417,0.099],"r":[0.07,0.034,0.014],"mat":"purple","d":null},{"b":"Spine2","c":[0,0.42,0.113],"r":[0.02,0.02,0.007],"mat":"gold","d":null},{"b":"Spine2","c":[0,0.42,0.119],"r":[0.012,0.012,0.005],"mat":"gem","d":null},{"b":"RightArm","c":[-0.1155,0.4085,0.045],"r":[0.026,0.06834270139068592,0.028],"mat":"skin","d":[-0.047000000000000014,-0.08300000000000002,0.06]},{"b":"RightArm","c":[-0.09952,0.43672,0.024599999999999997],"r":[0.042,0.035,0.04],"mat":"gold","d":[-0.047000000000000014,-0.08300000000000002,0.06]},{"b":"RightArm","c":[-0.10281,0.43091,0.0288],"r":[0.038,0.026,0.036],"mat":"bronze","d":[-0.047000000000000014,-0.08300000000000002,0.06]},{"b":"RightForeArm","c":[-0.139,0.367,0.075],"r":[0.027,0.028,0.027],"mat":"skin","d":null},{"b":"RightForeArm","c":[-0.138,0.3855,0.11649999999999999],"r":[0.026,0.055447772222629366,0.028],"mat":"skin","d":[0.0020000000000000018,0.03700000000000003,0.083]},{"b":"RightForeArm","c":[-0.13786,0.38809,0.12231],"r":[0.033,0.036,0.034],"mat":"gold","d":[0.0020000000000000018,0.03700000000000003,0.083]},{"b":"RightForeArm","c":[-0.13786,0.38809,0.12231],"r":[0.034,0.023,0.035],"mat":"bronze","d":[0.0020000000000000018,0.03700000000000003,0.083]},{"b":"RightForeArm","c":[-0.13854000000000002,0.37551,0.09409000000000001],"r":[0.034,0.009,0.035],"mat":"gold","d":[0.0020000000000000018,0.03700000000000003,0.083]},{"b":"RightForeArm","c":[-0.13728,0.39882,0.14638],"r":[0.034,0.009,0.035],"mat":"gold","d":[0.0020000000000000018,0.03700000000000003,0.083]},{"b":"RightHand","c":[-0.137,0.40700000000000003,0.184],"r":[0.031,0.03,0.036],"mat":"skin","d":null},{"b":"RightHand","c":[-0.158,0.41200000000000003,0.20800000000000002],"r":[0.009,0.015,0.013],"mat":"skin","d":null},{"b":"RightHand","c":[-0.14400000000000002,0.41200000000000003,0.20800000000000002],"r":[0.009,0.015,0.013],"mat":"skin","d":null},{"b":"RightHand","c":[-0.13,0.41200000000000003,0.20800000000000002],"r":[0.009,0.015,0.013],"mat":"skin","d":null},{"b":"RightHand","c":[-0.116,0.41200000000000003,0.20800000000000002],"r":[0.009,0.015,0.013],"mat":"skin","d":null},{"b":"RightHand","c":[-0.11200000000000002,0.396,0.179],"r":[0.014,0.018,0.026],"mat":"skin","d":null},{"b":"LeftArm","c":[0.1155,0.4085,0.045],"r":[0.026,0.06834270139068592,0.028],"mat":"skin","d":[0.047000000000000014,-0.08300000000000002,0.06]},{"b":"LeftArm","c":[0.09952,0.43672,0.024599999999999997],"r":[0.042,0.035,0.04],"mat":"gold","d":[0.047000000000000014,-0.08300000000000002,0.06]},{"b":"LeftArm","c":[0.10281,0.43091,0.0288],"r":[0.038,0.026,0.036],"mat":"bronze","d":[0.047000000000000014,-0.08300000000000002,0.06]},{"b":"LeftForeArm","c":[0.139,0.367,0.075],"r":[0.027,0.028,0.027],"mat":"skin","d":null},{"b":"LeftForeArm","c":[0.138,0.3855,0.11649999999999999],"r":[0.026,0.055447772222629366,0.028],"mat":"skin","d":[-0.0020000000000000018,0.03700000000000003,0.083]},{"b":"LeftForeArm","c":[0.13786,0.38809,0.12231],"r":[0.033,0.036,0.034],"mat":"gold","d":[-0.0020000000000000018,0.03700000000000003,0.083]},{"b":"LeftForeArm","c":[0.13786,0.38809,0.12231],"r":[0.034,0.023,0.035],"mat":"bronze","d":[-0.0020000000000000018,0.03700000000000003,0.083]},{"b":"LeftForeArm","c":[0.13854000000000002,0.37551,0.09409000000000001],"r":[0.034,0.009,0.035],"mat":"gold","d":[-0.0020000000000000018,0.03700000000000003,0.083]},{"b":"LeftForeArm","c":[0.13728,0.39882,0.14638],"r":[0.034,0.009,0.035],"mat":"gold","d":[-0.0020000000000000018,0.03700000000000003,0.083]},{"b":"LeftHand","c":[0.137,0.40700000000000003,0.184],"r":[0.031,0.03,0.036],"mat":"skin","d":null},{"b":"LeftHand","c":[0.116,0.41200000000000003,0.20800000000000002],"r":[0.009,0.015,0.013],"mat":"skin","d":null},{"b":"LeftHand","c":[0.13,0.41200000000000003,0.20800000000000002],"r":[0.009,0.015,0.013],"mat":"skin","d":null},{"b":"LeftHand","c":[0.14400000000000002,0.41200000000000003,0.20800000000000002],"r":[0.009,0.015,0.013],"mat":"skin","d":null},{"b":"LeftHand","c":[0.158,0.41200000000000003,0.20800000000000002],"r":[0.009,0.015,0.013],"mat":"skin","d":null},{"b":"LeftHand","c":[0.11200000000000002,0.396,0.179],"r":[0.014,0.018,0.026],"mat":"skin","d":null}];
 const shape=new THREE.SphereGeometry(1,12,8);
 for(const part of parts){const i=lookup[part.b],o=new THREE.Mesh(shape,materials[part.mat]);o.name='Budette repaired '+part.b+' '+part.mat;o.position.set(...part.c);o.position.y+=offset;o.position.sub(rest[i]);o.scale.set(...part.r);if(part.d)o.quaternion.setFromUnitVectors(V(0,1,0),V(...part.d).normalize());o.castShadow=true;o.receiveShadow=true;bones[i].add(o);}
 group.updateMatrixWorld(true);return group;
}
function rigAlfredo(source){
 const group=new THREE.Group();let original;source.traverse(o=>{if(o.isMesh&&!original)original=o;});if(!original)throw Error('AlfredoHemp mesh missing');const g=original.geometry.clone();g.translate(0,.03631,0);let bones=[],rest=[],segments=[];
 const add=(name,p,parent,end)=>{const b=new THREE.Bone();b.name='mixamorig'+name;let at=V(...p);at.y+=.03631;b.position.copy(at);if(parent!==null){b.position.sub(rest[parent]);bones[parent].add(b);}else group.add(b);const i=bones.length;bones.push(b);rest.push(at);let q=V(...end);q.y+=.03631;segments.push([at,q]);return i;};
 const hip=add('Hips',[0,.35,-.018],null,[0,.45,-.018]),spine=add('Spine2',[0,.46,-.018],hip,[0,.58,-.015]),head=add('Head',[0,.60,-.015],spine,[0,.95,-.015]);
 const limbs=[];for(const [side,sign] of [['Right',-1],['Left',1]]){let shoulder=[sign*.205,.54,-.01],elbow=[sign*.244,.45,.025],wrist=[sign*.242,.385,.085],tip=[sign*.24,.345,.10];let upper=add(side+'Arm',shoulder,spine,elbow),fore=add(side+'ForeArm',elbow,upper,wrist),hand=add(side+'Hand',wrist,fore,tip);let thigh=[sign*.115,.285,-.015],knee=[sign*.133,.16,.005],ankle=[sign*.136,.045,-.022],toe=[sign*.136,.012,.11];let leg=add(side+'UpLeg',thigh,hip,knee),shin=add(side+'Leg',knee,leg,ankle),foot=add(side+'Foot',ankle,shin,toe);limbs.push({upper,fore,hand,leg,shin,foot});}
 const pos=g.attributes.position,indices=new Uint16Array(pos.count*4),weights=new Float32Array(pos.count*4),p=V();const ds=(a,b,p)=>{let d=b.clone().sub(a),t=THREE.MathUtils.clamp(p.clone().sub(a).dot(d)/Math.max(1e-8,d.lengthSq()),0,1);return p.distanceTo(a.clone().addScaledVector(d,t));};
 for(let i=0;i<pos.count;i++){p.fromBufferAttribute(pos,i);let y=p.y-.03631,x=p.x,z=p.z,l=limbs[x<0?0:1],ids;if(y>.605)ids=[head];else if(z<-.09&&y>.10)ids=[hip,spine];else if(y<.28)ids=[hip,l.leg,l.shin,l.foot];else if(Math.abs(x)>.175&&y>.325&&y<.59)ids=[spine,l.upper,l.fore,l.hand];else ids=y>.54?[head,spine]:[hip,spine];let distances=ids.map(id=>[id,ds(...segments[id],p)]).sort((a,b)=>a[1]-b[1]),near=distances.filter(v=>v[1]<distances[0][1]+.027).slice(0,3),sum=0;for(let k=0;k<near.length;k++){indices[i*4+k]=near[k][0];let w=Math.exp(-(near[k][1]-near[0][1])/.012);weights[i*4+k]=w;sum+=w;}for(let k=0;k<near.length;k++)weights[i*4+k]/=sum;}
 g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(indices,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weights,4));let m=new THREE.SkinnedMesh(g,original.material);group.add(m);group.updateMatrixWorld(true);m.bind(new THREE.Skeleton(bones));m.frustumCulled=false;return group;}
let budTemplate,alfTemplate;

// Stylised low-poly arena beasts, reusable meshes and animated limbs.
const beastGeo={sphere:new THREE.SphereGeometry(1,12,9),box:new THREE.BoxGeometry(1,1,1),cone:new THREE.ConeGeometry(1,1,9)};
const beastMats=new Map();function beastMat(color){if(!beastMats.has(color))beastMats.set(color,new THREE.MeshStandardMaterial({color,roughness:.88}));return beastMats.get(color);}
/* V85 boss models: articulated, original procedural 3D meshes. +Z is forward. */
function rareBody85(w){
 const k=w.beast,g=new THREE.Group(),B={legs:[],heads:[],arms:[],wings:[],tails:[],phase:0};g.userData.rare85=B;
 const C={cerberus:[0x343747,0x141827,0xff6b39],dragon:[0x854029,0x382225,0xff7934],scorpion:[0x813a38,0x301b27,0x96fc36],gorilla:[0x343b48,0x1a1e28,0xdcb169],crocodile:[0x537849,0x223f2d,0xffba51],mammoth:[0x837565,0x353448,0x78e8ff],minotaur:[0x8d5033,0x432b27,0xffac46],mushroom:[0xc8ad85,0x8f282e,0x9afa6b],panther:[0x242238,0x101018,0xb66dff],fallen:[0x798793,0x313346,0xe94c4c],king:[0x634675,0x271c39,0xc94cff],goldDragon:[0xe9b44f,0x9b4b21,0xfff0a3],medusa:[0x729d6b,0x274c43,0xa6fc4c],thor:[0x9d7b58,0x344968,0x89eaff],hydra:[0x3d9a78,0x194d4d,0xceff60],mole:[0x80634d,0x3e302b,0xffa3a3]}[k];const [skin,dark,glow]=C;
 const sphere=beastGeo.sphere,cone=beastGeo.cone,box=beastGeo.box;
 const mat85=(c,metal=0,emit=false)=>{let key='r85:'+c+':'+metal+':'+emit;if(!beastMats.has(key))beastMats.set(key,new THREE.MeshStandardMaterial({color:c,roughness:metal?.38:.8,metalness:metal,emissive:emit?c:0,emissiveIntensity:emit?.65:0}));return beastMats.get(key);};
 function p(parent,geo,c,x,y,z,sx,sy,sz,metal=0,emit=false){let m=new THREE.Mesh(geo,mat85(c,metal,emit));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=m.receiveShadow=true;parent.add(m);return m;}
 const ell=(o,c,x,y,z,sx,sy,sz,mt=0,em=false)=>p(o,sphere,c,x,y,z,sx,sy,sz,mt,em), cube=(o,c,x,y,z,sx,sy,sz,mt=0)=>p(o,box,c,x,y,z,sx,sy,sz,mt), spike=(o,c,x,y,z,sx,sy,sz,mt=0)=>p(o,cone,c,x,y,z,sx,sy,sz,mt);
 function group(o,x,y,z){let q=new THREE.Group();q.position.set(x,y,z);o.add(q);return q;}
 function link(o,c,a,b,r1,r2=r1,mt=0){let d=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)),mid=new THREE.Vector3(...a).addScaledVector(d,.5);let q=p(o,new THREE.CylinderGeometry(r2,r1,d.length(),10),c,mid.x,mid.y,mid.z,1,1,1,mt);q.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());q.userData.rareOwned85=true;return q;}
 function horn(o,x,y,z,sign=1,c=0xe5d7b9){let t=spike(o,c,x,y,z,.075,.28,.075);t.rotation.z=-sign*.65;return t;}
 function eyes(h,x=.115,y=.045,z=.17){for(let s of [-1,1]){ell(h,0x12101b,s*x,y,z,.047,.044,.038);ell(h,glow,s*x,y,z+.026,.026,.024,.015,0,true);}}
 function head(o,x,y,z,kind='wolf',sz=1){let h=group(o,x,y,z);h.scale.setScalar(sz);ell(h,skin,0,0,0,.21,.21,.23);let long=kind==='croc'?.39:kind==='dragon'?.28:kind==='snake'?.20:.16;ell(h,skin,0,-.065,.16,.16,.105,long);ell(h,dark,0,-.135,.18,.14,.055,long*.8);let jaw=group(h,0,-.11,.05);ell(jaw,skin,0,-.04,.20,.145,.055,long*.83);for(let s of [-1,1])for(let i=0;i<(kind==='croc'?5:3);i++){let tooth=spike(h,0xffead0,s*.12,-.10,.13+i*.065,.021,.084,.021);tooth.rotation.x=Math.PI;}eyes(h,.135,.06,.14);if(kind==='wolf'||kind==='cat'){for(let s of [-1,1]){horn(h,s*.15,.22,-.04,s,dark);ell(h,dark,s*.10,-.05,.27,.055,.038,.055);}ell(h,dark,0,-.025,.31,.065,.045,.055);}if(kind==='dragon'){for(let s of [-1,1]){horn(h,s*.15,.22,-.09,s);horn(h,s*.22,.05,-.13,s,dark);}}B.heads.push({h,jaw,x,y,z});return h;}
 function quad(h=.68,wide=.27,len=.59){ell(g,skin,0,h,0,wide,h*.45,len);ell(g,skin,0,h+.04,.25,wide*1.02,h*.44,.32);ell(g,dark,0,h-.08,-.32,wide*.9,h*.36,.34);for(let s of [-1,1])for(let f of [-1,1]){let l=group(g,s*wide*.76,h-.09,f*len*.68);ell(l,skin,0,-(h-.12)*.39,0,.105,(h-.10)*.52,.12);ell(l,dark,0,-(h-.12)*.94,.065,.105,.07,.16);for(let j=0;j<3;j++)ell(l,0xddd1bb,(j-1)*.045,-(h-.12)*.94,.19,.016,.025,.045);B.legs.push({l,s,f});}let tail=group(g,0,h,-len*.9);for(let i=0;i<5;i++)ell(tail,i%2?skin:dark,0,.04+i*.035,-i*.125,.09-i*.012,.09-i*.012,.15);B.tails.push(tail);}
 function humanoid(h=1.12,wide=.34){ell(g,skin,0,h,0,wide,.42,.23);ell(g,dark,0,h-.35,0,wide*.83,.22,.21);for(let s of [-1,1]){let l=group(g,s*.18,h-.40,0);ell(l,skin,0,-.22,0,.14,.27,.14);ell(l,dark,0,-.49,.075,.15,.12,.22);B.legs.push({l,s,f:1});let a=group(g,s*(wide+.015),h+.19,0);ell(a,skin,s*.07,-.16,0,.15,.23,.16);let fore=group(a,s*.07,-.34,0);ell(fore,skin,0,-.14,.02,.13,.20,.13);ell(fore,dark,0,-.32,.03,.15,.13,.15);B.arms.push({a,fore,s});}let hh=group(g,0,h+.51,.025);ell(hh,skin,0,0,0,.24,.27,.22);ell(hh,skin,0,-.06,.19,.085,.07,.08);eyes(hh,.105,.055,.17);let jaw=group(hh,0,-.12,.09);ell(jaw,dark,0,-.025,.04,.13,.035,.10);B.heads.push({h:hh,jaw,x:0,y:h+.51,z:.025});return hh;}
 function weapon(arm,kind){let q=group(arm.fore,0,-.33,.08);q.rotation.x=-.85;link(q,0x6e422c,[0,-.15,0],[0,.52,0],.045,.042);if(kind==='hammer'){cube(q,0xb6c1cc,0,.52,0,.42,.25,.25,.75);cube(q,0x536d83,0,.52,.14,.35,.18,.035,.65);for(let s of [-1,1])cube(q,glow,s*.20,.52,0,.035,.25,.25,.4);}else if(kind==='axe'){let blade=ell(q,0xb7bdc8,.19,.44,0,.25,.25,.065,.7);cube(q,0x7d8b98,0,.45,0,.14,.28,.13,.7);}else if(kind==='sceptre'){ell(q,glow,0,.59,0,.13,.16,.13,.45,true);for(let s of [-1,1])horn(q,s*.12,.53,0,s,0xe4b850);}else{cube(q,0xb48b4d,0,.11,0,.32,.065,.08,.7);let blade=spike(q,0xb9c9dc,0,.47,0,.12,.70,.035,.75);ell(q,glow,0,.14,.06,.043,.043,.03,0,true);}return q;}
 if(['cerberus','panther','dragon','goldDragon','mammoth','crocodile'].includes(k)){
  let dragon=k==='dragon'||k==='goldDragon',mam=k==='mammoth',croc=k==='crocodile';quad(mam?.92:croc?.36:dragon?.70:.65,mam?.42:croc?.30:dragon?.29:.26,mam?.68:croc?.73:.58);
  if(k==='cerberus'){for(let i=-1;i<=1;i++){link(g,skin,[i*.18,.70,.28],[i*.30,.92,.52],.17);head(g,i*.31,.94+(.07*(1-Math.abs(i))),.56,'wolf',.88);}}
  else if(dragon){link(g,skin,[0,.70,.27],[0,1.10,.59],.18,.14);head(g,0,1.12,.64,'dragon',1.1);for(let s of [-1,1]){let wing=group(g,s*.22,.91,.05);link(wing,dark,[0,0,0],[s*.57,.49,-.05],.055,.035);link(wing,skin,[s*.57,.49,-.05],[s*1.04,.10,-.50],.036,.012);let geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,s*.57,.49,-.05,s*1.04,.10,-.50,0,0,0,s*1.04,.10,-.50,s*.43,-.12,-.66,0,0,0,s*.43,-.12,-.66,s*.07,-.02,-.53],3));geom.computeVertexNormals();let m=new THREE.Mesh(geom,new THREE.MeshStandardMaterial({color:dark,side:THREE.DoubleSide,roughness:.7}));m.castShadow=true;wing.add(m);B.wings.push({wing,s});}for(let i=0;i<7;i++)spike(g,glow,0,.98-.018*i,.38-i*.13,.075,.17,.07,.35);}
  else if(mam){let h=head(g,0,1.1,.61,'wolf',1.25);for(let s of [-1,1]){ell(h,dark,s*.29,.0,-.08,.20,.28,.07);let tusk=horn(h,s*.19,-.18,.37,s);tusk.rotation.x=1.1;for(let i=0;i<3;i++)ell(g,0xd2c2a2,s*.34,.79,-.28+i*.22,.06,.19,.058);}let trunk=group(h,0,-.08,.30);for(let i=0;i<6;i++)ell(trunk,skin,0,-i*.095,.075*i,.11-i*.009,.11,.11-i*.009);B.tails.push(trunk);}
  else {head(g,0,croc?.44:.73,croc?.69:.49,croc?'croc':'cat',croc?1.10:1);if(croc){for(let i=0;i<9;i++)for(let s of [-1,1])spike(g,dark,s*.11,.57,.57-i*.14,.085,.11,.09);}}
 }else if(k==='scorpion'){
  ell(g,skin,0,.38,0,.31,.23,.54);for(let i=0;i<5;i++)ell(g,dark,0,.45,-.33+i*.15,.30,.16,.095);head(g,0,.43,.40,'snake',.8);for(let s of [-1,1]){for(let i=0;i<4;i++){let l=group(g,s*.23,.39,-.34+i*.21);link(l,skin,[0,0,0],[s*.25,.06,0],.055);link(l,dark,[s*.25,.06,0],[s*.42,-.34,.08],.042,.022);B.legs.push({l,s,f:i%2?1:-1});}let a=group(g,s*.20,.40,.38);link(a,skin,[0,0,0],[s*.24,0,.25],.085);let fore=group(a,s*.24,0,.25);ell(fore,skin,0,0,.10,.15,.10,.22);for(let i of [-1,1]){let c=spike(fore,dark,i*.10,0,.31,.075,.24,.07);c.rotation.x=Math.PI/2;c.rotation.z=i*.35;}B.arms.push({a,fore,s});}let tail=group(g,0,.43,-.45),last=[0,0,0];for(let i=1;i<=6;i++){let t=i/6,pt=[0,Math.sin(t*Math.PI*.7)*.95,-Math.sin(t*Math.PI)*.40+t*.32];link(tail,skin,last,pt,.11-i*.008);ell(tail,dark,...pt,.11-i*.007,.10,.10);last=pt;}let sting=spike(tail,glow,0,last[1]-.05,last[2]+.14,.055,.24,.055);sting.rotation.x=Math.PI/2;B.tails.push(tail);
 }else if(k==='hydra'||k==='medusa'){
  if(k==='medusa'){let h=humanoid(1.03,.28);for(let i=0;i<8;i++){let a=i*Math.PI/4,s=Math.sin(a),c=Math.cos(a);link(h,dark,[s*.13,.19,c*.12],[s*.30,.35,c*.26],.045);let sh=ell(h,skin,s*.33,.36,c*.28,.075,.05,.09);ell(h,glow,s*.33,.38,c*.33,.021,.018,.018,0,true);}for(let i=0;i<7;i++){let a=i*.48;ell(g,dark,Math.sin(a)*.24,.14,Math.cos(a)*.40-.22,.24,.13,.23);}}
  else{for(let i=0;i<11;i++){let a=i*.47;ell(g,i%2?skin:dark,Math.cos(a)*.37,.14,Math.sin(a)*.41-.10,.20,.16,.22);}for(let i=-1;i<=1;i++){let x=i*.34,y=1.08+.20*(1-Math.abs(i));link(g,skin,[i*.16,.23,.10],[x,.65,.26],.16,.12);link(g,skin,[x,.65,.26],[x,y,.43],.13,.10);head(g,x,y,.50,'snake',.95);}}
 }else{
  let h=humanoid(k==='gorilla'?1.08:k==='mushroom'?1.0:1.08,k==='gorilla'?.47:k==='mushroom'?.42:.34);
  if(k==='gorilla'){ell(h,dark,0,-.09,.14,.21,.14,.18);for(let a of B.arms){ell(a.a,0x8d9aa7,a.s*.04,-.03,0,.21,.17,.22,.7);cube(a.fore,0x939ba8,0,-.16,.10,.24,.22,.13,.6);}cube(g,0x71818b,0,1.14,.21,.56,.38,.10,.65);}
  if(k==='minotaur'){for(let s of [-1,1])horn(h,s*.23,.19,-.025,s);ell(h,dark,0,-.07,.19,.19,.12,.16);weapon(B.arms[1],'axe');}
  if(k==='mushroom'){ell(h,0xa52632,0,.24,0,.52,.24,.47);ell(h,0xeac7a0,0,.10,0,.46,.065,.42);for(let i=0;i<10;i++){let a=i*2.4;ell(h,0xffe0b4,Math.cos(a)*.31,.32+(i%3)*.025,Math.sin(a)*.30,.074,.026,.065);}for(let a of B.arms)for(let i=0;i<3;i++)ell(a.a,0xa92d39,a.s*.11,-.05-i*.13,.12,.10,.075,.08);}
  if(k==='fallen'||k==='king'||k==='thor'){const gold=k==='king'?0xb58a48:k==='thor'?0xd7ba74:0x8596ac;cube(g,gold,0,1.13,.22,.56,.38,.09,.65);for(let a of B.arms){ell(a.a,gold,a.s*.04,-.04,0,.20,.15,.22,.7);cube(a.fore,gold,0,-.18,.10,.20,.23,.10,.6);}if(k==='king'){for(let i=0;i<8;i++){let a=i*Math.PI/4;spike(h,0xe5b94d,Math.sin(a)*.22,.29,Math.cos(a)*.19,.06,.23,.06,.65);}ell(h,glow,0,.23,.20,.08,.09,.04,0,true);weapon(B.arms[1],'sceptre');}else if(k==='thor'){ell(h,0xd5bd85,0,-.14,.13,.17,.18,.10);for(let s of [-1,1]){let wing=horn(h,s*.26,.21,0,s,0xcbd9e7);wing.rotation.z=-s*1.1;}weapon(B.arms[1],'hammer');}else{ell(h,0x616d80,0,.11,-.015,.26,.24,.24,.7);cube(h,dark,0,.04,.20,.39,.10,.045,.5);ell(h,glow,0,.045,.23,.12,.024,.025,0,true);weapon(B.arms[1],'sword');ell(B.arms[0].fore,0x6c788b,-.13,-.16,.12,.15,.27,.055,.7);}}
  if(k==='mole'){ell(h,0xd6a4a0,0,-.07,.20,.13,.10,.14);for(let s of [-1,1])ell(h,dark,s*.12,.07,.17,.058,.04,.04);for(let a of B.arms)for(let i=0;i<4;i++){let c=spike(a.fore,0xe2d4b8,(i-1.5)*.06,-.38,.12,.034,.25,.035);c.rotation.x=1.5;}}
 }
 return g;
}
function rarePose85(m,a,dt){const B=m.body.userData.rare85;if(!B)return;const speed=Math.hypot(a?.vx||0,a?.vy||0),stride=Math.min(.75,speed/115);B.phase+=dt*(speed>8?7+speed*.03:2);const mv=a?.move,progress=a?.attack>0?Math.max(0,Math.min(1,1-a.attack/Math.max(.001,a.attackMax))):0,att=a?.attack>0?Math.sin(progress*Math.PI):0,charge=mv?.beastCharge?att:0,leap=mv?.beastLeap?att:0,stomp=mv?.beastStomp?att:0;
 for(const {l,s,f} of B.legs)l.rotation.x=Math.sin(B.phase)*s*f*stride+(f===1?-.42*leap:.22*leap);
 for(const {h,jaw,z,x,y} of B.heads){h.rotation.x=-.16*att+.17*charge+.025*Math.sin(B.phase);h.rotation.y=Math.sin(B.phase*.55+x*4)*.11+att*(mv?.beastSwipe?.35:0);h.position.z=z+att*.11;jaw.rotation.x=.52*att;}
 for(const {a:arm,fore,s} of B.arms){arm.rotation.x=Math.sin(B.phase)*s*stride*.5-att*(s===1?1.35:.75);arm.rotation.z=s*(.12+att*(mv?.rareGrab85?.62:.28));fore.rotation.x=-.30-att*.65;if(a?.guard>0){arm.rotation.x=-.65;fore.rotation.x=-1;}}
 for(const {wing,s} of B.wings)wing.rotation.z=s*(.14+Math.sin(B.phase*1.2)*(.12+leap*.62));for(const t of B.tails)t.rotation.y=Math.sin(B.phase*.7)*.25;tell85:if(mv?.rareSting85&&B.tails[0])B.tails[0].rotation.x=att*.78;else if(B.tails[0])B.tails[0].rotation.x=0;
 m.body.position.y=Math.abs(Math.sin(B.phase))*stride*.07+leap*.85+stomp*.19-(a?.vanish85>0&&mv?.rareBurrow85?.75:0);m.body.rotation.x=-att*.10+charge*.13;m.body.rotation.z=mv?.rareRoll85?Math.sin(progress*Math.PI*2)*att*.9:0;
}

function beastBody(w){if(RARE85[w.beast])return rareBody85(w);if(['lion','tiger','bull','elephant'].includes(w.beast))return advancedBeastBody(w);const g=new THREE.Group(),type=w.beast,bear=type==='bear',boar=type==='boar',fur=bear?0x74513b:boar?0x685346:0x737b83,dark=bear?0x3e2e24:0x383c40,light=bear?0xa47b54:boar?0x99806c:0xb1b7ba;const part=(p,shape,c,x,y,z,sx,sy,sz)=>{const o=new THREE.Mesh(beastGeo[shape],beastMat(c));o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;p.add(o);return o;};const height=bear?.71:boar?.52:.57,wide=bear?.35:boar?.28:.21,len=bear?.55:boar?.48:.48;part(g,'sphere',fur,0,height,0,wide,height*.51,len);part(g,'sphere',fur,0,height+.05,.24,wide*.96,height*.49,.33);const head=new THREE.Group();head.position.set(0,height+.08,.39);g.add(head);part(head,'sphere',fur,0,0,0,wide*.78,bear?.24:.17,.23);part(head,'sphere',light,0,-.055,.17,bear?.16:.115,.105,.19);part(head,'sphere',dark,0,-.035,.31,.075,.05,.05);const jaw=part(head,'sphere',dark,0,-.13,.18,.105,.045,.15);for(const sign of [-1,1]){part(head,'sphere',0x111111,sign*wide*.58,.035,.15,.031,.028,.028);const ear=part(head,bear?'sphere':'cone',dark,sign*wide*.60,.19,-.04,.08,bear?.09:.19,.075);ear.rotation.z=-sign*.22;if(boar){const tusk=part(head,'cone',0xe8dbc4,sign*.13,-.08,.24,.035,.16,.035);tusk.rotation.z=-sign*.55;}}const legs=[];for(let side of [-1,1])for(let f of [-1,1]){const leg=new THREE.Group();leg.position.set(side*wide*.72,height-.12,f*len*.64);g.add(leg);part(leg,'sphere',fur,0,-(height-.10)*.38,0,bear?.105:.072,(height-.10)*.56,bear?.115:.085);part(leg,'sphere',dark,0,-(height-.10)*.90,.035,bear?.10:.065,.060,.105);legs.push({leg,phase:side*f,front:f===1});}const tail=new THREE.Group();tail.position.set(0,height,-len*.89);g.add(tail);const t=part(tail,'sphere',dark,0,.055,bear?-.10:-.18,bear?.095:.065,.08,bear?.14:.25);t.rotation.x=-.25;g.userData.beast={legs,head,jaw,tail,phase:0};return g;}
function advancedBeastBody(w){
 const g=new THREE.Group(),type=w.beast,ele=type==='elephant',bull=type==='bull',lion=type==='lion',cat=lion||type==='tiger';
 const fur=ele?0x898b91:bull?0x513a32:lion?0xc79a56:0xe49236,dark=ele?0x666970:bull?0x302522:lion?0x79502d:0x39271e,light=ele?0xa9a7a6:bull?0x8d7767:0xf6ddac;
 const part=(p,shape,c,x,y,z,sx,sy,sz)=>{const o=new THREE.Mesh(beastGeo[shape],beastMat(c));o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=o.receiveShadow=true;p.add(o);return o;};
 const h=ele?.86:bull?.73:.62,wide=ele?.40:bull?.32:.235,len=ele?.61:bull?.58:.58;
 part(g,'sphere',fur,0,h,0,wide,h*.47,len);part(g,'sphere',fur,0,h+.035,.29,wide*.98,h*.46,.36);part(g,'sphere',fur,0,h-.035,-.32,wide*.89,h*.44,.35);
 if(bull)part(g,'sphere',dark,0,h+.21,.29,.30,.19,.37);
 const head=new THREE.Group(),headZ=ele?.47:bull?.49:.48;head.position.set(0,h+(ele?.14:.10),headZ);g.add(head);
 if(lion){part(head,'sphere',dark,0,0,-.10,.34,.34,.27);for(let i=0;i<10;i++){let t=i*Math.PI*2/10;const mane=part(head,'sphere',i%2?0x926239:0x704626,Math.cos(t)*.23,Math.sin(t)*.25,-.08,.135,.17,.16);mane.rotation.z=t-Math.PI/2;}}
 part(head,'sphere',fur,0,0,0,ele?.31:bull?.24:.205,ele?.29:bull?.25:.19,ele?.29:bull?.29:.24);
 part(head,'sphere',light,0,-.065,ele?.20:bull?.25:.19,ele?.15:bull?.22:.14,ele?.12:.11,ele?.13:bull?.14:.15);
 const jaw=part(head,'sphere',dark,0,-.14,ele?.18:.21,.12,.055,.14);
 for(let sign of [-1,1]){part(head,'sphere',0x161616,sign*(ele?.20:bull?.17:.13),.06,.19,.027,.027,.028);if(!ele){const ear=part(head,'sphere',fur,sign*(bull?.26:.16),.16,-.05,bull?.14:.075,.09,.08);ear.rotation.z=-sign*.35;part(head,'sphere',dark,sign*(bull?.26:.16),.17,.005,bull?.09:.043,.045,.025);}if(bull){const horn=part(head,'cone',0xe3d9bd,sign*.28,.19,.00,.075,.34,.075);horn.rotation.z=-sign*1.05;const tip=part(head,'cone',0xc0b49b,sign*.42,.30,0,.045,.18,.045);tip.rotation.z=-sign*.45;}}
 if(!ele)part(head,'sphere',dark,0,-.04,cat?.32:.36,cat?.065:.10,.045,.045);
 const ears=[];let trunk=null;
 if(ele){for(let sign of [-1,1]){let ear=new THREE.Group();ear.position.set(sign*.24,.04,-.12);head.add(ear);part(ear,'sphere',fur,sign*.16,-.04,0,.24,.30,.065);part(ear,'sphere',light,sign*.17,-.04,.045,.17,.22,.025);ears.push({ear,sign});const tusk=part(head,'cone',0xf1e5ce,sign*.19,-.15,.34,.055,.40,.055);tusk.rotation.x=Math.PI/2.7;tusk.rotation.z=-sign*.15;}
 trunk=new THREE.Group();trunk.position.set(0,-.05,.25);head.add(trunk);const links=[];let parent=trunk;for(let i=0;i<5;i++){let seg=new THREE.Group();if(i)seg.position.y=-.105;parent.add(seg);const r=.112-i*.013;part(seg,'sphere',fur,0,-.055,0,r,.083,r);links.push(seg);parent=seg;}trunk.userData.links=links;part(parent,'sphere',dark,0,-.11,.015,.047,.025,.048);}
 if(type==='tiger'){for(let i=0;i<6;i++){const z=-.45+i*.16;for(let sign of [-1,1]){const stripe=part(g,'sphere',dark,sign*(wide-.026),h+.025,z,.040,.225,.046);stripe.rotation.x=(i%2?.25:-.30);}}for(let sign of [-1,1])for(let i=0;i<3;i++)part(head,'sphere',dark,sign*.15,.13-i*.065,.095+i*.03,.042,.025,.095);}
 const legs=[];for(let side of [-1,1])for(let f of [-1,1]){const leg=new THREE.Group();leg.position.set(side*wide*.72,h-.13,f*len*.66);g.add(leg);const r=ele?.13:bull?.105:.078;part(leg,'sphere',fur,0,-(h-.12)*.38,0,r,(h-.10)*.55,r);part(leg,'sphere',dark,0,-(h-.12)*.91,.045,r*.96,.065,r*1.25);if(type==='tiger')part(leg,'sphere',dark,0,-.21,0,r*1.04,.045,r*1.04);legs.push({leg,phase:side*f,front:f===1});}
 const tail=new THREE.Group();tail.position.set(0,h,-len*.89);g.add(tail);const t=part(tail,'sphere',fur,0,.04,ele?-.16:-.28,.044,.055,ele?.22:.35);t.rotation.x=ele?-.60:.25;part(tail,'sphere',dark,0,.11,ele?-.31:-.56,.066,.07,.11);
 g.userData.beast={legs,head,jaw,tail,phase:0,headZ,ears,trunk,advanced:true};return g;
}
function animateBeast(m,a,dt){if(m.body.userData.rare85){rarePose85(m,a,dt);return;}const b=m.body.userData.beast;if(!b)return;let speed=Math.hypot(a?.vx||0,a?.vy||0);if(battleIntro&&a?.entry&&performance.now()>=battleIntro.showcaseUntil+COUNTDOWN_MS*.22)speed=75;b.phase+=dt*(speed>10?8+speed*.035:2);const stride=Math.min(.70,speed/115),mv=a?.move,att=a?.attack>0?Math.sin(Math.PI*Math.max(0,Math.min(1,1-a.attack/a.attackMax))):0,q=a?.attack>0?Math.max(0,Math.min(1,(a.attackMax-a.attack)/(mv.wind||1))):0,leap=mv?.beastLeap?att:0,stomp=mv?.beastStomp?att:0,charge=mv?.beastCharge&&!mv.beastLeap?att:0,swipe=mv?.beastSwipe?att:0;for(const {leg,phase,front} of b.legs){leg.rotation.x=Math.sin(b.phase)*phase*stride+(front?(leap*.60-stomp*.42):leap*-.30);leg.rotation.z=front?swipe*phase*.13:0;}b.head.rotation.x=-.15*att+charge*.34-stomp*.25+.045*Math.sin(b.phase);b.head.rotation.y=swipe*.40*Math.sin(q*Math.PI);b.head.position.z=(b.headZ||.39)+att*.17;b.jaw.rotation.x=.45*att;b.tail.rotation.y=Math.sin(b.phase*.7)*.38;for(const {ear,sign} of b.ears||[])ear.rotation.y=sign*(.17*Math.sin(b.phase*.55)+.22*stomp);if(b.trunk){b.trunk.rotation.x=-.35-.70*swipe;for(let i=0;i<b.trunk.userData.links.length;i++){let seg=b.trunk.userData.links[i];seg.rotation.x=.12+Math.sin(b.phase*.6+i*.5)*.10+swipe*.15;seg.rotation.z=swipe*Math.sin(q*Math.PI)*.24;}}m.body.position.y=Math.abs(Math.sin(b.phase))*stride*.08+leap*.31+stomp*.15;m.body.rotation.x=-att*.11+charge*.14-stomp*.15;}
function create(w,parent=scene,withLabel=true){let root=new THREE.Group();parent.add(root);let mage=isMage(w),tank=isTank(w),axe=isAxe(w),foreign=mage||tank||axe||isBud(w)||isHaze(w)||isPurple(w)||isAlf(w);let body=isBeast(w)?beastBody(w):clone(isAlf(w)?alfTemplate:isPurple(w)?purpleGLTF.scene:isHaze(w)?hazeGLTF.scene:isBud(w)?budTemplate:axe?greenGLTF.scene:tank?ganGLTF.scene:mage?shroomGLTF.scene:source);body.scale.setScalar(isBeast(w)?BEAST_TYPES[w.beast].scale:1.65);root.add(body);body.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});const rig=rigRest(body);let mixer=new THREE.AnimationMixer(body),actions={};for(const [n,c] of (isBeast(w)?[]:Object.entries(clips))){let cc=(isAlf(w)||isBud(w))?mageIdleClip(rig):foreign?retargetMageClip(c,rig):c.clone();if(!foreign)cc.tracks=cc.tracks.filter(t=>!(/Hips\.position$/i.test(t.name)));actions[n]=mixer.clipAction(cc);if(n==='run')actions.idle=mixer.clipAction(foreign?mageIdleClip(rig):cc.clone());}
if((mage||tank)&&(tank?ganPitch:pitchClip)){let c=(tank?ganPitch:pitchClip).clone();c.tracks=c.tracks.filter(t=>/\.quaternion$/i.test(t.name));actions.pitch=mixer.clipAction(c);}
let hand,off,arm,head,leftArm,forearm,leftForearm,spine;body.traverse(o=>{if(o.isBone){if(/Head$/.test(o.name))head=o;if(/Spine2$/.test(o.name))spine=o;if(/RightHand$/.test(o.name))hand=o;if(/LeftHand$/.test(o.name))off=o;if(/RightArm$/.test(o.name))arm=o;if(/LeftArm$/.test(o.name))leftArm=o;if(/RightForeArm$/.test(o.name))forearm=o;if(/LeftForeArm$/.test(o.name))leftForearm=o;}});
let ring=mesh(new THREE.RingGeometry(.42,.49,40),new THREE.MeshBasicMaterial({color:colors[w.skin??w.id],side:THREE.DoubleSide}),root);ring.rotation.x=-Math.PI/2;ring.position.y=.025;let label=document.createElement('div');label.className='fighterLabel';let name=document.createElement('b');name.textContent=w.n;name.style.color=colors[w.skin??w.id];let bar=document.createElement('i'),inner=document.createElement('em');bar.append(inner);let energyBar=document.createElement('i'),energyFill=document.createElement('em');energyBar.className='staminaTrack';energyBar.append(energyFill);let energyText=document.createElement('small');energyText.className='staminaText';let hpText=document.createElement("small"),marker=document.createElement("span");marker.className="marker";marker.style.setProperty("--marker",colors[w.skin??w.id]);label.append(name,bar,hpText,energyBar,energyText,marker);if(withLabel)overlay.append(label);else ring.visible=false;let m={root,body,mixer,actions,rig,hand,off,arm,head,leftArm,forearm,leftForearm,spine,ring,label,inner,hpText,energyBar,energyFill,energyText,w,prevX:null,prevY:null,mode:'',sw:-1,sh:-1};m.gripSockets={right:makeGripSocket(m,hand,false),left:makeGripSocket(m,off,true)};equipment(m);seatWeapon(m);initMotion77(m);return m}
$('gripControls').textContent='Weapon grips are automatically calibrated to each character’s palm and finger joints.';function disposeGear(group){if(!group)return;group.userData.released=true;group.traverse(o=>{if(o.userData.ownedGear&&o.isMesh){o.geometry.dispose();if(o.userData.ownedMaterial)o.material.dispose();}});group.removeFromParent();}
function gearMesh(geo,material,parent,ownedMaterial=true){let o=mesh(geo,material,parent);o.userData.ownedGear=true;o.userData.ownedMaterial=ownedMaterial;return o;}
// V19: fit the shield face outside the animated hand, with a rear grip.
const shieldHandCache=new WeakMap();
function shieldHandSamples(m){
 if(m.shieldHandSamples)return m.shieldHandSamples;
 const samples=[];
 m.body.traverse(o=>{if(!o.isSkinnedMesh)return;
  const g=o.geometry,si=g.getAttribute('skinIndex'),sw=g.getAttribute('skinWeight');if(!si||!sw)return;
  let indices=shieldHandCache.get(g);
  if(!indices){const joints=new Set(o.skeleton.bones.map((b,i)=>/LeftHand/.test(b.name)?i:-1).filter(i=>i>=0));indices=[];
   for(let i=0;i<si.count;i++){let weight=0;for(let k=0;k<4;k++){const get=['getX','getY','getZ','getW'][k];if(joints.has(si[get](i)))weight+=sw[get](i);}if(weight>.001)indices.push(i);}shieldHandCache.set(g,indices);}
  if(indices.length)samples.push({mesh:o,indices});
 });return m.shieldHandSamples=samples;
}
function fitShield(m){
 if(!m.shield||!m.off)return;
 m.root.updateMatrixWorld(true);
 const g=m.shield,normal=new THREE.Vector3(0,0,1).applyQuaternion(g.quaternion).normalize();
 const anchor=m.gripSockets?.left?.center.clone()||new THREE.Vector3(0,.055,0),inverse=new THREE.Matrix4().copy(m.off.matrixWorld).invert(),point=new THREE.Vector3();
 let front=-Infinity;
 for(const {mesh,indices} of shieldHandSamples(m)){
  const toHand=new THREE.Matrix4().multiplyMatrices(inverse,mesh.matrixWorld);
  for(const i of indices){mesh.getVertexPosition(i,point);point.applyMatrix4(toHand);front=Math.max(front,point.dot(normal));}
 }
 // The boss extends 0.025 behind the shield origin. Keep another 0.013 clear.
 const depth=Number.isFinite(front)?Math.max(.038,front-anchor.dot(normal)+.038):.14;
 g.position.copy(anchor).addScaledVector(normal,depth);
 if(g.userData.gripBar){const rear=-depth;g.userData.gripBar.position.z=rear;
  for(const post of g.userData.gripPosts){const end=-.0175;post.position.z=(rear+end)*.5;post.scale.z=Math.max(.005,end-rear);}}
}
function magicMaterial(color,opacity){return new THREE.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});}
function mageGear(m){let w=m.w;if(m.sw===w.sw&&m.sh===w.sh)return;m.sw=w.sw;m.sh=w.sh;disposeGear(m.sword);disposeGear(m.shield);m.sword=null;m.shield=null;
 let focus=new THREE.Group();m.sword=focus;m.root.add(focus);let palette=[0xffa54c,0xff6a27,0xaf81ff,0xffdf59,0x79ecff];let orb=gearMesh(new THREE.SphereGeometry(.038+w.sw*.009,12,10),magicMaterial(palette[w.sw],.85),focus);let aura=gearMesh(new THREE.TorusGeometry(.073+w.sw*.012,.009,6,24),magicMaterial(palette[w.sw],.65),focus);aura.rotation.x=Math.PI/2;
 let ward=new THREE.Group();m.shield=ward;m.root.add(ward);let color=[0x55b8ff,0x3d9dff,0x488bff,0x7dbdff][w.sh];let shell=gearMesh(new THREE.SphereGeometry(.91+w.sh*.025,32,24),magicMaterial(color,.15),ward);shell.material.side=THREE.FrontSide;shell.scale.set(.82,1.06,.82);
 let inner=gearMesh(new THREE.SphereGeometry(.91+w.sh*.025,24,18),magicMaterial(0x8bdfff,0),ward);inner.scale.set(.84,1.08,.84);inner.material.side=THREE.FrontSide;
 let ring=gearMesh(new THREE.TorusGeometry(.74+w.sh*.025,.012,8,48),magicMaterial(0x9ce9ff,.7),ward);ring.rotation.x=Math.PI/2;ring.position.y=-.13;
 let ripple=new THREE.Group();ward.add(ripple);let rr=[];for(let i=0;i<2;i++){const r=gearMesh(new THREE.TorusGeometry(1,.04,6,40),magicMaterial(0xb7f3ff,0),ripple);rr.push(r);}ripple.visible=false;
 ward.userData={shell,inner,ring,ripple,rr};ward.position.y=.82;ward.visible=false;ward.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}});focus.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}});
}
function buildSpear(w){let g=new THREE.Group(),shaft=gearMesh(new THREE.CylinderGeometry(.014,.017,.83,12),mat(w.sw>=3?0x554332:0x815934,.15,.7),g);shaft.position.y=.20;let tip=gearMesh(new THREE.ConeGeometry(.048,.22,4),mat([0xb9c5d2,0xa2b3c0,0xe1e9ee,0xd4dce4,0xf5ca6b][w.sw],.75,.25),g);tip.position.y=.725;let ferrule=gearMesh(new THREE.CylinderGeometry(.023,.023,.105,12),gold,g,false);ferrule.position.y=.585;let grip=gearMesh(new THREE.CylinderGeometry(.024,.024,.16,12),dark,g,false);return g;}
function tankGear(m){let w=m.w;if(m.sw!==w.sw){m.sw=w.sw;disposeGear(m.sword);m.sword=buildSpear(w);m.hand?.add(m.sword);m.sword.position.set(.005,.045,.012);m.sword.rotation.z=-Math.PI/2;}
if(m.sh!==w.sh){m.sh=w.sh;disposeGear(m.shield);let g=m.shield=new THREE.Group();m.off?.add(g);g.position.set(0,.055,.14);let width=.30+w.sh*.018,height=.62+w.sh*.035;let shape=new THREE.Shape();shape.moveTo(-width/2,height*.48);shape.lineTo(width/2,height*.48);shape.lineTo(width/2,-height*.30);shape.lineTo(0,-height*.5);shape.lineTo(-width/2,-height*.30);shape.closePath();let plate=gearMesh(new THREE.ExtrudeGeometry(shape,{depth:.025,bevelEnabled:true,bevelSize:.012,bevelThickness:.008,bevelSegments:1,steps:1}),mat([0x805738,0x95764d,0x98abbc,0x52667c][w.sh],w.sh>=2?.65:.15,.42),g);plate.position.z=-.01;for(const x of [-1,1]){let trim=gearMesh(new THREE.BoxGeometry(.019,height*.77,.018),gold,g,false);trim.position.set(x*width*.45,height*.08,.023);}let ridge=gearMesh(new THREE.BoxGeometry(.023,height*.80,.023),gold,g,false);ridge.position.z=.025;let boss=gearMesh(new THREE.SphereGeometry(.048,12,8),gold,g,false);boss.position.z=.032;let bar=gearMesh(new THREE.BoxGeometry(.13,.023,.023),dark,g,false);g.userData.gripBar=bar;g.userData.gripPosts=[];for(let x of [-.065,.065]){let post=gearMesh(new THREE.BoxGeometry(.022,.028,1),dark,g,false);post.position.x=x;g.userData.gripPosts.push(post);}}
}
function buildAxe(w){const g=new THREE.Group(),tier=w.sw,steel=mat([0x8eaabb,0xc0c8d2,0xb8d6df,0xa6d8e8,0xffd57b][tier],.82,.27),shaft=gearMesh(new THREE.CylinderGeometry(.020,.024,.72,12),mat(0x49382a,.18,.62),g);shaft.position.y=.13;let grip=gearMesh(new THREE.CylinderGeometry(.030,.030,.20,12),mat(0x292832,.12,.7),g);for(let y of [-.21,-.10,.11,.37,.46]){let ring=gearMesh(new THREE.CylinderGeometry(.033,.033,.025,12),gold,g,false);ring.position.y=y;}const shape=new THREE.Shape();shape.moveTo(.005,.39);shape.lineTo(.115,.37);shape.quadraticCurveTo(.245,.31,.30,.26);shape.quadraticCurveTo(.41,.46,.31,.67);shape.quadraticCurveTo(.20,.58,.12,.53);shape.lineTo(.005,.53);shape.closePath();const blade=gearMesh(new THREE.ExtrudeGeometry(shape,{depth:.035,bevelEnabled:true,bevelSize:.010,bevelThickness:.008,bevelSegments:2,steps:1}),steel,g);blade.position.z=-.017;const back=gearMesh(new THREE.BoxGeometry(.14,.135,.08),mat(0x697c8b,.75,.33),g);back.position.set(-.055,.46,0);const edge=new THREE.Shape();edge.moveTo(.285,.29);edge.quadraticCurveTo(.375,.46,.29,.64);edge.lineTo(.31,.67);edge.quadraticCurveTo(.41,.46,.30,.26);edge.closePath();const edgeMesh=gearMesh(new THREE.ExtrudeGeometry(edge,{depth:.039,bevelEnabled:false}),mat(0xe3f7ff,.75,.21),g);edgeMesh.position.z=-.019;const rune=gearMesh(new THREE.OctahedronGeometry(.042+tier*.004),new THREE.MeshBasicMaterial({color:[0x54d7ff,0x70c7ff,0xa7edff,0x8e9dff,0xffe7aa][tier]}),g);rune.position.set(.10,.46,.039);g.userData.tip=new THREE.Object3D();g.userData.tip.position.set(.24,.52,.02);g.add(g.userData.tip);return g;}
function axeGear(m){const w=m.w;if(m.sw!==w.sw){m.sw=w.sw;disposeGear(m.sword);m.sword=buildAxe(w);m.hand?.add(m.sword);m.sword.position.set(.005,.045,.012);m.sword.rotation.z=-Math.PI/2;}if(m.shield){disposeGear(m.shield);m.shield=null;}m.sh=0;}
function hazeGear(m){const w=m.w;if(m.sw!==w.sw){m.sw=w.sw;disposeGear(m.sword);const group=m.sword=new THREE.Group();m.root.add(group);const handle=new THREE.Group();group.add(handle);const grip=gearMesh(new THREE.CylinderGeometry(.022,.025,.15,10),mat(0x402638,.16,.72),handle);grip.rotation.x=Math.PI/2;const cap=gearMesh(new THREE.SphereGeometry(.028,10,8),gold,handle,false);cap.position.z=-.07;const segments=[];for(let i=0;i<32;i++){const thickness=.018*(1-i/42);const o=gearMesh(new THREE.CylinderGeometry(thickness,thickness*1.07,1,7),mat([0x4b2633,0x6d383d,0x9758ba,0x6d526f,0x9e74cb][w.sw],.20,.58),group);segments.push(o);}group.userData={handle,segments};}
if(m.sh!==w.sh){m.sh=w.sh;disposeGear(m.shield);const g=m.shield=new THREE.Group();m.off?.add(g);let radius=.115+w.sh*.018;const plate=gearMesh(new THREE.CylinderGeometry(radius,radius,.032,28),mat([0x855737,0x8b6d4a,0x99aaba,0xb49760][w.sh],.45,.42),g);plate.rotation.x=Math.PI/2;const rim=gearMesh(new THREE.TorusGeometry(radius-.008,.013,8,32),gold,g,false);rim.position.z=.022;const boss=gearMesh(new THREE.SphereGeometry(.036,12,8),gold,g,false);boss.position.z=.031;g.userData.gripBar=gearMesh(new THREE.BoxGeometry(.09,.019,.019),dark,g,false);g.userData.gripPosts=[];for(const x of [-.045,.045]){const post=gearMesh(new THREE.BoxGeometry(.018,.022,1),dark,g,false);post.position.x=x;g.userData.gripPosts.push(post);}}}
function buildPoisonStar(w){const g=new THREE.Group(),shape=new THREE.Shape();for(let i=0;i<8;i++){let a=i*Math.PI/4,r=i%2?.043:.14+w.sw*.007,x=Math.cos(a)*r,y=Math.sin(a)*r;i?shape.lineTo(x,y):shape.moveTo(x,y);}shape.closePath();gearMesh(new THREE.ExtrudeGeometry(shape,{depth:.018,bevelEnabled:true,bevelSize:.005,bevelThickness:.004,bevelSegments:1,steps:1}),new THREE.MeshStandardMaterial({color:0x9259c9,metalness:.75,roughness:.27,emissive:0x8fe42c,emissiveIntensity:.65}),g);let jewel=gearMesh(new THREE.SphereGeometry(.027,10,8),new THREE.MeshBasicMaterial({color:0xd5ff7a}),g);jewel.position.z=.024;return g;}
function purpleGear(m){let w=m.w;if(m.sw===w.sw)return;m.sw=w.sw;m.sh=0;disposeGear(m.sword);disposeGear(m.shield);const g=m.sword=new THREE.Group();m.hand?.add(g);g.position.set(.005,.045,.012);g.rotation.z=-Math.PI/2;const len=.22+w.sw*.025,shape=new THREE.Shape();shape.moveTo(-.032,0);shape.lineTo(.032,0);shape.lineTo(.038,len*.73);shape.lineTo(0,len);shape.lineTo(-.038,len*.73);shape.closePath();let blade=gearMesh(new THREE.ExtrudeGeometry(shape,{depth:.018,bevelEnabled:true,bevelSize:.004,bevelThickness:.003,bevelSegments:1,steps:1}),new THREE.MeshStandardMaterial({color:0xc290ff,emissive:0x9a26ff,emissiveIntensity:1.1,metalness:.45,roughness:.23}),g);blade.position.y=.05;gearMesh(new THREE.CylinderGeometry(.022,.022,.10,10),mat(0x33243f,.3,.5),g);let guard=gearMesh(new THREE.BoxGeometry(.105,.025,.035),gold,g,false);guard.position.y=.045;let light=new THREE.PointLight(0xa22eff,.8,1.1,2);light.position.y=.17;g.add(light);m.shield=buildPoisonStar(w);m.off?.add(m.shield);m.shield.position.set(.02,.065,.035);m.shield.scale.setScalar(.55);}
function hammerGear(m){const w=m.w;if(m.sw===w.sw)return;m.sw=w.sw;m.sh=0;disposeGear(m.sword);disposeGear(m.shield);m.shield=null;const g=m.sword=new THREE.Group();m.hand?.add(g);g.position.set(0,.018,.035);g.rotation.z=-Math.PI/2;const steel=mat([0x84929d,0xa1b4bf,0xc7d1d9,0xc6a36a,0xffd177][w.sw],.78,.32);let shaft=gearMesh(new THREE.CylinderGeometry(.024,.028,.70,14),mat(0x513421,.1,.68),g);shaft.position.y=.20;const head=gearMesh(new THREE.BoxGeometry(.36+w.sw*.018,.23,.25),steel,g);head.position.y=.60;for(const x of [-1,1]){let cap=gearMesh(new THREE.BoxGeometry(.045,.27,.29),gold,g,false);cap.position.set(x*(.19+w.sw*.009),.60,0);}for(const y of [-.12,.08,.42]){let ring=gearMesh(new THREE.CylinderGeometry(.035,.035,.035,12),gold,g,false);ring.position.y=y;}let end=gearMesh(new THREE.SphereGeometry(.04,10,8),steel,g,false);end.position.y=-.17;}
function removeForge(m){if(m.forgeHands)for(const group of Object.values(m.forgeHands))releaseForge(group);m.forgeHands=null;}
function equipment(m,a){
 const w=m.w;if(isBeast(w))return;
 const ci=characterIds.indexOf(w.characterId);if(ci<0){baseEquipment(m);return;}
 const drawn=!!(a?.attack>0&&rangedWeaponMove(a.move)&&!a.move?.groundSmash);
 const sw=w.sw,rw=rangedRank(w),sh=w.sh,weapon=sw-5,shield=sh-(defenceGear(w).length-10);
 try{w.sw=Math.min(drawn&&legacyRanged(w)?rw:sw,4);w.sh=Math.min(sh,defenceGear(w).length-11);baseEquipment(m);}finally{w.sw=sw;w.sh=sh;}
 const key=[ci,sw,rw,sh,w.signature].join('/');
 if(m.forgeKey!==key){
  removeForge(m);m.forgeKey=key;
  const hands=m.forgeHands={};
  for(const [kind,tier,hand,socket] of [['melee',weapon,m.hand,m.gripSockets?.right],['ranged',legacyRanged(w)?rw-5:Math.max(0,rw-5),m.hand,m.gripSockets?.right],['shield',shield,m.off,m.gripSockets?.left]]){
   if(tier<0||!hand)continue;
   const g=hands[kind]=forgeModel(ci,tier,kind);hand.add(g);
   if(socket){g.position.copy(socket.center);g.quaternion.copy(socket.q);}
   if(kind==='shield'){g.position.z+=.05;g.rotateY(Math.PI/2);}
  }
 }

 const hands=m.forgeHands;
 if(hands.melee)hands.melee.visible=!drawn;if(hands.ranged)hands.ranged.visible=drawn&&!(a?.spearAway>0&&a.move?.throwSpear);if(hands.shield)hands.shield.visible=true;
 const replaceWeapon=drawn?!!hands.ranged?.children.length:!!hands.melee?.children.length,replaceShield=!!hands.shield?.children.length;
 const swap=[replaceWeapon,replaceShield].join('/');
 if(m.forgeSwap!==swap||m.forgeObjects?.[0]!==m.sword||m.forgeObjects?.[1]!==m.shield){
  m.forgeSwap=swap;m.forgeObjects=[m.sword,m.shield];
  for(const [obj,hide] of [[m.sword,replaceWeapon],[m.shield,replaceShield]])obj?.traverse(o=>{if(o.isMesh)o.layers.set(hide&&!(isHaze(w)&&obj===m.sword&&o.parent===obj)?30:0);});
 }
}
function baseEquipment(m){const w=m.w;if(isBeast(w))return;const sig=signatureActive(w),tier=w.sw,key=sig?'signature:'+tier:'standard:'+tier;if(m.signatureKey!==key){m.signatureKey=key;m.sw=-1;}try{if(sig&&!isBud(w))w.sw=4;equipmentStandard(m);}finally{w.sw=tier;}if(sig&&m.sword&&!m.sword.userData.signatureRune){const c=SIGNATURE_GEAR[w.characterId][1];const rune=gearMesh(new THREE.OctahedronGeometry(.028,0),new THREE.MeshBasicMaterial({color:c,toneMapped:false}),m.sword);rune.position.set(.036,.095,.040);rune.userData.signature=true;m.sword.userData.signatureRune=rune;}}
function equipmentStandard(m){let w=m.w;if(isBeast(w))return;if(isAlf(w)){hammerGear(m);return;}if(isPurple(w)){purpleGear(m);return;}if(isHaze(w)){hazeGear(m);return;}if(isBud(w)){m.sw=w.sw;m.sh=0;return;}if(isAxe(w)){axeGear(m);return;}if(isTank(w)){tankGear(m);return;}if(isMage(w)){mageGear(m);return;}if(m.sw!==w.sw){m.sw=w.sw;if(m.sword)disposeGear(m.sword);let g=new THREE.Group();m.sword=g;if(m.hand){m.hand.add(g);g.position.set(.005,.045,.012);g.rotation.z=-Math.PI/2;if(w.sw===0){let stick=stickTemplate.clone(true);const box=new THREE.Box3().setFromObject(stick,true),sz=box.getSize(V()),center=box.getCenter(V());const axis=sz.x>sz.y&&sz.x>sz.z?V(1,0,0):sz.z>sz.y?V(0,0,1):V(0,1,0);const holder=new THREE.Group();holder.quaternion.setFromUnitVectors(axis,V(0,1,0));holder.scale.setScalar(.62);stick.position.sub(center);holder.add(stick);holder.position.y=.10;g.add(holder);}else{let length=.27+w.sw*.055,width=[0,.049,.055,.047,.063][w.sw];let shape=new THREE.Shape();shape.moveTo(-width/2,0);shape.lineTo(width/2,0);shape.lineTo(width/2,length*.83);shape.lineTo(0,length);shape.lineTo(-width/2,length*.83);shape.closePath();let blade=gearMesh(new THREE.ExtrudeGeometry(shape,{depth:.014,bevelEnabled:true,bevelSize:.004,bevelThickness:.003,bevelSegments:1,steps:1}),mat([0,0xb98348,0xa8b7c5,0xe0e9ed,0xf0d394][w.sw],.70,.28),g);blade.position.set(0,.045,-.007);let guard=gearMesh(new THREE.BoxGeometry(.10+w.sw*.018,.025,.04),mat(w.sw===4?0xe8b74f:w.sw===1?0x8f5a31:0x727b89,.55,.35),g);guard.position.y=.04;gearMesh(new THREE.CylinderGeometry(.018,.018,.09,8),dark,g,false);let pommel=gearMesh(new THREE.SphereGeometry(.024+w.sw*.002,10,8),gold,g,false);pommel.position.y=-.06;if(w.sw>=3){let inset=gearMesh(new THREE.BoxGeometry(.012,length*.67,.005),mat(w.sw===4?0x4885ab:0x7e919e,.65,.28),g);inset.position.set(0,.045+length*.36,.011);}}}}
if(m.sh!==w.sh){m.sh=w.sh;if(m.shield)disposeGear(m.shield);m.shield=null;if(w.sh&&m.off){let g=new THREE.Group();m.shield=g;m.off.add(g);g.position.set(0,.055,.14);let radius=.13+w.sh*.035;let geo=w.sh===3?new THREE.BoxGeometry(radius*1.65,radius*2.20,.035):new THREE.CylinderGeometry(radius,radius,.035,32);let sh=gearMesh(geo,mat([0,0x885b35,0xaab6c1,0x866039][w.sh],w.sh>1?.55:0),g);if(w.sh!==3){sh.rotation.x=Math.PI/2;let rim=gearMesh(new THREE.TorusGeometry(radius-.008,.012,7,32),mat(w.sh===1?0x513923:0x617585,w.sh>1?.75:0,.38),g);rim.position.z=.019;}else{for(let x of [-1,1]){let trim=gearMesh(new THREE.BoxGeometry(.023,radius*2.20,.025),gold,g,false);trim.position.set(x*radius*.81,0,.021);}for(let y of [-1,1]){let trim=gearMesh(new THREE.BoxGeometry(radius*1.65,.023,.025),gold,g,false);trim.position.set(0,y*radius*1.08,.021);}}let boss=gearMesh(new THREE.SphereGeometry(.05,12,8),gold,g,false);boss.position.z=.025;if(w.sh===1){for(let x of [-.055,.055]){let seam=gearMesh(new THREE.BoxGeometry(.007,radius*1.72,.006),dark,g,false);seam.position.set(x,0,.02);}}
// A rear handle visibly connects the hand to the shield instead of floating the plate.
let bar=gearMesh(new THREE.BoxGeometry(.13,.023,.023),dark,g,false);bar.position.z=-.12;g.userData.gripBar=bar;g.userData.gripPosts=[];
for(const x of [-.065,.065]){let post=gearMesh(new THREE.BoxGeometry(.022,.028,1),dark,g,false);post.position.set(x,0,-.07);post.scale.z=.10;g.userData.gripPosts.push(post);}
}}if(m.sword)seatWeapon(m);}
// Separate locomotion and combat poses; damage timing is shared with the simulation.
function mode(m,n){if(m.mode===n)return;let old=m.activeAction,a=m.actions[n];m.mode=n;if(!a)return;if(old&&old!==a)old.fadeOut(.10);a.reset().setEffectiveWeight(1).setEffectiveTimeScale(1);a.setLoop(n==='run'?THREE.LoopRepeat:THREE.LoopOnce,n==='run'?Infinity:1);a.clampWhenFinished=true;a.play();if(n==='idle'){a.time=.12;a.paused=true;}a.fadeIn(.10);m.activeAction=a;}
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);budTemplate=rigBud(budGLTF.scene);alfTemplate=rigAlfredo(alfGLTF.scene);const smooth=t=>{t=THREE.MathUtils.clamp(t,0,1);return t*t*(3-2*t);};
function worldAim(bone,child,point,weight=1){if(!bone||!child)return;bone.updateWorldMatrix(true,true);let p=bone.getWorldPosition(V()),dir=child.getWorldPosition(V()).sub(p).normalize(),want=point.clone().sub(p).normalize();if(want.lengthSq()<.001)return;let q=bone.getWorldQuaternion(new THREE.Quaternion());q.premultiply(new THREE.Quaternion().setFromUnitVectors(dir,want));let parent=bone.parent.getWorldQuaternion(new THREE.Quaternion()).invert();bone.quaternion.slerp(parent.multiply(q),weight);bone.updateWorldMatrix(true,true);}
function armIK(m,upper,lower,hand,localHand,localPole,weight){if(!upper||!lower||!hand)return;let shoulder=upper.getWorldPosition(V()),elbow=lower.getWorldPosition(V()),wrist=hand.getWorldPosition(V()),goal=m.root.localToWorld(localHand.clone()),pole=m.root.localToWorld(localPole.clone());let l1=shoulder.distanceTo(elbow),l2=elbow.distanceTo(wrist),axis=goal.clone().sub(shoulder),d=THREE.MathUtils.clamp(axis.length(),Math.abs(l1-l2)+.005,l1+l2-.003);if(axis.lengthSq()<.000001||l1<.001||l2<.001)return;axis.normalize();goal=shoulder.clone().addScaledVector(axis,d);let perp=pole.sub(shoulder);perp.addScaledVector(axis,-perp.dot(axis));if(perp.lengthSq()<.0001)perp=V(0,-1,0).addScaledVector(axis,axis.y);perp.normalize();let along=(l1*l1-l2*l2+d*d)/(2*d),height=Math.sqrt(Math.max(0,l1*l1-along*along));let bend=shoulder.clone().addScaledVector(axis,along).addScaledVector(perp,height);worldAim(upper,lower,bend,weight);worldAim(lower,hand,goal,weight);}
// V40: anatomical grip sockets. All weapons use +Y along the handle and +X for the face/edge.
function makeGripSocket(m,hand,left){
 if(!hand)return null;
 const find=k=>m.rig.get((left?'Left':'Right')+'Hand'+k)?.bone;
 hand.updateWorldMatrix(true,true);
 const local=b=>hand.worldToLocal(b.getWorldPosition(V()));
 const index=find('Index1'),pinky=find('Pinky1'),middle=find('Middle1'),ring=find('Ring1');
 let center,axis,palm,forward,curls=[];
 if(index&&pinky&&middle&&local(index).distanceTo(local(pinky))>.012){
  const i=local(index),p=local(pinky),mid=local(middle),r=ring?local(ring):mid;
  axis=i.clone().sub(p).normalize();forward=i.clone().add(p).add(mid).add(r).multiplyScalar(.25);forward.addScaledVector(axis,-forward.dot(axis)).normalize();
  palm=forward.clone().cross(axis).multiplyScalar(left?-1:1).normalize();
  center=i.clone().add(p).add(mid).add(r).multiplyScalar(.25).addScaledVector(forward,-.012).addScaledVector(palm,.017);
  // Curl the fingers around the handle using each joint's own bind axes.
  for(const name of ['Index','Middle','Ring','Pinky'])for(let j=1;j<=3;j++){
   const b=find(name+j),child=find(name+(j+1));if(!b||!child)continue;
   const along=local(child).sub(local(b)).normalize(),bend=along.clone().cross(palm).normalize();if(bend.lengthSq()<.01)continue;
   const basis=hand.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(b.getWorldQuaternion(new THREE.Quaternion()));
   const jointAxis=bend.applyQuaternion(basis.invert());const q=b.quaternion.clone().multiply(new THREE.Quaternion().setFromAxisAngle(jointAxis,[0,.55,1.0,.64][j]));curls.push([b,q]);
  }
 }else{
  // AlfredoHemp's custom rig has a sculpted closed fist, without finger joints.
  center=isAlf(m.w)?V(left?-.004:.004,-.036,.017):V(0,.045,.012);axis=isAlf(m.w)?V(left?-1:1,0,0):V(left?-1:1,0,0);palm=isAlf(m.w)?V(0,0,1):V(0,0,1);forward=V(0,1,0);
 }
 const z=palm.clone().cross(axis).normalize(),x=axis.clone().cross(z).normalize();
 const q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,axis,z));
 return {center,axis,palm,forward,q,curls};
}
function curlGrip(socket){if(socket)for(const [bone,q] of socket.curls)bone.quaternion.copy(q);}
function gripWorld(m,left=false){const hand=left?m.off:m.hand,s=m.gripSockets?.[left?'left':'right'];return hand&&s?hand.localToWorld(s.center.clone()):hand?.getWorldPosition(V());}
function seatWeapon(m){const socket=m.gripSockets?.right;if(!m.sword||!socket||m.sword.parent!==m.hand)return; m.sword.position.copy(socket.center);m.sword.quaternion.copy(socket.q);curlGrip(socket);}
function weaponFrame(dir,face){const y=dir.clone().normalize();if(y.lengthSq()<.01)y.set(0,1,0);let x=face.clone().addScaledVector(y,-face.dot(y));if(x.lengthSq()<.002){x=V(1,0,0).addScaledVector(y,-y.x);if(x.lengthSq()<.002)x=V(0,0,1).addScaledVector(y,-y.z);}x.normalize();const z=x.clone().cross(y).normalize();return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));}
function alignGrip(m,hand,socket,worldQ,weight=1){if(!hand||!socket)return;const q=hand.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(worldQ).multiply(socket.q.clone().invert());hand.quaternion.slerp(q,weight);curlGrip(socket);hand.updateWorldMatrix(true,true);}
function bladeAim(m,target,weight,face){if(!m.hand||!m.sword||m.sword.parent!==m.hand)return;seatWeapon(m);m.root.updateMatrixWorld(true);const p=gripWorld(m),to=target.clone().sub(p);if(to.lengthSq()<.00001)return;const rootQ=m.root.getWorldQuaternion(new THREE.Quaternion());alignGrip(m,m.hand,m.gripSockets.right,weaponFrame(to,face||V(0,0,1).applyQuaternion(rootQ)),weight);}
function orientShield(m,worldQ){if(!m.shield||!m.off)return;const socket=m.gripSockets?.left;if(socket){const gripQ=worldQ.clone().multiply(new THREE.Quaternion().setFromAxisAngle(V(0,0,1),-Math.PI/2));alignGrip(m,m.off,socket,gripQ,1);}m.shield.quaternion.copy(m.off.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(worldQ));fitShield(m);}
// Keyframes use root-local hand coordinates and independent blade directions (not a shared point-at-target pose).
// Each row: normalized phase, hand x/y/z, blade direction x/y/z, torso yaw/pitch/roll.
const READY=[0,-.30,.77,.19,-.38,.83,.42,0,0,0];
const ATTACK_POSES={
 thrust:[ [0,...READY.slice(1)],[.42,-.39,.79,-.10,-.05,.04,1,-.22,-.03,0],[1,-.12,.80,.40,0,0,1,.15,.10,0],[1.28,-.09,.80,.43,0,0,1,.18,.10,0],[1.64,-.27,.77,.15,-.22,.40,1,-.02,0,0],[2,...READY.slice(1)] ],
 high:[[0,...READY.slice(1)],[.47,-.31,1.02,-.05,0,.12,1,-.20,-.07,0],[1,-.10,1.00,.38,0,.12,1,.18,.05,0],[1.38,-.06,1.00,.42,0,.08,1,.20,.05,0],[2,...READY.slice(1)]],
 chop:[[0,...READY.slice(1)],[.52,-.25,1.20,-.10,-.10,.60,-1,-.12,-.18,-.10],[.75,-.24,1.19,.12,0,1,.05,-.06,-.06,-.04],[1,-.12,1.02,.34,.04,-.56,1,.08,.10,.05],[1.34,-.14,.60,.35,.05,-1,.35,.12,.22,.08],[2,...READY.slice(1)]],
 forehand:[[0,...READY.slice(1)],[.48,-.51,.80,-.07,-1,.10,-.42,-.34,-.02,-.09],[.78,-.37,.84,.22,-1,.05,.70,-.20,.02,-.06],[1,-.10,.83,.38,.38,.02,1,.13,.04,.04],[1.40,.31,.81,.21,1,.05,-.25,.37,.06,.11],[2,...READY.slice(1)]],
 backhand:[[0,...READY.slice(1)],[.53,.25,.90,.17,1,.17,-.45,.40,-.03,.10],[.79,.12,.91,.32,1,.12,.65,.20,.02,.06],[1,-.10,.90,.38,-.37,.03,1,-.13,.04,-.06],[1.42,-.48,.83,.08,-1,.02,-.32,-.39,.05,-.11],[2,...READY.slice(1)]],
 rise:[[0,...READY.slice(1)],[.52,-.40,.54,-.02,-.72,-.90,-.18,-.25,.14,-.15],[.78,-.28,.63,.20,-.52,-.66,.85,-.12,.10,-.10],[1,-.08,.78,.37,.14,.46,1,.16,.02,.08],[1.39,.12,1.15,.24,.50,1,.12,.30,-.11,.12],[2,...READY.slice(1)]],
 low:[[0,...READY.slice(1)],[.52,-.47,.57,-.04,-1,-.24,-.35,-.32,.14,-.13],[.80,-.32,.55,.24,-.75,-.22,.80,-.20,.18,-.10],[1,-.10,.54,.36,.22,-.14,1,.13,.18,.05],[1.44,.27,.60,.18,1,-.10,-.25,.35,.13,.12],[2,...READY.slice(1)]],
 cleave:[[0,...READY.slice(1)],[.53,-.39,1.10,-.10,-.80,1,-.65,-.34,-.12,-.12],[.78,-.32,1.08,.21,-.57,.70,.85,-.18,-.04,-.10],[1,-.09,.88,.38,.25,-.28,1,.14,.10,.06],[1.40,.25,.58,.19,.78,-1,.08,.32,.19,.13],[2,...READY.slice(1)]],
 riposte:[[0,-.14,.94,.33,.75,.65,.17,-.12,0,0],[.36,-.24,.88,.14,.25,.20,1,-.18,-.04,0],[1,-.08,.84,.43,0,0,1,.20,.09,0],[1.40,-.07,.82,.41,0,-.08,1,.17,.10,0],[2,...READY.slice(1)]]
};
function samplePose(rows,p){let i=1;while(i<rows.length-1&&p>rows[i][0])i++;let a=rows[i-1],b=rows[i],u=smooth((p-a[0])/(b[0]-a[0]));return a.slice(1).map((v,j)=>v+(b[j+1]-v)*u);}
// V22: collision volumes follow animated torso/head; wrist goals are nudged around them.
function localBone(m,key){const b=m.rig.get(key)?.bone;return b?m.root.worldToLocal(b.getWorldPosition(V())):null;}
function avoidVolume(p,c,r,side){let v=p.clone().sub(c),d=Math.sqrt((v.x/r.x)**2+(v.y/r.y)**2+(v.z/r.z)**2);if(d>=1)return false; // Prefer sliding forward for cross-body casts/blocks, outward for side motions.
 if(v.z>-.015||Math.sign(v.x)!==side){let x=v.x/r.x,y=v.y/r.y;const remain=1-x*x-y*y;p.z=c.z+r.z*Math.sqrt(Math.max(.015,remain))+.018;}
 else if(d>.001){p.copy(c).addScaledVector(v,1.025/d);}else p.x=c.x+side*r.x;
 return true;}
function clearanceVolumes(m){m.root.updateMatrixWorld(true);let hip=localBone(m,'Hips')||V(0,.62,0),chest=localBone(m,'Spine2')||V(0,.84,0),head=localBone(m,'Head')||V(0,1.04,0),mage=isMage(m.w);let torso=hip.clone().lerp(chest,.66);torso.y+=.035;return [[torso,V(mage?.24:.25,.27,mage?.205:.19)],[head.clone().add(V(0,mage?.20:.21,.025)),V(mage?.335:.30,.30,mage?.29:.26)]];}
function safeHandGoal(p,volumes,side){p=p.clone();for(let pass=0;pass<2;pass++)for(const [c,r] of volumes)avoidVolume(p,c,r,side);return p;}
function wristClearance(m,upper,lower,hand,side,volumes){if(!upper||!lower||!hand)return; // Check actual wrist and finger bases after animation and preserve the intended grip orientation.
 for(let pass=0;pass<2;pass++){m.root.updateMatrixWorld(true);let wrist=m.root.worldToLocal(hand.getWorldPosition(V())),goal=safeHandGoal(wrist,volumes,side),shift=goal.clone().sub(wrist);const fingers=hand.children.filter(b=>b.isBone&&/Hand(?:Index|Middle|Ring|Pinky|Thumb)1$/.test(b.name));for(const f of fingers){let p=m.root.worldToLocal(f.getWorldPosition(V())),q=safeHandGoal(p,volumes,side),delta=q.sub(p);if(delta.lengthSq()>shift.lengthSq())shift.copy(delta);}if(shift.lengthSq()<.000025)break;shift.clampLength(0,.16);let q=hand.getWorldQuaternion(new THREE.Quaternion());armIK(m,upper,lower,hand,wrist.add(shift),V(side*.57,.58,.08),1);hand.quaternion.copy(hand.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q));hand.updateWorldMatrix(true,true);}}
function uprightMage(m,throwing){for(const key of ['Hips','Spine','Spine1','Spine2','Neck','Head']){const rest=m.rig.get(key);if(rest)rest.bone.quaternion.slerp(rest.q,throwing?(key==='Hips'?.90:.78):1);}m.root.updateMatrixWorld(true);}
function updateWard(m,a,dt,active,guard){if(!m.shield)return;const ward=m.shield,u=ward.userData,flash=active?Math.max(0,(a.wardFlash||0)/.32):0,broken=active&&a.wardFlashBroken,base=guard?Math.max(.25,smooth((a.guardMax-a.guard)/.065)*smooth(a.guard/.10)):0;ward.visible=!!guard||flash>0||!active&&m.w.sh>0;if(!ward.visible)return;
 const k=!active?.86:Math.max(base,flash>0?(broken?.72*flash:.84):0);ward.scale.setScalar(Math.max(.08,k));let flicker=flash*(.58+.42*Math.sin((1-flash)*Math.PI*8)**2);u.shell.material.opacity=.13+.41*flicker;u.shell.material.color.setHex(flash>.55?0x9deaff:[0x55b8ff,0x3d9dff,0x488bff,0x7dbdff][Math.min(3,m.w.sh)]);u.inner.material.opacity=.26*flicker;u.ring.material.opacity=.52+.35*flicker;u.ring.rotation.z+=dt*.8;
 u.ripple.visible=flash>0;if(flash>0){let angle=(a.wardFlashAngle||0)-m.root.rotation.y,dy=THREE.MathUtils.clamp((a.wardFlashHeight||.85)-.82,-.48,.48),normal=V(Math.sin(angle),dy*.85,Math.cos(angle)).normalize();u.ripple.position.copy(normal).multiplyScalar(.72);u.ripple.quaternion.setFromUnitVectors(V(0,0,1),normal);for(let i=0;i<u.rr.length;i++){let t=THREE.MathUtils.clamp(1-flash-i*.15,0,1);u.rr[i].scale.setScalar(.07+t*.45);u.rr[i].material.opacity=(1-t)*flash*(i?.7:1);}}
}
function magicPose(m,a,dt){const active=a&&running;let move=active&&a.attack>0?a.move:null,guard=active&&a.guard>0,throwing=move?.pitch&&m.actions.pitch;let elapsed=move?a.attackMax-a.attack:0;let cast=move?.castWind||move?.wind||1,p=move?Math.min(2,elapsed<=cast?elapsed/cast:1+(elapsed-cast)/Math.max(.1,move.wind-cast+move.recover)):0;let hand=V(-.33,.86,.24),left=V(.33,.86,.24),pitch=0,yaw=0,roll=0;uprightMage(m,throwing);
 if(move?.name==='Ember staff check'){const thrust=Math.sin(Math.PI*Math.min(1,p/1.35));hand.set(-.18,.88,.25+.42*thrust);left.set(.18,.91,.27+.22*thrust);roll=.9;pitch=-.32*thrust;}
 else if(move&&!throwing){let row=samplePose(ATTACK_POSES[move.style]||ATTACK_POSES.thrust,p);hand.set(...row.slice(0,3));[yaw,pitch,roll]=row.slice(6,9);left.set(.26,.83,.25);if(move.heavy){left.lerp(V(.14,1.10,.34),Math.sin(Math.PI*Math.min(1,p)));}if(move.style==='low'){left.y=.65;}}
 else if(guard){let k=smooth((a.guardMax-a.guard)/.07)*smooth(a.guard/.09);const h=a.guardStyle==='high'?1.12:a.guardStyle==='low'?.68:.98;hand.lerp(V(-.16,h,.42),k);left.lerp(V(.16,h,.42),k);pitch=.07*k;}
 else if(active&&a.guardBreak>0){let k=Math.sin(Math.PI*Math.min(1,1-a.guardBreak/a.guardBreakMax));hand.set(-.48,.64,-.02);left.set(.48,.64,-.02);pitch=-.35*k;roll=.17*k;}
 else if(active&&a.exhausted){hand.y=left.y=.61;pitch=.035;}
 else if(m.mode==='run'){let swing=Math.sin((m.activeAction?.time||0)*12)*.075;hand.set(-.32,.75,.16+swing);left.set(.32,.75,.16-swing);pitch=.035;}
 if(active&&a.hit>0){let k=Math.sin(Math.PI*THREE.MathUtils.clamp(1-a.hit/a.hitMax,0,1));pitch+=(a.hitClip==='hit_to_stomach'?.28:-.22)*k;roll+=(a.hitClip==='hit_to_side'?.27:.04)*k;if(m.head)m.head.rotateX((a.hitClip==='hit_to_head'?-.30:.09)*k);}
 if(m.spine){m.spine.rotateY(yaw*.72);m.spine.rotateX(THREE.MathUtils.clamp(pitch,-.28,.20)*.75);m.spine.rotateZ(roll*.70);}m.root.updateMatrixWorld(true);let volumes=clearanceVolumes(m);if(!throwing){hand=safeHandGoal(hand,volumes,-1);left=safeHandGoal(left,volumes,1);armIK(m,m.arm,m.forearm,m.hand,hand,V(-.56,.55,.06),1);armIK(m,m.leftArm,m.leftForearm,m.off,left,V(.56,.55,.06),1);}wristClearance(m,m.arm,m.forearm,m.hand,-1,volumes);wristClearance(m,m.leftArm,m.leftForearm,m.off,1,volumes);
 if(m.sword){m.root.updateMatrixWorld(true);let h=m.hand?m.root.worldToLocal(m.hand.getWorldPosition(V())):hand;m.sword.position.copy(h).add(V(0,.07,.09));m.sword.visible=!active||!!(move&&!move.flight);m.sword.scale.setScalar(move?1+Math.min(1,p)*1.3:1);m.sword.rotation.y+=dt*2;}
 updateWard(m,a,dt,active,guard);
}
function budPose(m,a,dt){
 // Reset each frame, then solve independent arms to chest-height guard goals.
 // Keep fists below the chin in all poses; never deform the head with arm bones.
 for(const {bone,q} of m.rig.values())bone.quaternion.copy(q);
 const active=!!a&&(running||!!battleIntro),moving=active&&m.mode==='run',phase=performance.now()*.013,get=k=>m.rig.get(k)?.bone;
 let rt=0,lt=0;const right=V(-.226,.718,.261),left=V(.226,.718,.261);
 if(moving){let swing=Math.sin(phase);get('RightUpLeg')?.rotateX(.19*swing);get('LeftUpLeg')?.rotateX(-.19*swing);get('RightLeg')?.rotateX(.14*Math.max(0,-swing));get('LeftLeg')?.rotateX(.14*Math.max(0,swing));m.spine?.rotateX(.035);right.z+=.035*swing;left.z-=.035*swing;right.y-=.035;left.y-=.035;}
 if(active&&a.attack>0&&a.move?.punch){const mv=a.move,e=a.attackMax-a.attack,p=THREE.MathUtils.clamp(e/mv.wind,0,1),r=THREE.MathUtils.clamp((e-mv.wind)/mv.recover,0,1),fade=1-smooth(r);if(mv.cap?.combo){rt=Math.max(0,1-Math.abs(p-.52)/.25)*fade;lt=Math.max(0,1-Math.abs(p-1)/.25)*fade;}else if(mv.flurry){rt=Math.max(...[.38,1].map(t=>Math.max(0,1-Math.abs(p-t)/.19)))*fade;lt=Math.max(0,1-Math.abs(p-.70)/.19)*fade;}else rt=smooth(p)*fade;
 const chamber=Math.sin(Math.PI*p)*(1-r),variation=m.motion77?.variant||0;
 if(mv.style==='headPunch'){right.set(-.226-.05*chamber,.718-.07*chamber,.261-.08*chamber);right.lerp(V(-.12,.85,.36),rt);m.spine?.rotateY(-.12*chamber+.19*rt);m.spine?.rotateX(-.04*chamber+.09*rt);}
 else if(mv.flurry||mv.cap?.combo){right.lerp(V(-.16,.74,.40),rt);left.lerp(V(.16,.74,.40),lt);m.spine?.rotateY(.18*(rt-lt));}
 else if(mv.style==='counterPunch'){left.lerp(V(.14,.75,.38),rt);lt=rt;rt=0;m.spine?.rotateY(-.15*lt);}
 else{right.z-=.06*chamber;right.lerp(V(-.14+.025*variation,.63,.39),rt);m.spine?.rotateY(.13*rt-.08*chamber);m.spine?.rotateX(.09*rt);}
 }else if(active&&a.guard>0){const h=a.guardStyle==='high'?.79:a.guardStyle==='low'?.62:.735,k=smooth((a.guardMax-a.guard)/.075)*smooth(a.guard/.095);right.lerp(V(-.18,h,.27),k);left.lerp(V(.18,h,.27),k);m.spine?.rotateX(-.025*k);}else if(active&&a.blinkPose>0){m.spine?.rotateY(.10*Math.sin(a.blinkPose*10));right.y-=.04;left.y-=.04;}
 if(active&&a.hit>0){const k=Math.sin(Math.PI*THREE.MathUtils.clamp(1-a.hit/a.hitMax,0,1));m.spine?.rotateX(-.065*k);m.head?.rotateZ(.045*k);}if(active&&a.guardBreak>0)m.spine?.rotateX(-.075*Math.sin(Math.PI*a.guardBreak/a.guardBreakMax));
 m.root.updateMatrixWorld(true);const goals=m.budGoals77||(m.budGoals77=[right.clone(),left.clone()]);goals[0].lerp(right,damp77(65,dt));goals[1].lerp(left,damp77(65,dt));const vols=clearanceVolumes(m);armIK(m,m.arm,m.forearm,m.hand,safeHandGoal(goals[0],vols,-1),V(-.48,.45,.04),1);armIK(m,m.leftArm,m.leftForearm,m.off,safeHandGoal(goals[1],vols,1),V(.48,.45,.04),1);
 // Keep each closed fist oriented forwards (not up into the face) after IK.
 const rootQ=m.root.getWorldQuaternion(new THREE.Quaternion());for(const [hand,amount] of [[m.hand,rt],[m.off,lt]])if(hand){hand.quaternion.copy(hand.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(rootQ));hand.rotateX(-.04*amount);hand.updateWorldMatrix(true,true);}
 m.root.updateMatrixWorld(true);m.punchGlow=[rt,lt];
}
function hazePose(m,a,dt){const active=!!a&&running,move=active&&a.attack>0?a.move:null,elapsed=move?a.attackMax-a.attack:0,p=move?THREE.MathUtils.clamp(elapsed/move.wind,0,1):0,recovery=move?THREE.MathUtils.clamp((elapsed-move.wind)/move.recover,0,1):0;uprightMage(m,false);const right=V(-.30,.77,.20),left=V(.24,.82,.27),pole=V(-.52,.52,.02);let pull=a?.hazeGrab,stretch=0;if(move?.name==='Coiled hilt strike'){const jab=smooth(p)*(1-smooth(recovery));right.set(-.27+.13*jab,.84,.14+.48*jab);left.set(.15,.96,.32);m.spine?.rotateY(-.2*jab);}else if(move?.whip){const swing=smooth(p)*(1-smooth(recovery));const windup=Math.sin(Math.PI*p)*(1-smooth(recovery));if(move.grapple){right.set(-.34+.15*swing,.78,.10+.35*swing);}else if(move.style==='backhand'){right.set(-.30+.30*windup-.12*swing,.78+.12*windup,.14+.27*swing);}else if(move.style==='low'){right.set(-.36+.21*swing,.72-.19*swing,.08+.38*swing);}else if(move.style==='riposte'){right.set(-.28+.14*swing,.84,.19+.24*swing);}else{right.set(-.31-.16*windup+.19*swing,.79+.10*swing,.12-.11*windup+.32*swing);}stretch=Math.sin(Math.PI*Math.min(1,p)*.5)*(1-smooth(recovery));m.spine?.rotateY(-.15*Math.sin(Math.PI*p)+.22*swing);if(pull){right.set(-.25,.82,.23-.13*Math.min(1,pull.elapsed/pull.duration));const lean=smooth((pull.elapsed-.30)/.18);m.spine?.rotateX(.12+.34*lean);m.head?.rotateX(.18*lean);}else if(move.grapple&&elapsed-move.wind>.45&&elapsed-move.wind<.75){const k=1-smooth((elapsed-move.wind-.48)/.27);m.spine?.rotateX(.46*k);m.head?.rotateX(.18*k);right.z-=.08*k;}}
if(active&&a.guard>0){const k=smooth((a.guardMax-a.guard)/.075)*smooth(a.guard/.095);left.lerp(V(.06,a.guardStyle==='high'?1.03:a.guardStyle==='low'?.66:.89,.39),k);right.lerp(V(-.33,.69,.13),k);}if(active&&a.hit>0)m.spine?.rotateX(-.16*Math.sin(Math.PI*(1-a.hit/a.hitMax)));if(m.mode==='run'&&!move){right.z=.17+Math.sin((m.activeAction?.time||0)*12)*.06;left.z=.20-Math.sin((m.activeAction?.time||0)*12)*.06;}m.root.updateMatrixWorld(true);const volumes=clearanceVolumes(m);armIK(m,m.arm,m.forearm,m.hand,safeHandGoal(right,volumes,-1),pole,1);armIK(m,m.leftArm,m.leftForearm,m.off,safeHandGoal(left,volumes,1),V(.52,.52,.02),1);wristClearance(m,m.arm,m.forearm,m.hand,-1,volumes);wristClearance(m,m.leftArm,m.leftForearm,m.off,1,volumes);
if(m.shield&&m.off){orientShield(m,m.root.getWorldQuaternion(new THREE.Quaternion()).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-.05,active&&a.guard>0?0:.45,0))));}
if(!m.sword||!m.hand)return;m.root.updateMatrixWorld(true);const u=m.sword.userData,rootQ=m.root.getWorldQuaternion(new THREE.Quaternion());const target=move?fighters.find(f=>f.w.id===a.attackTarget&&f.hp>0):null;
let center=m.root.worldToLocal(gripWorld(m)),end=center.clone().add(V(-.26,-.34,.58));let aim=V(-.27,.04,1);if(move?.whip){const goal=target?m.root.worldToLocal(V((target.x-480)/48,groundY((target.x-480)/48,(target.y-275)/48)+move.height,(target.y-275)/48)):center.clone().add(V(-.12,.04,1.9));aim.lerp(goal.clone().sub(center).normalize(),Math.max(.25,stretch)).normalize();end.lerp(goal,stretch);}if(pull&&target){end=m.root.worldToLocal(V((target.x-480)/48,groundY((target.x-480)/48,(target.y-275)/48)+.79,(target.y-275)/48));aim=end.clone().sub(center).normalize();}
// Handle +Z is the whip exit; convert the calibrated +Y shaft frame to that axis.
const worldQ=weaponFrame(aim.clone().applyQuaternion(rootQ),V(0,1,0).applyQuaternion(rootQ));alignGrip(m,m.hand,m.gripSockets.right,worldQ);m.root.updateMatrixWorld(true);center=m.root.worldToLocal(gripWorld(m));u.handle.position.copy(center);u.handle.quaternion.copy(rootQ.clone().invert().multiply(worldQ).multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),-Math.PI/2)));u.handle.scale.setScalar(1.65);
const start=center.clone().addScaledVector(aim,.075*1.65),lead=start.clone().addScaledVector(aim,pull?.23:.18);const pts=[start.clone()];
for(let i=1;i<=32;i++){const t=i/32;let q;if(pull&&target&&t>.55){const z=(t-.55)/.45,theta=z*Math.PI*3.5;q=end.clone().add(V(Math.cos(theta)*.34,(z-.5)*.38,Math.sin(theta)*.34));}else if(pull&&target){let f=t/.55;q=start.clone().lerp(end.clone().add(V(.34,-.19,0)),f);q.lerp(lead,Math.max(0,1-f*4)*f);}else{const bend=Math.sin(Math.PI*t);q=start.clone().lerp(end,t);q.x+=bend*(move?.whip?.30*Math.sin(p*Math.PI*2-t*3):-.12)*Math.max(.18,stretch);q.y+=bend*(move?.whip?.19*Math.sin(p*Math.PI)-.22*(1-stretch):-.14);q.lerp(start.clone().addScaledVector(aim,t*.75),Math.max(0,1-t*5));}pts.push(q);}
// Force the initial links straight out of the handle, not through the palm.
pts[1].copy(start).addScaledVector(aim,Math.max(.015,pts[2].distanceTo(start)*.47));for(let i=0;i<32;i++){const o=u.segments[i],v=pts[i+1].clone().sub(pts[i]);o.position.copy(pts[i]).addScaledVector(v,.5);o.scale.y=Math.max(.001,v.length());o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());if(move?.shock&&stretch>.3){o.material.emissive.setHex(0x397cbb);o.material.emissiveIntensity=.65*stretch;}else o.material.emissive.setHex(0);}}

function purplePose(m,a,dt){const active=!!a&&running,move=active&&a.attack>0?a.move:null,e=move?a.attackMax-a.attack:0;uprightMage(m,false);let right=V(-.30,.75,.22),left=V(.29,.79,.25),dir=V(-.24,.85,.38);if(move?.throwStar){const p=THREE.MathUtils.clamp(e/(move.castWind||move.wind),0,1),k=smooth(p),fade=1-smooth((e-move.wind)/move.recover);left.set(.30-.15*k,.86+.17*Math.sin(Math.PI*p),-.15+.58*k);left.lerp(V(.29,.79,.25),1-fade);m.spine?.rotateY(.22*(1-k)-.23*k*fade);}else if(move?.dagger){let p=e<=move.wind?e/move.wind:1+(e-move.wind)/move.recover,style=move.style;if(move.cap?.combo){if(e<move.wind){let q=e/move.wind;if(q<.52)p=q/.52;else{p=(q-.52)/.48;style='backhand';}}else style='backhand';}let row=samplePose(ATTACK_POSES[style]||ATTACK_POSES.thrust,p);right.set(...row.slice(0,3));dir.set(...row.slice(3,6));m.spine?.rotateY(row[6]);m.spine?.rotateX(row[7]);}else if(active&&a.guard>0){const k=smooth((a.guardMax-a.guard)/.075)*smooth(a.guard/.095),h=a.guardStyle==='high'?1.07:a.guardStyle==='low'?.61:.91;right.lerp(V(-.14,h,.32),k);dir.lerp(V(.95,a.guardStyle==='reverse'?-.32:.32,.08),k);left.lerp(V(.14,h-.05,.28),k);}else if(m.mode==='run'){let swing=Math.sin((m.activeAction?.time||0)*12)*.09;right.z+=swing;left.z-=swing;}m.root.updateMatrixWorld(true);let volumes=clearanceVolumes(m);armIK(m,m.arm,m.forearm,m.hand,safeHandGoal(right,volumes,-1),V(-.54,.53,.03),1);armIK(m,m.leftArm,m.leftForearm,m.off,safeHandGoal(left,volumes,1),V(.53,.55,.02),1);wristClearance(m,m.arm,m.forearm,m.hand,-1,volumes);wristClearance(m,m.leftArm,m.leftForearm,m.off,1,volumes);if(m.sword){seatWeapon(m);const origin=gripWorld(m);bladeAim(m,origin.clone().add(dir.normalize().transformDirection(m.root.matrixWorld)),1);m.sword.visible=true;}if(m.shield&&m.off){const socket=m.gripSockets.left;if(socket){m.shield.position.copy(socket.center).addScaledVector(socket.palm,.021);const y=socket.forward.clone().normalize(),z=socket.palm.clone().normalize(),x=y.clone().cross(z).normalize();m.shield.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,z.clone().cross(x).normalize(),z));curlGrip(socket);}m.shield.visible=!(active&&a.starAway>0)&&!(move?.dagger);}}
function alfredoPose(m,a,dt){for(const {bone,q} of m.rig.values())bone.quaternion.copy(q);const active=!!a&&running,mv=active&&a.attack>0?a.move:null,phase=performance.now()*.008;const get=k=>m.rig.get(k)?.bone;let right=V(-.39,.67,.21),left=V(.39,.63,.12),dir=V(-.18,.94,.25);if(active&&m.mode==='run'&&!mv){let swing=Math.sin(phase);get('RightUpLeg')?.rotateX(.24*swing);get('LeftUpLeg')?.rotateX(-.24*swing);get('RightLeg')?.rotateX(.24*Math.max(0,-swing));get('LeftLeg')?.rotateX(.24*Math.max(0,swing));right.z+=.08*swing;left.z-=.11*swing;m.spine?.rotateX(.08);}
 if(mv){let e=a.attackMax-a.attack,p=THREE.MathUtils.clamp(e/mv.wind,0,1),r=smooth((e-mv.wind)/mv.recover),raise=smooth(p/.62),slam=smooth((p-.62)/.38),k=1-r;if(mv.burp){m.spine?.rotateX((-.16*raise+.32*slam)*k);m.head?.rotateX((-.2*raise+.1*slam)*k);left.lerp(V(.14,.76,.26),raise*k);}else{right.lerp(V(-.36,1.20,-.10),raise*k);right.lerp(V(-.24,mv.groundSmash?.46:.90,.46),slam*k);dir.lerp(V(0,.75,-.75),raise*k);dir.lerp(mv.groundSmash?V(.03,-1,.36):V(.02,-.50,1),slam*k);left.lerp(V(.20,.84,.30),raise*k);m.spine?.rotateX((-.14*raise+(mv.groundSmash?.40:.24)*slam)*k);}}
 if(active&&a.guard>0){const k=smooth((a.guardMax-a.guard)/.075)*smooth(a.guard/.095),h=a.guardStyle==='high'?1.02:a.guardStyle==='low'?.60:.83;right.lerp(V(-.26,h,.36),k);dir.lerp(V(.85,.38,.2),k);left.lerp(V(.25,h-.05,.18),k);}if(active&&a.hit>0)m.spine?.rotateX(-.20*Math.sin(Math.PI*THREE.MathUtils.clamp(1-a.hit/a.hitMax,0,1)));m.root.updateMatrixWorld(true);armIK(m,m.arm,m.forearm,m.hand,right,V(-.68,.53,.12),1);armIK(m,m.leftArm,m.leftForearm,m.off,left,V(.65,.53,.10),1);if(m.sword){seatWeapon(m);m.root.updateMatrixWorld(true);let o=gripWorld(m),rootQ=m.root.getWorldQuaternion(new THREE.Quaternion());bladeAim(m,o.clone().add(dir.normalize().applyQuaternion(rootQ)),1,V(0,0,1).applyQuaternion(rootQ));}}
function combatPose(m,a,dt){if(isBeast(m.w)){animateBeast(m,a,dt);return;}if(isAlf(m.w)){alfredoPose(m,a,dt);return;}if(isPurple(m.w)){purplePose(m,a,dt);return;}if(isHaze(m.w)){hazePose(m,a,dt);return;}if(isBud(m.w)){budPose(m,a,dt);return;}if(isMage(m.w)){magicPose(m,a,dt);return;}if(!m.arm||!m.hand||!m.forearm)return;let hand=V(...READY.slice(1,4)),dir=V(...READY.slice(4,7)),pole=V(-.52,.52,.02),left=V(.28,.75,.17),yaw=0,pitch=0,roll=0,weight=1,aimContact=0,active=a&&running,guardK=0;
 if(active&&a.attack>0&&a.move){let mv=a.move,e=a.attackMax-a.attack,p=e<=mv.wind?e/mv.wind:1+(e-mv.wind)/mv.recover;let style=mv.style;if(mv.cap?.combo&&e<mv.wind){let q=e/mv.wind;if(q<.52)p=q/.52;else{p=(q-.52)/.48;style='backhand';}}else if(mv.cap?.combo)style='backhand';let row=samplePose(ATTACK_POSES[style]||ATTACK_POSES.thrust,p);hand.set(...row.slice(0,3));dir.set(...row.slice(3,6));[yaw,pitch,roll]=row.slice(6,9);pole.set(-.54,.56,hand.z*.2);left.set(.28,.78,.23).add(V(-yaw*.15,Math.abs(roll)*.30,-yaw*.22));
 // Only a tight window near contact tracks the opponent; swings retain their own arc and follow-through.
 aimContact=Math.max(0,1-Math.abs(p-1)/.22);aimContact=smooth(aimContact);if(isAxe(m.w)){if(mv.lightning){let q=Math.min(1,e/(mv.castWind||mv.wind)),charge=smooth(q/.60),release=smooth((q-.65)/.35),fade=1-smooth((e-mv.wind)/mv.recover);hand.set(-.31+.11*release,.82+(mv.heavy?.47:.24)*charge-.18*release,.12-.16*charge+.42*release);dir.set(-.30*(1-release),.94*(1-release)+.12, .18+.90*release);left.set(.32,.78,.18);hand.lerp(V(-.31,.82,.18),1-fade);dir.lerp(V(-.32,.86,.32),1-fade);yaw=-.14*charge+.23*release;pitch=.04*release;roll=-.06*charge;aimContact=0;}else{hand.x*=1.12;hand.z*=.94;yaw*=1.18;left.set(.26,.78,.25);}}if(isTank(m.w)){if(mv.poke){let prep=smooth(p/.42), thrust=p<=.42?0:p<=1?smooth((p-.42)/.58):1-smooth((p-1)/.68), chamber=p<=.42?prep:1-smooth((p-.42)/.58);let high=mv.style==='high',low=mv.style==='low',heavy=!!mv.heavy;hand.set(-.32-.035*chamber,(high?1.02:low?.66:.83)+.025*thrust,.18-.14*chamber+(heavy?.43:.34)*thrust);dir.set(.02,high?.12:low?-.10:.015,1);left.set(.16,high?.89:low?.74:.84,.43+.055*thrust);yaw=-.09-.09*thrust;pitch=.025+.045*thrust;roll=0;aimContact=0;}if(mv.spin){let extend=smooth(p/.15)*(1-smooth((p-1.25)/.75));hand.set(-.30-.31*extend,.86,.17-.055*extend);dir.set(.02,.12,1).lerp(V(-1,0,.04),extend);left.set(.38,.77,.11);yaw=0;pitch=0;roll=0;aimContact=0;}if(mv.bash){let k=Math.sin(Math.PI*Math.min(1,p/2));left.set(.03,.81,.19+.32*k);hand.set(-.35,.73,.02);dir.set(-.45,.88,.10);yaw=.24*k;aimContact=0;}if(mv.throwSpear){let q=Math.min(1,e/(mv.castWind||mv.wind));hand.set(-.32,.90+.22*Math.sin(Math.PI*q),-.22+.64*q);dir.set(.03,.12,1);left.set(.26,.79,.20);yaw=-.25*(1-q);aimContact=0;weight=.55;}}if(mv.style==='thrust'||mv.style==='high'||mv.style==='riposte')aimContact*=.96;else aimContact*=.80;
 }else if(active&&a.guard>0){let age=a.guardMax-a.guard;guardK=smooth(age/.075)*smooth(a.guard/.095);let k=guardK,impact=(a.guardImpact||0)/.17;
 if(a.guardType==='Parry'){let sweep=smooth(age/.10);hand.lerp(V(-.16,.93,.31),k);dir.lerp(V(-.88,.55,.20).lerp(V(.91,.25,.20),sweep),k);yaw=-.19*k;}
 else if(hasShield(m.w)&&m.shield){left.lerp(V(.04,a.guardStyle==='high'?1.02:a.guardStyle==='low'?.64:.86,.40-impact*.07),k);hand.lerp(V(-.33,.76,.02),k);dir.lerp(V(-.38,.9,.22),k);yaw=.19*k;pitch=.07*k;}
 else{let high=a.guardStyle==='high',low=a.guardStyle==='low',reverse=a.guardStyle==='reverse';hand.lerp(V(reverse?.12:-.29,high?1.14:low?.59:.88,.33-impact*.045),k);dir.lerp(high?V(.98,.05,.05):low?V(.95,-.12,.08):reverse?V(-.85,.65,.06):V(.86,.57,.07),k);left.lerp(V(.14,.82,.12),k);yaw=(reverse?.22:-.13)*k;pitch=(low?.16:.04)*k;roll=impact*.055;}
 }else if(active&&a.guardBreak>0){let p=1-a.guardBreak/a.guardBreakMax,k=smooth(p/.10)*(1-smooth((p-.48)/.52));hand.lerp(V(-.49,.55,-.02),k);dir.lerp(V(-.85,-.55,-.25),k);left.lerp(V(.47,.52,-.08),k);pitch=-.34*k;roll=.16*k;yaw=-.22*k;if(m.head)m.head.rotateX(-.16*k);
 }else if(active&&a.stagger>0){let k=smooth(a.stagger/.20);hand.lerp(V(-.44,.64,.09),k);dir.lerp(V(-1,.18,-.25),k);left.lerp(V(.36,.65,.06),k);pitch=-.15*k;}
 else if(active&&a.dodge>0){let k=Math.sin(Math.PI*(1-a.dodge/a.dodgeMax));hand.lerp(V(-.38,.66,.06),k);dir.lerp(V(-.6,.64,.24),k);left.x+=.09*k;roll=.18*k*Math.sign(a.dvx||1);pitch=-.08*k;}
 else if(active&&a.exhausted){let k=.5+.5*Math.sin(performance.now()*.008+(a.phase||0));hand.lerp(V(-.35,.62,.10),.8);dir.lerp(V(-.4,-.45,.70),.7);left.lerp(V(.30,.58,.12),.7);pitch=.10+.05*k;}
 else if(m.mode==='run'){weight=.75;hand.set(-.29,.74,.16);dir.set(-.30,.75,.55);if(isTank(m.w)){left.set(.22,.80,.34);hand.set(-.34,.78,.17);dir.set(.02,.18,1);}}
 else if(isAxe(m.w)){hand.set(-.32,.80,.16);dir.set(-.32,.86,.32);left.set(.30,.72,.12);}
 else if(isTank(m.w)){hand.set(-.33,.81,.14);dir.set(.02,.12,1);left.set(.20,.81,.36);}
 else if(active){let breathe=Math.sin(performance.now()*.004+(a.phase||0));hand.y+=breathe*.012;dir.x+=breathe*.035;}
 if(active&&a.hit>0){let p=1-a.hit/a.hitMax,k=Math.sin(Math.PI*THREE.MathUtils.clamp(p,0,1));pitch+=(a.hitClip==='hit_to_stomach'?.16:-.12)*k;roll+=(a.hitClip==='hit_to_side'?.18:.02)*k;if(m.head)m.head.rotateX((a.hitClip==='hit_to_head'?-.18:.05)*k);}
 // Small temporal blend absorbs abrupt state changes, without flattening fast attack paths.
 let blend=1-Math.exp(-Math.max(.001,dt)*(isTank(m.w)&&active&&a.attack>0&&a.move?.spin?100:55));if(!m.poseOut)m.poseOut={hand:hand.clone(),dir:dir.clone(),left:left.clone(),yaw,pitch,roll};let out=m.poseOut;out.hand.lerp(hand,blend);out.dir.lerp(dir,blend);out.left.lerp(left,blend);for(let [k,v] of Object.entries({yaw,pitch,roll}))out[k]+=(v-out[k])*blend;
 if(m.spine){m.spine.rotateY(out.yaw);m.spine.rotateX(out.pitch);m.spine.rotateZ(out.roll);}
 m.root.updateMatrixWorld(true);let volumes=clearanceVolumes(m);armIK(m,m.arm,m.forearm,m.hand,safeHandGoal(out.hand,volumes,-1),pole,weight);armIK(m,m.leftArm,m.leftForearm,m.off,safeHandGoal(out.left,volumes,1),V(.52,.50,0),isTank(m.w)&&active&&a.attack>0&&a.move?.poke?1:weight*.85);
 wristClearance(m,m.arm,m.forearm,m.hand,-1,volumes);wristClearance(m,m.leftArm,m.leftForearm,m.off,1,volumes);
 if(m.sword&&m.hand){seatWeapon(m);m.root.updateMatrixWorld(true);const origin=gripWorld(m),rootQ=m.root.getWorldQuaternion(new THREE.Quaternion());let worldDir=out.dir.clone().normalize().applyQuaternion(rootQ);if(aimContact>0&&a){let b=fighters.find(f=>f.w.id===a.attackTarget);if(b){let target=V((b.x-480)/48,a.move.height+groundY((b.x-480)/48,(b.y-275)/48),(b.y-275)/48);worldDir.lerp(target.sub(origin).normalize(),aimContact).normalize();}}
  let face=V(0,0,1);if(isAxe(m.w)){face=active&&a.move?.style==='backhand'?V(0,0,-1):active&&['chop','cleave','rise'].includes(a.move?.style)?V(0,-1,0):V(0,0,1);}else if(!isTank(m.w)){face=active&&a.move?.style==='backhand'?V(0,0,-1):V(0,0,1);}bladeAim(m,origin.clone().add(worldDir),1,face.applyQuaternion(rootQ));}
 if(m.shield&&m.off){let k=active&&a.guard>0&&a.guardType==='Block'?guardK:isTank(m.w)?(active&&a.attack>0&&a.move?.spin?0:active&&a.attack>0&&(a.move?.poke||a.move?.bash)?1:.68):0;let rq=m.root.getWorldQuaternion(new THREE.Quaternion());let localQ=new THREE.Quaternion().setFromEuler(new THREE.Euler(-.10*(1-k),.62*(1-k),-.10*(1-k)));orientShield(m,rq.multiply(localQ));}

}

// V18: an independent display scene, sharing the actual arena renderer and equipment factory.
const previewHost=$('previewViewport'),previewScene=new THREE.Scene();previewScene.background=new THREE.Color(0x142c48);
const previewCamera=new THREE.PerspectiveCamera(36,1,.03,30);
previewScene.add(new THREE.HemisphereLight(0xeaf4ff,0x46516c,2.4));
const previewKey=new THREE.DirectionalLight(0xffe2b6,3.0);previewKey.position.set(3,5,4);previewScene.add(previewKey);
const previewRim=new THREE.DirectionalLight(0x83bcff,2);previewRim.position.set(-3,3,-4);previewScene.add(previewRim);
const pedestal=mesh(new THREE.CylinderGeometry(.69,.77,.13,48),mat(0x355274,.25,.65),previewScene);pedestal.position.y=-.08;
const pedestalRim=mesh(new THREE.TorusGeometry(.685,.018,8,64),gold,previewScene);pedestalRim.rotation.x=-Math.PI/2;pedestalRim.position.y=-.018;
let previewFailed=false,previewModel=null,previewAngle=-.32,previewZoom=1,previewAuto=!window.matchMedia('(prefers-reduced-motion: reduce)').matches,previewDrag=null,previewSize=[0,0],previewBase=0,previewCenter=.86,previewHeight=1.65;
function applyShowcasePose(m){mode(m,'idle');m.mixer.update(.16);combatPose(m,null,1/60);m.root.updateMatrixWorld(true);}
function renderShowcasePortrait(index){const portraitRenderer=renderShowcasePortrait.renderer||(renderShowcasePortrait.renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}));portraitRenderer.setPixelRatio(1);portraitRenderer.setSize(320,440,false);portraitRenderer.outputColorSpace=renderer.outputColorSpace;portraitRenderer.toneMapping=renderer.toneMapping;portraitRenderer.toneMappingExposure=renderer.toneMappingExposure;const scene2=new THREE.Scene();scene2.background=new THREE.Color(0xdce6ee);scene2.add(new THREE.HemisphereLight(0xf2f8ff,0x5b6677,2.5));const key=new THREE.DirectionalLight(0xffefcb,2.8);key.position.set(3.5,5,4.5);scene2.add(key);const rim=new THREE.DirectionalLight(0x90c7ff,1.8);rim.position.set(-3,3,-4);scene2.add(rim);const fill=new THREE.DirectionalLight(0xffffff,1.1);fill.position.set(0,2,5);scene2.add(fill);const floor=mesh(new THREE.CylinderGeometry(.70,.79,.13,48),mat(0x4f6c86,.18,.58),scene2);floor.position.y=-.10;const floorRim=mesh(new THREE.TorusGeometry(.70,.018,8,64),gold,scene2);floorRim.rotation.x=-Math.PI/2;floorRim.position.y=-.03;const w=make(index,'',fighterNames[index]);w.characterId=characterIds[index];w.skin=index;w.sw=0;w.sh=isAxe(w)?0:0;const m=create(w,scene2,false);applyShowcasePose(m);m.root.rotation.y=.38;m.root.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(m.body,true),size=bounds.getSize(V()),baseY=Number.isFinite(bounds.min.y)?bounds.min.y:0,height=Number.isFinite(size.y)&&size.y>.2&&size.y<5?size.y:1.65,focusY=baseY+height*.56,distance=Math.max(height*2.18,2.4);const cam=new THREE.PerspectiveCamera(30,320/440,.03,30);cam.position.set(0,baseY+height*.61+distance*.03,distance);cam.lookAt(0,focusY,0);cam.updateMatrixWorld(true);portraitRenderer.render(scene2,cam);const url=portraitRenderer.domElement.toDataURL('image/webp');if(m){m.mixer.stopAllAction();m.mixer.uncacheRoot(m.body);disposeGear(m.sword);disposeGear(m.shield);removeForge(m);m.ring.geometry.dispose();m.ring.material.dispose();m.root.removeFromParent();}return url;}
function refreshDynamicPortraits(){for(let i=0;i<fighterNames.length;i++){try{dynamicPortraits[i]=renderShowcasePortrait(i);}catch(err){console.error('Portrait render failed for '+fighterNames[i],err);}}
 const portraitRenderer=renderShowcasePortrait.renderer;
 if(portraitRenderer){portraitRenderer.dispose();portraitRenderer.forceContextLoss();renderShowcasePortrait.renderer=null;}
 const current=screen==='upgrade'?humans()[upgradeCursor]:null;if(current){$('previewPortrait').src=portraitFor(current);$('previewPortrait').alt=className(current);}if(!drafting&&screen!=='upgrade'){}draftRender?.();render?.();}
const previewControlIds=['previewSpin','previewCloser','previewFurther','previewReset'];
function updatePreviewButtons(){for(const id of previewControlIds)$(id).disabled=false;$('previewSpin').textContent='Auto rotate: '+(previewAuto?'ON':'OFF');$('previewSpin').setAttribute('aria-pressed',String(previewAuto));}
function releasePreview(){if(previewModel){previewModel.mixer.stopAllAction();previewModel.mixer.uncacheRoot(previewModel.body);disposeGear(previewModel.sword);disposeGear(previewModel.shield);removeForge(previewModel);previewModel.ring.geometry.dispose();previewModel.ring.material.dispose();previewModel.root.removeFromParent();previewModel=null;}previewDrag=null;}
function resetPreviewView(){previewAngle=-.32;previewZoom=1;}
$('previewSpin').onclick=()=>{previewAuto=!previewAuto;updatePreviewButtons();};$('previewCloser').onclick=()=>previewZoom=Math.max(.72,previewZoom-.13);$('previewFurther').onclick=()=>previewZoom=Math.min(1.65,previewZoom+.13);$('previewReset').onclick=resetPreviewView;
previewHost.addEventListener('pointerdown',e=>{if(!previewModel||screen!=='upgrade')return;previewAuto=false;updatePreviewButtons();previewDrag={id:e.pointerId,x:e.clientX};previewHost.setPointerCapture(e.pointerId);});
previewHost.addEventListener('pointermove',e=>{if(!previewDrag||previewDrag.id!==e.pointerId)return;previewAngle+=(e.clientX-previewDrag.x)*.012;previewDrag.x=e.clientX;});
for(const event of ['pointerup','pointercancel','lostpointercapture'])previewHost.addEventListener(event,()=>previewDrag=null);
previewHost.addEventListener('wheel',e=>{if(!previewModel||screen!=='upgrade')return;e.preventDefault();previewZoom=THREE.MathUtils.clamp(previewZoom+Math.sign(e.deltaY)*.10,.72,1.65);},{passive:false});
function showPreview(w,dt){if(!previewModel||previewModel.w!==w){releasePreview();resetPreviewView();previewModel=create(w,previewScene,false);applyShowcasePose(previewModel);previewModel.root.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(previewModel.body,true);let size=bounds.getSize(V());if(Number.isFinite(size.y)&&size.y>.2&&size.y<5){previewBase=bounds.min.y;previewHeight=size.y;previewCenter=bounds.min.y+size.y*.56;}else{previewBase=0;previewHeight=1.65;previewCenter=.86;}}
 const m=previewModel;if(renderer.domElement.parentNode!==previewHost){previewHost.prepend(renderer.domElement);previewSize=[0,0];}
 const width=previewHost.clientWidth,height=previewHost.clientHeight;if(!width||!height)return;
 if(width!==previewSize[0]||height!==previewSize[1]){renderer.setSize(width,height,false);previewSize=[width,height];previewCamera.aspect=width/height;previewCamera.updateProjectionMatrix();}
 equipment(m);if(m.poseBase)for(const [bone,q] of m.poseBase)bone.quaternion.copy(q);m.mixer.update(dt);m.poseBase=Array.from(m.rig.values(),v=>[v.bone,v.bone.quaternion.clone()]);
 if(previewAuto&&!previewDrag)previewAngle+=dt*.42;m.root.rotation.y=previewAngle;m.root.updateMatrixWorld(true);combatPose(m,null,dt);
 const distance=Math.max(previewHeight*2.18,1.55/Math.max(.55,previewCamera.aspect))*previewZoom;previewCamera.position.set(0,previewBase+previewHeight*.61+distance*.03,distance);previewCamera.lookAt(0,previewCenter,0);previewCamera.updateMatrixWorld(true);renderer.render(previewScene,previewCamera);
 if(!$('previewFallback').hidden){$('previewFallback').hidden=true;$('previewHint').hidden=false;$('previewTag').textContent='LIVE 3D';updatePreviewButtons();}}
function returnArenaCanvas(){if(renderer.domElement.parentNode!==host){host.prepend(renderer.domElement);previewSize=[0,0];resize();}if(previewModel)releasePreview();}

// V22: one bounded GPU point batch for flame tongues, sparks, frost and ward fragments.
const magicVisuals=new Map(),impactVisuals=[],magicGeo=new THREE.SphereGeometry(1,14,10),magicParticles=[],MAGIC_PARTICLE_CAP=1000;
const mpGeo=new THREE.BufferGeometry(),mpPos=new Float32Array(MAGIC_PARTICLE_CAP*3),mpColor=new Float32Array(MAGIC_PARTICLE_CAP*3),mpSize=new Float32Array(MAGIC_PARTICLE_CAP),mpAlpha=new Float32Array(MAGIC_PARTICLE_CAP),mpKind=new Float32Array(MAGIC_PARTICLE_CAP);
for(const [name,array,n] of [['position',mpPos,3],['tint',mpColor,3],['radius',mpSize,1],['alpha',mpAlpha,1],['kind',mpKind,1]])mpGeo.setAttribute(name,new THREE.BufferAttribute(array,n).setUsage(THREE.DynamicDrawUsage));mpGeo.setDrawRange(0,0);
const mpMat=new THREE.ShaderMaterial({uniforms:{viewport:{value:720}},vertexShader:`attribute vec3 tint;attribute float radius,alpha,kind;varying vec3 vTint;varying float vAlpha,vKind;uniform float viewport;void main(){vTint=tint;vAlpha=alpha;vKind=kind;vec4 mv=modelViewMatrix*vec4(position,1.0);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(radius*viewport*projectionMatrix[1][1]/max(0.2,-mv.z),1.5,80.0);}`,fragmentShader:`varying vec3 vTint;varying float vAlpha,vKind;void main(){vec2 p=gl_PointCoord-0.5;float r=length(p);float a=1.0-smoothstep(0.05,0.5,r);if(vKind<0.5){float taper=mix(0.58,1.8,gl_PointCoord.y);float f=length(vec2(p.x*taper*1.2,p.y*0.86));a=(1.0-smoothstep(0.04,0.48,f))*(0.6+0.4*(1.0-gl_PointCoord.y));}else if(vKind>2.5){float diamond=abs(p.x)*1.6+abs(p.y);a=1.0-smoothstep(0.22,0.48,diamond);}else if(vKind>1.5){a=pow(max(0.0,1.0-2.0*r),2.0);}float core=pow(max(0.0,1.0-2.1*r),3.0);gl_FragColor=vec4(mix(vTint,vec3(1.0,0.97,0.82),core*.65),a*vAlpha);}`,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
const mpPoints=new THREE.Points(mpGeo,mpMat);mpPoints.frustumCulled=false;mpPoints.renderOrder=5;scene.add(mpPoints);
const fireHue=h=>[0xff9a37,0xff5522,0xff7b19,0xffcf55].includes(h);
const randomBetween=(a,b)=>a+Math.random()*(b-a);
function emitMagic(p,hue,amount,power=1,flow=null,ward=false){const fire=fireHue(hue)&&!ward;for(let i=0;i<amount;i++){if(magicParticles.length>=MAGIC_PARTICLE_CAP)magicParticles.shift();let life=randomBetween(.17,.43)*(fire?1.25:1),spark=Math.random()<.35,dir=V(randomBetween(-1,1),randomBetween(-.7,1.1),randomBetween(-1,1)).normalize(),vel=dir.multiplyScalar(randomBetween(.35,1.7)*power);if(flow)vel.addScaledVector(flow,-randomBetween(.18,.8));if(fire)vel.y+=randomBetween(.45,1.15);const color=new THREE.Color(fire?(spark?0xffe077:Math.random()<.45?0xff571d:0xffab35):hue);magicParticles.push({p:p.clone().add(V(randomBetween(-.035,.035),randomBetween(-.035,.035),randomBetween(-.035,.035))),v:vel,life,max:life,size:randomBetween(.027,.078)*power*(spark?.65:1),color,kind:fire&&!spark?0:ward||spark?2:1,fire});}}
function tickMagicParticles(dt){let i=0;for(let j=magicParticles.length-1;j>=0;j--){let p=magicParticles[j];p.life-=dt;if(p.life<=0){magicParticles.splice(j,1);continue;}p.v.y+=(p.fire?.7:-1.4)*dt;p.v.multiplyScalar(Math.max(0,1-dt*1.8));p.p.addScaledVector(p.v,dt);}for(const p of magicParticles){let t=p.life/p.max,k=i*3;mpPos[k]=p.p.x;mpPos[k+1]=p.p.y;mpPos[k+2]=p.p.z;mpColor[k]=p.color.r;mpColor[k+1]=p.color.g*(p.fire?.52+.48*t:1);mpColor[k+2]=p.color.b*(p.fire?.45+.55*t:1);mpSize[i]=p.size*(p.fire?1+.6*(1-t):.55+.45*t);mpAlpha[i]=Math.min(1,(1-t)*10+.45)*Math.pow(t,.75);mpKind[i]=p.kind;i++;}mpGeo.setDrawRange(0,i);for(const k of ['position','tint','radius','alpha','kind'])mpGeo.attributes[k].needsUpdate=true;mpMat.uniforms.viewport.value=renderer.domElement.height;}
function removeMagic(o){o.root.removeFromParent();o.core.material.dispose();o.glow.material.dispose();if(o.bolts)for(const l of o.bolts){l.removeFromParent();l.geometry.dispose();l.material.dispose();}}
// V32: separate, soft opaque smoke and hand-attached luminous purple punch effects.
const blinkSmoke=[],fistVisuals=new Map();
function softParticleTexture(smoke=false){
 const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');
 if(smoke){for(let i=0;i<28;i++){let a=i*2.39996,r=i===0?0:Math.sqrt(i/28)*34,x=64+Math.cos(a)*r,y=64+Math.sin(a)*r,s=18+(i%5)*3;let g=ctx.createRadialGradient(x,y,0,x,y,s);g.addColorStop(0,'rgba(255,255,255,0.42)');g.addColorStop(.48,'rgba(255,255,255,0.23)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);}}
 else {let g=ctx.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.20,'rgba(255,245,255,0.93)');g.addColorStop(.47,'rgba(221,150,255,0.55)');g.addColorStop(1,'rgba(160,70,255,0)');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);}
 const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;return texture;
}
const smokeTexture=softParticleTexture(true),fistTexture=softParticleTexture(false);
// V33: Ganjalf whirlwind / tornado gust sprites during spin attack.
const tornadoGusts=[];
function removeTornadoGust(g){g.sprite.removeFromParent();g.sprite.material.dispose();}
function clearTornadoFX(){for(const g of tornadoGusts)removeTornadoGust(g);tornadoGusts.length=0;}
function spawnTornadoGust(model){
 const base=model.root.getWorldPosition(new THREE.Vector3());
 const life=randomBetween(.40,.82),radius=randomBetween(.42,.98),angle=Math.random()*Math.PI*2;
 const height=randomBetween(.12,1.42),rise=randomBetween(.18,.75),angVel=randomBetween(4.8,8.9)*(Math.random()<.5?-1:1);
 const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeTexture,color:[0xd7f4ff,0xa9ddf6,0xeffbff,0xb8e6ff,0xe8f7ff][Math.floor(Math.random()*5)],transparent:true,opacity:.0,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));
 sprite.renderOrder=4;scene.add(sprite);
 const size=randomBetween(.42,.95);sprite.scale.set(size,size,1);
 tornadoGusts.push({sprite,owner:model,life,max:life,radius,angle,height,rise,angVel,size,wobble:randomBetween(.05,.16),drift:randomBetween(-.10,.10)});
}
function updateTornadoFX(dt,pov){
 for(let i=0;i<models.length;i++){const m=models[i],a=fighters[i];if(!isTank(m.w)||!a||a.hp<=0)continue; if(running&&a.attack>0&&a.move?.spin){if(Math.random()<dt*42)spawnTornadoGust(m); if(Math.random()<dt*24){const p=m.root.getWorldPosition(new THREE.Vector3());p.y+=randomBetween(.28,1.22);p.add(V(randomBetween(-.55,.55),0,randomBetween(-.55,.55)));emitMagic(p,0xd7f6ff,2,.50);}}}
 for(let i=tornadoGusts.length-1;i>=0;i--){const g=tornadoGusts[i],m=g.owner,a=fighters[models.indexOf(m)];g.life-=dt;const ownerAlive=!!m&&!!a&&a.hp>0;const spinning=ownerAlive&&running&&a.attack>0&&a.move?.spin;if(g.life<=0||!ownerAlive){removeTornadoGust(g);tornadoGusts.splice(i,1);continue;}g.angle+=g.angVel*dt;g.height=Math.min(1.68,g.height+g.rise*dt);g.radius=Math.min(1.14,g.radius+dt*.10);const base=m.root.getWorldPosition(new THREE.Vector3());const sx=base.x+Math.cos(g.angle)*(g.radius+Math.sin((1-g.life/g.max)*9)*g.wobble);const sz=base.z+Math.sin(g.angle)*(g.radius+Math.cos((1-g.life/g.max)*7)*g.wobble);const sy=Math.max(.08,base.y+g.height+Math.sin(g.angle*1.7)*.06+g.drift);g.sprite.position.set(sx,sy,sz);g.sprite.visible=!(firstPerson&&m===pov);g.sprite.material.rotation+=g.angVel*dt*.12;const age=1-g.life/g.max;const fadeIn=Math.min(1,age*5.5),fadeOut=spinning?1:Math.max(0,g.life/(g.max*.35));g.sprite.material.opacity=.34*fadeIn*fadeOut;const scale=g.size*(1+age*1.35);g.sprite.scale.set(scale,scale,1); if(!spinning)g.rise*=1.03;}
}

function removeSmoke(p){p.sprite.removeFromParent();p.sprite.material.dispose();}
function emitBlinkSmoke(pos){
 for(let i=0;i<48;i++){
  if(blinkSmoke.length>=288)removeSmoke(blinkSmoke.shift());
  const angle=Math.random()*Math.PI*2,r=randomBetween(.04,.42),height=randomBetween(-.58,.53),life=randomBetween(.85,1.65);
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeTexture,color:[0x563475,0x8752b7,0xb288d8,0x40354f][i%4],transparent:true,opacity:.84,depthWrite:false,blending:THREE.NormalBlending,toneMapped:false}));
  sprite.position.copy(pos).add(V(Math.cos(angle)*r,height,Math.sin(angle)*r));sprite.position.y=Math.max(.12,sprite.position.y);const size=randomBetween(.56,1.05);sprite.scale.set(size,size,1);sprite.material.rotation=Math.random()*Math.PI*2;sprite.renderOrder=3;scene.add(sprite);
  blinkSmoke.push({sprite,life,max:life,size,velocity:V(Math.cos(angle)*randomBetween(.45,1.3),randomBetween(.30,.95),Math.sin(angle)*randomBetween(.45,1.3)),spin:randomBetween(-.8,.8)});
 }
 emitMagic(pos,0xd39aff,42,1.65);
}
function updateBlinkSmoke(dt){for(let i=blinkSmoke.length-1;i>=0;i--){const p=blinkSmoke[i];p.life-=dt;if(p.life<=0){removeSmoke(p);blinkSmoke.splice(i,1);continue;}const age=1-p.life/p.max;p.sprite.position.addScaledVector(p.velocity,dt);p.velocity.multiplyScalar(Math.max(0,1-dt*1.6));p.sprite.material.rotation+=p.spin*dt;const size=p.size*(1+age*1.65);p.sprite.scale.set(size,size,1);p.sprite.material.opacity=.82*Math.pow(1-age,1.45);}}
function removeFists(pair){for(const f of pair){f.removeFromParent();f.material.dispose();}}
function updateFistFX(dt,pov){
 const seen=new Set();for(let i=0;i<models.length;i++){
  const m=models[i],a=fighters[i];if(!isBud(m.w)||!a||a.hp<=0)continue;seen.add(m);let pair=fistVisuals.get(m);
  if(!pair){pair=[0,1].map(()=>{let s=new THREE.Sprite(new THREE.SpriteMaterial({map:fistTexture,color:0xbf48ff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,opacity:0}));s.renderOrder=6;scene.add(s);return s;});fistVisuals.set(m,pair);}
  for(let j=0;j<2;j++){const s=pair[j],hand=j?m.off:m.hand,amount=m.punchGlow?.[j]||0,attacking=running&&a.attack>0&&a.move?.punch,flash=running?(a.fistFlash||0)/.20:0,k=attacking?Math.max(amount*.9,flash*.75,.22):flash*.8;s.visible=!!hand&&k>.02&&!(firstPerson&&m===pov);if(!s.visible)continue;hand.getWorldPosition(s.position);s.position.add(V(0,0,.035).applyQuaternion(m.root.quaternion));const size=(.28+.27*k)*(a.move?.heavy?1.18:1)*(signatureActive(m.w)?1.18:1);s.scale.set(size,size,1);s.material.opacity=Math.min(1,k+.22);if(Math.random()<dt*(20+amount*55))emitMagic(s.position,0xd178ff,2,.6+amount*.45);}
 }
 for(const [m,pair] of fistVisuals)if(!seen.has(m)){removeFists(pair);fistVisuals.delete(m);}
}
function clearBudFX(){for(const p of blinkSmoke)removeSmoke(p);blinkSmoke.length=0;for(const pair of fistVisuals.values())removeFists(pair);fistVisuals.clear();}
const poisonStars=new Map();
function clearPoisonStars(){for(const g of poisonStars.values())disposeGear(g);poisonStars.clear();}
function updatePoisonFX(dt){const seen=new Set();for(const a of fighters){if(a.hp<=0)continue;const model=models.find(m=>m.w===a.w);if(model&&a.burnTime>0&&Math.random()<dt*22)emitMagic(model.root.position.clone().add(V(randomBetween(-.18,.18),randomBetween(.25,1.2),randomBetween(-.18,.18))),0xff7b19,3,.65);if(model&&a.slowTime>0&&Math.random()<dt*15)emitMagic(model.root.position.clone().add(V(randomBetween(-.18,.18),.25,randomBetween(-.18,.18))),0x63d9ff,2,.55);if(a.poisonTime>0&&model){if(Math.random()<dt*18)emitMagic(model.root.position.clone().add(V(randomBetween(-.22,.22),randomBetween(.35,1.35),randomBetween(-.22,.22))),0x9be84a,2,.7);}if(!isPurple(a.w)||!(a.starAway>0)||!a.starFlight)continue;let f=a.starFlight;seen.add(a.w.id);let g=poisonStars.get(a.w.id);if(!g){g=rangedRank(a.w)>=5?forgeModel(6,rangedRank(a.w)-5,'ranged'):buildPoisonStar({...a.w,sw:signatureActive(a.w)?4:rangedRank(a.w)});scene.add(g);poisonStars.set(a.w.id,g);}const age=f.total-a.starAway,from=V((f.x-480)/48,.86+groundY((f.x-480)/48,(f.y-275)/48),(f.y-275)/48),to=V((f.tx-480)/48,f.height+groundY((f.tx-480)/48,(f.ty-275)/48),(f.ty-275)/48),hand=model?.shield?.getWorldPosition(V())||from;let t=age<=f.travel?Math.min(1,age/f.travel):Math.min(1,(age-f.travel)/Math.max(.1,f.total-f.travel));g.position.copy(age<=f.travel?from.lerp(to,t):to.lerp(hand,t));g.position.y+=Math.sin(Math.PI*t)*.16;g.rotation.set(Math.PI*.35,age*16,age*28);if(model?.shield){g.scale.copy(model.shield.getWorldScale(V()));if(age>f.travel)g.quaternion.slerp(model.shield.getWorldQuaternion(new THREE.Quaternion()),smooth(t));}if(Math.random()<dt*32)emitMagic(g.position,0x9be84a,2,.65);}for(const [id,g] of poisonStars)if(!seen.has(id)){disposeGear(g);poisonStars.delete(id);}}
const hammerFX=[],confusionBirds=new Map();
function removeHammerEffect(o){o.root.removeFromParent();o.root.traverse(c=>{if(c.isMesh||c.isSprite){if(c.isMesh)c.geometry.dispose();c.material.dispose();}});}
function makeBirds(){const group=new THREE.Group(),birds=[];for(let i=0;i<3;i++){let bird=new THREE.Group(),body=new THREE.Mesh(new THREE.SphereGeometry(.065,10,8),new THREE.MeshBasicMaterial({color:0xffdc70}));body.scale.set(.85,.74,1.25);bird.add(body);let head=new THREE.Mesh(new THREE.SphereGeometry(.045,8,6),new THREE.MeshBasicMaterial({color:0xfff2aa}));head.position.set(0,.025,.075);bird.add(head);let beak=new THREE.Mesh(new THREE.ConeGeometry(.021,.055,6),new THREE.MeshBasicMaterial({color:0xf99428}));beak.rotation.x=Math.PI/2;beak.position.z=.13;bird.add(beak);let wings=[];for(const sign of [-1,1]){let wing=new THREE.Group(),part=new THREE.Mesh(new THREE.SphereGeometry(.065,8,6),new THREE.MeshBasicMaterial({color:0xfff1b0}));part.scale.set(1.4,.28,.65);part.position.x=sign*.055;wing.position.x=sign*.038;wing.add(part);bird.add(wing);wings.push(wing);}group.add(bird);birds.push({bird,wings});}scene.add(group);return {root:group,birds};}
function spawnHammerEffect(pos,e){let group=new THREE.Group();group.position.copy(pos);scene.add(group);if(e.element==='hammerWave'){for(let i=0;i<3;i++){let ring=new THREE.Mesh(new THREE.RingGeometry(.83,1,64),new THREE.MeshBasicMaterial({color:i===0?0xffebbf:0xc59c68,transparent:true,opacity:.85,side:THREE.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.10+i*.03;group.add(ring);}for(let i=0;i<30;i++){const a=i*Math.PI*2/30,sp=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeTexture,color:0xc3a277,transparent:true,opacity:.72,depthWrite:false}));sp.position.set(Math.cos(a)*.45,.17,Math.sin(a)*.45);sp.scale.set(.44,.44,1);group.add(sp);}}else{for(let i=0;i<22;i++){let sp=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeTexture,color:[0x9eae4e,0xb8c76d,0x687c36][i%3],transparent:true,opacity:.65,depthWrite:false}));sp.position.set(randomBetween(-.12,.12),randomBetween(-.12,.12),randomBetween(-.12,.12));sp.scale.set(.38,.38,1);group.add(sp);}}hammerFX.push({root:group,age:0,life:e.element==='hammerWave'?.78:.72,wave:e.element==='hammerWave',range:e.size,angle:e.angle||0});}
function clearHammerFX(){for(const o of hammerFX)removeHammerEffect(o);hammerFX.length=0;for(const o of confusionBirds.values())removeHammerEffect(o);confusionBirds.clear();}
function updateHammerFX(dt,pov){for(let i=hammerFX.length-1;i>=0;i--){let o=hammerFX[i];o.age+=dt;let t=o.age/o.life;if(t>=1){removeHammerEffect(o);hammerFX.splice(i,1);continue;}o.root.children.forEach((c,j)=>{if(o.wave&&c.isMesh){let scale=.15+o.range*Math.max(.02,t-j*.10);c.scale.setScalar(scale);c.material.opacity=.72*(1-t);}else if(o.wave){let a=(j-3)*Math.PI*2/30,r=.40+o.range*t;c.position.set(Math.cos(a)*r,.16+.22*Math.sin(Math.PI*t),Math.sin(a)*r);c.scale.setScalar(.4+t*.55);c.material.opacity=.64*(1-t);}else{let a=o.angle+(j%5-2)*.15,r=.30+t*(.65+(j%6)*.13);c.position.set(Math.sin(a)*r,.04+(j%4)*.09+t*.18,Math.cos(a)*r);c.scale.setScalar(.35+.7*t);c.material.opacity=.70*(1-t);}});}const seen=new Set();for(let i=0;i<models.length;i++){let m=models[i],a=fighters[i];if(!a||a.hp<=0||!(a.confused>0))continue;seen.add(m);let o=confusionBirds.get(m);if(!o){o=makeBirds();confusionBirds.set(m,o);}o.root.visible=!(firstPerson&&m===pov);const head=m.head?.getWorldPosition(V())||m.root.position.clone().add(V(0,1.35,0));o.root.position.copy(head).add(V(0,isAlf(m.w)?.79:.46,0));o.birds.forEach(({bird,wings},j)=>{let angle=(3-a.confused)*5+j*Math.PI*2/3;bird.position.set(Math.cos(angle)*.44,Math.sin(angle*2)*.055,Math.sin(angle)*.44);bird.rotation.y=-angle;wings[0].rotation.z=Math.sin(angle*5)*.95;wings[1].rotation.z=-wings[0].rotation.z;});}for(const [m,o] of confusionBirds)if(!seen.has(m)){removeHammerEffect(o);confusionBirds.delete(m);}}
function clearMagicFX(){clearHammerFX();clearPoisonStars();clearBudFX();clearTornadoFX();for(const o of magicVisuals.values())removeMagic(o);magicVisuals.clear();for(const o of impactVisuals){o.mesh.removeFromParent();o.mesh.material.dispose();}impactVisuals.length=0;magicParticles.length=0;mpGeo.setDrawRange(0,0);magicImpacts.length=0;}
function emitElementImpact(pos,e){
 const element=e.element||'arcane', fire=element==='fire', frost=element==='frost', star=element==='star';
 const strength=(e.heavy?1.35:1)*(e.blocked?.64:1), count=Math.round((e.heavy?78:48)*(e.blocked?.70:1));
 const palette=fire?[0xff4915,0xff8a25,0xffcc49,0xffed9c]:frost?[0x55cfff,0xa9efff,0xe1ffff,0x3f91ff]:star?[0xffdd69,0xfff8c7,0xffa83d]:element==='poison'?[0x94eb43,0xc7ff7e,0x5cbb35,0xb2ff95]:element==='lightning'?[0xe9ffff,0x83dcff,0x4d9eff,0xa9aaff]:element==='ward'?[0x58c6ff,0xd7f7ff]:[0x9e4bff,0xcf8aff,0xf6baff,0x704aff];
 for(let i=0;i<count;i++){if(magicParticles.length>=MAGIC_PARTICLE_CAP)magicParticles.shift();const spark=i%4===0,life=randomBetween(.23,.58)*(fire?1.3:1),dir=V(randomBetween(-1,1),randomBetween(-.55,1),randomBetween(-1,1)).normalize();let velocity=dir.multiplyScalar(randomBetween(.65,2.8)*strength);if(fire)velocity.y+=randomBetween(.5,1.35);let kind=fire&&!spark?0:frost&&!spark?3:2;magicParticles.push({p:pos.clone().add(V(randomBetween(-.10,.10),randomBetween(-.10,.10),randomBetween(-.10,.10))),v:velocity,life,max:life,size:randomBetween(.038,.095)*strength*(spark?.65:1),color:new THREE.Color(palette[i%palette.length]),kind,fire});}
}
function lightningLine(color){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(13*3),3));const l=new THREE.Line(geo,new THREE.LineBasicMaterial({color,transparent:true,opacity:.9,depthWrite:false,blending:THREE.AdditiveBlending}));l.frustumCulled=false;scene.add(l);return l;}
function drawLightning(line,from,to,amplitude,phase){const arr=line.geometry.attributes.position.array,dir=to.clone().sub(from),side=dir.clone().cross(V(0,1,0)).normalize();if(side.lengthSq()<.01)side.set(1,0,0);for(let i=0;i<=12;i++){let t=i/12,v=from.clone().lerp(to,t),k=Math.sin(Math.PI*t)*amplitude;v.addScaledVector(side,Math.sin(i*12.73+phase)*k);v.y+=Math.cos(i*8.35+phase*.8)*k;v.toArray(arr,i*3);}line.geometry.attributes.position.needsUpdate=true;}
function magicFX(dt){for(const e of magicImpacts.splice(0)){let pos=V((e.x-480)/48,e.h+groundY((e.x-480)/48,(e.y-275)/48),(e.y-275)/48);if(e.element==='hammerWave'||e.element==='burpCloud'){spawnHammerEffect(pos,e);continue;}if(e.element==='blinkSmoke'){emitBlinkSmoke(pos);continue;}if(Number.isFinite(e.angle))pos.add(V(Math.sin(e.angle)*(e.ward?.63:.25),0,Math.cos(e.angle)*(e.ward?.63:.25))); let obj=mesh(magicGeo,magicMaterial(e.hue,.45),scene);obj.position.copy(pos);obj.castShadow=obj.receiveShadow=false;impactVisuals.push({mesh:obj,life:e.element?.24:.19,maxLife:e.element?.24:.19,size:e.size});if(e.element)emitElementImpact(pos,e);else emitMagic(pos,e.hue,e.ward?26:e.heavy?36:19,e.heavy?1.5:1,null,e.ward);}
 for(let i=impactVisuals.length-1;i>=0;i--){let o=impactVisuals[i];o.life-=dt;if(o.life<=0){o.mesh.removeFromParent();o.mesh.material.dispose();impactVisuals.splice(i,1);continue;}let t=o.life/o.maxLife;o.mesh.scale.setScalar(o.size*(.7+1.3*(1-t)));o.mesh.material.opacity=.45*t*t;}
 const seen=new Set();for(const a of fighters){const m=a.pending;if(a.hp>0&&m?.lightning&&!m.flight&&Math.random()<Math.min(1,dt*22)){const model=models.find(x=>x.w===a.w),p=model?.sword?.userData.tip?.getWorldPosition(V());if(p)emitMagic(p,0xa5e8ff,m.heavy?5:2,m.heavy?1.3:.8);}if(a.hp<=0||!m?.magic||!m.flight)continue;const id=a.attackSerial;seen.add(id);let o=magicVisuals.get(id),fire=fireHue(m.hue);if(!o){let root=new THREE.Group();scene.add(root);let core=mesh(magicGeo,magicMaterial(fire?0xffe3a0:m.hue,.9),root);core.scale.setScalar(m.size*.62);let glow=mesh(magicGeo,magicMaterial(m.hue,.24),root);glow.scale.setScalar(m.size*1.45);core.castShadow=core.receiveShadow=glow.castShadow=glow.receiveShadow=false;let model=models.find(x=>x.w===a.w),origin=(m.lightning?model?.sword?.userData.tip?.getWorldPosition(V()):model?.hand?.getWorldPosition(V()))||V((m.flight.x-480)/48,.9,(m.flight.y-275)/48);o={root,core,glow,origin,previous:origin.clone(),carry:0};if(m.lightning){o.bolts=[lightningLine(0xeaffff),lightningLine(0x49a8ff),lightningLine(0x9b9dff)];}magicVisuals.set(id,o);emitMagic(origin,m.hue,m.heavy?18:9,m.heavy?1.3:.9);}
 let t=THREE.MathUtils.clamp(1-(a.attack-m.recover)/m.flight.duration,0,1),target=V((m.flight.tx-480)/48,m.height+groundY((m.flight.tx-480)/48,(m.flight.ty-275)/48),(m.flight.ty-275)/48);o.root.position.copy(o.origin).lerp(target,t);o.root.position.y+=Math.sin(Math.PI*t)*.12;if(m.lightning&&o.bolts){let phase=performance.now()*.038;for(let i=0;i<o.bolts.length;i++){let from=o.origin.clone().lerp(o.root.position, i===0?0:.18+i*.09);drawLightning(o.bolts[i],from,o.root.position,(m.heavy?.23:.12)*(i===0?1:1.4),phase+i*7.8);}}let direction=target.clone().sub(o.origin).normalize();o.glow.scale.setScalar(m.size*(1.43+.18*Math.sin(t*35)));o.core.scale.setScalar(m.size*(.62+.12*Math.sin(t*40)));// A spinning blade spark, expanding palm pulse, and tumbling stone each
 // retain the authoritative flight timing and endpoint.
 if(m.name==='Sunforge spark'){o.root.lookAt(target);o.core.scale.multiply(V(.55,.65,2.6));o.core.rotation.z=t*11;}
 if(m.name==='Jade palm wave'){o.root.lookAt(target);o.glow.scale.multiply(V(1+t,1+t,.27));o.core.scale.multiply(V(1.5,1.5,.38));}
 if(m.name==='Quarry shard'){o.core.rotation.set(t*9,t*6,0);o.core.scale.multiply(V(.8,1.65,1));o.root.position.y+=Math.sin(Math.PI*t)*.40;}
 let travel=o.root.position.distanceTo(o.previous);o.carry+=dt*(fire?82:56)+travel*(fire?22:14);let n=Math.min(30,Math.floor(o.carry));o.carry-=n;for(let i=0;i<n;i++)emitMagic(o.previous.clone().lerp(o.root.position,(i+.5)/n),m.hue,1,m.heavy?1.32:.95,direction);o.previous.copy(o.root.position);}
 for(const [id,o] of magicVisuals)if(!seen.has(id)){removeMagic(o);magicVisuals.delete(id);}tickMagicParticles(dt);}
const thrownSpears=new Map();
function clearSpears(){for(const g of thrownSpears.values())disposeGear(g);thrownSpears.clear();}
function updateSpears(){const seen=new Set();for(const a of fighters){if(!isTank(a.w)||!(a.spearAway>0)||!a.spearFlight)continue;const f=a.spearFlight,id=a.w.id;seen.add(id);let g=thrownSpears.get(id);if(!g){g=rangedRank(a.w)>=5?forgeModel(2,rangedRank(a.w)-5,'ranged'):buildSpear({...a.w,sw:signatureActive(a.w)?4:rangedRank(a.w)});scene.add(g);thrownSpears.set(id,g);}const model=models.find(m=>m.w===a.w),hand=model?.sword?.getWorldPosition(V())||V((a.x-480)/48,.85,(a.y-275)/48);let elapsed=(f.total||3.2)-a.spearAway,origin=V((f.x-480)/48,1.0+groundY((f.x-480)/48,(f.y-275)/48),(f.y-275)/48),target=V((f.tx-480)/48,f.height+groundY((f.tx-480)/48,(f.ty-275)/48),(f.ty-275)/48),pos,dir;if(elapsed<f.travel){let t=elapsed/f.travel;pos=origin.clone().lerp(target,t);pos.y+=Math.sin(Math.PI*t)*.22;dir=target.clone().sub(origin);}else if(a.spearAway>.65){pos=target.clone();pos.y=groundY(pos.x,pos.z)+.20;dir=V(.2,-1,.1);}else{let t=1-a.spearAway/.65;pos=target.clone();pos.y=groundY(pos.x,pos.z)+.20;pos.lerp(hand,t);pos.y+=Math.sin(Math.PI*t)*.45;dir=hand.clone().sub(target);}g.position.copy(pos);g.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize());if(model?.sword){g.scale.copy(model.sword.getWorldScale(V()));if(a.spearAway<=.65)g.quaternion.slerp(model.sword.getWorldQuaternion(new THREE.Quaternion()),smooth(1-a.spearAway/.65));}}for(const [id,g] of thrownSpears)if(!seen.has(id)){disposeGear(g);thrownSpears.delete(id);}}
function rebuild(){clearFootprints();clearSpears();clearMagicFX();clearGreenFX();models.forEach(m=>{m.mixer.stopAllAction();m.mixer.uncacheRoot(m.body);if(m.body.userData.rare85)m.body.traverse(o=>{if(o.userData.rareOwned85)o.geometry.dispose();});disposeGear(m.sword);disposeGear(m.shield);removeForge(m);m.ring.geometry.dispose();m.ring.material.dispose();scene.remove(m.root);m.label.remove()});models.length=0;W.forEach(w=>models.push(create(w)));currentFighters=fighters;}
function resize(){if(renderer.domElement.parentNode!==host)return;let width=host.clientWidth,height=host.clientHeight;if(!width||!height)return;renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();}new ResizeObserver(resize).observe(host);resize();
let firstPerson=false, freeRoam=false, freeYaw=0, freePitch=-.72, freePos=new THREE.Vector3(0,9,10), yaw=0, pitch=0, previousSelected=-1, dragging=false;const keys=new Set();const eye=new THREE.Vector3(),forward=new THREE.Vector3(),look=new THREE.Vector3();const baseCamera=new THREE.Vector3(0,23,26);camera.near=.025;camera.updateProjectionMatrix();
const flight = {moveId:null, lookId:null, x:0, z:0, startX:0, startY:0, lastX:0, lastY:0};
const stick = document.createElement('div');
stick.className='flightStick'; stick.hidden=true;
const knob=document.createElement('i');stick.append(knob);host.append(stick);
const flightHint=document.createElement('div');flightHint.className='flightHint';flightHint.hidden=true;
flightHint.textContent='Left thumb: fly · Right thumb: look · Pinch on the right to zoom';
host.append(flightHint);
let freeFov=65, pinchDistance=0;
const zoomTouches=new Map();
const zoomBar=document.createElement('div');zoomBar.className='flightZoom';zoomBar.hidden=true;
for(const [caption,label,factor] of [['+','Zoom in',1/1.25],['\u2212','Zoom out',1.25]]){
 const button=document.createElement('button');button.type='button';button.textContent=caption;
 button.setAttribute('aria-label',label);button.onclick=()=>setFlightZoom(freeFov*factor);
 zoomBar.append(button);
}
$('arenaScreen').append(zoomBar);
function setFlightZoom(fov){
 freeFov=THREE.MathUtils.clamp(fov,25,90);
 zoomBar.children[0].disabled=freeFov<=25;zoomBar.children[1].disabled=freeFov>=90;
}
function span(){
 const [a,b]=zoomTouches.values();return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
}
let hintTimer;
function stopFlight(){
 zoomTouches.clear();pinchDistance=0;flight.moveId=flight.lookId=null;flight.x=flight.z=0;stick.hidden=true;dragging=false;
}
function releaseCameraPointer(e){
 if(zoomTouches.delete(e.pointerId)&&pinchDistance){
  pinchDistance=0;
  const remaining=zoomTouches.entries().next().value;
  if(remaining){flight.lookId=remaining[0];flight.lastX=remaining[1].x;flight.lastY=remaining[1].y;dragging=true;}
 }
 if(e.pointerId===flight.moveId){flight.moveId=null;flight.x=flight.z=0;stick.hidden=true;}
 if(e.pointerId===flight.lookId){flight.lookId=null;dragging=false;}
}
window.manualCamera=()=>setView(1);function centre(){yaw=0;pitch=0;}function turn(d){yaw=THREE.MathUtils.clamp(yaw+d,-Math.PI,Math.PI);}function setView(v){stopFlight();firstPerson=v===0;freeRoam=v===2;zoomBar.hidden=!(freeRoam&&mobileGraphics);centre();
 clearTimeout(hintTimer);flightHint.hidden=true;
 if(freeRoam&&mobileGraphics){
  if($('gear75')?.getAttribute('aria-expanded')==='true')$('gear75').click();
  flightHint.hidden=false;hintTimer=setTimeout(()=>flightHint.hidden=true,4500);
 }
 $('view').textContent='View: '+(firstPerson?'First person':freeRoam?'Free Roam':'Arena overview');$('povHint').textContent=freeRoam&&mobileGraphics?flightHint.textContent:freeRoam?'FREE ROAM: WASD / arrows move, Q/E lower/raise, drag mouse to look, Centre view resets.':firstPerson?'Select a fighter above. Drag or arrows to look; V cycles cameras.':'Arena overview • V cycles cameras • Free Roam for manual camera control.';}function toggleView(){setView(firstPerson?1:freeRoam?0:2);} $('freeView').onclick=()=>setView(2); $('view').onclick=toggleView;$('lookLeft').onclick=()=>turn(.35);$('lookRight').onclick=()=>turn(-.35);$('centerView').onclick=()=>{centre();if(freeRoam){setFlightZoom(65);freePos.set(0,9,10);freeYaw=0;freePitch=-.72;}};
window.addEventListener('keydown',e=>{if($('game').hidden||screen!=='arena'||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','w','a','s','d','q','e'].includes(e.key.toLowerCase())||e.key.startsWith('Arrow')){e.preventDefault();keys.add(e.key.length===1?e.key.toLowerCase():e.key);}if(e.key.toLowerCase()==='v'&&!e.repeat)toggleView();});window.addEventListener('keyup',e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key));function resetCameraInput(){keys.clear();stopFlight();}
window.addEventListener('blur',resetCameraInput);
document.addEventListener('visibilitychange',()=>{if(document.hidden)resetCameraInput();});
const cameraCanvas=renderer.domElement;
cameraCanvas.style.touchAction='none';
cameraCanvas.addEventListener('pointerdown',e=>{
 if(screen!=='arena'||(!firstPerson&&!freeRoam))return;
 const bounds=cameraCanvas.getBoundingClientRect();
 if(freeRoam&&e.pointerType==='touch'&&e.clientX>=bounds.left+bounds.width/2){
  if(zoomTouches.size===2)return;
  zoomTouches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(zoomTouches.size===2){cameraCanvas.setPointerCapture(e.pointerId);pinchDistance=span();return;}
 }
 if(freeRoam&&e.pointerType==='touch'&&e.clientX<bounds.left+bounds.width/2){
  if(flight.moveId!==null)return;
  flight.moveId=e.pointerId;flight.startX=e.clientX;flight.startY=e.clientY;
  const box=host.getBoundingClientRect();
  stick.style.left=(e.clientX-box.left)+'px';stick.style.top=(e.clientY-box.top)+'px';
  knob.style.transform='translate(0,0)';stick.hidden=false;
 }else{
  if(flight.lookId!==null)return;
  flight.lookId=e.pointerId;flight.lastX=e.clientX;flight.lastY=e.clientY;dragging=true;
 }
 cameraCanvas.setPointerCapture(e.pointerId);
});
cameraCanvas.addEventListener('pointermove',e=>{
 if(screen!=='arena')return;
 if(zoomTouches.has(e.pointerId)){
  zoomTouches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinchDistance){const next=span();setFlightZoom(freeFov*pinchDistance/next);pinchDistance=next;return;}
 }
 if(e.pointerId===flight.moveId&&freeRoam){
  const dx=e.clientX-flight.startX,dy=e.clientY-flight.startY;
  const length=Math.hypot(dx,dy),radius=36,scale=1/Math.max(length,radius);
  flight.x=dx*scale;flight.z=-dy*scale;
  knob.style.transform='translate('+flight.x*radius+'px,'+(-flight.z*radius)+'px)';
 }else if(dragging&&e.pointerId===flight.lookId){
  const dx=e.clientX-flight.lastX,dy=e.clientY-flight.lastY;
  flight.lastX=e.clientX;flight.lastY=e.clientY;
  if(freeRoam){
   freeYaw+=(e.pointerType==='touch'?dx:-dx)*.006;
   freePitch=THREE.MathUtils.clamp(freePitch-dy*.005,-1.5,1.4);
  }else if(firstPerson){turn(-dx*.006);pitch=THREE.MathUtils.clamp(pitch-dy*.005,-.7,.7);}
 }
});
for(const event of ['pointerup','pointercancel','lostpointercapture'])cameraCanvas.addEventListener(event,releaseCameraPointer);

function introPose(m,a,now,dt){const c=battleIntro;if(!c||now>=c.showcaseUntil)return;const i=Math.min(models.length-1,Math.floor(Math.max(0,now-c.start)/INTRO_MS));if(models[i]!==m)return;const t=(now-c.start-i*INTRO_MS)/INTRO_MS;const w=m.w,move=isAlf(w)?{...ALF_MOVES[0]}:isPurple(w)?{...PURPLE_MOVES[2]}:isHaze(w)?{...HAZE_MOVES[1]}:isBud(w)?{...BUD_MOVES[2]}:isAxe(w)?{...AXE_MOVES[2]}:isTank(w)?{...SPEAR_MOVES[1]}:isMage(w)?{...MAGIC_MOVES[6]}:{...COMBAT_MOVES.find(v=>v.style==='forehand')};move.wind=.65;move.recover=.60;move.pitch=false;move.castWind=.65;const elapsed=Math.max(0,Math.min(1.25,(t-.10)*1.65));const fake={attack:Math.max(.001,1.25-elapsed),attackMax:1.25,move,phase:0,guard:0,hit:0,attackTarget:-1};if(t>.10&&elapsed<1.25){if(m.poseBase)for(const [bone,q] of m.poseBase)bone.quaternion.copy(q);combatPose(m,fake,dt);if(isMage(w)&&m.sword)m.sword.visible=true;return true;}return false; }
function introCamera(now){const c=battleIntro;if(!c)return false;for(const m of models){m.body.visible=true;m.label.style.display='none';}if(now<c.showcaseUntil){const i=Math.min(models.length-1,Math.floor(Math.max(0,now-c.start)/INTRO_MS)),m=models[i];if(!m)return true;const t=Math.max(0,Math.min(1,(now-c.start-i*INTRO_MS)/INTRO_MS)),heading=m.root.rotation.y,angle=heading-.42+.66*t;const h=1.55,d=(3.9-.50*t)*Math.max(1,.85/Math.max(.45,camera.aspect));camera.fov=36;camera.position.copy(m.root.position).add(V(Math.sin(angle)*d,h,Math.cos(angle)*d));camera.lookAt(m.root.position.clone().add(V(0,.80,0)));}else{camera.fov=43;camera.position.copy(baseCamera).multiplyScalar(Math.max(1,1.42/Math.max(.45,camera.aspect)));camera.lookAt(0,.8,0);}camera.updateProjectionMatrix();camera.updateMatrixWorld(true);return true;}

// V77: animation-only motion layer. Original meshes, gameplay clocks and hit rules stay intact.
const motionProfiles77=[
 {stride:.36,stance:.045,bob:.025,turn:13,weight:1,celebrate:'blade'},
 {stride:.29,stance:.015,bob:.018,turn:15,weight:.65,celebrate:'spell'},
 {stride:.31,stance:.065,bob:.018,turn:10,weight:1.35,celebrate:'spear'},
 {stride:.35,stance:.06,bob:.024,turn:11,weight:1.25,celebrate:'axe'},
 {stride:.28,stance:.04,bob:.018,turn:19,weight:.72,celebrate:'fists'},
 {stride:.30,stance:.025,bob:.020,turn:15,weight:.82,celebrate:'whip'},
 {stride:.29,stance:.035,bob:.016,turn:19,weight:.70,celebrate:'dagger'},
 {stride:.33,stance:.065,bob:.027,turn:9,weight:1.55,celebrate:'hammer'}
];
const motionClamp77=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const damp77=(rate,dt)=>1-Math.exp(-rate*Math.max(0,dt));
function initMotion77(m){
 if(m.motion77||isBeast(m.w))return m.motion77;
 const p=motionProfiles77[Math.max(0,characterIds.indexOf(m.w.characterId))]||motionProfiles77[0];
 m.root.updateMatrixWorld(true);const rootQ=m.root.getWorldQuaternion(new THREE.Quaternion()).invert(),legs=[];
 for(const side of ['Right','Left']){const upper=m.rig.get(side+'UpLeg')?.bone,lower=m.rig.get(side+'Leg')?.bone,foot=m.rig.get(side+'Foot')?.bone;if(!upper||!lower||!foot)continue;
 const u=localBone(m,side+'UpLeg'),k=localBone(m,side+'Leg'),f=localBone(m,side+'Foot');const len=u.distanceTo(k)+k.distanceTo(f);if(!Number.isFinite(len)||len<.04)continue;
 legs.push({side,upper,lower,foot,rest:f,upperRest:u,len,rotation:rootQ.clone().multiply(foot.getWorldQuaternion(new THREE.Quaternion())),sign:side==='Right'?-1:1});}
 return m.motion77={p,legs,phase:0,speed:0,dx:0,dz:0,turn:0,time:0,yaw:null,pose:new Map(),state:'',attackSerial:null,variant:0,stepBlend:0,fall:0,crouch:0,rx:0,rz:0};
}
function motionHeading77(m,a,dt){const s=initMotion77(m);if(!s){m.root.rotation.y=a.heading;return;}if(s.yaw===null||a.blinkPose>0){s.yaw=a.heading;s.turn=0;}const delta=Math.atan2(Math.sin(a.heading-s.yaw),Math.cos(a.heading-s.yaw));const attacking=a.attack>0&&a.move;const rate=attacking?32:s.p.turn;const step=delta*damp77(rate,dt);s.yaw+=step;s.turn+=(motionClamp77(step/Math.max(.001,dt),-5,5)-s.turn)*damp77(12,dt);m.root.rotation.y=s.yaw;}
function prepMotion77(m,a,dt,x,z){const s=initMotion77(m);if(!s)return;s.time+=dt;if(a){a.visualMiss77=Math.max(0,(a.visualMiss77||0)-dt);a.visualClash77=Math.max(0,(a.visualClash77||0)-dt);}const dx=m.prevX===null?0:x-m.prevX,dz=m.prevY===null?0:z-m.prevY,teleport=Math.hypot(dx,dz)>1||a?.blinkPose>0;const v=teleport?0:Math.hypot(dx,dz)/Math.max(.001,dt);const moving=a&&running&&!battleIntro&&a.hp>0;
 const speed=moving?Math.min(5,v):0;let alpha=damp77(14,dt);s.speed+=(speed-s.speed)*alpha;const angle=m.root.rotation.y,co=Math.cos(angle),si=Math.sin(angle);const denom=Math.max(.001,Math.hypot(dx,dz));if(speed>.04){s.dx+=((dx*co-dz*si)/denom-s.dx)*alpha;s.dz+=((dx*si+dz*co)/denom-s.dz)*alpha;}else{s.dx*=1-alpha;s.dz*=1-alpha;}s.stepBlend+=(motionClamp77(s.speed/.8,0,1)-s.stepBlend)*damp77(13,dt);s.phase=(s.phase+(teleport?0:s.speed*dt/Math.max(.18,s.p.stride*2)))%1;
 if(a?.attackSerial!==s.attackSerial){s.attackSerial=a?.attackSerial;s.variant=((Number(a?.attackSerial)||0)+(m.w.id||0)*7)%3-1;}
 if(teleport){s.pose.clear();for(const leg of s.legs){leg.anchor=null;leg.wasStance=false;}s.phase=0;s.stepBlend=0;s.speed=0;}
}
// Real bone dimensions determine stride amplitude and ankle height, rather than assuming identical skeletons.
function footwork77(m,a,dt,bodyOnly){const s=m.motion77;if(!s||!s.legs.length)return;const live=!!a&&running&&!battleIntro,move=live&&a.attack>0?a.move:null,e=move?Math.max(0,a.attackMax-a.attack):0,wind=move?Math.max(.05,move.castWind||move.wind):1,contact=move?smooth(e/wind)*(1-smooth((e-wind)/Math.max(.1,move.recover+(move.travel||0)))):0;
 let dodge=live&&a.dodge>0?Math.sin(Math.PI*motionClamp77(1-a.dodge/Math.max(.01,a.dodgeMax),0,1)):0;
 let low=live&&a.guard>0&&a.guardStyle==='low'?1:0;const exhausted=live&&(a.exhausted||a.stamina/a.maxStamina<.13),injured=live&&a.hp/a.max<.24;
 const travel=s.stepBlend,stepPhase=s.phase,lean=travel*.055;if(bodyOnly){let crouch=(travel*.025+(move?.heavy?.043:0)*contact+low*.045+dodge*.045+(exhausted?.022:0)+(live&&a.stagger>0?.065*smooth(a.stagger/Math.max(.1,a.staggerMax||.5)):0));crouch-=s.p.bob*travel*(.5+.5*Math.cos(stepPhase*Math.PI*4));s.crouch+=(crouch-s.crouch)*damp77(15,dt);m.body.position.y=-s.crouch;
 let rx=lean*s.dz+(exhausted?.08:0)+(injured?.035:0),rz=-s.dx*lean-s.turn*.012;
 if(dodge){const co=Math.cos(m.root.rotation.y),si=Math.sin(m.root.rotation.y),vx=a.dvx||0,vy=a.dvy||0,mag=Math.hypot(vx,vy)||1;rx+=.14*dodge*(vx*si+vy*co)/mag;rz-=.20*dodge*(vx*co-vy*si)/mag;}
 if(move)rx+=contact*(move.groundSmash?.12:move.heavy?.07:.028);
 s.rx+=(rx-s.rx)*damp77(15,dt);s.rz+=(rz-s.rz)*damp77(15,dt);m.body.rotation.x=s.rx;m.body.rotation.z=s.rz;return;}
 m.root.updateMatrixWorld(true);
 for(const leg of s.legs){const q=(stepPhase+(leg.sign===1?.5:0))%1,stance=q<.62;let along=stance?.5-q/.62:-.5+smooth((q-.62)/.38);let lift=stance?0:Math.sin(Math.PI*(q-.62)/.38);let stride=Math.min(s.p.stride,leg.len*.42)*travel;let foot=leg.rest.clone();foot.x+=leg.sign*s.p.stance;foot.z+=leg.sign*.035;foot.x+=along*stride*s.dx;foot.z+=along*stride*s.dz;foot.y+=lift*Math.min(.10,leg.len*.18)*travel*(injured&&leg.sign===1?.55:1);
 if(move&&!move.spin){const attackStep=(leg.sign===-1?1:-.4)*Math.min(.10,leg.len*.17)*contact;foot.z+=attackStep;}if(dodge)foot.x+=leg.sign*.035*dodge;
 const world=m.root.localToWorld(foot.clone());
 // Plant stance feet in world space within their reach envelope; release smoothly as the foot lifts.
 if(travel>.45&&!dodge&&!move&&stance&&Math.abs(s.turn)<1.7){if(!leg.wasStance||!leg.anchor)leg.anchor=world.clone();const diff=leg.anchor.clone().sub(world);diff.y=0;diff.clampLength(0,leg.len*.17);world.addScaledVector(diff,smooth((travel-.45)/.55));foot.copy(m.root.worldToLocal(world.clone()));}else leg.anchor=null;
 leg.wasStance=stance;foot.y+=groundY(world.x,world.z)-m.root.position.y;
 // Preserve rig-specific foot twist; use root-local knee pole in front of each knee.
 const pole=V(leg.rest.x+leg.sign*.035,leg.upperRest.y*.65,leg.rest.z+.48);armIK(m,leg.upper,leg.lower,leg.foot,foot,pole,1);const target=m.root.getWorldQuaternion(new THREE.Quaternion()).multiply(leg.rotation);leg.foot.quaternion.copy(leg.foot.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(target));leg.foot.updateWorldMatrix(true,true);
 }
}
// Distinct anticipation and follow-through variants; contact phase stays exactly at p=1.
let sampleMotion77=null;
const sampleBase77=samplePose;
samplePose=function(rows,p){const out=sampleBase77(rows,motionClamp77(p,0,2)),s=sampleMotion77;if(!s)return out;const k=Math.sin(Math.PI*motionClamp77(p,0,1))*.7+Math.sin(Math.PI*motionClamp77(p-1,0,1))*.8;const v=s.variant*k;out[0]+=.045*v;out[1]+=.04*v;out[2]-=.025*v;out[3]+=.10*v;out[4]+=.06*v;out[6]+=.08*v;out[8]+=.045*v;return out;};
function expressivePose77(m,a,dt){const s=m.motion77;if(!s||!a||battleIntro||!running)return;let active=a.attack>0&&a.move,guard=a.guard>0,hit=a.hit>0,exhausted=a.exhausted||a.stamina/a.maxStamina<.13,injured=a.hp/a.max<.24;let breath=Math.sin(s.time*(exhausted?6.5:2.1)+(m.w.id||0));const spine=(isHaze(m.w)||isBud(m.w))?null:m.spine;
 if(!active&&!guard){const idle=1-s.stepBlend;spine?.rotateX((exhausted?.10+.027*breath:injured?.045:.012*breath)*idle);m.head?.rotateY(.08*Math.sin(s.time*.64+(m.w.id||0))*idle);m.head?.rotateZ((injured?.035:0)*idle);if(a.stagger>0)spine?.rotateX(-.09*Math.sin(Math.PI*motionClamp77(a.stagger/Math.max(.01,a.staggerMax||.5),0,1)));}
 if(hit&&!active){const k=Math.sin(Math.PI*motionClamp77(1-a.hit/Math.max(.01,a.hitMax),0,1));if(a.hitClip==='hit_to_stomach'){spine?.rotateX(.10*k);m.head?.rotateX(.04*k);}else if(a.hitClip==='hit_to_head'){spine?.rotateX(-.065*k);m.head?.rotateX(-.10*k);}else{spine?.rotateZ(.11*k*(a.reactionId%2?1:-1));m.head?.rotateZ(.055*k);}}
 if(a.dodge>0){const k=Math.sin(Math.PI*motionClamp77(1-a.dodge/Math.max(.01,a.dodgeMax),0,1)),side=Math.sign(s.dx||a.dvx||1);m.head?.rotateZ(-side*.085*k);}
 if(a.visualMiss77>0){const k=Math.sin(Math.PI*motionClamp77(a.visualMiss77/.22,0,1));spine?.rotateZ((a.visualSide77||1)*.12*k);m.head?.rotateX(-.055*k);}
 if(a.visualClash77>0&&m.hand&&!isBud(m.w)&&!isMage(m.w)&&!isHaze(m.w)){const k=Math.sin(Math.PI*motionClamp77(a.visualClash77/.20,0,1));m.hand.rotateX(-.12*k);}
 if(finishDelay>0&&a.hp>0&&fighters.filter(f=>f.hp>0).length===1){const t=1-finishDelay/.85,k=smooth(t/.65);spine?.rotateX(-.06*k);m.head?.rotateX(-.09*k);switch(s.p.celebrate){case 'blade':m.head?.rotateY(.17*k);m.arm?.rotateY(.17*k);break;case 'spell':m.head?.rotateY(.28*Math.sin(k*Math.PI));break;case 'spear':m.head?.rotateX(-.12*k);m.off?.rotateY(.12*k);break;case 'axe':m.head?.rotateZ(.12*k);m.arm?.rotateY(-.18*k);break;case 'fists':m.head?.rotateY(.22*Math.sin(k*Math.PI));break;case 'whip':m.head?.rotateZ(.16*k);break;case 'dagger':m.head?.rotateY(-.24*k);m.hand?.rotateZ(.15*k);break;case 'hammer':m.head?.rotateX(-.16*k);m.arm?.rotateY(.16*k);break;}}
}
function blendMotion77(m,a,dt){const s=m.motion77;if(!s)return;const state=a?.hp<=0?'fall':a?.attack>0?'attack':a?.guard>0?'guard':a?.dodge>0?'dodge':m.mode;const rate=a?.move?.pitch&&a.attack>0?95:state==='attack'?65:state==='guard'||state==='dodge'?36:state==='fall'?20:23;const alpha=damp77(rate,dt);
 // Smooth upper-body pose transitions while preserving the calibrated weapon/socket orientation.
 // Whip is generated in world/root space by its own solver, so do not blend its hand chain after that solver.
 const bones=[m.spine,m.head,m.arm,m.forearm,m.hand,m.leftArm,m.leftForearm,m.off].filter(Boolean);for(const b of bones){if((isHaze(m.w)||isBud(m.w))&&b!==m.head)continue;const q=b.quaternion;if(![q.x,q.y,q.z,q.w].every(Number.isFinite)){q.identity();s.pose.delete(b);continue;}const prev=s.pose.get(b);if(prev)q.copy(prev.clone().slerp(q,alpha).normalize());s.pose.set(b,q.clone());}s.state=state;
 m.root.updateMatrixWorld(true);
}
function animatePose77(m,a,dt){const s=m.motion77;if(!s){combatPose(m,a,dt);return;}if(a&&!battleIntro)footwork77(m,a,dt,true);sampleMotion77=s;try{combatPose(m,a,dt);}finally{sampleMotion77=null;}if(a&&!battleIntro){expressivePose77(m,a,dt);blendMotion77(m,a,dt);footwork77(m,a,dt,false);} }

let lastFrame=performance.now();let point=new THREE.Vector3();function frame(now){requestAnimationFrame(frame);let dt=Math.max(0,Math.min(.05,(now-lastFrame)/1000));lastFrame=now;if($('game').hidden||screen!=='arena'){keys.clear();dragging=false;let w=!$('game').hidden&&screen==='upgrade'?humans()[upgradeCursor]:null;if(w&&!previewFailed){try{showPreview(w,dt);}catch(e){console.error('Character preview failed',e);returnArenaCanvas();$('previewFallback').hidden=false;$('previewHint').hidden=true;$('previewStatus').textContent='3D preview unavailable. Equipment purchases are still saved.';for(const id of previewControlIds)$(id).disabled=true;previewFailed=true;}}else returnArenaCanvas();return;}returnArenaCanvas();arena76Frame(dt);if(models.length!==W.length||currentFighters!==fighters||models.some((m,i)=>m.w!==W[i]))rebuild();for(let i=0;i<models.length;i++){let m=models[i],a=fighters[i],w=m.w;equipment(m,a);if(m.poseBase)for(const [bone,q] of m.poseBase)bone.quaternion.copy(q);let x=a?a.x:480+420*Math.cos(i*Math.PI*2/W.length),y=a?a.y:275+215*Math.sin(i*Math.PI*2/W.length),px=(x-480)/48,pz=(y-275)/48;let moving=m.prevX!==null&&Math.hypot(px-m.prevX,pz-m.prevY)>.001;let alive=!a||a.hp>0;m.root.position.set(px,groundY(px,pz),pz);walkPrint(m,a,px,pz);if(a&&alive&&running&&Number.isFinite(a.heading)){motionHeading77(m,a,dt);}else if(!a)m.root.rotation.y=Math.atan2(-px,-pz);prepMotion77(m,a,dt,px,pz);
if(!alive){mode(m,'hit_to_head');const ms=m.motion77;if(ms){ms.fall=Math.min(1,ms.fall+dt/.48);const f=smooth(ms.fall);m.body.rotation.x=-.10*f;m.body.rotation.z=(w.id%2?1:-1)*Math.PI*.5*f;m.body.position.y=.18*f;}else{m.body.rotation.z=THREE.MathUtils.lerp(m.body.rotation.z,Math.PI/2,dt*5);m.body.position.y=.18;}m.ring.visible=false;}else{m.body.rotation.x=0;m.body.rotation.z=0;m.body.position.y=0;m.ring.visible=true;let speed=a?Math.hypot(a.vx||0,a.vy||0):0;if(running&&a?.guardBreak>0&&a.knockTime>0){mode(m,'run');}else if(running&&(isMage(w)||isTank(w))&&a?.attack>0&&a.move?.pitch&&m.actions.pitch){mode(m,'pitch');let e=a.attackMax-a.attack,c=a.move.castWind||a.move.wind;let t=e<=c?.18+1.61*e/c:1.79+.55*Math.min(1,(e-c)/(a.move.wind-c+a.move.recover));m.activeAction.paused=true;m.activeAction.time=t;}else if(running&&(isMage(w)||isTank(w)||isAxe(w)||isHaze(w)||isPurple(w))&&a?.hit>0&&!a.attack&&!a.guard&&m.actions[a.hitClip]){mode(m,a.hitClip);m.activeAction.paused=true;m.activeAction.time=Math.min(m.activeAction.getClip().duration*.48,.12+(.46*(1-a.hit/a.hitMax)));}else if(running&&speed>19&&!(a.attack>0)&&!(a.guard>0)&&!(a.dodge>0))mode(m,'run');else mode(m,'idle');if(m.mode==='run'&&m.activeAction)m.activeAction.setEffectiveTimeScale(a?.guardBreak>0&&a.knockTime>0?-1.1:THREE.MathUtils.clamp(speed/72,.55,1.35));}
m.mixer.update(dt);m.poseBase=Array.from(m.rig.values(),v=>[v.bone,v.bone.quaternion.clone()]);if(alive){if(isTank(w)&&running&&a?.attack>0&&a.move?.spin){let e=a.attackMax-a.attack,start=a.move.wind*.10,duration=a.move.wind*.90+a.move.recover*.20;let turn=THREE.MathUtils.clamp((e-start)/duration,0,1);m.root.rotation.y=a.heading+Math.PI*2*turn;}if(!introPose(m,a,now,dt))animatePose77(m,a,dt);if(isTank(w)&&m.sword)m.sword.visible=!(a?.spearAway>0);}else if(isMage(w)){if(m.shield)m.shield.visible=false;if(m.sword)m.sword.visible=false;}else if(m.shield)fitShield(m);
m.prevX=px;m.prevY=pz;let hp=a?a.hp/a.max:1;m.inner.parentElement.style.display=lRules.bars?'block':'none';m.hpText.style.display=lRules.bars?'block':'none';m.inner.style.width=(100*hp)+'%';m.inner.style.background=hp>.55?'#72e08b':hp>.25?'#f4c54e':'#ff5757';let stamina=a?a.stamina/a.maxStamina:1;m.energyBar.style.display=m.energyText.style.display=lRules.bars?'block':'none';m.energyFill.style.width=(100*stamina)+'%';m.energyFill.style.background=stamina<.2?'#ffb34d':'#51cfff';m.energyText.textContent=a?'STA '+Math.ceil(a.stamina)+' / '+a.maxStamina:'STA '+staminaMax(w);m.hpText.textContent=a?Math.ceil(a.hp)+' / '+Math.ceil(a.max)+(a.poisonTime>0?' · POISON':'')+(a.confused>0?' · CONFUSED':'')+(a.burnTime>0?' · BURNING':'')+(a.slowTime>0?' · FROST':''):'Ready';m.label.style.display=alive?'block':'none';}
const pov=models[selected];const focus=fighters[selected];$('focusEnergy').hidden=!!battleIntro||!(running&&firstPerson&&focus&&lRules.bars);if(focus){$('focusEnergyText').textContent='STAMINA '+Math.ceil(focus.stamina)+' / '+focus.maxStamina;$('focusEnergyFill').style.width=100*focus.stamina/focus.maxStamina+'%';}$('moveBadge').textContent=running&&focus?(focus.guardBreak>0?'GUARD BROKEN':focus.exhausted&&!focus.attack&&!focus.guard?'Recovering stamina':focus.guard>0?focus.guardType:focus.attack>0?focus.attackType:focus.hit>0?"Hit reaction":""):"";if(previousSelected!==selected){centre();previousSelected=selected;}if(keys.has('ArrowLeft'))turn(dt*1.9);if(keys.has('ArrowRight'))turn(-dt*1.9);if(keys.has('ArrowUp'))pitch=Math.min(.7,pitch+dt);if(keys.has('ArrowDown'))pitch=Math.max(-.7,pitch-dt);
for(const [i,m] of models.entries())m.body.visible=!(firstPerson&&m===pov)&&!(fighters[i]?.vanish85>0&&!fighters[i]?.move?.rareBurrow85);if(firstPerson&&pov){pov.root.updateMatrixWorld(true);if(pov.head){pov.head.getWorldPosition(eye);eye.y+=.09;}else eye.copy(pov.root.position).add(new THREE.Vector3(0,1.3,0));const heading=pov.root.rotation.y;forward.set(Math.sin(heading),0,Math.cos(heading));eye.addScaledVector(forward,.09);camera.position.copy(eye);look.set(Math.sin(heading+yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(heading+yaw)*Math.cos(pitch));camera.lookAt(eye.clone().add(look));camera.fov=78;}else if(freeRoam){let z=(keys.has('w')||keys.has('ArrowUp')?1:0)-(keys.has('s')||keys.has('ArrowDown')?1:0),x=(keys.has('d')||keys.has('ArrowRight')?1:0)-(keys.has('a')||keys.has('ArrowLeft')?1:0);x+=flight.x;z+=flight.z*Math.cos(freePitch);freePos.y+=flight.z*Math.sin(freePitch)*dt*7;freePos.x+=(x*Math.cos(freeYaw)+z*Math.sin(freeYaw))*dt*7;freePos.z+=(x*Math.sin(freeYaw)-z*Math.cos(freeYaw))*dt*7;freePos.y+=((keys.has('e')?1:0)-(keys.has('q')?1:0))*dt*6;freePos.x=THREE.MathUtils.clamp(freePos.x,-24,24);freePos.z=THREE.MathUtils.clamp(freePos.z,-24,24);freePos.y=THREE.MathUtils.clamp(freePos.y,1,32);camera.position.copy(freePos);camera.lookAt(freePos.clone().add(new THREE.Vector3(Math.sin(freeYaw)*Math.cos(freePitch),Math.sin(freePitch),-Math.cos(freeYaw)*Math.cos(freePitch))));camera.fov=freeFov;}else if(controlledId!==null&&models[controlledId]&&fighters[controlledId]?.hp>0){const m=models[controlledId];camera.position.copy(m.root.position).add(V(0,8.8,9.8));camera.lookAt(m.root.position.clone().add(V(0,.4,-.65)));camera.fov=49;}else{camera.position.copy(baseCamera).multiplyScalar(Math.max(1,1.42/Math.max(.45,camera.aspect)));camera.lookAt(0,.8,0);camera.fov=43;}camera.updateProjectionMatrix();camera.updateMatrixWorld(true);introCamera(now);updateSpatialListener();
for(let i=0;i<models.length;i++){let m=models[i],a=fighters[i];m.root.updateMatrixWorld(true);if(m.head){m.head.getWorldPosition(point);point.y+=.42;}else point.copy(m.root.position).add(new THREE.Vector3(0,isBeast(m.w)?(RARE85[m.w.beast]?((['crocodile','scorpion','panther','cerberus'].includes(m.w.beast)?1.05:1.95)*BEAST_TYPES[m.w.beast].scale+.35):m.w.beast==='elephant'?2.35:m.w.beast==='bull'?1.85:1.65):1.95,0));point.project(camera);m.label.style.display=!battleIntro&&(!a||a.hp>0)&&!(firstPerson&&m===pov)&&Math.abs(point.x)<1&&Math.abs(point.y)<1&&point.z>-1&&point.z<1?'block':'none';m.label.style.left=((point.x*.5+.5)*100)+'%';m.label.style.top=((-point.y*.5+.5)*100)+'%';}updateFistFX(dt,pov);updatePoisonFX(dt);magicFX(dt);updateHammerFX(dt,pov);updateBlinkSmoke(dt);updateTornadoFX(dt,pov);updateSpears();updateGreenFX(dt);updateFootprints(dt);for(let i=0;i<movingGates.length;i++){const used=lRules.mode==='beast'&&fighters.some(a=>a.w.beast&&a.w.gate===i),opening=used&&battleIntro&&now>=battleIntro.showcaseUntil;movingGates[i].position.y=THREE.MathUtils.lerp(movingGates[i].position.y,opening?2.7:0,Math.min(1,dt*5));}updateCrowd(dt);updateTorches(now/1000);renderer.render(scene,camera)}
// Legacy draw remains callable by the battle loop but does not paint the hidden canvas.
draw=()=>{};msg.textContent='3D MODELS LOADED • V44 • Quick host & career saves';window.modelReady=true;setView(1);refreshDynamicPortraits();if(W.length)render();requestAnimationFrame(frame);
}catch(e){window.modelLoadFailed=true;console.error(e);msg.textContent='3D model failed to load: '+e.message;msg.style.color='#ff9a82';}


/* ===== V47 UI enhancer ===== */
(function(){
  const cardData=[
    {name:'Papa Herb',desc:'A balanced gladiator with a sword and shield, built for dependable arena combat.',bars:[82,72,64,70]},
    {name:'Shroomette',desc:'A magic fighter who uses fire spells, barriers and ranged attacks to pressure enemies.',bars:[55,84,66,60]},
    {name:'Ganjalf',desc:'A slow spear tank with a long shield, knockback tools and strong defensive control.',bars:[90,68,44,85]},
    {name:'GreenBeard',desc:'A storm warrior wielding a huge axe with heavy chops and lightning attacks.',bars:[80,86,58,62]},
    {name:'Budette',desc:'A fast close-range brawler who punches rapidly and teleports around the arena.',bars:[60,78,92,42]},
    {name:'Lady Haze',desc:'A whip specialist with pull combos, shock hits and a compact off-hand shield.',bars:[70,74,72,58]},
    {name:'Purple Haze',desc:'A long-range assassin who throws poison stars and finishes enemies with a glowing dagger.',bars:[58,80,88,40]},
    {name:'AlfredoHemp',desc:'A bulky hammer fighter with huge damage, crowd control and disruptive status effects.',bars:[95,92,38,66]}
  ];
  function $(id){return document.getElementById(id)}
  function enhanceHome(){
    const hero=document.querySelector('.frontHero');
    if(hero && !hero.querySelector('.v47-mainFigure') && typeof portraitByIndex==='function'){
      const img=document.createElement('img');
      img.className='v47-mainFigure';
      img.alt='Papa Herb';
      img.src=portraitByIndex(0);
      hero.appendChild(img);
    }
    const h1=$('frontHome')?.querySelector('h1');
    if(h1) h1.innerHTML='PapaHerb<span class="small">GLADIATORS</span>';
    const footer=document.querySelector('.frontFooter');
    if(footer && !$('footerSavesBtn')){
      const btn=document.createElement('button');
      btn.id='footerSavesBtn';
      btn.textContent='Career Saves';
      btn.onclick=()=>frontPage('saves');
      footer.prepend(btn);
    }
    const menuSaves=$('menuSaves'); if(menuSaves) menuSaves.hidden=true;
    const footerSpans=footer?.querySelectorAll('span');
    if(footerSpans?.[0]) footerSpans[0].textContent='V47 • MENU UI REDESIGN';
    if(footerSpans?.[1]) footerSpans[1].textContent='ONLINE MULTIPLAYER IN DEVELOPMENT';
  }
  function enhanceHostModes(){
    const hostModes=$('hostModes');
    if(!hostModes) return;
    const modes=hostModes.querySelectorAll('[data-host-mode]');
    const modeContent={
      ai:['⚔','Battle AI','Fight AI gladiators and earn reduced progression rewards.'],
      online:['◎','Battle Online Players','Future multiplayer mode with full rewards and saved progression.'],
      beast:['🐾','Battle A Beast','Survival mode with constant rounds against increasingly strong animals.']
    };
    modes.forEach(btn=>{
      const d=modeContent[btn.dataset.hostMode];
      if(!d) return;
      btn.innerHTML=`<span class="modeGlyph">${d[0]}</span><strong>${d[1]}</strong><small>${d[2]}</small>`;
    });
  }
  function setupJoin(){
    const page=$('frontJoin'); if(!page || $('v47JoinWrap')) return;
    const wrap=document.createElement('div');
    wrap.id='v47JoinWrap';
    wrap.innerHTML=`
      <div class="v47-joinBox">
        <h3>Enter Game Code</h3>
        <div class="v47-codeSlots" id="v47CodeSlots">${'<span></span>'.repeat(6)}</div>
        <div class="v47-joinActions">
          <button type="button" class="v47-btn-red" id="v47CodeBack">⌫ Clear</button>
          <button type="button" class="v47-joinAction" id="v47JoinNow">Join</button>
        </div>
      </div>
      <div class="v47-keypad" id="v47Keypad"></div>`;
    page.insertBefore(wrap, page.querySelector('.onlineNotice'));
    const keypad=$('v47Keypad');
    ['1','2','3','4','5','6','7','8','9','⌫','0','C'].forEach(v=>{
      const b=document.createElement('button');
      b.type='button'; b.textContent=v;
      keypad.appendChild(b);
    });
    let code='';
    function renderCode(){
      [...$('v47CodeSlots').children].forEach((el,i)=>{el.textContent=code[i]||'';});
    }
    keypad.onclick=e=>{
      if(e.target.tagName!=='BUTTON') return;
      const v=e.target.textContent;
      if(v==='⌫') code=code.slice(0,-1);
      else if(v==='C') code='';
      else if(code.length<6) code += v;
      renderCode();
    };
    $('v47CodeBack').onclick=()=>{code='';renderCode();};
    $('v47JoinNow').onclick=()=>alert('Online multiplayer is not available yet. This screen is a UI preview only.');
  }
  function setupSettings(){
    const page=$('frontSettings'); if(!page || page.querySelector('.v47-settingsWrap')) return;
    const prefRows=page.querySelector('.prefRows'); if(!prefRows) return;
    const wrap=document.createElement('div');
    wrap.className='v47-settingsWrap';
    wrap.innerHTML=`<div class="v47-settingsNav">
      <button type="button" class="active">⚔ Gameplay</button>
      <button type="button">🔊 Audio</button>
      <button type="button">🖥 Graphics</button>
      <button type="button">🎮 Controls</button>
      <button type="button">⚙ Misc</button>
    </div><div class="v47-settingsPane"><h3>Gameplay Settings</h3></div>`;
    page.insertBefore(wrap, prefRows);
    wrap.querySelector('.v47-settingsPane').appendChild(prefRows);
    wrap.querySelectorAll('.v47-settingsNav button').forEach(btn=>btn.onclick=()=>{
      wrap.querySelectorAll('.v47-settingsNav button').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      wrap.querySelector('.v47-settingsPane h3').textContent=btn.textContent.replace(/^\S+\s*/,'')+' Settings';
    });
  }
  function ensureSelectionTitle(){
    const holder=document.querySelector('.quickHostHead > div');
    if(holder && !holder.querySelector('.v47-title')){
      holder.insertAdjacentHTML('beforeend','<div class="v47-title">Character Selection</div>');
    }
  }
  function ensureShowcase(){
    const center=document.querySelector('#hostSelection .lcenter');
    if(!center || $('v47Showcase')) return;
    const box=document.createElement('section');
    box.id='v47Showcase';
    box.innerHTML=`<img id="v47ShowImg" alt="Selected gladiator"><div><h3 id="v47ShowName">Papa Herb</h3><p id="v47ShowDesc">Choose a gladiator to see a preview.</p><div class="v47-bars" id="v47Bars"></div></div>`;
    center.insertBefore(box, center.children[1] || null);
    const labels=['Health','Attack','Speed','Special'];
    $('v47Bars').innerHTML=labels.map((label,i)=>`<div class="v47-barRow"><b>${label}</b><span><i id="v47Bar${i}" style="width:60%"></i></span></div>`).join('');
  }
  function updateShowcase(){
    ensureShowcase();
    let idx=0;
    try{
      if(typeof quickPicker!=='undefined' && typeof picks!=='undefined' && picks[quickPicker]!==undefined) idx=picks[quickPicker];
      else if(typeof quickPicker!=='undefined') idx=0;
    }catch(e){}
    const d=cardData[idx]||cardData[0];
    if($('v47ShowImg') && typeof portraitByIndex==='function') $('v47ShowImg').src=portraitByIndex(idx);
    if($('v47ShowName')) $('v47ShowName').textContent=d.name;
    if($('v47ShowDesc')) $('v47ShowDesc').textContent=d.desc;
    d.bars.forEach((v,i)=>{ const bar=$('v47Bar'+i); if(bar) bar.style.width=v+'%'; });
  }
  function patchRenders(){
    if(typeof quickRender==='function' && !quickRender.__v47patched){
      const old=quickRender;
      quickRender=function(...args){ const r=old.apply(this,args); ensureSelectionTitle(); ensureShowcase(); updateShowcase(); return r; };
      quickRender.__v47patched=true;
      draftRender=quickRender;
    }
    if(typeof openHostSelection==='function' && !openHostSelection.__v47patched){
      const oldOpen=openHostSelection;
      openHostSelection=function(...args){ const r=oldOpen.apply(this,args); ensureSelectionTitle(); ensureShowcase(); updateShowcase(); return r; };
      openHostSelection.__v47patched=true;
    }
  }
  window.addEventListener('load',()=>{
    // Main menu is composed of independently extracted V48 artwork; no legacy home modifications.
    // Host artwork uses original independent buttons.
    setupJoin();
    setupSettings();
    // V53 owns character selection.
  });
})();


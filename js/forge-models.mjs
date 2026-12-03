import * as T from 'three';

// Each character's inventory illustration and battle equipment share one texture atlas.
// Build a rounded solid around the painted outline. The grip is the local origin.
const atlases=new Map();
const sizes=[
 [.61,.37,.49],[.67,.38,.43],[.90,.78,.57],[.70,.49,.47],
 [.24,.24,.29],[.48,.29,.40],[.40,.25,.31],[.76,.39,.54]
];
const thickness=[
 [.021,.040,.029],[.044,.054,.027],[.023,.018,.034],[.040,.040,.039],
 [.052,.053,.032],[.037,.052,.025],[.017,.013,.020],[.077,.043,.046]
];
function atlas(ci){
 if(atlases.has(ci))return atlases.get(ci);
 const promise=new T.TextureLoader().loadAsync('assets/forge/collection-'+ci+'.webp').then(texture=>{
  if(matchMedia('(pointer:coarse)').matches&&texture.image.width>600){
   const compact=document.createElement('canvas');compact.width=600;compact.height=720;
   compact.getContext('2d').drawImage(texture.image,0,0,600,720);texture.image=compact;texture.needsUpdate=true;
  }
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  const canvas=document.createElement('canvas');canvas.width=canvas.height=32;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  return {texture,ctx};
 });
 atlases.set(ci,promise);promise.catch(()=>atlases.delete(ci));return promise;
}
function sculpt(ci,tier,kind,{texture,ctx}){
 const type=['melee','ranged','shield'].indexOf(kind),col=tier%5,row=2*type+Math.floor(tier/5);
 const n=32,cell=texture.image.width/5;
 ctx.clearRect(0,0,n,n);ctx.drawImage(texture.image,cell*col,cell*row,cell,cell,0,0,n,n);
 const rgba=ctx.getImageData(0,0,n,n).data,field=new Float32Array(n*n);
 const at=(x,y)=>x<0||y<0||x>=n||y>=n?0:field[y*n+x];
 for(let i=0;i<field.length;i++)field[i]=rgba[i*4+3]>34?50:0;
 for(let i=0;i<field.length;i++){const x=i%n,y=Math.floor(i/n);field[i]=Math.min(field[i],1+at(x-1,y),1+at(x,y-1));}
 for(let i=field.length-1;i>=0;i--){const x=i%n,y=Math.floor(i/n);field[i]=Math.min(field[i],1+at(x+1,y),1+at(x,y+1));}
 // The source is painted in three-quarter view. Use the lower end of its
 // actual silhouette for a grip, and centre a shield across the off hand.
 const size=sizes[ci][type],depth=thickness[ci][type];
 let cx=.5,cy=.50,angle=0;
 if(type!==2){
  let total=0,sx=0,sy=0;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(at(x,y)>0){const bias=Math.max(0,y/n-.65)**2*(1.3-x/n);total+=bias;sx+=(x+.5)*bias;sy+=(y+.5)*bias;}
  if(total){cx=sx/total/n;cy=sy/total/n;}
  const dx=.5-cx,dy=cy-.5;angle=Math.atan2(dx,Math.max(.125,dy));
  if(type===0&&ci===4){cx=.5;cy=.73;angle=0;}
  if(type===1&&ci===6){cx=.5;cy=.60;angle=0;}
 }
 const pos=[],uv=[],idx=[];
 function vertex(x,y,z){
  const u=x/n,v=y/n,px=(u-cx)*size,py=(cy-v)*size;
  pos.push(px*Math.cos(angle)-py*Math.sin(angle),px*Math.sin(angle)+py*Math.cos(angle),z);
  uv.push((col+u)/5,1-(row+v)/6);return pos.length/3-1;
 }
 for(let y=0;y<=n;y++)for(let x=0;x<=n;x++){
  const dist=(at(x,y)+at(x-1,y)+at(x,y-1)+at(x-1,y-1))/4;
  const z=depth*(.14+.86*Math.sqrt(Math.min(1,dist/4)));
  vertex(x,y,z);vertex(x,y,-z);
 }
 const node=(x,y)=>2*(y*(n+1)+x);
 function wall(a,b){idx.push(a,b,b+1,a,b+1,a+1);}
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(at(x,y)>0){
  const a=node(x,y),b=node(x+1,y),c=node(x+1,y+1),d=node(x,y+1);
  idx.push(a,d,c,a,c,b,a+1,b+1,c+1,a+1,c+1,d+1);
  if(!at(x,y-1))wall(a,b);if(!at(x+1,y))wall(b,c);if(!at(x,y+1))wall(c,d);if(!at(x-1,y))wall(d,a);
 }
 const geo=new T.BufferGeometry();geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
 const material=new T.MeshStandardMaterial({map:texture,alphaTest:.20,metalness:.12,roughness:.63,side:T.DoubleSide});
 const mesh=new T.Mesh(geo,material);mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData.ownedGear=mesh.userData.ownedMaterial=true;return mesh;
}
export function forgeModel(ci,tier,kind){
 const root=new T.Group();root.userData.forgeReady=atlas(ci).then(source=>{
  if(!root.userData.released)root.add(sculpt(ci,tier,kind,source));
 }).catch(()=>{});return root;
}
export function releaseForge(group){
 if(!group)return;group.userData.released=true;
 group.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});group.removeFromParent();
}

import * as T from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export function initStage(canvas,hero,title,still){
  const r=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
  r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.15;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.05,80);
  const pm=new T.PMREMGenerator(r);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.32;

  const mat=(c,m,g,x={})=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:g,...x});
  const body=mat(0x1b2224,.55,.42),dark=mat(0x0a0e0f,.4,.55),metal=mat(0x9aa7a8,1,.28),rubber=mat(0x101415,0,.85),brass=mat(0xffa54a,.9,.3);
  const rig=new T.Group();scene.add(rig);
  const add=(g,m,x=0,y=0,z=0,p=rig)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
  const box=(w,h,d,m,x,y,z,rad=.05)=>add(new RoundedBoxGeometry(w,h,d,3,Math.min(rad,w/2.1,h/2.1,d/2.1)),m,x,y,z);
  const rod=(rad,len,m,x,y,z,ax='z')=>{const o=add(new T.CylinderGeometry(rad,rad,len,28),m,x,y,z);if(ax=='z')o.rotation.x=Math.PI/2;if(ax=='x')o.rotation.z=Math.PI/2;return o};

  /* body: lens looks along +z */
  box(1.5,1.55,2.3,body,0,0,-1.2,.09);
  box(1.56,.1,2.1,dark,0,.52,-1.2,.03);
  box(1.2,1.25,.55,dark,0,-.02,-2.6,.07);
  box(.04,.62,1.05,dark,.77,-.12,-1.1,.02);
  for(let i=0;i<7;i++)box(.05,.03,.8,metal,-.76,-.42+i*.11,-1.35,.01);
  for(let i=0;i<4;i++)rod(.065,.06,i?metal:brass,.8,.3,-1.95+i*.28,'x');
  /* top handle */
  box(.24,.42,.2,body,0,.95,-.5);box(.24,.42,.2,body,0,.95,-1.9);box(.32,.22,1.9,rubber,0,1.22,-1.2,.1);
  /* viewfinder */
  rod(.05,.9,metal,.7,1.02,-.35,'x');box(.42,.42,.8,body,1.2,1.02,-.55,.08);rod(.2,.4,rubber,1.2,1.02,-1.1);
  /* side monitor */
  const mon=box(1.05,.68,.08,dark,-1.15,1.25,-.35,.04);mon.rotation.y=-.2;
  /* tally light */
  add(new T.SphereGeometry(.05,16,12),new T.MeshBasicMaterial({color:0xff3b2e}),.56,.62,-.02);
  /* rails */
  rod(.055,3.1,metal,-.36,-.95,.2);rod(.055,3.1,metal,.36,-.95,.2);box(1,.16,.3,dark,0,-.87,-.9);
  /* lens */
  const tube=(R,ri,len,m,z)=>{const s=new T.Shape();s.absarc(0,0,R,0,Math.PI*2,false);const h=new T.Path();h.absarc(0,0,ri,0,Math.PI*2,true);s.holes.push(h);return add(new T.ExtrudeGeometry(s,{depth:len,bevelEnabled:true,bevelSize:.018,bevelThickness:.018,bevelSegments:2,curveSegments:72}),m,0,0,z)};
  tube(.6,.5,.25,metal,-.03);tube(.68,.52,.5,body,.24);tube(.74,.55,.34,dark,.78);tube(.71,.56,.06,brass,1.16);tube(.8,.6,.42,body,1.26);
  const teeth=new T.InstancedMesh(new T.BoxGeometry(.028,.05,.24),rubber,90),o=new T.Object3D();
  for(let i=0;i<90;i++){const a=i/90*Math.PI*2;o.position.set(Math.cos(a)*.775,Math.sin(a)*.775,.95);o.rotation.z=a+Math.PI/2;o.updateMatrix();teeth.setMatrixAt(i,o.matrix)}rig.add(teeth);
  /* matte box */
  const mb=new T.Shape();mb.moveTo(-1.12,-.86);mb.lineTo(1.12,-.86);mb.lineTo(1.12,.86);mb.lineTo(-1.12,.86);const mh=new T.Path();mh.absarc(0,0,.76,0,Math.PI*2,true);mb.holes.push(mh);
  add(new T.ExtrudeGeometry(mb,{depth:.12,bevelSize:.02,bevelThickness:.02,curveSegments:64}),dark,0,0,1.72);
  const flag=(w,x,y,rx,ry)=>{const g=new T.Group();g.position.set(x,y,1.86);g.rotation.set(rx,ry,0);rig.add(g);const p=add(new T.BoxGeometry(w[0],w[1],.95),rubber,0,0,.47,g);return p};
  flag([2.24,.035],0,.88,-.42,0);flag([.035,1.72],-1.13,0,0,-.3);flag([.035,1.72],1.13,0,0,.3);

  /* iris: ring with a nine sided hole that opens on scroll */
  const irisM=new T.MeshStandardMaterial({color:0x39484b,metalness:.9,roughness:.36,side:T.DoubleSide});
  const iris=new T.Mesh(new T.BufferGeometry(),irisM);iris.position.z=.95;rig.add(iris);
  const edge=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0x061014}));edge.position.z=.957;rig.add(edge);
  const inside=new T.Mesh(new T.CircleGeometry(.62,64),new T.MeshBasicMaterial({color:0x030d10,toneMapped:false}));inside.position.z=.5;rig.add(inside);
  let lastA=-1;
  function setIris(a){if(Math.abs(a-lastA)<.002)return;lastA=a;const N=9,R=.57,s=new T.Shape(),h=new T.Path(),ln=[];s.absarc(0,0,R,0,Math.PI*2,false);
    const tw=a*2.4,pt=i=>{const t=-i/N*Math.PI*2+tw;return[Math.cos(t)*a,Math.sin(t)*a]};
    for(let i=0;i<N;i++){const p=pt(i),q=pt(i+1);i?h.lineTo(...p):h.moveTo(...p);const dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l,b=p[0]*ux+p[1]*uy,k=-b+Math.sqrt(Math.max(0,b*b-(a*a-R*R)));ln.push(p[0],p[1],0,p[0]+ux*k,p[1]+uy*k,0)}
    h.closePath();s.holes.push(h);iris.geometry.dispose();iris.geometry=new T.ShapeGeometry(s,48);edge.geometry.dispose();edge.geometry=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(ln,3))}
  const glassM=new T.MeshPhysicalMaterial({color:0x6fc3c4,metalness:.1,roughness:.03,transparent:true,opacity:.2,clearcoat:1,envMapIntensity:5,depthWrite:false,iridescence:1,iridescenceIOR:1.6});
  const glass=new T.Mesh(new T.SphereGeometry(1.15,48,24,0,Math.PI*2,0,.55),glassM);glass.rotation.x=Math.PI/2;glass.position.z=.45;rig.add(glass);

  /* tripod */
  rod(.34,.22,body,0,-1.2,-.9,'y');add(new T.SphereGeometry(.3,32,20),metal,0,-1.42,-.9);rod(.22,.5,body,0,-1.75,-.9,'y');
  const seg=(p,q,rad,m)=>{const g=add(new T.CylinderGeometry(rad,rad,p.distanceTo(q),18),m);g.position.copy(p).add(q).multiplyScalar(.5);g.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),q.clone().sub(p).normalize())};
  const aEnd=new T.Vector3(.5,-2.05,-3.3);seg(new T.Vector3(.15,-1.62,-1),aEnd,.045,metal);seg(aEnd.clone().add(new T.Vector3(-.03,.04,.5)),aEnd,.085,rubber);
  for(let i=0;i<3;i++){const a=i/3*Math.PI*2+.5,top=new T.Vector3(Math.cos(a)*.2,-1.75,-.9+Math.sin(a)*.2),bot=new T.Vector3(Math.cos(a)*1.75,-4.6,-.9+Math.sin(a)*1.75);
    const mid=top.clone().lerp(bot,.55);seg(top,mid,.095,dark);seg(mid,bot,.06,metal);add(new T.SphereGeometry(.11,16,12),rubber,bot.x,bot.y,bot.z)}
  const floor=new T.Mesh(new T.CircleGeometry(16,64),new T.MeshStandardMaterial({color:0x0b2a32,roughness:.62,metalness:.25,transparent:true,alphaMap:fade()}));floor.rotation.x=-Math.PI/2;floor.position.y=-4.68;floor.receiveShadow=true;scene.add(floor);
  function fade(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createRadialGradient(128,128,10,128,128,128);g.addColorStop(0,'#fff');g.addColorStop(.45,'#888');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,0,256,256);return new T.CanvasTexture(c)}

  /* light: tungsten key from high right, cool rim */
  const key=new T.SpotLight(0xffa850,520,40,.42,.6,1.7);key.position.set(6.5,9,7);key.target=rig;key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0004;key.shadow.normalBias=.03;scene.add(key);
  const rim=new T.DirectionalLight(0x63d2e6,3.2);rim.position.set(-7,4,-5);scene.add(rim);
  const fill=new T.DirectionalLight(0x4aa0b0,.7);fill.position.set(-5,1,8);scene.add(fill);
  /* visible beam */
  const L=17,bg=new T.CylinderGeometry(.12,4.3,L,64,1,true);bg.translate(0,-L/2,0);
  const beam=new T.Mesh(bg,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{o:{value:.17}},
    vertexShader:'varying vec3 n,v;varying float h;void main(){h=uv.y;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader:'uniform float o;varying vec3 n,v;varying float h;void main(){float e=pow(abs(dot(normalize(n),normalize(v))),2.2);gl_FragColor=vec4(1.,.66,.34,e*o*smoothstep(0.,.75,h));}'}));
  beam.position.copy(key.position);beam.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),new T.Vector3(0,-1.6,0).sub(key.position).normalize());scene.add(beam);
  /* dust */
  const n=420,dp=new Float32Array(n*3);for(let i=0;i<n;i++){dp[i*3]=(Math.random()-.4)*13;dp[i*3+1]=Math.random()*10-4;dp[i*3+2]=(Math.random()-.4)*11}
  const dust=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(dp,3)),new T.PointsMaterial({color:0xffd3a0,size:.028,transparent:true,opacity:.55,depthWrite:false}));scene.add(dust);

  let w=0,h=0,mx=0,my=0,cx=0,cy=0,prog=0,cur=0,on=true;
  const ease=t=>t*t*(3-2*t),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
  const A=new T.Vector3(),B=new T.Vector3(),look=new T.Vector3(),lens=new T.Vector3(),dir=new T.Vector3();
  function size(){w=canvas.clientWidth;h=canvas.clientHeight;r.setPixelRatio(Math.min(devicePixelRatio,w<800?1.6:1.8));r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  const scroll=()=>{const d=hero.offsetHeight-innerHeight*2;prog=d>10?cl(scrollY/d):0};
  function render(t=0){
    const narrow=w<800;
    rig.rotation.y=-.62+cx*.16+(still?0:Math.sin(t*.00025)*.05);rig.rotation.x=cy*.04;rig.updateMatrixWorld(true);
    const p=cl(cur);
    lens.set(0,0,.95).applyMatrix4(rig.matrixWorld);dir.set(0,0,1).transformDirection(rig.matrixWorld);
    /* start: wide shot with the rig on the right. middle: on the lens axis. end: through the iris */
    const start=narrow?new T.Vector3(1.2,1.3,15.5):new T.Vector3(1,1,11.5);
    const sLook=narrow?new T.Vector3(0,-2.1,0):new T.Vector3(-2.35,-.55,0);
    const mid=A.copy(lens).addScaledVector(dir,5.2),end=B.copy(lens).addScaledVector(dir,.1);
    const a=ease(cl(p/.6)),b=cl((p-.45)/.55);
    cam.position.lerpVectors(start,mid,a).lerp(end,ease(b));look.lerpVectors(sLook,lens.clone().addScaledVector(dir,-1),a);cam.lookAt(look);
    setIris(.13+.42*ease(cl((p-.4)/.5)));glassM.opacity=.2*(1-cl((p-.6)/.25));glass.visible=glassM.opacity>.01;
    beam.material.uniforms.o.value=.17*(1-cl(p/.5));dust.material.opacity=.55*(1-cl(p/.7));
    title.style.opacity=1-cl(cur/.22);title.style.visibility=cur>.24?'hidden':'visible';title.style.transform=`translateY(${-cur*160}px)`;
    if(!still)dust.rotation.y=t*.00002;
    r.render(scene,cam);
  }
  function loop(t){if(!on)return;cx+=(mx-cx)*.05;cy+=(my-cy)*.05;cur+=(prog-cur)*.16;render(t);requestAnimationFrame(loop)}
  addEventListener('pointermove',e=>{if(e.pointerType=='mouse'){mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1}},{passive:true});
  addEventListener('scroll',scroll,{passive:true});
  addEventListener('resize',()=>{size();scroll();render(performance.now())});
  size();scroll();cur=prog;render();
  if(still){return}
  if(location.hash==='#frozen'){window.__at=p=>{cur=p;render(0)};return}
  new IntersectionObserver(([e])=>{const was=on;on=e.isIntersecting;if(on&&!was)requestAnimationFrame(loop)}).observe(hero);
  requestAnimationFrame(loop);
}

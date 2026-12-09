/* Geometría de la vajilla, los waffles y la fruta. Las coordenadas se expresan en unidades de la escena. */
(function (root) {
  "use strict";
  const TAU = Math.PI * 2;
  const unit = v => { const n = Math.hypot(...v) || 1; return v.map(x => x / n); };
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  const minus = (a,b) => a.map((v,i) => v-b[i]);
  const tint = (c,s) => c.map(v => Math.min(255, v*s));
  const mix = (a,b,k) => a.map((v,i) => v+(b[i]-v)*k);
  const light = unit([-.55,1,.63]);
  const noise = (x,z) => Math.sin(9.5*x+3*z)*Math.sin(5*z-4*x)*.5 + Math.sin(17*x-8*z)*.27;
  function build() {
    const mesh=[];
    function triangle(a,b,c,colors,normals,gloss=0) {
      const face=unit(cross(minus(b,a),minus(c,a)));
      [a,b,c].forEach((p,i)=>{
        const n=normals ? normals[i] : face;
        const col=colors[i];
        const diffuse=Math.max(0,n.reduce((s,v,j)=>s+v*light[j],0));
        const shine=gloss*Math.pow(Math.max(0,n[0]*-.18+n[1]*.85+n[2]*.49),18);
        const f=.68+.30*diffuse+.035*n[1];
        mesh.push(...p,...col.map(v=>Math.min(1,(v*f+shine)/255)));
      });
    }
    function grid(nu,nv,at,gloss=0) {
      const rows=[];
      for(let j=0;j<=nv;j++){const row=[];for(let i=0;i<=nu;i++)row.push(at(i/nu,j/nv));rows.push(row);}
      for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
        const corners=[rows[j][i],rows[j][i+1],rows[j+1][i+1],rows[j+1][i]];
        for(const ids of [[0,1,2],[0,2,3]]){
          const vs=ids.map(k=>corners[k]);
          triangle(...vs.map(v=>v.p),vs.map(v=>v.c),vs[0].n?vs.map(v=>v.n):null,gloss);
        }
      }
    }
    const plate=[255,248,221], forest=[62,91,69];
    const profile=[[.001,.08],[.4,.08],[.9,.08],[1.28,.08],[1.52,.083],[1.72,.09],[1.96,.105],[2.16,.13],[2.35,.17],[2.48,.212],[2.57,.236],[2.60,.24],[2.63,.245],[2.69,.252],[2.72,.254],[2.75,.247],[2.78,.225],[2.77,.18],[2.72,.13],[2.55,.09],[2.26,.01],[1.6,-.08],[.5,-.08]];
    for(let k=0;k<profile.length-1;k++){
      const [r1,y1]=profile[k], [r2,y2]=profile[k+1];
      grid(112,1,(u,v)=>{
        const a=u*TAU,r=r1+(r2-r1)*v,y=y1+(y2-y1)*v,x=r*Math.cos(a),z=r*Math.sin(a);
        const normal=unit([-(y2-y1)*Math.cos(a),r2-r1,-(y2-y1)*Math.sin(a)]);
        const shade=1-.31*Math.exp(-(Math.pow((x-.16)/1.53,4)+Math.pow((z-.15)/1.45,4)));
        const c=(k===10||k===13)?forest:plate;
        return {p:[x,y,z],n:normal,c:tint(c,shade)};
      },7);
    }
    function waffle(yBase,angle,dx,dz,side,seed){
      const n=6,step=side/n,half=side/2;
      function shape(x,z,h){
        const edge=half-.23;
        const ax=Math.max(0,Math.abs(x)-edge),az=Math.max(0,Math.abs(z)-edge);
        const len=Math.hypot(ax,az);
        if(len>.23){x=Math.sign(x)*(edge+ax*.23/len);z=Math.sign(z)*(edge+az*.23/len);}
        const deform=.015*noise(x+seed,z);
        return [dx+x*Math.cos(angle)-z*Math.sin(angle),yBase+h+deform,dz+x*Math.sin(angle)+z*Math.cos(angle)];
      }
      function quad(points,col,up){
        const p=points.map(q=>shape(...q));
        const cols=points.map(q=>tint(col,.98+.055*noise(q[0]+seed,q[1])));
        [[0,1,2],[0,2,3]].forEach(ids=>{
          let normal=unit(cross(minus(p[ids[1]],p[ids[0]]),minus(p[ids[2]],p[ids[0]])));
          if(up && normal[1]<0)normal=normal.map(v=>-v);
          triangle(...ids.map(i=>p[i]),ids.map(i=>cols[i]),[normal,normal,normal]);
        });
      }
      for(let col=0;col<n;col++)for(let row=0;row<n;row++){
        const x=(col+.5)*step-half,z=(row+.5)*step-half;
        const levels=[[.50,.340],[.42,.355],[.355,.33],[.280,.195],[.215,.177]];
        const rings=levels.map(([s,h])=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*s*step,z+j*s*step,h]));
        const local=.95+.08*Math.sin(col*9+row*2+seed);
        const crust=[[218,153,76],[222,154,75],[236,176,91],[218,150,70],[198,127,59]];
        rings.slice(0,-1).forEach((ring,l)=>{for(let i=0;i<4;i++){const j=(i+1)%4;quad([ring[i],ring[j],rings[l+1][j],rings[l+1][i]],tint(crust[l],local),true);}});
        quad(rings[4],tint(crust[4],local),true);
      }
      for(let edge=0;edge<4;edge++)for(let j=0;j<n*3;j++){
        const at=t=>{const s=(j+t)*step/3-half;return [[s,-half],[half,s],[-s,half],[-half,-s]][edge];};
        const a=at(0),b=at(1);
        const band=[[.34,1],[.315,1.008],[.235,1.013],[.10,1.01],[.046,.98]];
        const shades=[[210,138,61],[216,145,65],[241,183,103],[204,131,64]];
        for(let k=0;k<4;k++){
          const vert=(pt,l)=>[pt[0]*band[l][1],pt[1]*band[l][1],band[l][0]];
          quad([vert(a,k),vert(b,k),vert(b,k+1),vert(a,k+1)],shades[k],false);
        }
      }
    }
    waffle(.065,-.22,.03,.08,2.76,2);
    waffle(.40,.14,-.07,-.02,2.65,5);
    function tube(points,radius,color,sides=8){
      const samples=points.map((p,i)=>{
        const d=unit(minus(points[Math.min(i+1,points.length-1)],points[Math.max(i-1,0)]));
        const a=unit(cross(d,Math.abs(d[1])>.94?[1,0,0]:[0,1,0]));
        return {p,a,b:unit(cross(d,a))};
      });
      grid(sides,samples.length-1,(u,v)=>{
        const i=Math.round(v*(samples.length-1)),s=samples[i];
        const n=s.a.map((x,k)=>x*Math.cos(u*TAU)+s.b[k]*Math.sin(u*TAU));
        const r=typeof radius==='function'?radius(v):radius;
        return {p:s.p.map((x,j)=>x+r*n[j]),n,c:color};
      },9);
    }
    function sphere(center,radii,color,nu=16,nv=10) {
      grid(nu,nv,(u,v)=>{
        const a=u*TAU,b=v*Math.PI;
        const n=[Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)];
        return {p:center.map((x,i)=>x+radii[i]*n[i]),n,c:color};
      },3);
    }
    /* Cintas de chocolate que siguen los bordes tostados del waffle. */
    for(let k=0;k<5;k++){
      const pts=[];
      const z0=-1+k*.49;
      for(let j=0;j<=52;j++){
        const t=j/52,x=-1.27+t*2.55,z=z0+.11*Math.sin(4*t+k*.5)+.1*x;
        const y=.744+.009*Math.sin(t*31)-.095*(Math.pow(Math.abs(2*t-1),20));
        pts.push([x*Math.cos(.14)-z*Math.sin(.14)-.07,y,x*Math.sin(.14)+z*Math.cos(.14)-.02]);
      }
      tube(pts,t=>.026+.014*Math.sin(Math.PI*t),[92,46,28]);
    }
    /* Crema en espiral, con ondulaciones continuas en la boquilla. */
    const cream=[];
    for(let i=0;i<=150;i++){
      const t=i/150,a=t*TAU*3.15-.6,r=.42*Math.pow(1-t,.78);
      cream.push([-.25+r*Math.cos(a)-.08*t*t,.79+t*.74+.09*t**7,-.23+r*Math.sin(a)]);
    }
    sphere([-.25,.875,-.23],[.43,.18,.43],[255,244,211]);
    tube(cream,t=>.173*Math.pow(1-t,.53)+.002,[255,246,224],14);
    function strawberry(x,y,z,h,w,lean,azimuth){
      function pt(a,b){
        const t=(Math.cos(b)+1)/2;
        const radius=w*Math.sin(b)*(.62+.5*t);
        const q=[radius*Math.cos(a),h*t,radius*Math.sin(a)];
        const tx=q[0]*Math.cos(lean)-q[1]*Math.sin(lean);
        return [x+tx*Math.cos(azimuth)-q[2]*Math.sin(azimuth),y+q[0]*Math.sin(lean)+q[1]*Math.cos(lean),z+tx*Math.sin(azimuth)+q[2]*Math.cos(azimuth)];
      }
      grid(32,22,(u,v)=>{
        const a=u*TAU,b=.001+v*(Math.PI-.002),p=pt(a,b);
        const n=unit(cross(minus(pt(a+.002,b),p),minus(pt(a,b+.002),p)));
        const base=mix([178,34,27],[235,67,41],.3+.45*(1-v)+.15*Math.cos(3*a));
        return {p,n,c:base};
      },13);
      for(let row=0;row<7;row++){
        const b=.45+row*.35,count=Math.max(4,Math.round(14*Math.sin(b)));
        for(let i=0;i<count;i++){
          const a=(i+(row%2)*.43)*TAU/count,p=pt(a,b);
          sphere(p,[.009,.015,.01],[247,191,101],5,4);
        }
      }
      const top=pt(0,.01);
      for(let k=0;k<6;k++){
        const a=k*TAU/6+azimuth,r=w*.77,leaf=[];
        [[0,0,0],[r*.48,.025,-.045],[r,-.062,0],[r*.45,.025,.045]].forEach(([l,m,s])=>leaf.push([top[0]+l*Math.cos(a)-s*Math.sin(a),top[1]+m,top[2]+l*Math.sin(a)+s*Math.cos(a)]));
        const normal=[0,1,0],col=[65+4*k,104+3*k,49];
        triangle(leaf[0],leaf[1],leaf[2],[col,col,col],[normal,normal,normal]);
        triangle(leaf[0],leaf[2],leaf[3],[col,col,col],[normal,normal,normal]);
      }
    }
    strawberry(.47,.73,.10,.68,.30,-.55,-.10);
    strawberry(.19,.73,.55,.54,.25,.77,1.35);
    strawberry(-.8,.73,-.37,.55,.23,.49,-.42);
    /* Fresa y miga sobre la porcelana. */
    strawberry(-1.68,.14,.64,.49,.23,.90,2.15);
    for(let i=0;i<26;i++){
      const a=i*2.399,r=1.66+.44*(.5+.5*Math.sin(i*12.13)),size=.012+.018*(.5+.5*Math.cos(i*1.93));
      sphere([r*Math.cos(a),.125,r*Math.sin(a)],[size*1.3,size*.7,size],[209,155,91],5,3);
    }
    return new Float32Array(mesh);
  }
  function project(x,y,z,yaw,pitch){
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(pitch),sx=Math.sin(pitch);
    const horiz=x*cy-z*sy,front=x*sy+z*cy,up=y-.37;
    const depth=up*sx+front*cx,mag=12/(12-depth);
    return [horiz*mag,(up*cx-front*sx)*mag,depth];
  }
  /* Renderizador de reserva con búfer de profundidad para dispositivos sin WebGL. */
  function raster(mesh,w,h,yaw,pitch) {
    const data=new Uint8ClampedArray(w*h*4),depth=new Float32Array(w*h).fill(-Infinity);
    const s=Math.min(w/6.28,h/4.88),points=new Float32Array(mesh.length/2);
    for(let i=0,j=0;i<mesh.length;i+=6,j+=3){
      const p=project(mesh[i],mesh[i+1],mesh[i+2],yaw,pitch);
      points[j]=w/2+s*p[0];points[j+1]=h*.47-s*p[1];points[j+2]=p[2];
    }
    for(let i=0,j=0;i<mesh.length;i+=18,j+=9){
      const ax=points[j],ay=points[j+1],az=points[j+2],bx=points[j+3],by=points[j+4],bz=points[j+5],cx=points[j+6],cy=points[j+7],cz=points[j+8];
      const den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
      if(Math.abs(den)<.002)continue;
      const x0=Math.max(0,Math.floor(Math.min(ax,bx,cx))),x1=Math.min(w-1,Math.ceil(Math.max(ax,bx,cx))),y0=Math.max(0,Math.floor(Math.min(ay,by,cy))),y1=Math.min(h-1,Math.ceil(Math.max(ay,by,cy)));
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
        const u=((by-cy)*(x+.5-cx)+(cx-bx)*(y+.5-cy))/den,v=((cy-ay)*(x+.5-cx)+(ax-cx)*(y+.5-cy))/den,l=1-u-v;
        if(u<0||v<0||l<0)continue;
        const d=u*az+v*bz+l*cz,k=y*w+x;
        if(d<=depth[k])continue;
        depth[k]=d;
        for(let c=0;c<3;c++)data[k*4+c]=255*(u*mesh[i+3+c]+v*mesh[i+9+c]+l*mesh[i+15+c]);
        data[k*4+3]=255;
      }
    }
    return data;
  }
  root.Waffle3D={build,raster,project};
})(typeof module==="object" ? module.exports : window);
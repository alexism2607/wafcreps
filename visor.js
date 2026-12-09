(function () {
  "use strict";
  const viewport = document.getElementById("viewport");
  const toggle = document.getElementById("motion");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const defaultAngle = .32;
  const defaultPitch = .56;
  let yaw = defaultAngle, pitch = defaultPitch, running = !reduced.matches;
  let visible = true, dirty = true, raf = 0, last = 0, pointer = null, hold = 0;
  try {
    const saved = localStorage.getItem("waf-creps-giro");
    if (saved !== null && !reduced.matches) running = saved === "si";
  } catch {}
  const mesh = window.Waffle3D.build();
  let canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden","true");
  let paint, software = false;
  function useWebGL() {
    const gl = canvas.getContext("webgl",{alpha:true,antialias:true,powerPreference:"low-power",premultipliedAlpha:false});
    if (!gl) return false;
    const vert = 'attribute vec3 pos; attribute vec3 color; varying vec3 ink; uniform vec4 rotation; uniform vec2 scale; void main(){float x=pos.x*rotation.x-pos.z*rotation.y;float front=pos.x*rotation.y+pos.z*rotation.x;float y=pos.y-.37;float d=y*rotation.w+front*rotation.z;float w=12.-d;gl_Position=vec4(x*12.*scale.x,(y*rotation.z-front*rotation.w)*12.*scale.y+.06*w,-d*.08*w,w);ink=color;}';
    const frag = 'precision mediump float; varying vec3 ink; void main(){gl_FragColor=vec4(ink,1.);}';
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) return false;
      gl.attachShader(program,shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return false;
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.STATIC_DRAW);
    for (const [name,offset] of [["pos",0],["color",12]]) {
      const attr = gl.getAttribLocation(program,name);
      gl.enableVertexAttribArray(attr);
      gl.vertexAttribPointer(attr,3,gl.FLOAT,false,24,offset);
    }
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0,0,0,0);
    const rotation=gl.getUniformLocation(program,"rotation"),scale=gl.getUniformLocation(program,"scale");
    paint = () => {
      const w=canvas.width,h=canvas.height,s=Math.min(w/6.28,h/4.88);
      gl.viewport(0,0,w,h);
      gl.uniform4f(rotation,Math.cos(yaw),Math.sin(yaw),Math.cos(pitch),Math.sin(pitch));
      gl.uniform2f(scale,2*s/w,2*s/h);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES,0,mesh.length/6);
    };
    return true;
  }
  function useSoftware(){
    const replacement=document.createElement("canvas");
    replacement.setAttribute("aria-hidden","true");
    if(canvas.isConnected)canvas.replaceWith(replacement);
    canvas=replacement;
    const ctx=canvas.getContext("2d");
    software=true;
    paint=()=>{
      const pixels=window.Waffle3D.raster(mesh,canvas.width,canvas.height,yaw,pitch);
      ctx.putImageData(new ImageData(pixels,canvas.width,canvas.height),0,0);
    };
  }
  let supported=false;
  try {supported=useWebGL();} catch {}
  if(!supported)useSoftware();
  viewport.append(canvas);
  function size(){
    const bounds=viewport.getBoundingClientRect();
    const dpr=software?Math.min(1,560/Math.max(1,bounds.width)):Math.min(2,devicePixelRatio||1);
    canvas.width=Math.max(1,Math.round(bounds.width*dpr));
    canvas.height=Math.max(1,Math.round(bounds.height*dpr));
    dirty=true;
    schedule();
  }
  function schedule(){
    if(!raf && visible && !document.hidden)raf=requestAnimationFrame(frame);
  }
  function frame(time){
    raf=0;
    if(!visible || document.hidden){last=0;return;}
    const elapsed=last?time-last:0;
    if(dirty || !last || elapsed >= (software?90:1000/35)){
      if(running && !pointer && time>hold)yaw+=Math.min(elapsed,110)*.000075;
      paint();
      viewport.classList.add("ready");
      dirty=false;
      last=time;
    }
    if(running && !pointer)schedule();
  }
  function updateToggle(){
    toggle.setAttribute("aria-pressed",String(running));
    toggle.setAttribute("aria-label",running?"Pausar el giro automático":"Activar el giro automático");
    toggle.querySelector(".motion-text").textContent=running?"Pausar giro":"Activar giro";
  }
  toggle.addEventListener("click",()=>{
    running=!running;
    try{localStorage.setItem("waf-creps-giro",running?"si":"no");}catch{}
    updateToggle();last=0;dirty=true;schedule();
  });
  reduced.addEventListener("change",()=>{running=!reduced.matches;updateToggle();dirty=true;schedule();});
  viewport.addEventListener("pointerdown",e=>{
    if(!e.isPrimary || e.button!==0)return;
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch};
    viewport.setPointerCapture(e.pointerId);
    viewport.classList.add("dragging");
  });
  viewport.addEventListener("pointermove",e=>{
    if(!pointer || pointer.id!==e.pointerId)return;
    yaw=pointer.yaw-(e.clientX-pointer.x)*.011;
    pitch=Math.max(.31,Math.min(.99,pointer.pitch+(e.clientY-pointer.y)*.004));
    dirty=true;schedule();
  });
  function end(e){
    if(!pointer || pointer.id!==e.pointerId)return;
    pointer=null;hold=performance.now()+1500;
    viewport.classList.remove("dragging");
    dirty=true;schedule();
  }
  ["pointerup","pointercancel","lostpointercapture"].forEach(type=>viewport.addEventListener(type,end));
  viewport.addEventListener("keydown",e=>{
    if(e.key==="ArrowLeft")yaw-=.16;
    else if(e.key==="ArrowRight")yaw+=.16;
    else if(e.key==="Home"){yaw=defaultAngle;pitch=defaultPitch;}
    else return;
    e.preventDefault();dirty=true;hold=performance.now()+1800;schedule();
  });
  if("IntersectionObserver" in window)new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;last=0;if(visible){dirty=true;schedule();}
  }).observe(viewport);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden){last=0;dirty=true;schedule();}});
  if(!software)canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();useSoftware();size();});
  if("ResizeObserver" in window)new ResizeObserver(size).observe(viewport);
  else window.addEventListener("resize",size);
  updateToggle();size();
})();
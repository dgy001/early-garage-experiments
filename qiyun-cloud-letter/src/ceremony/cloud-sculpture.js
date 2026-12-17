// A bounded volumetric field: the four cloud forms share one material and light.
// Rendering and classification are separate: weights arrive from identity scoring.
const vertex = `attribute vec2 aPosition; varying vec2 vUv; void main(){vUv=aPosition*.5+.5;gl_Position=vec4(aPosition,0.,1.);}`;
const fragment = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uNoise;
uniform vec2 uResolution;
uniform vec4 uWeights;
uniform float uTime;
uniform float uClarity;
uniform float uPresence;
uniform vec2 uPointer;
float noise(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 vec2 uv=i.xy+vec2(37.,17.)*i.z+f.xy;
 float a=texture2D(uNoise,(uv+.5)/128.).r;
 float b=texture2D(uNoise,(uv+vec2(37.,17.)+.5)/128.).r;
 return mix(a,b,f.z);
}
float fbm(vec3 p){return .55*noise(p)+.28*noise(p*2.03+17.)+.17*noise(p*4.01-7.);}
mat2 rot(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
float shapes(vec3 p){
 vec3 r=p;r.xy=rot(-.25)*r.xy;
 float rise=length(vec3(r.x-.26*sin(r.y*1.6),r.y*.55,r.z*1.15))-(.59-.1*r.y);
 vec3 h=p;h.xy=rot(.42)*h.xy;h.z+=.19*sin(h.x*2.);
 float hide=length(vec2(length(h.xy*vec2(.88,1.12))-.7,h.z*1.16))-.33;
 hide=min(hide,length(h-vec3(.25,-.12,.12))-.44);
 vec3 w=p;w.xy=rot(-.25)*w.xy;
 float wander=length(vec3(w.x*.59,w.y+.36*sin(w.x*1.75),w.z*1.1))-.47;
 wander=min(wander,length(vec3(w.x*.75,(w.y+.5)+.2*sin(w.x*1.8),w.z*1.3+.2))-.19);
 float gather=min(length(p-vec3(-.48,.22,.04))-.69,min(length(p-vec3(.48,.25,-.07))-.67,length(p-vec3(0.,-.43,.1))-.66));
 float shaped=dot(vec4(rise,hide,wander,gather),uWeights);
 float loose=length(p*vec3(.87,1.,1.08))-1.;
 return mix(loose,shaped,uClarity);
}
float density(vec3 p){
 vec3 drift=vec3(.035*uTime,-.022*uTime,.01*uTime);
 float n=fbm(p*3.2+drift);
 float d=shapes(p)+(n-.5)*.72+(noise(p*19.-drift)-.5)*.09;
 float body=1.-smoothstep(-.14,.13,d);
 return body*(.58+.42*fbm(p*7.8-drift))*(.82+.18*uPresence);
}
void main(){
 vec2 uv=(vUv-.5)*vec2(uResolution.x/uResolution.y,1.);
 vec3 ro=vec3(uPointer.x*.2,uPointer.y*.13,5.2);
 vec3 rd=normalize(vec3(uv*3.35,-4.));
 vec3 light=normalize(vec3(-.8,1.1,1.2));
 vec4 sum=vec4(0.);
 float t=2.7;
 for(int i=0;i<68;i++){
   vec3 p=ro+rd*t;
   p.xz=rot(.2+sin(uTime*.07)*.09)*p.xz;
   float den=density(p);
   if(den>.012){
     float shadow=density(p+light*.18)*.6+density(p+light*.42)*.85+density(p+light*.8)*1.1;
     float diffuse=exp(-shadow*1.4);
     float edge=clamp(1.-den,0.,1.);
     vec3 color=mix(vec3(.17,.28,.37),vec3(1.08,1.11,1.12),diffuse);
     color+=vec3(.045,.055,.06)*edge;
     float a=den*.125;
     sum.rgb+=(1.-sum.a)*a*color;
     sum.a+=(1.-sum.a)*a;
   }
   if(sum.a>.985)break;
   t+=.07;
 }
 sum.rgb*=1.24;
 gl_FragColor=sum;
}`;

export class CloudSculpture {
  constructor(canvas, reducedMotion) {
    this.canvas = canvas;
    this.reducedMotion = reducedMotion;
    this.target = { weights: [.25,.25,.25,.25], clarity: 0, presence: 0, pointer: [0,0] };
    this.current = { weights: [.25,.25,.25,.25], clarity: 0, presence: 0, pointer: [0,0] };
    this.visible = true;
    this.gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, preserveDrawingBuffer: true });
    if (!this.gl) { canvas.parentElement.classList.add('volume-unavailable'); return; }
    const gl = this.gl;
    const compile = (type, source) => {
      const shader = gl.createShader(type); gl.shaderSource(shader, source); gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
      return shader;
    };
    try {
      this.program = gl.createProgram();
      gl.attachShader(this.program, compile(gl.VERTEX_SHADER, vertex));
      gl.attachShader(this.program, compile(gl.FRAGMENT_SHADER, fragment));
      gl.linkProgram(this.program);
      if (!gl.getProgramParameter(this.program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(this.program));
      gl.useProgram(this.program);
      const buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]), gl.STATIC_DRAW);
      const position = gl.getAttribLocation(this.program,'aPosition');
      gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
      let seed = 9719;
      const pixels = new Uint8Array(128*128*4);
      for (let i=0;i<pixels.length;i+=4) {
        seed = (Math.imul(seed,1664525)+1013904223)>>>0;
        pixels[i]=pixels[i+1]=pixels[i+2]=seed>>>24; pixels[i+3]=255;
      }
      const texture=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,128,128,0,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
      this.uniforms=Object.fromEntries(['uResolution','uWeights','uTime','uClarity','uPresence','uPointer'].map(key=>[key,gl.getUniformLocation(this.program,key)]));
      this.resize = new ResizeObserver(()=>this.draw(performance.now(),true)); this.resize.observe(canvas);
      canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();this.lost=true;canvas.parentElement.classList.add('volume-unavailable');});

      this.loop = time => { this.frame=requestAnimationFrame(this.loop); if(this.visible && !document.hidden && (!this.lastTime || time-this.lastTime>45)) this.draw(time); };
      this.frame=requestAnimationFrame(this.loop);
    } catch(error) { console.warn('Cloud material fallback:',error.message); canvas.parentElement.classList.add('volume-unavailable'); this.gl=null; }
  }
  set(parameters) { Object.assign(this.target,parameters); if(this.reducedMotion.matches) this.current=structuredClone(this.target); this.draw(performance.now(),true); }
  draw(time,force=false) {
    const gl=this.gl;if(!gl||!this.program||this.lost)return;
    if(this.reducedMotion.matches&&!force)return;
    this.lastTime=time;
    const rect=this.canvas.getBoundingClientRect();
    const ratio=Math.min(1.25,850/Math.max(rect.width,rect.height));
    const width=Math.max(1,Math.round(rect.width*ratio)),height=Math.max(1,Math.round(rect.height*ratio));
    if(this.canvas.width!==width||this.canvas.height!==height){this.canvas.width=width;this.canvas.height=height;gl.viewport(0,0,width,height);}
    const ease=this.reducedMotion.matches?1:.055;
    for(let i=0;i<4;i++)this.current.weights[i]+=(this.target.weights[i]-this.current.weights[i])*ease;
    for(const key of ['clarity','presence'])this.current[key]+=(this.target[key]-this.current[key])*ease;
    for(let i=0;i<2;i++)this.current.pointer[i]+=(this.target.pointer[i]-this.current.pointer[i])*ease;
    gl.useProgram(this.program);
    gl.uniform2f(this.uniforms.uResolution,width,height);gl.uniform4fv(this.uniforms.uWeights,this.current.weights);
    gl.uniform1f(this.uniforms.uClarity,this.current.clarity);gl.uniform1f(this.uniforms.uPresence,this.current.presence);
    gl.uniform1f(this.uniforms.uTime,this.reducedMotion.matches?0:time*.00032);gl.uniform2fv(this.uniforms.uPointer,this.current.pointer);
    gl.drawArrays(gl.TRIANGLES,0,6);
  }
  dispose(){cancelAnimationFrame(this.frame);this.resize?.disconnect();}
}

// Shader Background - Ultra smooth blue/navy/black blend
(function() {
  'use strict';

  var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}';

  var FS = [
    'precision highp float;',
    'uniform vec2 R;',
    'uniform float T;',

    'vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x,289.0);}',
    'vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}',

    'float snoise(vec3 v){',
    '  const vec2 C=vec2(1.0/6.0,1.0/3.0);',
    '  const vec4 D=vec4(0,0.5,1.0,2.0);',
    '  vec3 i=floor(v+dot(v,C.yyy));',
    '  vec3 x0=v-i+dot(i,C.xxx);',
    '  vec3 g=step(x0.yzx,x0.xyz);',
    '  vec3 l=1.0-g;',
    '  vec3 i1=min(g.xyz,l.zxy);',
    '  vec3 i2=max(g.xyz,l.zxy);',
    '  vec3 x1=x0-i1+C.xxx;',
    '  vec3 x2=x0-i2+C.yyy;',
    '  vec3 x3=x0-D.yyy;',
    '  i=mod(i,289.0);',
    '  vec4 p=permute(permute(permute(',
    '    i.z+vec4(0,i1.z,i2.z,1))',
    '    +i.y+vec4(0,i1.y,i2.y,1))',
    '    +i.x+vec4(0,i1.x,i2.x,1));',
    '  float n_=1.0/7.0;',
    '  vec3 ns=n_*D.wyz-D.xzx;',
    '  vec4 j=p-49.0*floor(p*ns.z*ns.z);',
    '  vec4 x_=floor(j*ns.z);',
    '  vec4 y_=floor(j-7.0*x_);',
    '  vec4 x=x_*ns.x+ns.yyyy;',
    '  vec4 y=y_*ns.x+ns.yyyy;',
    '  vec4 h=1.0-abs(x)-abs(y);',
    '  vec4 b0=vec4(x.xy,y.xy);',
    '  vec4 b1=vec4(x.zw,y.zw);',
    '  vec4 s0=floor(b0)*2.0+1.0;',
    '  vec4 s1=floor(b1)*2.0+1.0;',
    '  vec4 sh=-step(h,vec4(0));',
    '  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;',
    '  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;',
    '  vec3 p0=vec3(a0.xy,h.x);',
    '  vec3 p1=vec3(a0.zw,h.y);',
    '  vec3 p2=vec3(a1.xy,h.z);',
    '  vec3 p3=vec3(a1.zw,h.w);',
    '  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));',
    '  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;',
    '  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);',
    '  m=m*m;',
    '  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));',
    '}',

    'void main(){',
    '  vec2 uv=gl_FragCoord.xy/R;',
    '  float asp=R.x/R.y;',
    '  vec2 pos=(uv-0.5)*2.0;',
    '  pos.x*=asp;',

    '  float t=T*0.35;',

    // Very large scale noise layers — huge soft blobs
    '  float n1=snoise(vec3(pos*0.25,t*0.8))*0.5+0.5;',
    '  float n2=snoise(vec3(pos*0.18+3.0,t*0.6))*0.5+0.5;',
    '  float n3=snoise(vec3(pos*0.35+7.0,t*0.4))*0.5+0.5;',
    '  float n4=snoise(vec3(pos*0.12+12.0,t*0.3))*0.5+0.5;',

    // Combine into ultra-smooth blend field
    '  float blend=n1*0.35+n2*0.3+n3*0.2+n4*0.15;',

    // Colors
    '  vec3 blue=vec3(0.0,0.015,0.85);',       // vibrant blue
    '  vec3 navy=vec3(0.01,0.01,0.22);',        // deep navy
    '  vec3 black=vec3(0.005,0.005,0.025);',    // near black

    // Ultra wide smoothstep ranges = maximum blend, no visible edges
    '  float toNavy=smoothstep(0.15,0.65,blend);',
    '  float toBlue=smoothstep(0.45,0.95,blend);',

    '  vec3 col=mix(black,navy,toNavy);',
    '  col=mix(col,blue,toBlue*0.55);',

    // Extra soft secondary blend that shifts over time — prevents static look
    '  float drift=snoise(vec3(pos*0.2+50.0,t*0.25))*0.5+0.5;',
    '  float driftBlend=smoothstep(0.2,0.8,drift);',
    '  col=mix(col,navy*1.4,driftBlend*0.2);',

    // Soft breathing glow
    '  float glow=(snoise(vec3(pos*0.15+30.0,t*0.2))*0.5+0.5)*0.06;',
    '  col+=vec3(glow*0.05,glow*0.05,glow);',

    '  col=clamp(col,0.0,1.0);',
    '  gl_FragColor=vec4(col,1.0);',
    '}'
  ].join('\n');

  function init() {
    var c = document.createElement('canvas');
    c.id = 'shader-bg';
    c.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;z-index:-1;pointer-events:none;';
    document.body.insertBefore(c, document.body.firstChild);

    var gl = c.getContext('webgl', {alpha:false, antialias:false, powerPreference:'low-power'});
    if (!gl) {
      c.remove();
      document.body.style.background = 'radial-gradient(ellipse at center,#010103 0%,#050530 50%,#0000aa 100%)';
      return;
    }

    function mk(type, src) {
      var s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.error('Shader:', gl.getShaderInfoLog(s));
        return null;
      }
      return s;
    }

    var vs = mk(gl.VERTEX_SHADER, VS);
    var fs = mk(gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) return;

    var pg = gl.createProgram();
    gl.attachShader(pg, vs);
    gl.attachShader(pg, fs);
    gl.linkProgram(pg);
    if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) return;
    gl.useProgram(pg);

    var b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]), gl.STATIC_DRAW);
    var pl = gl.getAttribLocation(pg, 'p');
    gl.enableVertexAttribArray(pl);
    gl.vertexAttribPointer(pl, 2, gl.FLOAT, false, 0, 0);

    var rL = gl.getUniformLocation(pg, 'R');
    var tL = gl.getUniformLocation(pg, 'T');

    function resize() {
      var d = Math.min(window.devicePixelRatio || 1, 1.5);
      c.width = window.innerWidth * d;
      c.height = window.innerHeight * d;
      gl.viewport(0, 0, c.width, c.height);
    }
    window.addEventListener('resize', resize);
    resize();

    var last = 0;
    function draw(t) {
      requestAnimationFrame(draw);
      if (t - last < 33) return;
      last = t;
      gl.uniform2f(rL, c.width, c.height);
      gl.uniform1f(tL, t * 0.001);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }
    requestAnimationFrame(draw);
  }

  function go() {
    document.body.style.backgroundColor = 'transparent';
    init();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', go);
  } else {
    go();
  }
})();

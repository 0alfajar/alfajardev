import * as T from "three";

const NOISE = `float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}`;

/** Steam curling off the coffee. Turn it to face the camera each frame. */
export function steam() {
  const uniforms = { time: { value: 0 }, heat: { value: 1 }, lit: { value: 1 } };
  const m = new T.Mesh(new T.PlaneGeometry(0.075, 0.17), new T.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false,
    vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `uniform float time,heat,lit;varying vec2 v;${NOISE}
    void main(){float x=v.x-.5+(ns(vec2(v.y*3.-time*.5,time*.15))-.5)*.55*v.y;float n=ns(vec2(x*9.,v.y*4.-time*.75))*.65+ns(vec2(x*19.+4.,v.y*9.-time*1.2))*.45;
      float a=smoothstep(.42,.95,n)*smoothstep(.36,.0,abs(x))*smoothstep(0.,.14,v.y)*smoothstep(1.,.35,v.y);gl_FragColor=vec4(vec3(.95,.93,.9)*lit,a*.34*heat);
      #include <colorspace_fragment>
    }`,
  }));
  return { m, uniforms };
}

/** Dust drifting through the sunbeam */
export function dust(count = 130) {
  const p = new Float32Array(count * 3), s = new Float32Array(count);
  for (let i = 0; i < count; i++) { p[i * 3] = (Math.random() - 0.5) * 1.5; p[i * 3 + 1] = Math.random() * 0.75; p[i * 3 + 2] = -0.4 + Math.random() * 1.05; s[i] = Math.random(); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(p, 3)); g.setAttribute("seed", new T.BufferAttribute(s, 1));
  const uniforms = { time: { value: 0 }, lit: { value: 0 }, px: { value: 1 }, tint: { value: new T.Color(0xffe6c0) } };
  const m = new T.Points(g, new T.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `attribute float seed;uniform float time,px;varying float a;void main(){vec3 q=position;float t=time*.05;
      q.x+=sin(t*3.+seed*40.)*.07;q.z+=cos(t*2.3+seed*31.)*.06;q.y=mod(q.y+sin(t*2.+seed*20.)*.03-time*.004*(.4+seed),.75);
      a=(.35+.65*seed)*smoothstep(0.,.08,q.y)*(.55+.45*sin(time*(.5+seed)+seed*50.));vec4 e=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*e;gl_PointSize=px*(1.4+seed*1.8)/max(-e.z,.35);}`,
    fragmentShader: `uniform float lit;uniform vec3 tint;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(tint,smoothstep(.5,.1,d)*a*lit);
      #include <colorspace_fragment>
    }`,
  }));
  m.frustumCulled = false;
  return { m, uniforms };
}

/** Lets a hanging cloth breathe: the hem moves most, the rail not at all. */
export function breeze(mat: T.Material, height: number) {
  const time = { value: 0 }, wind = { value: 1 };
  mat.onBeforeCompile = (s) => {
    s.uniforms.time = time; s.uniforms.wind = wind;
    s.vertexShader = "uniform float time,wind;\n" + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      float hang=pow(clamp(.5-position.y/${height.toFixed(3)},0.,1.),1.6);float gust=.55+.45*sin(time*.37)*sin(time*.23+1.);
      transformed.z+=hang*wind*gust*(sin(time*.9+position.x*9.+position.y*2.)*.03+.02);transformed.x+=hang*wind*gust*sin(time*.7+position.y*3.)*.012;`);
  };
  return { time, wind };
}

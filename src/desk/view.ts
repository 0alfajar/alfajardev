import * as T from "three";

/**
 * The world outside the window, drawn on the glass itself: each pixel follows the
 * view ray to a far backdrop, so parallax is right and raindrops can bend it.
 */
const fragmentShader = /* glsl */ `
uniform sampler2D homeT, homeM, istT, istM, boatsT;
uniform mat4 vp;
uniform vec4 fleet[3];
uniform float time, elev, mixv, rain, lamp, flash;
uniform vec2 sun;
varying vec3 wp;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 h3(vec2 p){return fract(sin(vec3(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)),dot(p,vec2(419.2,371.9))))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+vec2(7.1,3.3);a*=.5;}return s;}
float dayK(){return smoothstep(-6.,14.,elev);}
float nightK(){return 1.-smoothstep(-13.,-1.,elev);}
float warmK(){float x=(elev-1.)/7.;return exp(-x*x);}

vec3 air(vec2 q){
  float h=clamp((q.y+.2)/6.5,0.,1.);
  vec3 day=mix(vec3(.62,.78,.95),vec3(.13,.33,.72),pow(h,.7));
  vec3 dusk=mix(vec3(1.15,.45,.16),vec3(.17,.17,.4),pow(h,.55));
  vec3 night=mix(vec3(.17,.13,.17),vec3(.012,.022,.062),pow(h,.42));
  return mix(mix(dusk,day,smoothstep(3.,20.,elev)),night,nightK());
}
vec3 sky(vec2 q){
  vec3 c=air(q);
  float d=length(q-sun);
  c+=vec3(1.,.62,.3)*exp(-d*d*.35)*.55*warmK()+vec3(1.,.93,.8)*exp(-d*d*9.)*1.6*smoothstep(-2.,2.,elev);
  float cl=smoothstep(.46-.14*rain,.82,fbm(q*vec2(.42,.95)+vec2(time*.012,0.)));
  vec3 lit=mix(vec3(1.),vec3(1.25,.6,.38),warmK())*mix(.05,1.02,dayK());
  c=mix(c,mix(lit,lit*.5,ns(q*2.1+4.)),cl*.75);
  vec2 g=floor(q*13.);vec3 r=h3(g);float s=length(fract(q*13.)-.2-.6*r.xy);
  c+=smoothstep(.09,.0,s)*step(.9,r.z)*nightK()*(1.-cl)*(.6+.4*sin(time*2.+r.x*40.));
  float gr=dot(c,vec3(.3,.5,.2));
  return mix(c,vec3(gr*.72,gr*.78,gr*.86),rain*.72);
}
vec3 grade(vec4 t,vec4 m,vec3 haze,float gain,float fog){
  vec3 c=t.rgb*gain;
  c*=mix(vec3(.075,.1,.19),vec3(1.),dayK())*mix(vec3(1.),vec3(1.22,.8,.58),warmK()*.8);
  c=mix(c,vec3(dot(c,vec3(.3,.55,.15)))*vec3(.8,.88,.95),rain*.45);
  c=mix(c,haze,fog);
  c+=m.r*(1.-m.b)*mix(vec3(1.25,.72,.3),vec3(.85,.95,1.1),step(.8,fract(m.r*37.)))*1.5*smoothstep(.15,1.,nightK()+warmK()*.35);
  return c;
}
vec2 onScreen(vec2 q){vec4 p=vp*vec4(q,-8.,1.);return p.xy/p.w*.5+.5;}
/* What a hull does to the sea. b = x, waterline, half length, direction */
vec3 churn(vec3 c,vec2 q,vec4 b){
  float dy=b.y-q.y;if(dy<-.05||dy>1.3)return c;
  float dir=b.w,x=(q.x-b.x)*dir,L=b.z,light=mix(.1,.95,dayK());
  // broken reflection of the ship itself
  if(abs(x)<L*1.3&&dy>0.){
    float r=ns(vec2(q.x*9.,q.y*46.+time*1.6))-.5;
    vec4 m=texture2D(boatsT,onScreen(vec2(q.x+r*.07*(1.+dy*3.),b.y+dy*1.25+r*.03)));
    c=mix(c,m.rgb*.55+c*.25*m.a,m.a*.62*exp(-dy*2.6));
  }
  float back=-x-L*.72,slope=dy*5.5;
  float n=ns(vec2(q.x*13.,q.y*60.))*.5+ns(vec2(q.x*31.+time*.4,q.y*130.-time*.6))*.35+ns(vec2(q.x*70.,q.y*260.+time))*.2;
  float track=smoothstep(0.,.12,back)*exp(-back*1.05)*exp(-pow((dy-.012)/(.016+max(back,0.)*.028),2.));
  float arms=smoothstep(0.,.2,-x+L)*exp(-(L-x)*.75)*exp(-pow((slope-(L-x)*.42)/(.05+(L-x)*.07),2.))*.5;
  float skirt=step(abs(x),L*1.02)*exp(-pow((dy-.006)/.013,2.))*(.35+.65*smoothstep(L*.4,L,x));
  float f=smoothstep(.42,.86,n*(track*1.25+arms+skirt*1.1)+.42*(track+arms*.6+skirt*.8));
  c=mix(c,c*.72,smoothstep(0.,.12,back)*exp(-back*.8)*exp(-pow(dy/.09,2.))*.5);
  return mix(c,vec3(.9,.95,1.)*light*mix(vec3(1.),vec3(1.15,.82,.66),warmK()),clamp(f,0.,.82));
}
vec3 world(vec2 q,float lod){
  vec3 s=sky(q),o;
  if(mixv<.5){
    vec2 uv=vec2(q.x/14.+.45,(q.y-.55)/7.28+.43);
    vec4 t=textureLod(homeT,uv,lod);
    o=mix(s,grade(t,textureLod(homeM,uv,lod*.7),air(vec2(q.x,0.)),1.9,.08),t.a);
  }else{
  vec2 uv=vec2((q.x+.55)/8.4+.36,(q.y-.45)/6.3+.29);
  float sea=smoothstep(.255,.0,uv.y);
  vec4 t;
  if(uv.y<.25){
    // Two drifting copies of the water cross-fade forever, so waves really travel
    float near=clamp((.25-uv.y)/.25,0.,1.),z=.35+near;
    vec2 wob=(vec2(ns(vec2(uv.x*46./z+time*.35,uv.y*150./z-time*.8)),ns(vec2(uv.x*58./z-time*.45,uv.y*190./z+time*.7)))-.5)*mix(.0015,.011,near)*vec2(1.,.8);
    float f1=fract(time*.16),f2=fract(time*.16+.5);vec2 drift=vec2(.02,-.006)*mix(.2,1.,near);
    vec2 u1=uv+wob+drift*(f1-.5),u2=uv+wob+drift*(f2-.5);u1.y=min(u1.y,.249);u2.y=min(u2.y,.249);
    t=mix(textureLod(istT,u1,lod),textureLod(istT,u2,lod),abs(2.*f1-1.));
  }else t=textureLod(istT,uv,lod);
  vec4 m=textureLod(istM,uv,lod*.7);
  vec3 c=grade(t,m,air(vec2(q.x,.0)),1.12,.14*(1.-sea));
  // Mosque floodlights: they stand at its foot, catch only stone, and fade towards the domes and minarets
  float lum=dot(t.rgb,vec3(.3,.55,.15)),stone=smoothstep(.06,.5,lum)*(1.-smoothstep(-.004,.014,t.g-max(t.r,t.b)));
  float climb=mix(1.,.2,smoothstep(.57,.77,uv.y))*(.62+.38*sin(uv.x*95.)*sin(uv.x*41.+1.));
  c+=m.b*stone*climb*t.rgb*vec3(1.,.58,.26)*.5*nightK();
  float gz=.45+clamp((.25-uv.y)/.25,0.,1.);float gl=smoothstep(.5,.95,ns(vec2(uv.x*95.+time*.5,uv.y*430.-time*1.3)/gz)*.6+ns(vec2(uv.x*61.-time*.7,uv.y*270.+time*.9)/gz)*.55)*exp(-pow((q.x-sun.x)/1.1,2.));
  c+=m.g*gl*mix(vec3(1.1,1.08,1.),vec3(1.5,.85,.4),warmK())*(warmK()*.9+.22*dayK());
  c+=m.g*vec3(1.,.6,.25)*nightK()*.16*pow(ns(vec2(uv.x*60.,uv.y*22.-time*.3)),3.)*smoothstep(.0,.25,uv.y);
  for(int i=0;i<3;i++)c=churn(c,q,fleet[i]);
  o=mix(s,c,t.a);
  vec4 ship=texture2D(boatsT,onScreen(q));
  o=o*(1.-ship.a)+mix(ship.rgb,air(vec2(q.x,0.))*ship.a,.07);
  }
  return o;
}
float drops(vec2 uv){
  vec2 p=uv*26.,i=floor(p);vec3 r=h3(i);float life=fract(time*.06+r.z);
  float a=smoothstep(.27,.05,length(fract(p)-.5-(r.xy-.5)*.5))*step(.45,r.z)*smoothstep(0.,.04,life)*(1.-life);
  for(int k=0;k<2;k++){
    float f=float(k),sc=7.+f*5.;vec2 g=vec2(uv.x*sc,uv.y*sc*.28);float col=floor(g.x),c=h1(vec2(col,3.+f));
    g.y+=time*(.1+.12*c)+c*9.;vec2 id=vec2(col,floor(g.y));vec3 q=h3(id+f*17.);vec2 l=vec2(fract(g.x)-.5-(q.x-.5)*.5-sin(uv.y*34.+c*9.)*.05,fract(g.y));
    float y=.24+.12*sin(time*.9+q.z*6.);
    float on=step(.42,q.z);
    a+=smoothstep(.13,.03,length(vec2(l.x,(l.y-y)*3.4)))*on;
    a+=smoothstep(.055,.0,abs(l.x))*smoothstep(y,y+.05,l.y)*smoothstep(1.,y,l.y)*.35*on;
  }
  return min(a,1.);
}
void main(){
  vec3 d=wp-cameraPosition;float k=(8.+cameraPosition.z)/max(-d.z,.001);
  vec2 q=cameraPosition.xy+d.xy*k;
  float lod=0.;
  if(rain>.01){
    vec2 e=vec2(.0016,0.);float a=drops(wp.xy),ax=drops(wp.xy+e),ay=drops(wp.xy+e.yx);
    q+=vec2(a-ax,a-ay)*7.*rain;lod=mix(2.6,.3,smoothstep(.05,.4,a))*rain;
  }
  vec3 c=world(q,lod);
  c+=flash*vec3(.62,.7,1.)*(.35+.65*smoothstep(-1.,4.,q.y))*(.6+.8*exp(-pow((q.x+1.6)/2.2,2.)));
  float fly=1.-abs(2.*mixv-1.);
  if(fly>.001){
    float f=fbm(q*vec2(.32,.6)+vec2(time*2.4,time*.25));
    c=mix(c,mix(vec3(.12,.15,.24),vec3(1.05,1.03,1.),dayK())*(.72+.4*f),smoothstep(1.-fly*1.5,1.35-fly*1.5,f));
  }
  c+=vec3(1.,.55,.22)*lamp*.05*exp(-dot(wp.xy-vec2(-.42,.58),wp.xy-vec2(-.42,.58))*16.);
  gl_FragColor=vec4(c*mix(.9,1.25,dayK()),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function createView(load: (file: string, srgb?: boolean) => T.Texture, w: number, h: number) {
  const map = (f: string, srgb = true) => {
    const t = load(f, srgb);
    t.wrapS = t.wrapT = T.MirroredRepeatWrapping;
    return t;
  };
  const uniforms = {
    homeT: { value: map("home.webp") }, homeM: { value: map("home-mask.webp", false) },
    istT: { value: map("istanbul.webp") }, istM: { value: map("istanbul-mask.webp", false) }, boatsT: { value: null as T.Texture | null }, vp: { value: new T.Matrix4() }, fleet: { value: [new T.Vector4(), new T.Vector4(), new T.Vector4()] }, flash: { value: 0 },
    time: { value: 0 }, elev: { value: 30 }, mixv: { value: 0 }, rain: { value: 0 }, lamp: { value: 0 },
    sun: { value: new T.Vector2(2, 3) },
  };
  const glass = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.ShaderMaterial({
      uniforms, fragmentShader,
      vertexShader: "varying vec3 wp;void main(){vec4 p=modelMatrix*vec4(position,1.);wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}",
    }),
  );
  return { glass, uniforms };
}

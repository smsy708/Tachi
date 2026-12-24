/* 開く時の演出（WebGL2・その場で描く3D）。1 銀河ワープ／2 思い出の星座／3 オーロラと光の海
   使い方：OpFx.start({op, w, cv, mode, word, bday, onLit, done}) → 動かせない端末では false を返す（前の2D演出に切り替わる）
   写真は opening-photos.jpg（10列×4段・3:4の切り抜き40枚） */
window.OpFx=(()=>{
const HEAD=`#version 300 es
precision highp float;precision highp int;
uniform float t,D,ex,lit,bd,kx,kg;uniform vec2 V;uniform vec3 C,Cp;uniform mat3 R,Rp;
#define PI 3.14159265
float sm(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
float eo(float x){x=1.-clamp(x,0.,1.);return 1.-x*x*x;}
float eio(float x){x=clamp(x,0.,1.);return x<.5?4.*x*x*x:1.-pow(-2.*x+2.,3.)/2.;}
vec4 prj(vec3 p,vec3 c,mat3 r){vec3 q=r*(p-c);float w=D-q.z;return vec4(q.xy*D/(V*.5),(1.-2.*D*.03/w)*w,w);}
`;
/* 星の粒。s:乱数 T:文字の中の行き先（wは文字に使うか） 位置は時刻だけで決まる */
const PVS=HEAD+`layout(location=0) in vec2 q;layout(location=1) in vec4 s;layout(location=2) in vec4 T;uniform int mode;uniform float px;out vec2 l;out float len;out vec4 col;
float trv(float x){return D*6.*(.045*x+.09*pow(sm(.1,2.0,x),1.6));}
vec3 warp(float x,float x0){float a=s.x*2.*PI,r=(.07+1.5*s.y)*max(V.x,V.y)*.62,L=D*6.;float z=D*.97-L+mod(s.z*L+trv(x0),L)+trv(x)-trv(x0);return vec3(cos(a)*r,sin(a)*r,z);}
vec3 gal(float x){float g=pow(s.y,.62),Rg=min(max(V.x,V.y)*.62,V.y*1.05);float a=floor(s.x*3.)*2.*PI/3.+g*5.6+(s.w-.5)*(.75+.9*(1.-g))*(.4+1.2*fract(s.z*17.3))+x*(.12+.16/(.25+g))-1.4;
 float th=(fract(s.w*37.7)-.5);return vec3(cos(a)*g*Rg,th*Rg*.16*exp(-g*3.),sin(a)*g*Rg);}
vec3 txt(float x){return T.xyz+vec3(sin(x*1.7+s.x*40.),cos(x*1.4+s.y*40.),sin(x*1.1+s.z*30.))*vec3(.7,.7,3.);}
vec3 fall(float x){return vec3((s.x-.5)*V.x*1.3+sin(x*(.6+s.y)+s.z*30.)*26.,V.y*.75-mod(s.y*V.y*1.5+x*(60.+90.*s.z),V.y*1.5),(s.w-.5)*D*.7);}
vec3 P1(float x,float x0){float a=eio((x-1.15-.25*s.w)/1.4),b=eio((x-2.35-.35*s.z)/1.2);vec3 w=warp(min(x,2.7),min(x0,2.7)),g=gal(x);
 vec3 p=mix(w,g,a);if(T.w>.5){float k=sin(b*PI);p=mix(p,txt(x),b)+vec3(sin(s.x*20.+b*5.),cos(s.y*20.+b*4.),sin(s.z*9.))*k*V.y*.13;}else{vec3 f=vec3((s.x-.5)*V.x*2.6,(s.y-.5)*V.y*2.6,-D*(.1+2.*s.z));p=mix(p,f,eio((x-2.5)/1.5)*.98);}return p;}
vec3 P2(float x){float R0=min(V.x,V.y);/* 中心の星から放たれ、文字へ */
 float a=s.x*2.*PI+x*(.08+.1*s.w),r=R0*(.12+1.5*sqrt(s.y))*(.55+.45*eo((x-.2)/2.6)),h=(s.z-.5)*2.,k=sqrt(1.-h*h);vec3 p=vec3(cos(a)*r*k*max(1.,V.x/V.y*.7),h*r*.8,sin(a)*r*k-D*.25);
 if(T.w>.5){float b=eio((x-2.55-.75*s.z)/.95);p=mix(p,txt(x),b)+vec3(cos(s.x*30.+b*6.),sin(s.y*30.+b*6.),0.)*sin(b*PI)*V.y*.035;}else p=mix(p,vec3((s.x-.5)*V.x*1.7,(s.y-.5)*V.y*1.7,-D*(.2+1.8*s.z)),eio((x-2.4)/1.7));return p;}
vec3 fld(float x){float z=D*.75-s.y*D*6.2,X=(s.x-.5)*(V.x*1.5+(D*.75-z)*1.35);float y=-V.y*.66+sin(X*.006+z*.004+x*1.2)*V.y*.035+sin(X*.013-z*.007-x*.8)*V.y*.018;return vec3(X+sin(x*2.6+s.z*3.)*4.,y,z);}
vec3 P3(float x){vec3 p=fld(x);if(T.w>.5){float d=1.35+1.05*s.z,b=eio((x-d)/1.45);float a=b*3.2+s.x*6.283,k=sin(b*PI);p=mix(p,txt(x),b)+vec3(cos(a)*V.y*(.08+.12*s.w)*k,k*V.y*(.08+.12*s.z),sin(a)*V.y*.18*k);}return p;}
vec3 P(float x,float x0){vec3 p=mode==1?P1(x,x0):mode==2?P2(x):P3(x);if(bd>.5&&T.w<.5&&mode!=3)p=mix(p,fall(x),eio((x-lit+1.)/1.));return p;}
void main(){float dt=.016;if(mode==2&&fract(s.x*57.3+s.z*7.1)>(T.w>.5?.45:.30)&&bd<.5){gl_Position=vec4(2.,2.,2.,1.);return;}vec4 a=prj(P(t,t),C,R),b=prj(P(t-dt,t),Cp,Rp);if(a.w<D*.03||b.w<D*.03){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec2 A=a.xy/a.w*V*.5,B=b.xy/b.w*V*.5,d=A-B;float L=length(d);d=L>.01?d/L:vec2(1.,0.);if(L>V.y*.16){B=A-d*V.y*.16;L=V.y*.16;}
 float tw=.6+.4*sin(t*(1.6+2.4*s.x)+s.y*50.);float base=mode==3?1.55:1.25;float per=clamp(D/a.w,.12,5.);float tx=T.w>.5?1.:0.;
 float z=base*(.55+1.1*s.w*s.w*1.6)*mix(per,sqrt(per),.45);if(mode==3)z*=1.25;z=clamp(z,.55,16.);
 l=vec2((q.x*.5+.5)*(L+6.*z)-3.*z,q.y*3.*z)/z;len=L/z;vec2 n=vec2(-d.y,d.x);vec2 p=B+d*(l.x*z)+n*(l.y*z);gl_Position=vec4(p/(V*.5),1.-2.*D*.03/a.w,1.);
 vec3 blue=vec3(.42,.62,1.),pe=vec3(1.,.63,.50),wh=vec3(1.,.93,.88);float h=fract(s.x*91.7+s.z*13.);
 vec3 c=mix(blue,mix(pe,wh,step(.72,h)),step(.42,h));if(mode==3)c=mix(vec3(.30,.55,1.),vec3(1.,.50,.42),step(.45,h));
 if(mode==1){float g=pow(s.y,.62);vec3 k=mix(vec3(1.,.50,.34),vec3(.22,.42,1.),sm(.18,.62,g+(h-.5)*.22));k=mix(k,vec3(1.,.36,.52),step(.90,h));c=mix(c,k*1.25,sm(1.5,2.1,t));}
 vec3 rb=.5+.5*cos(6.283*(floor(h*6.)/6.+vec3(0.,.33,.67)));if(bd>.5)c=mix(c,mix(rb,vec3(1.),.35),.8);
 float g=mode==1?mix(.95,1.,s.w):1.;float in_=mode==1?sm(0.,.5,t+s.w*.2):mode==2?sm(.2,1.3,t):sm(.05+.9*s.y,.55+.9*s.y,t);
 float at=tx*eio((t-(mode==3?2.6:3.0))/.9);c=mix(c,mix(c,wh,.55),at);float fog=mode==3?mix(1.,exp(-max(0.,a.w-D)/(D*3.2)),1.-at):exp(-max(0.,a.w-D*1.6)/(D*3.));
 float wave=mode==3&&tx<.5?.6+.95*pow(.5+.5*sin(s.y*16.-t*2.4+s.x*2.),6.):1.;
 float out_=tx>.5?mix(1.,.55+.45*tw,at)*(1.-.6*sm(lit,lit+.8,t)):mix(1.,.6,sm(2.6,3.6,t));
 float core=1.;float gb=tx*(mode==1?eio((t-2.35-.35*s.z)/1.2):mode==2?eio((t-2.55-.75*s.z)/.95):eio((t-1.35-1.05*s.z)/1.45));float dn=mode==1?mix(1.,kg,sm(1.5,2.1,t)*(1.-sm(3.,3.6,t)*(1.-tx))):mode==2?mix(kg*1.2,.8,sm(.5,1.5,t))*mix(1.,.55,1.-tx):1.;dn=mix(dn,min(dn,kx*2.6),sm(0.,.4,gb));dn=mix(dn,min(dn,kx),sm(.6,1.,gb));
 col=vec4(c*g*in_*fog*wave*out_*core*dn*mix(tw,1.,.5)*(1.25)/(1.+len*.10),1.);}`;
const PFS=`#version 300 es
precision highp float;in vec2 l;in float len;in vec4 col;out vec4 o;void main(){float x=l.x-clamp(l.x,0.,len);float d=length(vec2(x,l.y));float a=exp(-d*d*1.15)+.16*exp(-d*1.35);float tail=len>1.?mix(.25,1.,clamp(l.x/len,0.,1.)):1.;o=vec4(col.rgb*a*tail,0.);}`;
/* 写真（案2） */
const CVS=HEAD+`layout(location=0) in vec2 q;layout(location=1) in vec4 s;layout(location=2) in vec4 T;out vec2 uv;out vec2 e;out float al,gl,fg;flat out int id;
void main(){float R0=min(V.x,V.y),n=mod(T.w,100.);float d=.25+n*.035;float e0=eo((t-d)/1.9);float a=n*2.39996+t*.13+.5,h=(s.y-.5);
 float r=(V.x>V.y?V.x*.36:V.x*.50)*(.95+.7*s.x);vec3 p=vec3(cos(a)*r,h*V.y*1.05,sin(a)*r*(V.x>V.y?.65:.7)-D*.10)*(.72+.28*e0);p.z+=D*(V.x>V.y?.03:.0)*sm(.6,2.6,t);
 float b=eio((t-2.0-.5*s.z)/1.35);vec3 tp=T.xyz;p=mix(p,tp,b)+vec3(0.,sin(b*PI)*V.y*.04*(s.w-.5)*2.,sin(b*PI)*D*.05);
 float S=R0*(V.x>V.y?.145:.17)*(.8+.5*s.w)*mix(.75,1.,e0)*mix(1.,.012,b);float ry=(-a+PI*.5)*.0+sin(t*.5+s.x*6.)*.22+b*.6,rz=(s.w-.5)*.35*(1.-b);
 vec2 k=q*vec2(.75,1.)*S;k=mat2(cos(rz),sin(rz),-sin(rz),cos(rz))*k;vec3 w=p+vec3(k.x*cos(ry),k.y,k.x*sin(ry));gl_Position=prj(w,C,R);if(gl_Position.w<D*.05)gl_Position=vec4(2.,2.,2.,1.);
 int i=int(floor(T.w/100.));id=i;vec2 g=vec2(q.x*sign(cos(ry)),q.y);uv=(vec2(float(i%10),float(i/10))+vec2(g.x*.5+.5,.5-g.y*.5))/vec2(10.,4.);e=q;
 float w_=gl_Position.w;al=sm(0.,.75,e0)*(1.-sm(.25,.8,b))*sm(D*.10,D*.30,w_);fg=mix(1.,.28,sm(D*.9,D*1.8,w_));gl=sm(.35,1.,b);}`;
const CFS=`#version 300 es
precision highp float;in vec2 uv,e;in float al,gl,fg;flat in int id;out vec4 o;uniform sampler2D ph;void main(){vec2 a=abs(e)*vec2(.75,1.),b=vec2(.75,1.)-.09;float d=length(max(a-b,0.))-.09;float w=fwidth(d);float m=1.-smoothstep(-w,w,d);if(m*al<.04)discard;vec3 c=texture(ph,uv).rgb;c*=fg;float ed=smoothstep(-.035-w,-.03,d);c=mix(c,vec3(1.,.78,.68)*(.25+.9*fg),ed*.9);c=mix(c,vec3(1.,.86,.78)*.6,gl);o=vec4(c,1.)*m*al;}`;
/* 星座の線（案2） */
const LVS=HEAD+`layout(location=0) in vec2 q;layout(location=1) in vec4 s;layout(location=2) in vec4 T;out float a_;out vec2 y_;out float L_;void main(){vec4 A=prj(vec3(s.xy,0.),C,R),B=prj(vec3(s.zw,0.),C,R);float k=clamp((t-2.8-T.x*.6)/.2,0.,1.);vec2 a=A.xy/A.w*V*.5,b=mix(a,B.xy/B.w*V*.5,k),d=normalize(b-a+1e-4),n=vec2(-d.y,d.x);L_=length(b-a);y_=vec2((q.x*.5+.5)*(L_+14.)-7.,q.y*7.);vec2 p=a+d*y_.x+n*y_.y;a_=step(.001,k)*(1.-.85*sm(lit-.1,lit+.6,t))*(1.+1.5*exp(-max(0.,t-3.0-T.x*.6)*7.));gl_Position=vec4(p/(V*.5),0.,1.);}`;
const LFS=`#version 300 es
precision highp float;in float a_,L_;in vec2 y_;out vec4 o;void main(){float x=clamp(y_.x,0.,L_);float d=length(vec2(y_.x-x,y_.y));float e=min(length(y_),length(vec2(y_.x-L_,y_.y)));o=vec4((vec3(1.,.62,.48)*exp(-d*d*1.6)*.8+vec3(1.,.90,.82)*(exp(-e*e*.35)*.9+exp(-e*.8)*.12))*a_,0.);}`;
const FV=`#version 300 es
layout(location=0) in vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
/* 背景：星雲・中心の光・オーロラ */
const BGF=HEAD+`in vec2 v;out vec4 o;uniform int mode;
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,r=0.;for(int i=0;i<4;i++){r+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return r;}
void main(){vec2 u=(v-.5)*V/min(V.x,V.y);vec3 c=mix(vec3(.004,.006,.016),vec3(.010,.016,.045),v.y);
 if(mode==3){vec4 hp=prj(vec3(0.,-V.y*.66,-D*5.4),C,R);float hz=hp.y/hp.w*.5*V.y/min(V.x,V.y);float y0=u.y-hz,y=y0>0.?y0:-y0*2.2,sk=y0>0.?1.:.30*exp(y0*3.);float I=sm(.4,2.2,t)*sk;vec3 au=vec3(0.);for(int i=0;i<3;i++){float f=float(i);float w=-.02+.08*f+fb(vec2(u.x*1.5+f*3.7+t*.10,t*.12+f))*.62;float rib=y-w;float ray=.35+1.1*fb(vec2((u.x+w*.8+y*.12*sin(u.x*2.+f))*(9.+f*4.)+sin(t*.3+f)*.8,t*.3+f*7.));
   float g=exp(-max(rib,0.)*(3.6-.5*f))*smoothstep(-.16,.05,rib)*ray;vec3 k=mix(vec3(.12,.95,.70),vec3(.28,.45,1.),clamp(rib*2.4+f*.2,0.,1.));k=mix(k,vec3(1.,.40,.55),clamp(rib*1.9-.30,0.,1.));au+=k*g*(.40-.07*f);}
   c+=au*I+vec3(.30,.50,1.)*.16*sm(.3,1.8,t)*exp(-abs(y0)*14.);if(y0<0.)c+=vec3(.02,.035,.10)*sm(.3,2.,t);}
 else{float n=fb(u*1.5+vec2(t*.05,-t*.03)+fb(u*2.3-t*.04)*1.4);float m=smoothstep(.42,.95,n);c+=mix(vec3(.05,.10,.34),vec3(.42,.16,.16),smoothstep(.45,.8,fb(u*1.1+7.)))*m*sm(.2,2.6,t)*(mode==1?.75:.62);
  float r=length(u);if(mode==1){float k=sm(.5,1.55,t)*(1.-sm(1.62,3.1,t));c+=(mix(vec3(.75,.85,1.),vec3(1.,.72,.55),sm(1.6,2.1,t))*exp(-r*r*mix(70.,240.,sm(1.6,2.1,t)))*.38+mix(vec3(.45,.6,1.),vec3(.9,.5,.38),sm(1.6,2.1,t))*exp(-r*mix(5.,8.,sm(1.6,2.1,t)))*.2)*k;float ring=t-1.55;if(ring>0.){float q=ring*1.5;c+=vec3(1.,.75,.65)*exp(-pow((r-q)*9.,2.))*.07*exp(-ring*2.8);}}
  else{float k=sm(.0,.25,t)*(1.-sm(.55,1.6,t));c+=vec3(1.,.80,.70)*(exp(-r*r*900.)*.8+exp(-r*16.)*.25+exp(-abs(u.y)*160.)*exp(-abs(u.x)*7.)*.4+exp(-abs(u.x)*160.)*exp(-abs(u.y)*9.)*.25)*k;float ring=t-.42;if(ring>0.){c+=vec3(1.,.7,.58)*exp(-pow((r-ring*1.3)*13.,2.))*.05*exp(-ring*2.4);}}}
 o=vec4(c,1.);}`;
const BLF=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D s;uniform vec2 d;uniform float th;void main(){vec3 c=vec3(0.);float w[4]=float[](.25,.21,.12,.045);for(int i=-3;i<=3;i++)c+=texture(s,v+d*float(i)*1.5).rgb*w[abs(i)];if(th>0.)c*=smoothstep(th,th+.5,max(c.r,max(c.g,c.b)));o=vec4(c,1.);}`;
const COF=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D s,b0,b1,b2;uniform float ca,fl,t,zb;
vec3 S(vec2 u){vec2 d=(u-.5);d*=ca*(.4+dot(d,d)*2.);return vec3(texture(s,u+d).r,texture(s,u).g,texture(s,u-d).b);}
float h(vec2 p){p=fract(p*vec2(443.9,441.4));p+=dot(p,p.yx+19.2);return fract((p.x+p.y)*p.x);}
void main(){vec3 c=vec3(0.);if(zb>.002){float j=h(v*811.+t);for(int i=0;i<10;i++)c+=S(.5+(v-.5)*(1.-zb*(float(i)+j)/10.));c*=.1;}else c=S(v);c+=texture(b0,v).rgb*.45+texture(b1,v).rgb*.5+texture(b2,v).rgb*.5;c+=vec3(.85,.90,1.)*fl;float M=max(c.r,max(c.g,c.b))+1e-4;float n_=M<.62?M:.62+.38*(1.-exp(-(M-.62)/.55));c=mix(c*n_/M,min(c,vec3(1.)),.0)+vec3(max(0.,M-1.4))*.10;vec2 q=v-.5;c*=1.-.45*smoothstep(.15,.7,dot(q,q)*1.5);c+=(h(v*1711.+fract(t))-.5)*.022;o=vec4(max(c,0.),1.);}`;
function mul(a,b){const o=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)o[j*3+i]=a[i]*b[j*3]+a[3+i]*b[j*3+1]+a[6+i]*b[j*3+2];return o}
const RX=a=>{const c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,c,s,0,-s,c]},RY=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,0,-s,0,1,0,s,0,c]},RZ=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,s,0,-s,c,0,0,0,1]};
const cl=x=>Math.min(1,Math.max(0,x)),eio=x=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2},sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
/* カメラ：最後は必ず正面（文字がHTMLの文字とぴったり重なる） */
function cam(m,t,D,V,ex){let r,c=[0,0,0];
 if(m===1){const k=sm(.9,2.4,t)*(1-eio((t-2.4)/1.35));r=mul(RX(.55*k),mul(RZ(.08*sm(0,1.7,t)*(1-sm(1.5,3.3,t))),RY(.10*k*Math.sin(t))));c[2]=D*.12*(1-eio((t-2.4)/1.3))}
 else if(m===2){const k=1-eio((t-2.3)/1.25);r=mul(RX(.08*k*Math.sin(t*.8+.4)),mul(RY((-.55+.5*t)*k*.2),RZ(.025*k*Math.sin(t*.9))));c[2]=-D*.10*sm(.4,2.4,t)*k}
 else{const k=1-eio((t-1.7)/1.7);r=mul(RX(.06*k),RY(.08*k*Math.sin(t*.9+.5)));c[1]=-V[1]*.20*k;c[2]=-D*.9*Math.max(0,1-t/3.2)*k*.35}
 c[2]-=0;c[2]+=-D*(ex>0?ex*ex*.30:0);return{r,c}}
function supported(){try{const c=document.createElement("canvas");return !!c.getContext("webgl2")}catch(e){return false}}
function start(o){
 const {op,w,cv}=o,mode=o.mode,g=cv.getContext("webgl2",{alpha:false,antialias:false,powerPreference:"high-performance"});if(!g)return false;
 let hdr=!!g.getExtension("EXT_color_buffer_float")||!!g.getExtension("EXT_color_buffer_half_float");
 const mkp=(vs,fs)=>{const p=g.createProgram();for(const[k,s]of[[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,fs]]){const h=g.createShader(k);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h));g.attachShader(p,h)}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));const u={},n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=g.getActiveUniform(p,i);u[a.name]=g.getUniformLocation(p,a.name)}return{p,u}};
 let A;try{A={p:mkp(PVS,PFS),bg:mkp(FV,BGF),bl:mkp(FV,BLF),co:mkp(FV,COF)};if(mode===2){A.c=mkp(CVS,CFS);A.l=mkp(LVS,LFS)}}catch(e){console.warn(e);return false}
 const W=innerWidth,H=innerHeight,small=Math.min(W,H)<600,dpr0=Math.min(small?2:1.5,devicePixelRatio||1)*(o.scale||1),dpr=o.manual?dpr0:Math.min(dpr0,Math.sqrt((small?1.1e6:1.7e6)/(W*H)));let BW,BH;
 const D=Math.max(W,H)*.85,V=[W,H],LIT=mode===3?3.75:3.75,END=o.bday?6.6:5.0;
 /* 文字の形（HTMLの文字と同じ位置・同じ書体） */
 const cs=getComputedStyle(w),fs=parseFloat(cs.fontSize),font=`${cs.fontWeight} ${fs}px ${cs.fontFamily}`,Q=2,tc=document.createElement("canvas"),x=tc.getContext("2d",{willReadFrequently:true});x.font=font;
 const tw=Math.ceil(x.measureText(o.word).width)+20,th=Math.ceil(fs*1.5);tc.width=tw*Q;tc.height=th*Q;x.scale(Q,Q);x.font=font;x.textAlign="center";x.textBaseline="alphabetic";const mt=x.measureText(o.word),asc=mt.fontBoundingBoxAscent??fs*.88,desc=mt.fontBoundingBoxDescent??fs*.12;x.fillStyle="#fff";x.fillText(o.word,tw/2,th/2+(asc-desc)/2);
 const im=x.getImageData(0,0,tw*Q,th*Q).data,pts=[];for(let j=0;j<th*Q;j++)for(let i=0;i<tw*Q;i++)if(im[(j*tw*Q+i)*4+3]>128)pts.push(i,j);const np=pts.length/2;
 let N=small?22000:42000;const rnd=(()=>{let a=o.seed||((Math.random()*1e9)|0);return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})();
 const at=()=>{const k=(rnd()*np|0)*2;return[(pts[k]+rnd())/Q-tw/2,-((pts[k+1]+rnd())/Q-th/2)]};
 const s=new Float32Array(N*4),T=new Float32Array(N*4),frac=mode===3?.34:.5;for(let i=0;i<N;i++){for(let k=0;k<4;k++)s[i*4+k]=rnd();const p=at(),on=rnd()<frac;T.set([p[0],p[1],(rnd()-.5)*fs*.22,on?1:0],i*4)}
 const vao=(a,b)=>{const v=g.createVertexArray();g.bindVertexArray(v);const buf=(loc,n,d,div)=>{const h=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,h);g.bufferData(g.ARRAY_BUFFER,d,g.STATIC_DRAW);g.enableVertexAttribArray(loc);g.vertexAttribPointer(loc,n,g.FLOAT,false,0,0);g.vertexAttribDivisor(loc,div)};buf(0,2,new Float32Array([-1,-1,1,-1,-1,1,1,1]),0);if(a){buf(1,4,a,1);buf(2,4,b,1)}return v};
 const vP=vao(s,T),vF=vao();let vC,vL,nL=0,ph=null;

 if(mode===2){const ord=[...Array(40).keys()];for(let i=39;i>0;i--){const j=rnd()*(i+1)|0;[ord[i],ord[j]]=[ord[j],ord[i]]}const a=new Float32Array(40*4),b=new Float32Array(40*4);for(let i=0;i<40;i++){for(let k=0;k<4;k++)a[i*4+k]=(k==1?((i*7)%10+rnd())/10:rnd());const p=at();b.set([p[0],p[1],0,i+ord[i]*100],i*4)}vC=vao(a,b);
  /* 文字の中の点を近い順につないで星座にする */
  const n=small?74:92,ps=[];let tr=0;while(ps.length<n&&tr++<6000){const p=at();if(ps.every(q=>Math.hypot(q[0]-p[0],q[1]-p[1])>fs*(o.word.length>5?.11:.12)))ps.push(p)}ps.sort((a,b)=>a[0]-b[0]);const S=[],U=[];const inside=(x,y)=>{const i=Math.round((x+tw/2)*Q),j=Math.round((-y+th/2)*Q);return im[(j*tw*Q+i)*4+3]>60};
  ps.forEach((p,i)=>{ps.map((q,j)=>[Math.hypot(q[0]-p[0],q[1]-p[1]),j]).filter(q=>q[1]>i).sort((a,b)=>a[0]-b[0]).slice(0,3).forEach(([d,j])=>{if(d>fs*.36)return;const q=ps[j];for(let k=1;k<6;k++)if(!inside(p[0]+(q[0]-p[0])*k/6,p[1]+(q[1]-p[1])*k/6))return;S.push(p[0],p[1],q[0],q[1]);U.push((p[0]+tw/2)/tw,0,0,0)})});nL=S.length/4;vL=vao(new Float32Array(S),new Float32Array(U));
  ph=g.createTexture();g.bindTexture(g.TEXTURE_2D,ph);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,o.photos);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)}
 const KX=Math.min(1,np/(Q*Q)/(N*frac*(mode===2?.45:1)*11)*(mode===2?.9:mode===1?2.3:1.5)),KG=Math.min(.8,.30*42000/N*(W*H)/(1280*720));
 const fbo=(w,h)=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,hdr?g.RGBA16F:g.RGBA8,w,h,0,g.RGBA,hdr?g.HALF_FLOAT:g.UNSIGNED_BYTE,null);for(const[a,b]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,b);const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE){if(hdr){hdr=false;return fbo(w,h)}}return{t,f,w,h}};
 let sc,nb,bl=[],rb;const size=k=>{for(const f of[sc,nb,...bl.flat()])if(f){g.deleteFramebuffer(f.f);g.deleteTexture(f.t)}if(rb)g.deleteRenderbuffer(rb);BW=cv.width=Math.round(W*dpr*k);BH=cv.height=Math.round(H*dpr*k);
  sc=fbo(BW,BH);rb=g.createRenderbuffer();g.bindRenderbuffer(g.RENDERBUFFER,rb);g.renderbufferStorage(g.RENDERBUFFER,g.DEPTH_COMPONENT16,BW,BH);g.bindFramebuffer(g.FRAMEBUFFER,sc.f);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,rb);
  nb=fbo(Math.ceil(BW/3),Math.ceil(BH/3));bl=[4,10,24].map(k=>[0,0].map(()=>fbo(Math.max(2,BW/k|0),Math.max(2,BH/k|0))))};size(1);
 const to=(f)=>{g.bindFramebuffer(g.FRAMEBUFFER,f?f.f:null);g.viewport(0,0,f?f.w:BW,f?f.h:BH)},fsq=()=>{g.bindVertexArray(vF);g.disable(g.BLEND);g.drawArrays(g.TRIANGLE_STRIP,0,4)},bt=(u,x)=>{g.activeTexture(g.TEXTURE0+u);g.bindTexture(g.TEXTURE_2D,x)};
 const com=(P,t,c,cp,ex)=>{const u=P.u;g.useProgram(P.p);const f=(n,v)=>{if(u[n])g.uniform1f(u[n],v)};f("t",t);f("D",D);f("ex",ex);f("lit",LIT);f("bd",o.bday?1:0);f("kx",KX);f("kg",KG);if(u.V)g.uniform2fv(u.V,V);if(u.C)g.uniform3fv(u.C,c.c);if(u.Cp)g.uniform3fv(u.Cp,cp.c);if(u.R)g.uniformMatrix3fv(u.R,false,c.r);if(u.Rp)g.uniformMatrix3fv(u.Rp,false,cp.r);if(u.mode)g.uniform1i(u.mode,mode)};
 let cnt=N;
 function render(t,ex=0,exp=0){const c=cam(mode,t,D,V,ex),cp=cam(mode,t-.016,D,V,exp);
  to(nb);com(A.bg,t,c,cp,ex);fsq();to(sc);g.useProgram(A.bl.p);bt(0,nb.t);g.uniform1i(A.bl.u.s,0);g.uniform2f(A.bl.u.d,0,0);g.uniform1f(A.bl.u.th,0);fsq();
  g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
  g.clear(g.DEPTH_BUFFER_BIT);if(mode===2&&t<3.95){g.enable(g.DEPTH_TEST);com(A.c,t,c,cp,ex);bt(0,ph);g.uniform1i(A.c.u.ph,0);g.depthMask(true);g.bindVertexArray(vC);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,small?18:24)}
  g.depthMask(false);g.blendFunc(g.ONE,g.ONE);com(A.p,t,c,cp,ex);g.bindVertexArray(vP);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,cnt);g.depthMask(true);g.disable(g.DEPTH_TEST);
  if(mode===2&&t>2.5){com(A.l,t,c,cp,ex);g.bindVertexArray(vL);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,nL)}
  g.useProgram(A.bl.p);g.uniform1i(A.bl.u.s,0);let pv=sc.t;bl.forEach(([a,b],i)=>{to(a);bt(0,pv);g.uniform2f(A.bl.u.d,1/a.w,0);g.uniform1f(A.bl.u.th,i?0:.35);fsq();to(b);bt(0,a.t);g.uniform2f(A.bl.u.d,0,1/a.h);g.uniform1f(A.bl.u.th,0);fsq();pv=b.t});
  to(null);g.useProgram(A.co.p);[sc.t,...bl.map(x=>x[1].t)].forEach((x,i)=>bt(i,x));["s","b0","b1","b2"].forEach((n,i)=>g.uniform1i(A.co.u[n],i));
  const tf=mode===1?1.55:mode===2?.42:-9,d=t-tf,l=t-LIT;let fl=d>=0&&tf>0?(mode===1?.0:.0)*Math.exp(-d*5):0;if(l>=0)fl+=.02*Math.exp(-l*5);g.uniform1f(A.co.u.fl,fl);g.uniform1f(A.co.u.t,t);g.uniform1f(A.co.u.ca,.004+(mode===1?.006*sm(.3,1.5,t)*(1-sm(1.6,2.2,t)):0)+.006*ex);g.uniform1f(A.co.u.zb,(mode===1?.0*sm(.5,1.5,t)*(1-sm(1.55,1.9,t)):0)+.04*ex);fsq();g.activeTexture(g.TEXTURE0)}
 const api={render,LIT,END,stop(){api.dead=true;const e=g.getExtension("WEBGL_lose_context");setTimeout(()=>e&&e.loseContext(),50)}};
 if(o.manual)return api;
 /* 先に一度描いて準備を済ませる。重い端末では画素と粒を減らす。止まった分は飛ばさず続きから */
 for(const t of[1,2.9,3.3])render(t);
 let el=0,n=0,last=0,slow=0,lv=0,lit=false,exT=0,pe=0;
 api.info=()=>({lv,BW,BH,cnt});
 const loop=now=>{if(api.dead)return;const dt=last?now-last:0;last=now;n++;el+=Math.min(dt,n<20?34:70);
  if(n>4&&el<3000&&dt>24&&dt<400){if(++slow>5&&lv<3){lv++;slow=0;size([1,.75,.55,.45][lv]);cnt=Math.round(N*[1,.8,.6,.4][lv])}}else if(slow>0)slow-=.5;
  const t=el/1000;if(!lit&&t>=LIT){lit=true;o.onLit()}if(!exT&&(t>=END||o.isDone())){exT=now;o.done()}
  const ex=exT?cl((now-exT)/900):0;render(t,ex,pe);pe=ex;if(ex>0){w.style.transition="none";w.style.transform=`scale(${1/Math.max(.08,1-.30*ex*ex)})`;w.style.opacity=Math.max(0,1-ex*1.9)}if(ex<1)requestAnimationFrame(loop);else api.stop()};
 requestAnimationFrame(loop);return api}
return{start,supported}})();

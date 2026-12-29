/* 開く時の演出（WebGL2・その場で描く3D）。1 銀河ワープ／2 思い出の星座／3 オーロラと光の海／4 ペンライトの海／5 20年の星図盤／6 水面に映る名前／7 光の糸／8 花びらの夜／9 花火の夜／10 ランタンの夜空／11 雨上がりの窓／12 文字の向こうの光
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
/* 追加の演出：4 ペンライトの海／5 20年の星図盤／6 水面に映る名前／7 光の糸／8 花びらの夜 */
const CAPV=HEAD+`layout(location=0) in vec2 q;layout(location=1) in vec4 s;layout(location=2) in vec4 T;out vec2 l;out float len;out vec4 col;
void cap(vec2 A,vec2 B,float z){vec2 d=B-A;float L=length(d);d=L>.01?d/L:vec2(1.,0.);l=vec2((q.x*.5+.5)*(L+6.*z)-3.*z,q.y*3.*z)/z;len=L/z;vec2 n=vec2(-d.y,d.x);gl_Position=vec4((A+d*(l.x*z)+n*(l.y*z))/(V*.5),0.,1.);}
vec2 sc(vec4 a){return a.xy/a.w*V*.5;}
`;
const CAPF=`#version 300 es
precision highp float;in vec2 l;in float len;in vec4 col;out vec4 o;void main(){float x=l.x-clamp(l.x,0.,len);float d=length(vec2(x,l.y));o=vec4(col.rgb*(exp(-d*d*1.15)+.14*exp(-d*1.35)),0.);}`;
/* 背景の小さな星（5・7・8） */
const STV=CAPV+`uniform float sa;void main(){vec4 a=prj(vec3((s.xy-.5)*V*2.3,-D*(.2+1.6*s.z)),C,R);vec2 p=sc(a);float tw=.55+.45*sin(t*(.8+1.6*s.w)+s.x*60.);cap(p,p,.55+.9*s.w*s.w*s.w);col=vec4(mix(vec3(.55,.70,1.),vec3(1.,.86,.78),step(.55,fract(s.w*7.3)))*tw*sa*(.18+.75*s.w*s.w),1.);}`;
/* 4 ペンライト */
const PLV=CAPV+`void main(){float row=floor(s.y*58.)/58.;vec3 b;float z=D*(.42-2.65*row);
 if(T.w<.5)b=vec3((s.x-.5)*V.x*2.1+(s.z-.5)*20.,-V.y*.37+s.w*8.,z);else{float si=s.x<.5?-1.:1.,k=floor(T.x*13.)/13.;float ph=mix(.40,1.75,floor(s.y*64.+.5)/64.+(s.z-.5)*.008),rr=1.+k*.42;b=vec3(si*sin(ph)*max(V.x*1.18,V.y*.80)*rr,-V.y*.31+k*V.y*(V.x>V.y?.62:.50),-D*.55-cos(ph)*D*1.75*rr);}
 vec3 b0=vec3(0.,-V.y*.37,D*.02);bool one=gl_InstanceID==0;if(one)b=b0;
 vec3 dd=(b-b0)/vec3(max(V.x,V.y*.8)*.8,V.y,D);float d=length(dd*vec3(1.,.5,1.));float at=one?.35:1.0+d*.62+.22*s.w;float on=sm(0.,.35,t-at);
 float a=.30*sin(t*2.1+b.x*.0016+b.z*.0011+(s.z-.5)*.9)*sm(.8,2.,t)+(s.w-.5)*.22;float L=V.y*.030*(.85+.3*s.z);
 vec4 A=prj(b,C,R),B=prj(b+vec3(sin(a),cos(a),0.)*L,C,R);if(A.w<D*.2||on<.004){gl_Position=vec4(2.,2.,2.,1.);return;}
 float per=D/A.w;cap(sc(A),sc(B),clamp(1.7*per,.6,4.));vec3 c=mix(vec3(1.,.56,.42),vec3(1.,.70,.60),s.z);c=mix(c,vec3(1.,.90,.84),step(.93,fract(s.w*31.)));
 float fog=mix(T.w>.5?.62:.40,1.,sm(.28,.95,per));col=vec4(c*on*fog*(1.+1.4*exp(-max(0.,t-at-.2)*3.5))*(one?1.5:.95)*(1.-.35*sm(lit,lit+.8,t)),1.);}`;
const PLB=HEAD+`in vec2 v;out vec4 o;void main(){vec2 p=(v-.5)*V,u=p/min(V.x,V.y);vec3 c=mix(vec3(.010,.010,.024),vec3(.004,.005,.014),v.y);
 float k=sm(1.9,3.5,t),top=.5*V.y/min(V.x,V.y)+.12,asp=V.x/min(V.x,V.y);for(int i=0;i<6;i++){float f=(float(i)-2.5)/2.5;vec2 a=vec2(f*.42*asp,top);float an=(-f*.42+.10*sin(t*.55+f*3.))*(V.x>V.y?1.:.42);vec2 d=vec2(sin(an),-cos(an));vec2 r=u-a;float y=dot(r,d),x=dot(r,vec2(d.y,-d.x));if(y>0.){float w=.012+y*.085;c+=mix(vec3(.42,.55,1.),vec3(1.,.62,.50),.5+.5*sin(float(i)*2.1))*exp(-x*x/(w*w))*exp(-y*1.25)*.17*k;}}
 vec2 e=vec2(u.x*.9,(p.y+V.y*.115)/min(V.x,V.y));c+=vec3(1.,.55,.42)*(exp(-abs(e.y)*20.)*exp(-u.x*u.x*7./asp)*.30+exp(-dot(e,e)*6.)*.13)*sm(1.2,3.2,t);
 c+=vec3(.5,.22,.18)*sm(1.,2.4,t)*exp(-pow((v.y-.20)*4.6,2.))*.16;o=vec4(c,1.);}`;
/* 文字（st 4：電光掲示の点 5：輪郭→塗り） */
const WDF=HEAD+`in vec2 v;out vec4 o;uniform sampler2D mk,ol;uniform vec2 ts;uniform int mode;void main(){vec2 p=(v-.5)*V*(1.-.3*ex*ex);vec2 a=vec2(p.x/ts.x+.5,.5-p.y/ts.y);if(a.x<0.||a.x>1.||a.y<0.||a.y>1.){o=vec4(0.);return;}float m=texture(mk,a).a,fade=1.-.75*sm(lit,lit+.8,t);vec3 c=vec3(0.);
 if(mode==4){float g=ts.y/62.;vec2 ce=(floor(p/g)+.5)*g;float mm=texture(mk,vec2(ce.x/ts.x+.5,.5-ce.y/ts.y)).a;float h=fract(sin(dot(ce,vec2(12.98,78.2)))*43758.5);float on=sm(0.,.35,t-2.45-.75*a.x-.35*h);float dt=1.-smoothstep(.28,.50,length((p-ce)/g));float so=sm(3.35,3.95,t);c=vec3(1.,.80,.70)*mix(mm*dt*1.15,m*.95,so)*on*(1.+.7*exp(-max(0.,t-2.8-.75*a.x-.35*h)*5.));}
 else{float l=texture(ol,a).a,x=t*.95-2.62;float hd=x-a.x;c=vec3(1.,.76,.64)*l*sm(0.,.10,hd)*(1.+2.2*exp(-max(hd,0.)*14.))*.95+vec3(1.,.88,.82)*m*.85*sm(3.25,3.95,t);}
 o=vec4(c*fade,0.);}`;
/* 5 星図盤 */
const DLV=HEAD+`layout(location=0) in vec2 q;uniform float ro,rad;uniform vec2 tl;out vec2 u;out vec2 wp;void main(){u=q;float c=cos(ro),s=sin(ro);vec2 p=mat2(c,s,-s,c)*q*rad;wp=p/rad;vec3 w=vec3(p,0.);w=vec3(w.x,w.y*cos(tl.x)-w.z*sin(tl.x),w.y*sin(tl.x)+w.z*cos(tl.x));w=vec3(w.x*cos(tl.y)+w.z*sin(tl.y),w.y,-w.x*sin(tl.y)+w.z*cos(tl.y));gl_Position=prj(w,C,R);}`;
const DLF=HEAD+`in vec2 u,wp;out vec4 o;uniform sampler2D tx;uniform float rv,al,hi;void main(){vec4 c=texture(tx,vec2(u.x*.5+.5,.5-u.y*.5));float a=atan(wp.x,wp.y)/(2.*PI);a=a<0.?a+1.:a;float k=sm(0.,.06,rv*1.08-a);float hd=exp(-abs(rv*1.08-a-.02)*50.)*step(rv,.995);float tp=exp(-pow(atan(wp.x,wp.y)*5.5,2.))*step(0.,wp.y);o=vec4(c.rgb*(k*al*(1.+hi*tp*3.2)+hd*k*.9),0.);}`;
const YRF=HEAD+`in vec2 v;out vec4 o;uniform sampler2D yt;uniform float yi,yh,ya;uniform vec2 yw;void main(){vec2 p=(v-.5)*V;if(abs(p.x)>yw.x*.5||abs(p.y)>yh*.9){o=vec4(0.);return;}float y=yi+.5-p.y/yh;vec4 c=texture(yt,vec2(p.x/yw.x+.5,y/21.));if(y<0.||y>21.)c*=0.;o=vec4(c.rgb*exp(-pow(abs(p.y)/(yh*.46),4.))*ya,0.);}`;
/* 6 水面 */
const WTF=HEAD+`in vec2 v;out vec4 o;uniform sampler2D mk;uniform vec2 ts;uniform float fs;
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float M(vec2 p){vec2 a=vec2(p.x/ts.x+.5,.5-p.y/ts.y);vec2 e=step(vec2(0.),a)*step(a,vec2(1.));return textureLod(mk,clamp(a,0.,1.),0.).a*e.x*e.y;}
vec3 st(vec2 p){vec3 c=vec3(0.);for(int k=0;k<2;k++){float g=k==0?46.:27.;vec2 q=p/g+float(k)*17.,i=floor(q);float h=hs(i);if(h>.72){vec2 f=fract(q)-.5-(vec2(hs(i+3.1),hs(i+7.7))-.5)*.7;float r=(k==0?.9:.55)+.7*hs(i+9.);float d=length(f*g)/r;c+=mix(vec3(.6,.75,1.),vec3(1.,.86,.78),hs(i+5.))*exp(-d*d)*(.45+.55*sin(t*(1.+h*2.)+h*90.))*(k==0?.8:.5);}}return c;}
vec3 sky(vec2 p,float yh){float y=(p.y-yh)/V.y;vec3 c=mix(vec3(.030,.040,.095),vec3(.005,.008,.022),clamp(y*2.2,0.,1.));float gl=sm(1.4,3.6,t);c+=vec3(1.,.52,.40)*exp(-max(y,0.)*9.)*exp(-pow(p.x/(V.x*.42+fs),2.))*(.05+.17*gl);c+=vec3(.25,.35,.9)*.05*smoothstep(.45,.9,ns(p/V.y*3.+3.));return c;}
void main(){vec2 p=(v-.5)*V*(1.-.3*ex*ex);float yh=-fs*.50;float t0=1.25;vec2 im=vec2(0.,yh-V.y*.17);vec2 sp=im+vec2(V.x*.34+V.y*.10,V.y*.72);float w1=sm(2.55,3.55,t);
 float F=D,hc=V.y*.30;vec3 c;
 float k=clamp((t-.25)/(t0-.25),0.,1.);k=k*k*(1.6-.6*k);vec2 hd=mix(sp,im,k),dr=normalize(im-sp);
 vec2 r=p-hd;float al=dot(r,-dr),pe=length(r+dr*al);float str=(exp(-pe*pe*.5)*exp(-max(al,0.)/(V.y*.10))*step(0.,al)+exp(-dot(r,r)*.10)*1.3)*sm(.2,.5,t)*(1.-sm(t0-.02,t0+.06,t));
 if(p.y>yh){float h=(p.y-yh)/fs;c=sky(p,yh)+st(p)*sm(0.,1.,t)*smoothstep(0.,.25,(p.y-yh)/V.y+.03);float m=M(p),e=w1*1.25-h*.95;float rv=sm(0.,.22,e);c+=vec3(1.,.84,.76)*m*rv*(.95+1.1*exp(-pow((e-.12)*7.,2.)))*(1.-.75*sm(lit,lit+.8,t));}
 else{float dy=max(yh-p.y,.6),Z=hc*F/dy,X=p.x*Z/F;float di=yh-im.y,Z0=hc*F/di;vec2 g=vec2(X,Z-Z0);float d=length(g)+1e-3,ta=max(0.,t-t0);
  vec2 sl=vec2(0.);float cs=V.y*1.15,wl=V.y*.115;float ph=(d-cs*ta)/wl*6.283;float en=exp(-pow((d-cs*ta*.62)/(V.y*(.12+.55*ta)),2.))*exp(-ta*.80)*step(.001,ta)*sm(0.,.2,ta);sl+=g/d*cos(ph*.9)*en*1.0;
  float am=.20*exp(-max(0.,t-1.6)*.55)+.035;vec2 P=vec2(X,Z)/V.y;sl+=am*vec2(ns(P*vec2(3.,7.)+vec2(t*.5,t*.9))-.5+.5*(ns(P*vec2(8.,17.)-vec2(t*.7,-t*1.3))-.5),ns(P*vec2(3.5,8.)+vec2(9.-t*.4,t*1.1))-.5+.5*(ns(P*vec2(7.,19.)+vec2(t*.6,t*1.5))-.5));
  float at=min(1.,Z0/Z*1.4);vec2 q=vec2(p.x+sl.x*V.y*.10*at,2.*yh-p.y+sl.y*V.y*.16*at);q.y=max(q.y,yh+.5);
  float fr=mix(.92,.42,clamp(dy/(V.y*.40),0.,1.));c=sky(q,yh)*fr+st(q)*.35*sm(0.,1.,t)*fr;
  float I=sm(1.55,2.75,t),m=0.;for(int i=-2;i<=2;i++)m+=M(q+vec2(0.,float(i)*fs*.018*(1.+dy/fs)));m*=.2;c+=vec3(1.,.66,.54)*m*I*fr*(.95-.35*sm(2.8,3.6,t));
  c+=vec3(1.,.72,.60)*en*pow(max(0.,cos(ph*.9)),3.)*.42*at;c+=vec3(1.,.80,.70)*exp(-d*d/(V.y*V.y*.004*(1.+ta*40.)))*exp(-ta*3.)*step(.001,ta)*.8;
  float mr=length((p-vec2(hd.x,2.*yh-hd.y))*vec2(1.,.35));str+=exp(-mr*mr*.02)*.35*sm(.4,1.,t)*(1.-step(t0,t));}
 c+=vec3(1.,.55,.42)*exp(-abs(p.y-yh)/(V.y*.004))*exp(-pow(p.x/(V.x*.36),2.))*.28*sm(1.2,2.8,t);c+=vec3(1.,.88,.80)*str*1.5;o=vec4(c,1.);}`;
/* 7 光の糸 */
const THV=CAPV+`uniform float sg;uniform vec2 ts;out vec2 mu;out vec2 mb;
vec3 P(float u,float w,float bk){float x=(u-.5)*V.x*1.55;float A=V.y*(V.x>V.y?1.:.72);float tw=sin(u*4.4+t*.55+bk*2.1+.5);vec3 a=vec3(x,sin(u*5.2-t*.75+bk*2.4)*A*.15+w*A*.20*tw+bk*A*.05,cos(u*4.4+t*.55+bk*2.1)*w*D*.22);
 if(bk>.5)return a;float b=eio((t-1.95-.30*abs(w)-.25*u)/1.45);vec3 g=vec3((u-.5)*ts.x*1.12,w*ts.y*.36,0.);return mix(a,g,b);}
void main(){float w=s.x,bk=s.y,u0=T.x,u1=T.x+1./sg;vec4 a=prj(P(u0,w,bk),C,R),b=prj(P(u1,w,bk),C,R);vec2 A=sc(a),B=sc(b);cap(A,B,bk>.5?.62:mix(.70,.62,sm(2.,3.2,t)));l.x=clamp(l.x,-3.,len+3.);
 float hq=clamp((t-.15+(bk>.5?-.25:0.)-.22*s.z)/1.95,0.,1.);float hd=1.12*(1.-pow(1.-hq,2.2));float k=sm(0.,.03,hd-u0);float wv=eio((t-1.95-.30*abs(w)-.25*u0)/1.45);
 vec3 c=mix(vec3(1.,.50,.36),vec3(1.,.72,.60),.5+.5*sin(u0*7.+w*1.5));c=mix(c,vec3(.45,.55,1.),bk>.5?.85:.55*sm(.35,1.,abs(w))*(1.-wv));c=mix(c,vec3(1.,.80,.70),wv*.8);
 float e=sin(u0*22.-t*3.+s.z*6.283);float fl=.55+.45*e*e;float I=(bk>.5?.13*(1.-.6*sm(2.6,3.8,t)):mix(.27,.62,wv))*fl*(1.+3.*exp(-max(0.,hd-u0)*22.)*step(hd,1.1))*sm(0.,.10,u0+wv)*sm(0.,.10,1.-u0+wv);
 col=vec4(c*k*I*(1.-(bk>.5?0.:.75)*sm(lit,lit+.8,t)),1.);vec2 m=mix(A,B,q.x*.5+.5)/(1.+.0*ex);mu=vec2(m.x/ts.x+.5,.5-m.y/ts.y);mb=vec2(bk>.5?0.:sm(.72,1.,wv),0.);}`;
const THF=`#version 300 es
precision highp float;in vec2 l,mu,mb;in float len;in vec4 col;out vec4 o;uniform sampler2D mk;void main(){if(l.x<0.||l.x>len)discard;float d=abs(l.y);float m=texture(mk,mu).a;o=vec4(col.rgb*(exp(-d*d*1.15)+.10*exp(-d*1.35))*mix(1.,m,mb.x),0.);}`;
/* 8 花びら */
const HPV=HEAD+`layout(location=0) in vec2 q;layout(location=1) in vec4 s;layout(location=2) in vec4 T;out vec2 e;out vec4 col;out float bl,gw;
void main(){bool on=T.w>.5;float sp=.6+.8*s.z;/* 風に乗って流れ、中心をゆるく回り、文字に舞い降りる */
 float g=t*.30*sp+s.x;vec3 a=vec3((fract(g*.42+s.w)-.5)*V.x*1.9,0.,(s.y-.5)*D*1.35);float M=max(V.x,V.y)*.5;a.y=sin(a.x/V.x*4.2+s.y*2.2)*V.y*.15+(s.z-.5)*V.y*.85-(a.x/V.x)*V.y*.20+sin(t*1.3*sp+s.w*30.)*14.;
 float an=s.x*6.283+t*(.34+.22*s.y),rr=(.30+.62*s.z);vec3 b=vec3(cos(an)*rr*V.x*(V.x>V.y?.62:.86),sin(an)*rr*V.y*(V.x>V.y?.34:.20)+sin(an*2.+s.w*6.)*V.y*.045,sin(an+.8)*D*.34);
 vec3 p=mix(a,b,(on?.9:.62)*sm(.5+.5*s.w,3.0+.4*s.w,t));float k=0.;if(on){k=sm(1.75+.7*s.w,3.15+.7*s.w,t);p=mix(p,T.xyz,k)+vec3(sin(s.z*30.+k*5.),cos(s.w*30.+k*4.),0.)*sin(k*PI)*V.y*.05;}else p.y-=V.y*.10*sm(2.8,4.6,t)*(.4+s.z);
 float S=mix((on?.62:1.)*V.y*(.0095+.0095*s.w)*(V.x>V.y?1.15:.95),T.z*0.+T.w*(.72+.5*s.z),k);float f=1.-k*.75;vec3 r=vec3(t*(.6+.8*s.x)*sp+s.x*40.,t*(.5+.7*s.y)*sp+s.y*40.,s.z*40.+t*.5);r.xy=mix(r.xy,vec2(.35*sin(t*1.5+s.x*20.),.35*cos(t*1.3+s.y*20.)),k);
 vec2 h=q*vec2(.82,1.)*S;h=mat2(cos(r.z),sin(r.z),-sin(r.z),cos(r.z))*h;vec3 w=vec3(h,0.),n=vec3(0.,0.,1.);w=vec3(w.x,w.y*cos(r.x),w.y*sin(r.x));n=vec3(0.,-sin(r.x),cos(r.x));w=vec3(w.x*cos(r.y)+w.z*sin(r.y),w.y,-w.x*sin(r.y)+w.z*cos(r.y));n=vec3(n.x*cos(r.y)+n.z*sin(r.y),n.y,-n.x*sin(r.y)+n.z*cos(r.y));
 vec4 P=prj(p+w,C,R);gl_Position=P;if(P.w<D*.14)gl_Position=vec4(2.,2.,2.,1.);e=q;bl=mix(clamp(abs(P.w/D-1.)*.55-.06,.0,.55),0.,k);float li=.42+.58*abs(dot(n,normalize(vec3(.35,.6,.75))));
 vec3 c=mix(vec3(1.,.60,.52),vec3(1.,.84,.78),s.z);col=vec4(c*mix(li*.80,1.05,k),sm(.05+.5*s.y,.8+.5*s.y,t)*mix(mix(.9,.45,sm(D*1.1,D*1.7,P.w)),1.,k)*(on?1.-.8*sm(lit,lit+.8,t):1.-.35*sm(3.2,4.2,t)));gw=k;}`;
const HPF=`#version 300 es
precision highp float;in vec2 e;in vec4 col;in float bl,gw;out vec4 o;void main(){vec2 p=e;float y=p.y*.5+.5;float w=.86*pow(max(sin(3.14159*pow(clamp(y,0.,1.),.72)),0.),.72)*.92;float no=.20*exp(-p.x*p.x*42.);float d=max(abs(p.x)-w,y-(.985-no));float a=1.-smoothstep(-.10-bl,.03+bl*.25,d);if(a<.01)discard;a*=1.-bl*.55;vec3 c=col.rgb*(mix(1.06,.80,exp(-y*2.6))-.10*exp(-abs(p.x)*26.)*(1.-y));c=mix(c,vec3(1.,.80,.72)*1.05,gw*.6);o=vec4(c,1.)*a*col.a;}`;
const FBF=HEAD+`in vec2 v;out vec4 o;uniform int mode;
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 u=(v-.5)*V/min(V.x,V.y);vec3 c=mix(vec3(.004,.006,.016),vec3(.012,.018,.046),v.y);float n=0.,am=.5;vec2 z=u*1.5+t*.04+2.*ns(u*1.1+3.);for(int i=0;i<5;i++){n+=am*ns(z);z=mat2(1.6,1.2,-1.2,1.6)*z+3.1;am*=.5;}vec3 k=mode==5?vec3(.10,.14,.42):mode==7?vec3(.20,.09,.20):vec3(.30,.12,.16);c+=k*smoothstep(.30,.95,n)*sm(0.,2.,t)*.55;c+=(mode==5?vec3(.55,.34,.34):vec3(1.,.45,.36))*exp(-dot(u*vec2(.75,1.3),u*vec2(.75,1.3))*5.)*.16*sm(1.8,3.6,t);o=vec4(c,1.);}`;
/* 9 花火の夜 */
const HNV=CAPV+`vec3 shc(float i,out float tb,out float rb){float a=fract(sin(i*12.9898+4.1)*43758.5),b=fract(sin(i*78.233+1.7)*43758.5),c=fract(sin(i*39.42+8.3)*43758.5);tb=.55+i*.27+.10*a;rb=min(V.x,V.y)*(.34+.20*b);if(i<.5)rb=min(V.x,V.y)*.56;
 float sd=mod(i,2.)<.5?-1.:1.;return i<.5?vec3(0.,V.y*.17,-D*.10):vec3(sd*V.x*(.12+.24*a),V.y*(.03+.29*c),-D*(.05+.45*b));}
vec3 P(float x,out float age,out float up,out float b){float tb,rb;vec3 c=shc(T.z,tb,rb);age=x-tb;float h=s.y*2.-1.,k=sqrt(1.-h*h),a=s.x*6.2832;vec3 d=vec3(cos(a)*k,h,sin(a)*k);float g=max(age,0.);
 vec3 p=c+d*rb*(1.-exp(-2.7*g))*(.86+.16*s.z);p.y-=V.y*.050*g*g;up=clamp((age+.62)/.62,0.,1.);if(age<0.)p=vec3(c.x+sin(up*9.+T.z)*2.,mix(-V.y*.60,c.y,1.-pow(1.-up,2.2)),c.z);
 b=0.;if(T.w>.5){b=eio((x-1.75-.75*s.w)/1.25);p=mix(p,vec3(T.xy,0.)+vec3(sin(x*1.7+s.x*40.),cos(x*1.4+s.y*40.),0.)*.6,b)+vec3(cos(s.x*20.+b*4.),sin(s.y*20.+b*4.),0.)*sin(b*PI)*V.y*.05;}return p;}
void main(){float g,u,b,g2,u2,b2;vec3 p=P(t,g,u,b),q0=P(t-(g<0.?.09:.045),g2,u2,b2);if(g>=0.&&g2<0.)q0=p;vec4 A=prj(p,C,R),B=prj(q0,C,R);bool lead=fract(s.w*91.7)<.012;
 if(A.w<D*.1||B.w<D*.1||(g<0.&&(!lead||u<=0.))){gl_Position=vec4(2.,2.,2.,1.);return;}
 float per=clamp(D/A.w,.3,2.);cap(sc(B),sc(A),(g<0.?1.1:mix(.62+.75*s.w*s.w,.72,b))*per);
 float i=mod(T.z,4.);vec3 k=i<.5?vec3(1.,.60,.46):i<1.5?vec3(.48,.64,1.):i<2.5?vec3(1.,.80,.52):vec3(1.,.50,.66);k=mix(k,vec3(1.,.93,.86),max(exp(-max(g,0.)*4.5),.12));k=mix(k,vec3(1.,.80,.72),b);
 float tw=.55+.45*sin(t*(9.+8.*s.z)+s.x*70.);float f=g<0.?.9*u:exp(-g*(T.w>.5?.75:1.45))*mix(1.,tw,sm(.5,1.4,g))*1.05;float I=mix(f,.42+.14*tw,b);
 col=vec4(k*I*(1.+1.6*exp(-max(g,0.)*9.)*step(0.,g))*(T.w>.5?1.-.6*sm(lit,lit+.8,t):1.)/(1.+len*.035),1.);}`;
const HNB=HEAD+`in vec2 v;out vec4 o;void main(){vec2 p=(v-.5)*V;vec3 c=mix(vec3(.016,.016,.045),vec3(.004,.006,.018),smoothstep(0.,.8,v.y));
 for(int i=0;i<8;i++){float f=float(i),a=fract(sin(f*12.9898+4.1)*43758.5),b=fract(sin(f*78.233+1.7)*43758.5),h=fract(sin(f*39.42+8.3)*43758.5),tb=.55+f*.27+.10*a,g=t-tb;if(g<0.)continue;float sd=mod(f,2.)<.5?-1.:1.;vec2 q=i==0?vec2(0.,V.y*.17):vec2(sd*V.x*(.12+.24*a),V.y*(.03+.29*h));float d=length(p-q)/min(V.x,V.y);float m=mod(f,4.);vec3 k=m<.5?vec3(1.,.55,.42):m<1.5?vec3(.40,.55,1.):m<2.5?vec3(1.,.72,.45):vec3(1.,.42,.58);
  c+=k*exp(-g*2.1)*sm(0.,.06,g)*(exp(-d*4.2)*.16+.030*smoothstep(.55,0.,v.y));}
 c+=vec3(1.,.50,.40)*exp(-dot(p,p)/(V.x*V.x*.09))*.10*sm(2.4,3.6,t);
 float X=p.x/min(V.x,V.y)*9.,ix=floor(X),hh=fract(sin(ix*91.7)*4375.5);float sk=.035+.045*hh+.012*step(.5,fract(sin(ix*17.3)*917.1));if(v.y<sk){vec2 w=vec2(fract(X)*5.,v.y*V.y/7.);vec2 iw=floor(w),fw=fract(w);float on=step(.74,fract(sin(dot(iw+ix*7.,vec2(12.98,78.2)))*43758.5))*step(.25,fw.x)*step(fw.x,.75)*step(.3,fw.y)*step(fw.y,.75);c=c*.22+vec3(1.,.74,.52)*on*.30*sm(0.,.8,t);}o=vec4(c,1.);}`;
/* 10 ランタンの夜空 */
const LTV=HEAD+`layout(location=0) in vec2 q;layout(location=1) in vec4 s;layout(location=2) in vec4 T;out vec2 e;out float al,fl,sf;
void main(){float z=mix(D*.42,-D*3.4,pow(T.x,.62)),w=D-z,sc=w/D;vec3 p;p.x=(s.x-.5)*V.x*1.25*sc+sin(t*(.5+.4*s.z)+s.w*30.)*V.x*.02;float sp=V.y*(.13+.07*s.z);p.y=-V.y*.62*sc-V.y*.06+(s.y*1.15*sc)*V.y+sp*(t-2.1);p.z=z;
 float S=min(V.x,V.y)*(.050+.018*s.w)*(V.x>V.y?.85:1.12),r=.10*sin(t*(1.1+.5*s.x)+s.y*20.);vec2 k=q*vec2(1.15,1.35)*S;k=mat2(cos(r),sin(r),-sin(r),cos(r))*k;gl_Position=prj(p+vec3(k,0.),C,R);e=q*vec2(1.15,1.35);float per=D/w;
 fl=.90+.10*sin(t*(7.+4.*s.z)+s.w*50.);sf=.03+.10*smoothstep(1.25,1.7,per)+.05*smoothstep(.5,.25,per);vec4 c0=prj(p,C,R);vec2 n=c0.xy/c0.w;float mid=exp(-pow(n.y*V.y/(V.y*.17),2.))*smoothstep(.75,.45,abs(n.x));
 al=sm(.05+.5*T.x,.9+.6*T.x,t)*mix(.42,1.,smoothstep(.22,.9,per))*(1.-.90*mid*sm(1.7,3.1,t))*(1.-.30*sm(3.4,4.4,t));if(w<D*.3)gl_Position=vec4(2.,2.,2.,1.);}`;
const LTF=`#version 300 es
precision highp float;in vec2 e;in float al,fl,sf;out vec4 o;void main(){float y=e.y;float hw=mix(.50,.74,smoothstep(-.95,.35,y));hw*=1.-.30*smoothstep(.55,.98,y);vec2 d=vec2(abs(e.x)-hw,abs(y)-.92);float ds=max(d.x,d.y)+.10*smoothstep(-.14,0.,d.x)*smoothstep(-.14,0.,d.y);float m=1.-smoothstep(-sf,sf,ds);
 float x=e.x/hw;float g=exp(-pow((y+.62)*1.05,2.))*(1.-.35*x*x);vec3 c=mix(vec3(.62,.17,.09),vec3(1.,.56,.27),clamp(g*1.25,0.,1.));c=mix(c,vec3(1.,.86,.62),exp(-dot(vec2(e.x*2.1,y+.70),vec2(e.x*2.1,y+.70))*5.5));c*=.86+.14*smoothstep(.0,.14,abs(fract(x*1.5+.5)-.5));
 float ha=exp(-max(ds,0.)*5.5)*(1.-smoothstep(.0,.22,ds))*.10;o=vec4((c*m*.86+vec3(1.,.50,.26)*ha)*fl,m)*al;}`;
const LDV=CAPV+`vec3 P(float x){float z0=-D*(.4+2.6*s.z),w=(D-z0)/D;vec3 a=vec3((s.x-.5)*V.x*1.3*w,(-.60+s.y*.75)*V.y*w+V.y*.15*x,z0);a.x+=sin(x*.9+s.w*30.)*8.;float b=eio((x-1.45-.95*s.w)/1.5);vec3 g=vec3(T.xy+vec2(sin(x*1.5+s.x*40.),cos(x*1.2+s.y*40.))*.6,0.);return mix(a,g,b)+vec3(sin(s.x*25.+b*4.)*.6,.6,0.)*sin(b*PI)*V.y*.07;}
void main(){vec4 A=prj(P(t),C,R),B=prj(P(t-.03),C,R);float b=eio((t-1.45-.95*s.w)/1.5);cap(sc(B),sc(A),mix(.65+.5*s.y,.74,b));float tw=.7+.3*sin(t*(3.+3.*s.z)+s.x*60.);vec3 c=mix(vec3(1.,.52,.26),vec3(1.,.80,.66),b*.85+.15*s.y);col=vec4(c*mix(.30*sm(.2,1.4,t),.52,b)*tw*(1.-.6*sm(lit,lit+.8,t)),1.);}`;
const LTB=HEAD+`in vec2 v;out vec4 o;float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(hs(vec2(i,3.)),hs(vec2(i+1.,3.)),f);}
void main(){float x=(v.x-.5)*V.x/min(V.x,V.y),y=v.y;vec3 c=mix(vec3(.105,.045,.075),vec3(.022,.024,.075),smoothstep(.02,.42,y));c=mix(c,vec3(.005,.007,.026),smoothstep(.30,1.,y));c+=vec3(1.,.42,.22)*exp(-pow((y-.10)*7.,2.))*.12*sm(0.,1.6,t);c+=vec3(1.,.50,.34)*exp(-(x*x*3.+pow((y-.5)*V.y/min(V.x,V.y),2.)*9.))*.10*sm(2.,3.5,t);
 float h1=.120+.075*n1(x*2.3+4.)+.022*n1(x*8.),h2=.055+.060*n1(x*3.1+19.)+.014*n1(x*13.);c=mix(c,vec3(.030,.020,.045),smoothstep(.004,-.004,y-h1));c=mix(c,vec3(.010,.008,.020),smoothstep(.003,-.003,y-h2));o=vec4(c,1.);}`;
/* 11 雨上がりの窓：くもったガラスを指でなぞる */
const WNF=HEAD+`in vec2 v;out vec4 o;uniform sampler2D mk;uniform vec2 ts;uniform float fs;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float M(vec2 p,float l){vec2 a=vec2(p.x/ts.x+.5,.5-p.y/ts.y);vec2 e=step(vec2(0.),a)*step(a,vec2(1.));return textureLod(mk,clamp(a,0.,1.),l).a*e.x*e.y;}
vec3 city(vec2 p,float sf){vec3 c=mix(vec3(.050,.032,.062),vec3(.010,.014,.042),smoothstep(-.35,.45,p.y));float mn=min(V.x,V.y)/V.y;for(int k=0;k<3;k++){float fk=float(k),g=mn*(.30-.075*fk);vec2 q=p/g+vec2(fk*7.3+t*.035*(1.+fk*.5),fk*3.1),i0=floor(q);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 i=i0+vec2(float(x),float(y));float h=hs(i+fk*11.);if(h<.42)continue;vec2 o_=vec2(hs(i+3.1),hs(i+7.7));float d=length(q-i-.15-.7*o_),r=.24+.20*hs(i+5.3);float yy=(i.y+.5-fk*3.1)*g;float a=smoothstep(.44,-.10,yy)*(.55+.45*sin(t*(.6+h)+h*70.));float m=smoothstep(r+sf,r-sf,d)*(.72+.28*smoothstep(r*.5,r,d));float w=hs(i+9.9);c+=(w<.42?vec3(1.,.55,.36):w<.62?vec3(1.,.78,.52):w<.80?vec3(.42,.58,1.):vec3(1.,.40,.50))*m*a*.40;}}return c;}
void main(){vec2 p=(v-.5)*V*(1.-.3*ex*ex);float px=1./V.y;vec2 u=p*px;float in_=sm(0.,.9,t);
 float hd=(t-1.05)/2.15;hd=hd*1.10;vec2 a=vec2(p.x/ts.x+.5,.5-p.y/ts.y);float wob=.030*sin(a.y*7.+floor(a.x*4.)*2.);float rv=sm(-.005,.045,hd-a.x-wob);float m=M(p,1.)*rv;
 float cl_=0.,rim=0.;vec2 nr=vec2(0.);
 /* 文字の下から垂れるしずく */
 for(int i=0;i<9;i++){float f=float(i),x0=(h1(f+3.)-.5)*ts.x*.86;float st=1.35+2.15*(x0/ts.x+.5)+.25*h1(f+8.);float g=max(0.,t-st);if(g<=0.)continue;float L=fs*(.25+1.1*h1(f+5.))*(1.-exp(-g*(.55+.5*h1(f+9.))));float y0=-fs*.26;if(M(vec2(x0,-fs*.22),2.)<.25)continue;float X=x0+sin((p.y-y0)*.05+f)*1.4;float wd=max(1.7,fs*.020);float dx=abs(p.x-X);float tr=smoothstep(wd,wd*.4,dx)*step(p.y,y0+4.)*step(y0-L,p.y);vec2 dq=vec2(p.x-X,(p.y-(y0-L))*.80);float hdp=smoothstep(wd*2.2,wd*1.5,length(dq));cl_=max(cl_,max(tr*.95,hdp));nr+=dq/(wd*2.2)*hdp;rim=max(rim,hdp*smoothstep(.4,1.,(dq.y-dq.x*.6)/(wd*2.))); }
 /* ガラスの水滴 */
 for(int k=0;k<2;k++){float g=k==0?46.:21.;vec2 q=p/g+float(k)*31.,i=floor(q);float h=hs(i+2.);if(h>(k==0?.80:.70)){vec2 f=fract(q)-.5-(vec2(hs(i+1.3),hs(i+4.4))-.5)*.5;f.y*=.86;float r=.10+.15*hs(i+6.6),d=length(f);float dm=smoothstep(r,r-.05,d)*(1.-m);cl_=max(cl_,dm);nr+=f/r*dm;rim=max(rim,dm*smoothstep(.35,.95,(f.y-f.x*.6)/r));}}
 float clr=clamp(max(m,cl_),0.,1.);
 vec3 fogc=city(u,.26)*.74+vec3(.040,.044,.072)*(.70+.60*ns(p/120.))+vec3(.012)*ns(p/2.3);
 vec3 sh=city(u-nr*.16+vec2(0.,.0),.035)*1.35;vec3 c=mix(fogc,sh,clr);c+=vec3(1.,.90,.84)*rim*.42+vec3(1.,.70,.56)*cl_*(1.-m)*.05;
 float ed=clamp(M(p+vec2(0.,1.6),1.)-M(p-vec2(0.,1.6),1.),-1.,1.)*rv;c+=vec3(1.,.88,.80)*max(ed,0.)*.30-vec3(.05)*max(-ed,0.);
 float gw=sm(1.6,3.7,t);c+=vec3(1.,.76,.65)*m*(.34+.66*gw)*(1.-.75*sm(lit,lit+.8,t));c+=vec3(1.,.80,.70)*M(p,1.)*exp(-pow((hd-a.x-wob-.02)*24.,2.))*.9*step(.01,hd)*step(hd,1.12);
 c*=1.-.22*exp(-pow(p.y/(fs*1.1),2.))*(1.-m)*gw;o=vec4(c*in_,1.);}`;
/* 12 文字の向こうの光：光が後ろを横切り、虹色の筋がこぼれる */
const RYF=HEAD+`in vec2 v;out vec4 o;uniform sampler2D mk,ol;uniform vec2 ts;uniform float fs;
float hs(vec2 p){p=fract(p*vec2(443.9,441.4));p+=dot(p,p.yx+19.2);return fract((p.x+p.y)*p.x);}
float M(vec2 p,float l){vec2 a=vec2(p.x/ts.x+.5,.5-p.y/ts.y);vec2 e=step(vec2(0.),a)*step(a,vec2(1.));return textureLod(mk,clamp(a,0.,1.),l).a*e.x*e.y;}
void main(){vec2 p=(v-.5)*V*(1.-.3*ex*ex);float mn=min(V.x,V.y);float k=sm(.25,3.35,t);vec2 L=vec2(mix(-.62,.0,k)*V.x*(1.+.0*t),V.y*(.16*sin(k*PI)+.012*sin(t*1.1)));L.x+=ts.x*.10*sin(max(0.,t-2.6)*.8)*sm(2.6,3.6,t);
 vec3 c=mix(vec3(.010,.010,.024),vec3(.004,.005,.015),v.y);float r=length(p-L)/mn;float on=sm(.10,1.1,t);
 float edge=sm(.7,1.9,t);vec3 ray=vec3(0.);float j=hs(v*917.+fract(t));const int N=22;for(int i=0;i<N;i++){float f=(float(i)+j)/float(N);float w=pow(1.-f,1.4);vec3 d=vec3(.80,.72,.64)*f;ray+=w*vec3(M(L+(p-L)*(1.-d.r),1.5),M(L+(p-L)*(1.-d.g),1.5),M(L+(p-L)*(1.-d.b),1.5));}
 ray/=float(N)*.42;float fall=exp(-r*.55);vec2 dl=normalize(p-L+1e-3);float an=atan(dl.y,dl.x);float st=.78+.22*sin(an*23.+t*.6)*sin(an*41.-t*.45);
 c+=ray*fall*st*edge*vec3(1.,.74,.90)*1.55*(1.-.55*sm(3.2,4.3,t));
 float m=M(p,0.);vec2 g=vec2(M(p+vec2(1.2,0.),1.)-M(p-vec2(1.2,0.),1.),M(p+vec2(0.,1.2),1.)-M(p-vec2(0.,1.2),1.));float fc=max(0.,dot(-g,normalize(L-p+1e-3)));
 float core=exp(-r*r*2600.)*1.2+exp(-r*19.)*.36+exp(-r*4.2)*.12;core+=exp(-abs(p.y-L.y)/mn*150.)*exp(-abs(p.x-L.x)/mn*3.6)*.32;float dm=1.-.80*sm(2.7,3.7,t);c+=vec3(1.,.80,.70)*core*on*dm*(1.-m*.75);
 float lt=exp(-abs(p.x-L.x)/(ts.x*.30));vec3 rb=.5+.5*cos(6.2832*(p.x/ts.x*.9+p.y/ts.y*.5-t*.12+vec3(0.,.33,.67)));vec3 body=mix(vec3(1.,.80,.71),rb,.34*(1.-sm(3.,3.8,t)));
 c+=(body*m*(.10+.55*lt+.75*sm(2.5,3.6,t))+mix(vec3(1.,.86,.78),rb,.5)*fc*1.1*lt)*on*edge*(1.-.72*sm(lit,lit+.8,t));
 o=vec4(c,1.);}`;
/* 各演出の組み立て。k は start() の中の道具一式 */
const SCN={
 4:k=>{const p=k.mkp(PLV,CAPF),b=k.mkp(FV,PLB),w=k.mkp(FV,WDF),n=k.small?2600:5200,a=new Float32Array(n*4),T=new Float32Array(n*4);for(let i=0;i<n;i++){for(let j=0;j<4;j++)a[i*4+j]=k.rnd();a[i*4+1]=Math.pow(a[i*4+1],.8);T.set([k.rnd(),0,0,k.rnd()<.36?1:0],i*4)}const v=k.vao(a,T);
  return{bg:b,draw(t,c){k.add();k.inst(p,v,n);k.word(w)}}},
 5:k=>{const g=k.g,p=k.mkp(DLV,DLF),y=k.mkp(FV,YRF),w=k.mkp(FV,WDF),st=k.stars(),R=k.V[0]>k.V[1]?k.V[1]*.44:k.V[0]*.475,ff=k.cs.fontFamily,PI=Math.PI;
  const cvs=f=>{const S=k.small?1024:1400,c=document.createElement("canvas");c.width=c.height=S;const x=c.getContext("2d");x.translate(S/2,S/2);x.scale(S/2,S/2);x.lineCap="round";f(x);return k.tex(c)};
  const arc=(x,r,w,s)=>{x.lineWidth=w;x.strokeStyle=s;x.beginPath();x.arc(0,0,r,0,7);x.stroke()},tick=(x,a,r0,r1,w,s)=>{x.lineWidth=w;x.strokeStyle=s;x.beginPath();x.moveTo(Math.sin(a)*r0,-Math.cos(a)*r0);x.lineTo(Math.sin(a)*r1,-Math.cos(a)*r1);x.stroke()};
  const px=1/R;/* 画面の1px */
  const A=cvs(x=>{arc(x,.985,1*px,"rgba(246,194,176,.60)");arc(x,.80,.8*px,"rgba(246,194,176,.34)");for(let i=0;i<21;i++){const a=i/21*2*PI;for(let j=0;j<12;j++)tick(x,a+j/252*2*PI,.985,j?.965:.945,(j?.7:1.2)*px,`rgba(255,226,214,${j?.32:.8})`);x.save();x.rotate(a);x.translate(0,-.873);x.scale(px,px);x.font=`700 ${k.small?10.5:15}px ${ff}`;x.textAlign="center";x.textBaseline="middle";x.fillStyle="rgba(255,226,214,.62)";x.fillText(2007+i,0,0);x.restore()}});
  const B=cvs(x=>{arc(x,.985,.8*px,"rgba(150,180,255,.38)");arc(x,.93,.6*px,"rgba(150,180,255,.24)");for(let i=0;i<120;i++)tick(x,i/120*2*PI,.985,i%10?.955:.93,(i%10?.6:1)*px,`rgba(180,204,255,${i%10?.30:.62})`);for(let i=0;i<4;i++){const a=i*PI/2+.4;x.fillStyle="rgba(255,226,214,.9)";x.beginPath();x.arc(Math.sin(a)*.957,-Math.cos(a)*.957,2.2*px,0,7);x.fill()}});
  const C=cvs(x=>{for(const r of[.985,.70,.40])arc(x,r,.6*px,"rgba(150,180,255,.20)");for(let i=0;i<12;i++)tick(x,i/12*2*PI,.40,.985,.5*px,"rgba(150,180,255,.13)");x.save();x.translate(.16,-.10);arc(x,.68,.7*px,"rgba(246,194,176,.24)");x.restore();
   for(let h=0;h<7;h++){let a=h/7*2*PI+k.rnd()*.4,r=.45+.4*k.rnd(),pt=[];for(let i=0;i<5;i++){pt.push([Math.cos(a)*r,Math.sin(a)*r]);a+=.10+.13*k.rnd();r=Math.min(.94,Math.max(.42,r+(k.rnd()-.5)*.34))}x.lineWidth=.7*px;x.strokeStyle="rgba(255,226,214,.30)";x.beginPath();pt.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.stroke();for(const q of pt){x.fillStyle="rgba(255,236,228,.85)";x.beginPath();x.arc(...q,(1+1.3*k.rnd())*px,0,7);x.fill()}}
   for(let i=0;i<130;i++){const a=k.rnd()*7,r=.35+.6*Math.sqrt(k.rnd());x.fillStyle=`rgba(200,215,255,${.15+.4*k.rnd()})`;x.beginPath();x.arc(Math.cos(a)*r,Math.sin(a)*r,(.4+.6*k.rnd())*px,0,7);x.fill()}});
  const P=cvs(x=>{x.fillStyle="rgba(255,226,214,1)";x.beginPath();x.moveTo(0,-.90);x.lineTo(.022,-.99);x.lineTo(-.022,-.99);x.fill()});
  const yh=k.fs*.92,yw=k.fs*2.6,yc=document.createElement("canvas"),q=2;yc.width=yw*q;yc.height=Math.round(yh*q*21);{const x=yc.getContext("2d");x.scale(q,q);x.font=`700 ${k.fs*.56}px ${ff}`;x.textAlign="center";x.textBaseline="middle";x.fillStyle="#ffe2d6";for(let i=0;i<21;i++)x.fillText(2007+i,yw/2,(i+.5)*yh)}const Y=k.tex(yc);
  const disc=(t,tx,rad,ro,tl,rv,al,hi)=>{k.use(p);k.bt(0,tx);g.uniform1i(p.u.tx,0);g.uniform1f(p.u.ro,ro);g.uniform1f(p.u.rad,rad);g.uniform2f(p.u.tl,tl[0],tl[1]);g.uniform1f(p.u.rv,rv);g.uniform1f(p.u.al,al);g.uniform1f(p.u.hi,hi);g.bindVertexArray(k.vF);g.drawArrays(g.TRIANGLE_STRIP,0,4)};
  return{bg:k.mkp(FV,FBF),draw(t){k.add();st(t,.9);const f=1-eio((t-.5)/2.3),yr=20*sio((t-.75)/2.35),dim=1-.45*sm(3.4,4.4,t),r=(a,b)=>eio((t-a)/b);
   disc(t,C,R*.70,-.5+t*.10,[-.62*f,.40*f],r(.1,1.5),1.0*dim*(1-.45*sm(2.6,3.4,t)),0);disc(t,B,R*.80,.9-t*.16-.7*(1-f),[.95*f,-.55*f],r(.3,1.5),1.05*dim,0);
   disc(t,A,R,yr/21*2*PI,[-.80*f,.25*f],r(.0,1.6),1.05*dim,.9);disc(t,P,R*1.10,0,[-.80*f,.25*f],1,sm(.8,1.3,t)*dim,0);
   const ya=sm(.45,.95,t)*(1-sm(2.75,3.15,t));if(ya>0){k.use(y);k.bt(0,Y);g.uniform1i(y.u.yt,0);g.uniform1f(y.u.yi,yr);g.uniform1f(y.u.yh,yh);g.uniform1f(y.u.ya,ya*.72);g.uniform2f(y.u.yw,yw,0);g.bindVertexArray(k.vF);g.drawArrays(g.TRIANGLE_STRIP,0,4)}k.word(w)}}},
 6:k=>{const p=k.mkp(FV,WTF);return{bg:null,draw(){k.g.disable(k.g.BLEND);k.word(p)}}},
 7:k=>{const p=k.mkp(THV,THF),st=k.stars(),n1=k.small?74:112,n2=k.small?22:40,sg=k.small?90:130,a=[],T=[];for(let i=0;i<n1+n2;i++){const b=i>=n1?1:0,w=b?(i-n1+.5)/n2*2-1:(i+.5)/n1*2-1,r=k.rnd();for(let j=0;j<sg;j++){a.push(w,b,r,0);T.push(j/sg,0,0,0)}}const v=k.vao(new Float32Array(a),new Float32Array(T));
  return{bg:k.mkp(FV,FBF),draw(t){k.add();st(t,.8);k.use(p);k.bt(0,k.mk());const g=k.g;g.uniform1i(p.u.mk,0);g.uniform1f(p.u.sg,sg);g.uniform2f(p.u.ts,k.tw,k.th);g.bindVertexArray(v);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,(n1+n2)*sg)}}},
 8:k=>{const p=k.mkp(HPV,HPF),st=k.stars(),n=k.small?680:1050,m=k.small?90:160,a=new Float32Array(n*4),T=new Float32Array(n*4);for(let i=0;i<n;i++){for(let j=0;j<4;j++)a[i*4+j]=k.rnd();const q=k.at();T.set([q[0],q[1],0,i>=m?Math.max(1.6,k.fs*.036):0],i*4)}const v=k.vao(a,T);
  return{bg:k.mkp(FV,FBF),draw(t){const g=k.g;k.add();st(t,.8);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);k.inst(p,v,n)}}},
 9:k=>{const p=k.mkp(HNV,CAPF),st=k.stars(),n=k.small?5200:9500,a=new Float32Array(n*4),T=new Float32Array(n*4);for(let i=0;i<n;i++){for(let j=0;j<4;j++)a[i*4+j]=k.rnd();const q=k.at(),on=k.rnd()<.40;T.set([q[0],q[1],on?k.rnd()*5|0:k.rnd()*8|0,on?1:0],i*4)}const v=k.vao(a,T);
  return{bg:k.mkp(FV,HNB),draw(t){k.add();st(t,.55);k.inst(p,v,n)}}},
 10:k=>{const p=k.mkp(LTV,LTF),d=k.mkp(LDV,CAPF),st=k.stars(),n=k.small?95:150,m=k.small?2100:3600,A=new Float32Array(n*4),B=new Float32Array(n*4);for(let i=0;i<n;i++){for(let j=0;j<4;j++)A[i*4+j]=k.rnd();B[i*4]=1-(i+.5)/n}/* 奥から順に描く */const v=k.vao(A,B),a=new Float32Array(m*4),T=new Float32Array(m*4);for(let i=0;i<m;i++){for(let j=0;j<4;j++)a[i*4+j]=k.rnd();const q=k.at();T.set([q[0],q[1],0,1],i*4)}const u=k.vao(a,T);
  return{bg:k.mkp(FV,LTB),draw(t){const g=k.g;k.add();st(t,.55);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);k.inst(p,v,n);k.add();k.inst(d,u,m)}}},
 11:k=>{const p=k.mkp(FV,WNF);return{bg:null,draw(){k.g.disable(k.g.BLEND);k.word(p)}}},
 12:k=>{const p=k.mkp(FV,RYF);return{bg:null,draw(){k.g.disable(k.g.BLEND);k.word(p)}}}
};
const sio=x=>{x=cl(x);return x*x*x*(x*(x*6-15)+10)};
/* カメラ：最後は必ず正面（文字がHTMLの文字とぴったり重なる） */
function cam(m,t,D,V,ex){let r,c=[0,0,0];
 if(m===1){const k=sm(.9,2.4,t)*(1-eio((t-2.4)/1.35));r=mul(RX(.55*k),mul(RZ(.08*sm(0,1.7,t)*(1-sm(1.5,3.3,t))),RY(.10*k*Math.sin(t))));c[2]=D*.12*(1-eio((t-2.4)/1.3))}
 else if(m===2){const k=1-eio((t-2.3)/1.25);r=mul(RX(.08*k*Math.sin(t*.8+.4)),mul(RY((-.55+.5*t)*k*.2),RZ(.025*k*Math.sin(t*.9))));c[2]=-D*.10*sm(.4,2.4,t)*k}
 else if(m===4){const k=1-eio((t-.6)/2.7);r=RX(-.035*k);c[1]=-V[1]*.05*k;c[2]=D*.10*k}
 else if(m===7){const k=1-eio((t-1.8)/1.6);r=mul(RX(.10*k),RY(.16*k*Math.sin(t*.6+.6)))}
 else if(m===8){const k=1-eio((t-1.8)/1.6);r=RY(.10*k*Math.sin(t*.7));c[2]=-D*.06*sm(.4,2.8,t)*k}
 else if(m===9){const k=1-eio((t-1.8)/1.6);r=RX(-.03*k);c[1]=-V[1]*.03*k;c[2]=D*.07*k}
 else if(m===10){const k=1-eio((t-1.6)/1.8);r=mul(RX(-.05*k),RY(.05*k*Math.sin(t*.6)));c[1]=-V[1]*.05*k}
 else if(m>3)r=RX(0);
 else{const k=1-eio((t-1.7)/1.7);r=mul(RX(.06*k),RY(.08*k*Math.sin(t*.9+.5)));c[1]=-V[1]*.20*k;c[2]=-D*.9*Math.max(0,1-t/3.2)*k*.35}
 c[2]-=0;c[2]+=-D*(ex>0?ex*ex*.30:0);return{r,c}}
function supported(){try{const c=document.createElement("canvas");return !!c.getContext("webgl2")}catch(e){return false}}
function start(o){
 const {op,w,cv}=o,mode=o.mode,g=cv.getContext("webgl2",{alpha:false,antialias:false,powerPreference:"high-performance"});if(!g)return false;
 let hdr=!!g.getExtension("EXT_color_buffer_float")||!!g.getExtension("EXT_color_buffer_half_float");
 const mkp=(vs,fs)=>{const p=g.createProgram();for(const[k,s]of[[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,fs]]){const h=g.createShader(k);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h));g.attachShader(p,h)}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));const u={},n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=g.getActiveUniform(p,i);u[a.name]=g.getUniformLocation(p,a.name)}return{p,u}};
 let A;try{A={bl:mkp(FV,BLF),co:mkp(FV,COF)};if(mode<4){A.p=mkp(PVS,PFS);A.bg=mkp(FV,BGF)}if(mode===2){A.c=mkp(CVS,CFS);A.l=mkp(LVS,LFS)}}catch(e){console.warn(e);return false}
 const W=innerWidth,H=innerHeight,small=Math.min(W,H)<600,dpr0=Math.min(small?2:1.5,devicePixelRatio||1)*(o.scale||1),dpr=o.manual?dpr0:Math.min(dpr0,Math.sqrt((small?1.1e6:1.7e6)/(W*H)));let BW,BH;
 const D=Math.max(W,H)*.85,V=[W,H],LIT=mode===3?3.75:3.75,END=o.bday?6.3:4.5;
 /* 文字の形（HTMLの文字と同じ位置・同じ書体） */
 const cs=getComputedStyle(w),fs=parseFloat(cs.fontSize),font=`${cs.fontWeight} ${fs}px ${cs.fontFamily}`,Q=2,tc=document.createElement("canvas"),x=tc.getContext("2d",{willReadFrequently:true});x.font=font;
 const tw=Math.ceil(x.measureText(o.word).width)+20,th=Math.ceil(fs*1.5);tc.width=tw*Q;tc.height=th*Q;x.scale(Q,Q);x.font=font;x.textAlign="center";x.textBaseline="alphabetic";const mt=x.measureText(o.word),asc=mt.fontBoundingBoxAscent??fs*.88,desc=mt.fontBoundingBoxDescent??fs*.12;x.fillStyle="#fff";x.fillText(o.word,tw/2,th/2+(asc-desc)/2);
 const im=x.getImageData(0,0,tw*Q,th*Q).data,pts=[];for(let j=0;j<th*Q;j++)for(let i=0;i<tw*Q;i++)if(im[(j*tw*Q+i)*4+3]>128)pts.push(i,j);const np=pts.length/2;
 let N=mode>3?0:small?22000:42000;const rnd=(()=>{let a=o.seed||((Math.random()*1e9)|0);return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})();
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
 let cnt=N,sn=null,cur;
 if(mode>3){const tex=c=>{const x=g.createTexture();g.bindTexture(g.TEXTURE_2D,x);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,c);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);const e=g.getExtension("EXT_texture_filter_anisotropic");if(e)g.texParameterf(g.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8);return x};
  const mt_=tex(tc);x.clearRect(0,0,tw,th);x.lineWidth=Math.max(1,fs/95);x.strokeStyle="#fff";x.lineJoin="round";x.strokeText(o.word,tw/2,th/2+(asc-desc)/2);const ot=tex(tc);
  const k={g,mkp,vao,vF,rnd,at,tex,bt:(u,x)=>bt(u,x),cs,fs,tw,th,V,D,small,mk:()=>mt_,add(){g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE)},use:p=>com(p,...cur),inst(p,v,n){k.use(p);g.bindVertexArray(v);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,n)},
   word(p){k.use(p);bt(0,mt_);bt(1,ot);g.uniform1i(p.u.mk,0);if(p.u.ol)g.uniform1i(p.u.ol,1);if(p.u.fs)g.uniform1f(p.u.fs,fs);g.uniform2f(p.u.ts,tw,th);g.bindVertexArray(vF);g.drawArrays(g.TRIANGLE_STRIP,0,4)},
   stars(){const p=mkp(STV,CAPF),n=small?260:520,a=new Float32Array(n*4);for(let i=0;i<n*4;i++)a[i]=rnd();const v=vao(a,new Float32Array(n*4));return(t,s)=>{k.use(p);g.uniform1f(p.u.sa,s*sm(0,1.2,t));g.bindVertexArray(v);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,n)}}};
  try{sn=SCN[mode](k)}catch(e){console.warn(e);return false}}
 function render(t,ex=0,exp=0,pf=ex){const c=cam(mode,t,D,V,ex),cp=cam(mode,t-.016,D,V,exp);
  cur=[t,c,cp,ex];if(sn){if(sn.bg){to(nb);com(sn.bg,...cur);fsq()}}else{to(nb);com(A.bg,t,c,cp,ex);fsq()}to(sc);g.useProgram(A.bl.p);bt(0,nb.t);g.uniform1i(A.bl.u.s,0);g.uniform2f(A.bl.u.d,0,0);g.uniform1f(A.bl.u.th,0);fsq();
  if(sn){g.disable(g.DEPTH_TEST);g.depthMask(false);sn.draw(t);g.depthMask(true)}else{
  g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
  g.clear(g.DEPTH_BUFFER_BIT);if(mode===2&&t<3.95){g.enable(g.DEPTH_TEST);com(A.c,t,c,cp,ex);bt(0,ph);g.uniform1i(A.c.u.ph,0);g.depthMask(true);g.bindVertexArray(vC);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,small?18:24)}
  g.depthMask(false);g.blendFunc(g.ONE,g.ONE);com(A.p,t,c,cp,ex);g.bindVertexArray(vP);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,cnt);g.depthMask(true);g.disable(g.DEPTH_TEST);
  if(mode===2&&t>2.5){com(A.l,t,c,cp,ex);g.bindVertexArray(vL);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,nL)}}
  g.useProgram(A.bl.p);g.uniform1i(A.bl.u.s,0);let pv=sc.t;bl.forEach(([a,b],i)=>{to(a);bt(0,pv);g.uniform2f(A.bl.u.d,1/a.w,0);g.uniform1f(A.bl.u.th,i?0:.35);fsq();to(b);bt(0,a.t);g.uniform2f(A.bl.u.d,0,1/a.h);g.uniform1f(A.bl.u.th,0);fsq();pv=b.t});
  to(null);g.useProgram(A.co.p);[sc.t,...bl.map(x=>x[1].t)].forEach((x,i)=>bt(i,x));["s","b0","b1","b2"].forEach((n,i)=>g.uniform1i(A.co.u[n],i));
  const tf=mode===1?1.55:mode===2?.42:-9,d=t-tf,l=t-LIT;let fl=d>=0&&tf>0?(mode===1?.0:.0)*Math.exp(-d*5):0;if(l>=0)fl+=.02*Math.exp(-l*5);g.uniform1f(A.co.u.fl,fl);g.uniform1f(A.co.u.t,t);g.uniform1f(A.co.u.ca,.004+(mode===1?.006*sm(.3,1.5,t)*(1-sm(1.6,2.2,t)):0)+.006*pf);g.uniform1f(A.co.u.zb,(mode===1?.0*sm(.5,1.5,t)*(1-sm(1.55,1.9,t)):0)+.04*pf);fsq();g.activeTexture(g.TEXTURE0)}
 const api={render,LIT,END,stop(){api.dead=true;const e=g.getExtension("WEBGL_lose_context");setTimeout(()=>e&&e.loseContext(),50)}};
 if(o.manual)return api;
 /* 先に一度描いて準備を済ませる。重い端末では画素と粒を減らす。止まった分は飛ばさず続きから */
 for(const t of[1,2.9,3.3])render(t);
 let el=0,n=0,last=0,slow=0,lv=0,lit=false,exT=0,pe=0;
 api.info=()=>({lv,BW,BH,cnt});
 const loop=now=>{if(api.dead)return;const dt=last?now-last:0;last=now;n++;el+=Math.min(dt,n<20?34:70);
  if(n>4&&el<3000&&dt>24&&dt<400){if(++slow>5&&lv<3){lv++;slow=0;size([1,.75,.55,.45][lv]);cnt=Math.round(N*[1,.8,.6,.4][lv])}}else if(slow>0)slow-=.5;
  const t=el/1000;if(!lit&&t>=LIT){lit=true;o.onLit()}if(!exT&&(t>=END||o.isDone())){exT=now;o.done()}
  /* 文字がそろう少し前からゆっくり近づき続け、止まらずにそのまま退場へつなぐ */
  const ex=exT?cl((now-exT)/900):0,h=Math.max(0,t-LIT+.35),Z=.30*ex*ex+.07*h*h/(h+.5),z=Math.sqrt(Z/.30);render(t,z,pe,ex);pe=z;w.style.transform=`scale(${1/Math.max(.08,1-Z)})`;if(ex>0){w.style.transition="none";w.style.opacity=Math.max(0,1-ex*1.9)}if(ex<1)requestAnimationFrame(loop);else api.stop()};
 requestAnimationFrame(loop);return api}
return{start,supported}})();

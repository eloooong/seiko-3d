uniform float glare;uniform vec3 optics;
 varying vec2 coord;varying vec3 observer;
 void main(){
  float radius=length(coord);
  vec3 n=normalize(vec3(coord*(optics.z+.12*pow(radius,12.)),1.)),v=normalize(observer);
  float mu=clamp(dot(v,n),0.,1.),r0=pow((optics.x-1.)/(optics.x+1.),2.);
  float f=r0+(1.-r0)*pow(1.-mu,5.);
  vec3 ray=reflect(-v,n),through=refract(-v,n,1./optics.x);
  float u=dot(coord,vec2(.64,-.768))-.94*ray.x+.72*ray.y;
  float panel=smoothstep(-1.18,-.83,u)*(1.-smoothstep(-.8,-.14,u));
  float edge=smoothstep(.88,1.025,length(coord+.056*through.xy));
  float band=1.-smoothstep(.018,.13,abs(u+.846));
  float k=optics.y*(.011+.081*panel+.038*band+.104*edge+f*(.38+.54*panel));
  gl_FragColor=vec4(mix(vec3(.72,.82,.96),vec3(.92,.945,.99),mu),min(.54,k)*glare);
 }

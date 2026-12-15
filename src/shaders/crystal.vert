varying vec2 coord;varying vec3 observer;
 void main(){
  coord=uv*2.-1.;
  vec4 mv=modelViewMatrix*vec4(position,1.);
  vec3 eye=-mv.xyz;
  observer=vec3(dot(normalize(modelViewMatrix[0].xyz),eye),dot(normalize(modelViewMatrix[1].xyz),eye),dot(normalize(modelViewMatrix[2].xyz),eye));
  gl_Position=projectionMatrix*mv;
 }

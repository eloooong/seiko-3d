#include <aomap_fragment>
 #if NUM_DIR_LIGHT_SHADOWS > 0 && defined(USE_SHADOWMAP)
  if (receiveShadow && uContact > .001) {
   float incidence = dot(normal,directionalLights[0].direction);
   float mask=1.;
   if(incidence>.06){
    DirectionalLightShadow source = directionalLightShadows[0];
    mask=getShadow(directionalShadowMap[0], source.shadowMapSize,source.shadowBias,source.shadowRadius,vDirectionalShadowCoord[0]);
   }
   #if NUM_DIR_LIGHT_SHADOWS > 1
    else {
     incidence=dot(normal,directionalLights[1].direction);
     if(incidence>.06){
      DirectionalLightShadow source=directionalLightShadows[1];
      mask=getShadow(directionalShadowMap[1],source.shadowMapSize,source.shadowBias,source.shadowRadius,vDirectionalShadowCoord[1]);
     }
    }
   #endif
   float contact=uContact*(1.-mask)*smoothstep(.06,.53,incidence);
   reflectedLight.indirectSpecular*=1.-.37*contact;
   reflectedLight.indirectDiffuse*=1.-.49*contact;
  }
 #endif

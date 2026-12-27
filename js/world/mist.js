import{ShaderChunk,ShaderLib}from"../../vendor/three.module.js";export const MIST={mistP:{value:{x:0,y:0,z:.01,w:0}},mistC:{value:{x:1,y:1,z:1}},glowD:{value:{x:0,y:1,z:0}},glowC:{value:{x:0,y:0,z:0}}};for(const k in ShaderLib)if(ShaderLib[k].uniforms.fogColor)Object.assign(ShaderLib[k].uniforms,MIST);ShaderChunk.fog_pars_vertex=`#ifdef USE_FOG
  varying float vFogDepth; varying vec3 vFogW;
#endif`;ShaderChunk.fog_vertex=`#ifdef USE_FOG
  vFogDepth = - mvPosition.z;
  vFogW = ( vec4( mvPosition.xyz, 0.0 ) * viewMatrix ).xyz;
#endif`;ShaderChunk.fog_pars_fragment=`#ifdef USE_FOG
  uniform vec3 fogColor; varying float vFogDepth; varying vec3 vFogW;
  uniform vec4 mistP; uniform vec3 mistC; uniform vec3 glowD; uniform vec3 glowC;
  #ifdef FOG_EXP2
    uniform float fogDensity;
  #else
    uniform float fogNear; uniform float fogFar;
  #endif
#endif`;ShaderChunk.fog_fragment=`#ifdef USE_FOG
  #ifdef FOG_EXP2
    float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
  #else
    float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
  #endif
  float fogDist = length( vFogW );
  float fogS = max( dot( vFogW / max( fogDist, 0.001 ), glowD ), 0.0 );
  vec3 fogGlow = glowC * fogS * fogS * fogS * fogS;
  gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor + fogGlow, fogFactor );
  if ( mistP.x > 0.0 ) {
    float mA = max( ( cameraPosition.y - mistP.y ) * mistP.z, 0.0 ); // w = 雲海の上の面のうねり
    vec2 mQ = cameraPosition.xz + vFogW.xz;
    float mB = max( ( cameraPosition.y + vFogW.y - mistP.y - mistP.w * 14.0 * sin( mQ.x * 0.0061 + sin( mQ.y * 0.0043 ) ) * sin( mQ.y * 0.0053 ) ) * mistP.z, 0.0 );
    float mD = mB - mA;
    float mI = abs( mD ) < 0.01 ? exp( - 0.5 * ( mA + mB ) ) : ( exp( - mA ) - exp( - mB ) ) / mD;
    gl_FragColor.rgb = mix( gl_FragColor.rgb, mistC + fogGlow, 1.0 - exp( - mistP.x * mI * fogDist ) );
  }
#endif`;

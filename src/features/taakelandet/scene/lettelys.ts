// Lyset regnes ut like pent, men uten arbeidet ingen ser. Gjelder alle fire bildevalgene.
//   Lykter og bål    et lys som er slukket, eller for langt unna til å nå fram, hoppes over
//   Skygger          den siden av tingen som vender bort fra sola, trenger ikke spørre skyggekartet
//   Enkel og Vanlig  skjermkortet sammenligner dybdene selv. Fire oppslag gir samme svar som de seksten til three

import * as T from 'three';

/** Skyggekartet til sola på Enkel og Vanlig, som et bilde skjermkortet kan sammenligne dybder i. */
export const solskygge = { value: null as T.Texture | null };

/** Lager skyggekartet før three gjør det. Kalles når målene på kameraet er satt. Høy og Ultra har Kaskader. */
export const lagSkyggekart = (s: T.DirectionalLightShadow, side: number) => {
    const dybde = new T.DepthTexture(side, side, T.UnsignedShortType);
    dybde.compareFunction = T.LessEqualCompare;
    dybde.minFilter = dybde.magFilter = T.LinearFilter;
    s.mapSize.setScalar(side);
    s.map = new T.WebGLRenderTarget(side, side, {
        minFilter: T.NearestFilter,
        magFilter: T.NearestFilter,
        depthTexture: dybde,
    });
    s.camera.updateProjectionMatrix();
    solskygge.value = dybde;
};
export const slippSkyggekart = (s: T.DirectionalLightShadow) => {
    s.map?.depthTexture?.dispose();
    s.map?.dispose();
    solskygge.value = null;
};

const bytt = (kode: string, fra: string | RegExp, til: string) => {
    const ut = kode.replace(fra, til);
    // Får three nye biter en dag, skal vi merke det her og ikke på bildet.
    if (ut === kode && import.meta.env.DEV) throw new Error(`Fant ikke biten: ${fra}`);
    return ut;
};
/** Bytter ut bitene i three. Kalles av settKvalitet, og settes tilbake når spillet lukkes. */
export const lettereBiter = (niva: number) => {
    const C = T.ShaderChunk;
    let l = C.lights_fragment_begin;
    l = bytt(
        l,
        'getPointLightInfo( pointLight, geometryPosition, directLight );',
        `{ vec3 tilLys = pointLight.position - geometryPosition;
 if ( dot( pointLight.color, vec3( 1. ) ) > 0. && ( pointLight.distance <= 0. || dot( tilLys, tilLys ) < pointLight.distance * pointLight.distance ) ) {
 getPointLightInfo( pointLight, geometryPosition, directLight );`
    );
    // Det første lyset i bitene er lyktene. Klammene lukkes etter at lyset er lagt til.
    l = bytt(
        l,
        'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );',
        'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n } }'
    );
    if (niva < 2) {
        l = bytt(
            l,
            /\( directLight\.visible && receiveShadow \) \? (getShadow\( directionalShadowMap\[ i \][^?]*vDirectionalShadowCoord\[ i \] \))/,
            `( directLight.visible && receiveShadow && dot( geometryNormal, directLight.direction ) > SOLKANT ) ? SOLSKYGGE( $1, vDirectionalShadowCoord[ i ], directionalLightShadow.shadowMapSize.x, directionalLightShadow.shadowBias )`
        );
        // Det samme vektede snittet av fire ganger fire punkter som i three. Skjermkortet leser fire om gangen.
        C.shadowmap_pars_fragment += `
#ifndef SOLKANT
 #define SOLKANT 0.
#endif
#if defined( USE_SHADOWMAP ) && defined( USE_FOG ) && NUM_DIR_LIGHT_SHADOWS == 1
 uniform highp sampler2DShadow solskyggeT;
 float solskyggen(vec4 c, float side, float skjev) {
  vec3 q = c.xyz / c.w; q.z += skjev;
  if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1. || q.z > 1.) return 1.;
  vec2 f = fract(q.xy * side + .5), v1 = 2. - f, v2 = 1. + f, p = q.xy - f / side, a = p + (1. / v1 - 1.) / side, b = p + (1. + f / v2) / side;
  return (v1.x * v1.y * texture(solskyggeT, vec3(a, q.z)) + v2.x * v1.y * texture(solskyggeT, vec3(b.x, a.y, q.z)) + v1.x * v2.y * texture(solskyggeT, vec3(a.x, b.y, q.z)) + v2.x * v2.y * texture(solskyggeT, vec3(b, q.z))) / 9.;
 }
 #define SOLSKYGGE( three, c, side, skjev ) solskyggen( c, side, skjev )
#else
 #define SOLSKYGGE( three, c, side, skjev ) three
#endif`;
    }
    C.lights_fragment_begin = l;
};

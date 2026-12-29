// Imagem final: reflexo planar no tampo, luz volumétrica, poeira, bloom, motion blur e correção de cor
import * as T from 'three'
import { FXAAShader } from 'three/examples/jsm/shaders/FXAAShader.js'

const RUIDO = `
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`
// o ponto recebe sol? lê o mesmo mapa de sombra da cena, que já traz os caixilhos da janela
const SOL = `
#include <packing>
uniform sampler2D tSombra;uniform mat4 mSombra;
float noSol(vec3 p){vec4 s=mSombra*vec4(p,1.);s.xyz/=s.w;
 if(s.x<.01||s.x>.99||s.y<.01||s.y>.99||s.z>1.)return 0.;
 return step(s.z-.002,unpackRGBAToDepth(textureLod(tSombra,s.xy,0.)));}`
const QUAD = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}'

export const monta = ({ r, c, cam, sol, tampo, moveis }) => {
  const leve = innerWidth < 861, usa = { reflexo: true, volume: true, borrao: !leve }
  const alvo = (o = {}) => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false, ...o })
  const principal = alvo({ depthBuffer: true, samples: leve ? 2 : 4 })
  principal.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType)
  const espelho = alvo({ depthBuffer: true, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), volume = alvo(), veloc = alvo({ depthBuffer: true }), borrado = alvo()
  const N = leve ? 4 : 6, desce = Array.from({ length: N }, () => alvo()), sobe = Array.from({ length: N - 1 }, () => alvo())
  const orto = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), folha = new T.Mesh(new T.PlaneGeometry(2, 2)), cf = new T.Scene().add(folha)
  folha.frustumCulled = false
  const passe = (fragmentShader, u) => new T.ShaderMaterial({ vertexShader: QUAD, fragmentShader, uniforms: Object.fromEntries(Object.entries(u).map(([k, value]) => [k, { value }])), depthTest: false, depthWrite: false, toneMapped: false })
  const roda = (m, d) => {
    folha.material = m
    r.setRenderTarget(d)
    r.render(cf, orto)
  }

  // ---------- reflexo planar ----------
  const ce = new T.PerspectiveCamera(), mReflexo = new T.Matrix4(), uR = { tReflexo: { value: espelho.texture }, mReflexo: { value: mReflexo }, temReflexo: { value: 1 } }
  ce.layers.enable(2)
  cam.layers.enable(1)
  // o vidro com refração fica fora do espelho; no lugar entra uma cópia simples
  const vidros = []
  c.traverse((o) => o.isMesh && o.material.transmission > 0 && vidros.push(o))
  const simples = new T.MeshPhysicalMaterial({ color: '#cfdcdc', roughness: 0.08, transparent: true, opacity: 0.22, depthWrite: false })
  vidros.forEach((o) => {
    o.layers.set(1)
    if (o.isInstancedMesh) return
    const k = new T.Mesh(o.geometry, simples)
    k.layers.set(2)
    k.frustumCulled = o.frustumCulled
    o.add(k)
  })
  tampo.material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uR)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 mReflexo;varying vec4 vRef;varying float vTopo;')
      .replace('#include <fog_vertex>', '#include <fog_vertex>\nvRef=mReflexo*modelMatrix*vec4(transformed,1.);vTopo=(modelMatrix*vec4(objectNormal,0.)).y;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tReflexo;uniform float temReflexo;varying vec4 vRef;varying float vTopo;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      if(vTopo>.9&&temReflexo>.5){
        vec3 nW=inverseTransformDirection(normal,viewMatrix);
        vec2 q=vRef.xy/vRef.w+nW.xz*vec2(.016,.024);float l=.6+roughnessFactor*4.,e=.0016*exp2(l);
        vec3 k=textureLod(tReflexo,q,l).rgb*.4;
        k+=(textureLod(tReflexo,q+vec2(e,0),l).rgb+textureLod(tReflexo,q-vec2(e,0),l).rgb+textureLod(tReflexo,q+vec2(0,e),l).rgb+textureLod(tReflexo,q-vec2(0,e),l).rgb)*.15;
        float f=.05+.95*pow(1.-saturate(dot(normal,normalize(vViewPosition))),5.);
        reflectedLight.indirectSpecular=min(k,vec3(6.))*f*2.2*(1.-.5*roughnessFactor);
      }`)
  }
  tampo.material.needsUpdate = true
  const pl = new T.Plane(), cl = new T.Vector4(), qq = new T.Vector4()
  const reflete = () => {
    ce.position.set(cam.position.x, -cam.position.y, cam.position.z)
    const d = cam.getWorldDirection(new T.Vector3())
    ce.up.set(0, 1, 0).applyQuaternion(cam.quaternion)
    ce.up.y *= -1
    ce.lookAt(ce.position.x + d.x, ce.position.y - d.y, ce.position.z + d.z)
    ce.updateMatrixWorld()
    const p = ce.projectionMatrix.copy(cam.projectionMatrix), e = p.elements
    // a imagem do espelho sai invertida na horizontal, e o deslocamento da câmera também
    e[8] = -e[8]
    mReflexo.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(p).multiply(ce.matrixWorldInverse)
    // corta o que está abaixo do tampo
    pl.set(new T.Vector3(0, 1, 0), -0.002).applyMatrix4(ce.matrixWorldInverse)
    cl.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant)
    qq.set((Math.sign(cl.x) + e[8]) / e[0], (Math.sign(cl.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14])
    cl.multiplyScalar(2 / cl.dot(qq))
    e[2] = cl.x
    e[6] = cl.y
    e[10] = cl.z + 1
    e[14] = cl.w
    ce.projectionMatrixInverse.copy(p).invert()
    tampo.visible = false
    r.setRenderTarget(espelho)
    r.render(c, ce)
    tampo.visible = true
  }

  // ---------- luz volumétrica e poeira ----------
  const uS = { tSombra: { value: null }, mSombra: { value: sol.shadow.matrix } }
  const mVol = passe(`varying vec2 v;uniform sampler2D tZ;uniform mat4 inv;uniform vec3 olho,dir;uniform float t;${RUIDO}${SOL}
  void main(){vec4 w=inv*vec4(v*2.-1.,texture2D(tZ,v).r*2.-1.,1.);w/=w.w;vec3 d=w.xyz-olho;float L=length(d);d/=L;
   vec3 a=(vec3(-9.,0.,-3.2)-olho)/d,b=(vec3(9.,8.5,5.)-olho)/d,m=min(a,b),x=max(a,b);
   float i=max(0.,max(m.x,max(m.y,m.z))),f=min(L,min(x.x,min(x.y,x.z)));if(f<=i){gl_FragColor=vec4(0);return;}
   float s=(f-i)/float(PASSOS),k=i+s*ign(gl_FragCoord.xy),l=0.;
   for(int n=0;n<PASSOS;n++){vec3 p=olho+d*k;float q=noSol(p);if(q>0.)l+=q*(.35+1.3*n3(p*.9+vec3(t*.05,-t*.03,t*.04))*n3(p*2.7-vec3(t*.07,0,0))*2.);k+=s;}
   float g=dot(d,dir),fase=.55+.45*pow(max(0.,.5+.5*g),3.);gl_FragColor=vec4(vec3(1.,.5,.2)*l*s*fase,1.);}`,
  { tZ: principal.depthTexture, inv: new T.Matrix4(), olho: cam.position, dir: sol.position.clone().normalize(), t: 0 })
  mVol.defines = { PASSOS: leve ? 14 : 26 }
  Object.assign(mVol.uniforms, uS)

  const NP = leve ? 170 : 380, pp = new Float32Array(NP * 3), sm = new Float32Array(NP)
  for (let i = 0; i < NP; i++) {
    pp.set([-7 + Math.random() * 14, 0.1 + Math.random() * 6.4, -3 + Math.random() * 7], i * 3)
    sm[i] = Math.random()
  }
  const gp = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(pp, 3)).setAttribute('s', new T.BufferAttribute(sm, 1))
  const poeira = new T.Points(gp, new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...uS, t: { value: 0 }, px: { value: 1 } },
    vertexShader: `attribute float s;uniform float t,px;varying float a;${SOL}
    void main(){vec3 p=position;float f=s*6.283;p+=vec3(sin(t*.13+f)*.5+sin(t*.31+f*3.)*.12,sin(t*.11+f*2.)*.35,cos(t*.12+f*1.7)*.45);p.y=max(p.y,.05);
     vec4 q=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;float d=-q.z,g=px*(.011+.02*s*s*s)*projectionMatrix[1][1]/d;
     gl_PointSize=clamp(g,1.5,px*.009);a=noSol(p)*(.35+.65*fract(s*17.))*(.7+.3*sin(t*1.3+f*5.))*min(1.,g/1.5)*smoothstep(1.2,3.,d);}`,
    fragmentShader: 'varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.6,.3)*2.2,a*smoothstep(1.,.0,d)*.42);}',
  }))
  poeira.frustumCulled = false
  poeira.layers.set(1)
  c.add(poeira)

  // ---------- motion blur: velocidade da câmera pela profundidade, e das peças por um passe próprio ----------
  const mV = new T.ShaderMaterial({
    side: T.DoubleSide, uniforms: { antesM: { value: new T.Matrix4() }, antesVP: { value: new T.Matrix4() }, tZ: { value: principal.depthTexture }, tam: { value: new T.Vector2() } },
    vertexShader: 'uniform mat4 antesM,antesVP;varying vec4 A,B;void main(){vec4 p=vec4(position,1.);A=projectionMatrix*modelViewMatrix*p;B=antesVP*antesM*p;gl_Position=A;}',
    fragmentShader: 'uniform sampler2D tZ;uniform vec2 tam;varying vec4 A,B;void main(){if(gl_FragCoord.z>texture2D(tZ,gl_FragCoord.xy/tam).r+.0006)discard;gl_FragColor=vec4((A.xy/A.w-B.xy/B.w)*.5,0.,1.);}',
  })
  const antes = new Map(), VP = new T.Matrix4(), antesVP = new T.Matrix4(), identidade = new T.Matrix4()
  const cv = cam.clone()
  cv.layers.set(3)
  moveis.forEach((g) => g.traverse((o) => {
    if (!o.isMesh) return
    o.layers.enable(3)
    antes.set(o, new T.Matrix4())
    const velho = o.onBeforeRender
    o.onBeforeRender = (...a) => {
      if (a[4] === mV) {
        mV.uniforms.antesM.value.copy(antes.get(o))
        mV.uniformsNeedUpdate = true
      } else velho.apply(o, a)
    }
  }))
  const mB = passe(`varying vec2 v;uniform sampler2D tC,tZ,tV;uniform mat4 inv,antesVP;uniform float k;${RUIDO}
  void main(){vec4 w=inv*vec4(v*2.-1.,texture2D(tZ,v).r*2.-1.,1.);w/=w.w;vec4 q=antesVP*w,m=texture2D(tV,v);vec2 e=v-(q.xy/q.w*.5+.5);
   for(int i=0;i<4&&m.a<.5;i++){vec2 o=vec2(i<2?float(i)*2.-1.:0.,i<2?0.:float(i)*2.-5.)*.012;m=texture2D(tV,v+o);}
   if(m.a>.5)e=m.xy;e*=k;float l=length(e);if(l>.03)e*=.03/l;
   if(l<.0006){gl_FragColor=texture2D(tC,v);return;}
   float j=ign(gl_FragCoord.xy)-.5;vec3 s=vec3(0);for(int i=0;i<11;i++)s+=min(texture2D(tC,v+e*((float(i)+j)/10.-.5)).rgb,vec3(12.));gl_FragColor=vec4(s/11.,1.);}`,
  { tC: principal.texture, tZ: principal.depthTexture, tV: veloc.texture, inv: new T.Matrix4(), antesVP, k: 0 })

  // ---------- bloom ----------
  const mD = passe(`varying vec2 v;uniform sampler2D tC;uniform vec2 px;uniform float corte;
  vec3 g(vec2 o){vec3 c=min(texture2D(tC,v+o*px).rgb,vec3(20.));if(corte>0.){float l=max(c.r,max(c.g,c.b)),s=clamp(l-corte+.4,0.,.8);s=s*s/1.6;c*=max(s,l-corte)/max(l,1e-4);c/=1.+.12*l;}return c;}
  void main(){gl_FragColor=vec4(g(vec2(0))*.25+(g(vec2(1,1))+g(vec2(-1,1))+g(vec2(1,-1))+g(vec2(-1,-1)))*.125+(g(vec2(2,0))+g(vec2(-2,0))+g(vec2(0,2))+g(vec2(0,-2)))*.0625,1.);}`, { tC: null, px: new T.Vector2(), corte: 0 })
  const mU = passe(`varying vec2 v;uniform sampler2D tC,tA;uniform vec2 px;vec3 g(float x,float y){return texture2D(tC,v+vec2(x,y)*px).rgb;}
  void main(){vec3 s=g(0.,0.)*4.+(g(1.,0.)+g(-1.,0.)+g(0.,1.)+g(0.,-1.))*2.+g(1.,1.)+g(-1.,1.)+g(1.,-1.)+g(-1.,-1.);gl_FragColor=vec4(texture2D(tA,v).rgb+s/16.*.85,1.);}`, { tC: null, tA: null, px: new T.Vector2() })

  // ---------- composição e correção de cor ----------
  const mF = passe(`varying vec2 v;uniform sampler2D tC,tB,tL;uniform vec2 pl;uniform float t,vol,toneMappingExposure;${RUIDO}
  vec3 RRTAndODTFit(vec3 v){return (v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081);}
  vec3 aces(vec3 c){const mat3 A=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);return clamp(B*RRTAndODTFit(A*(c*toneMappingExposure/.6)),0.,1.);}
  void main(){vec3 c=texture2D(tC,v).rgb,l=vec3(0);
   for(int i=0;i<16;i++)l+=texture2D(tL,v+(vec2(float(i%4),float(i/4))-1.5)*pl).rgb;
   c+=l/16.*vol+texture2D(tB,v).rgb*.085;
   c=aces(c);c=pow(c,vec3(1./2.2));
   float y=dot(c,vec3(.2126,.7152,.0722));
   c=mix(vec3(y),c,1.07);
   c+=mix(vec3(-.012,.004,.026),vec3(0),smoothstep(0.,.42,y))+mix(vec3(0),vec3(.026,.008,-.024),smoothstep(.38,.95,y));
   c=mix(c,c*c*(3.-2.*c),.24);
   vec2 q=v-.5;c*=1.-.42*smoothstep(.18,.95,dot(q,q)*2.);
   c+=(h13(vec3(gl_FragCoord.xy,mod(t*24.,97.)))-.5)*.022*(1.-.6*y);
   gl_FragColor=vec4(clamp(c,0.,1.),1.);}`, { tC: null, tB: sobe[0].texture, tL: volume.texture, pl: new T.Vector2(), t: 0, vol: 0.013, toneMappingExposure: 1.0 })

  // o serrilhado dos brilhos fortes só some depois da correção de cor
  const final = alvo({ type: T.UnsignedByteType }), mA = passe(FXAAShader.fragmentShader.replaceAll('vUv', 'v'), { tDiffuse: final.texture, resolution: new T.Vector2() })

  r.toneMapping = T.NoToneMapping
  r.shadowMap.autoUpdate = false
  const mede = () => {
    const { x: w, y: h } = r.getDrawingBufferSize(new T.Vector2()), p = (a, k) => a.setSize(Math.max(2, Math.round(w * k)), Math.max(2, Math.round(h * k)))
    p(principal, 1)
    p(borrado, 1)
    p(final, 1)
    mA.uniforms.resolution.value.set(1 / w, 1 / h)
    p(espelho, leve ? 0.35 : 0.5)
    p(volume, leve ? 0.33 : 0.4)
    p(veloc, 0.5)
    desce.forEach((a, i) => p(a, 0.5 ** (i + 1)))
    sobe.forEach((a, i) => p(a, 0.5 ** (i + 1)))
    mF.uniforms.pl.value.set(1 / volume.width, 1 / volume.height)
    mV.uniforms.tam.value.set(veloc.width, veloc.height)
    poeira.material.uniforms.px.value = h
  }
  let relAntes = null
  let impar = false
  const pinta = (rel, parado) => {
    impar = !impar
    const dt = relAntes === null ? 0 : rel - relAntes
    relAntes = rel
    c.updateMatrixWorld()
    r.info.autoReset = false
    r.info.reset()
    const s = sol.shadow
    if (!s.map) {
      // primeiro quadro: cria o mapa de sombra antes de quem depende dele
      poeira.visible = false
      r.shadowMap.needsUpdate = true
      r.setRenderTarget(principal)
      r.render(c, cam)
      poeira.visible = true
    }
    uS.tSombra.value = s.map.texture
    mVol.uniforms.t.value = poeira.material.uniforms.t.value = mF.uniforms.t.value = rel
    uR.temReflexo.value = +usa.reflexo
    if (usa.reflexo) reflete()
    r.shadowMap.needsUpdate = !parado && (!leve || impar)
    r.setRenderTarget(principal)
    r.render(c, cam)
    VP.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)
    const inv = mVol.uniforms.inv.value.copy(VP).invert()
    let cor = principal
    if (usa.volume) roda(mVol, volume)
    mF.uniforms.vol.value = usa.volume ? 0.013 : 0
    if (usa.borrao && dt > 0.001 && dt < 0.2) {
      const fundo = c.background, nev = c.fog
      c.background = c.fog = null
      c.overrideMaterial = mV
      mV.uniforms.antesVP.value.copy(antesVP)
      cv.matrixWorld.copy(cam.matrixWorld)
      cv.matrixWorldInverse.copy(cam.matrixWorldInverse)
      cv.projectionMatrix.copy(cam.projectionMatrix)
      cv.matrixWorldAutoUpdate = false
      r.setRenderTarget(veloc)
      r.setClearColor(0, 0)
      r.clear()
      r.render(c, cv)
      c.overrideMaterial = null
      c.background = fundo
      c.fog = nev
      mB.uniforms.inv.value.copy(inv)
      mB.uniforms.k.value = 0.021 / dt
      roda(mB, borrado)
      cor = borrado
    }
    desce.forEach((d, i) => {
      const o = i ? desce[i - 1] : cor
      mD.uniforms.tC.value = o.texture
      mD.uniforms.px.value.set(1 / o.width, 1 / o.height)
      mD.uniforms.corte.value = i ? 0 : 1.15
      roda(mD, d)
    })
    for (let i = N - 2; i >= 0; i--) {
      const o = i === N - 2 ? desce[N - 1] : sobe[i + 1]
      mU.uniforms.tC.value = o.texture
      mU.uniforms.tA.value = desce[i].texture
      mU.uniforms.px.value.set(1 / o.width, 1 / o.height)
      roda(mU, sobe[i])
    }
    mF.uniforms.tC.value = cor.texture
    roda(mF, final)
    roda(mA, null)
    antesVP.copy(VP)
    antes.forEach((m, o) => m.copy(o.matrixWorld))
  }
  return { mede, pinta, usa, principal }
}

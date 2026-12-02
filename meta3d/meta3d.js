/* Meta 3D do Studio Evolution Tech
   A logo (3 barras) em vidro, cheia de líquido metálico nas cores originais.
   O nível sobe conforme a meta do mês. Em 100% a logo comemora.
   Toque: gira 360°. Arrastar: gira com o dedo. */
import * as THREE from './vendor/three.module.min.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

const TOPO = 52;        // altura da ponta da flecha (unidades da logo)
const FUNDO = 13;       // profundidade das barras

// Formas da logo (mesmas medidas do ícone 64x64, com y para cima)
function retArred(x, yTopo, w, h, r) {
  const X = x - 32, Y0 = 58 - (yTopo + h), Y1 = 58 - yTopo, s = new THREE.Shape();
  s.moveTo(X + r, Y0); s.lineTo(X + w - r, Y0); s.quadraticCurveTo(X + w, Y0, X + w, Y0 + r);
  s.lineTo(X + w, Y1 - r); s.quadraticCurveTo(X + w, Y1, X + w - r, Y1); s.lineTo(X + r, Y1);
  s.quadraticCurveTo(X, Y1, X, Y1 - r); s.lineTo(X, Y0 + r); s.quadraticCurveTo(X, Y0, X + r, Y0);
  return s;
}
function flecha(ins) { // ins = recuo para dentro (líquido)
  const s = new THREE.Shape(), a = 45 - 32 + ins, b = 58 - 32 - ins, m = 51.5 - 32;
  const ombro = 58 - 16 - ins * 0.6, ponta = 58 - 6 - ins * 1.9;
  s.moveTo(a, ins); s.lineTo(b, ins); s.lineTo(b, ombro); s.lineTo(m, ponta); s.lineTo(a, ombro); s.closePath();
  return s;
}
const BARRAS = [
  { nome: 'b1', vidro: () => retArred(6, 38, 13, 20, 3.5), liq: i => retArred(6 + i, 38 + i, 13 - 2 * i, 20 - 2 * i, 2.4),
    cor: '#2b4fb8', fundoCor: '#1E3A8A', x0: 6, w: 13, topo: 20 },
  { nome: 'b2', vidro: () => retArred(25.5, 26, 13, 32, 3.5), liq: i => retArred(25.5 + i, 26 + i, 13 - 2 * i, 32 - 2 * i, 2.4),
    cor: '#3f86f0', fundoCor: '#2f6fe0', x0: 25.5, w: 13, topo: 32 },
  { nome: 'ar', vidro: () => flecha(0), liq: i => flecha(i), cor: '#22D3EE', fundoCor: '#0ea5c6', x0: 45, w: 13, topo: 52, flecha: true },
];

export function montar(el, opt) {
  const W = opt.largura || 300, H = opt.altura || 270;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);   // 02/12: mais leve
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.captura });
  renderer.setPixelRatio(dpr); renderer.setSize(W, H);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.localClippingEnabled = true;
  renderer.domElement.style.cssText = `width:${W}px;height:${H}px;display:block;touch-action:pan-y;cursor:grab`;
  el.appendChild(renderer.domElement);

  const cena = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  cena.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  cena.environmentIntensity = 0.7;

  const cam = new THREE.PerspectiveCamera(19, W / H, 1, 900);
  cam.position.set(0, 78, 236); cam.lookAt(1.5, 29, 0);

  // luzes: branca de cima, ciano por baixo (borda), roxa atrás
  const l1 = new THREE.DirectionalLight(0xffffff, 1.1); l1.position.set(-70, 70, 50); cena.add(l1);
  const l2 = new THREE.PointLight(0x22d3ee, 1400, 0, 2); l2.position.set(-10, -10, 45); cena.add(l2);
  const l3 = new THREE.PointLight(0x7c3aed, 2200, 0, 2); l3.position.set(30, 50, -40); cena.add(l3);

  // brilho de fundo (halo suave)
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const g = cv.getContext('2d'), rg = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  rg.addColorStop(0, 'rgba(34,211,238,.55)'); rg.addColorStop(.45, 'rgba(59,130,246,.18)'); rg.addColorStop(1, 'rgba(59,130,246,0)');
  g.fillStyle = rg; g.fillRect(0, 0, 128, 128);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .55 }));
  halo.scale.set(95, 95, 1); halo.position.set(2, 24, -30); cena.add(halo);

  const logo = new THREE.Group(); cena.add(logo);
  const corte = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0); // tudo abaixo do nível aparece

  const sup = [], espinhos = [], particulas = [];
  BARRAS.forEach((b, i) => {
    // vidro
    const gv = new THREE.ExtrudeGeometry(b.vidro(), { depth: FUNDO, bevelEnabled: true, bevelThickness: .7, bevelSize: .7, bevelSegments: 5, curveSegments: 16 });
    gv.translate(0, 0, -FUNDO / 2);
    const vidroMat = (lado, forca) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: lado, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor,
      uniforms: { cor: { value: new THREE.Color(b.cor).lerp(new THREE.Color('#ffffff'), .25) }, forca: { value: forca } },
      vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
      fragmentShader: 'uniform vec3 cor; uniform float forca; varying vec3 vN; varying vec3 vV; void main(){ float f = 1. - abs(dot(normalize(vN), normalize(vV))); float r = pow(f, 2.6)*forca + .035; float spec = pow(max(dot(reflect(-normalize(vV), normalize(vN)), normalize(vec3(-.4,.8,.5))),0.), 60.)*.9; vec3 c = cor*r + vec3(spec); gl_FragColor = vec4(c, clamp(max(c.r, max(c.g, c.b)), 0., 1.)); }' });
    const vidroTras = new THREE.Mesh(gv, vidroMat(THREE.BackSide, .35)); vidroTras.renderOrder = 2; logo.add(vidroTras);
    const vidro = new THREE.Mesh(gv, vidroMat(THREE.FrontSide, .85)); vidro.renderOrder = 3; logo.add(vidro);
    const aresta = new THREE.LineSegments(new THREE.EdgesGeometry(gv, 35), new THREE.LineBasicMaterial({ color: new THREE.Color(b.cor).lerp(new THREE.Color('#ffffff'), .35), transparent: true, opacity: .42, blending: THREE.AdditiveBlending, depthWrite: false }));
    aresta.renderOrder = 4;
    logo.add(aresta);
    // líquido (corpo)
    const ins = 1.15, prof = FUNDO - 2 * ins;
    const gl = new THREE.ExtrudeGeometry(b.liq(ins), { depth: prof, bevelEnabled: false, curveSegments: 16 });
    gl.translate(0, 0, -prof / 2);
    const cor = new THREE.Color(b.cor);
    { const p = gl.attributes.position, cols = new Float32Array(p.count * 3), c0 = new THREE.Color(b.fundoCor).multiplyScalar(.55), c1 = cor.clone().lerp(new THREE.Color('#ffffff'), .12), tmp = new THREE.Color();
      for (let v = 0; v < p.count; v++) { const f = Math.min(1, Math.max(0, p.getY(v) / b.topo)); tmp.copy(c0).lerp(c1, Math.pow(f, .7)); cols.set([tmp.r, tmp.g, tmp.b], v * 3); }
      gl.setAttribute('color', new THREE.BufferAttribute(cols, 3)); }
    const ml = new THREE.MeshPhysicalMaterial({ color: 0xffffff, vertexColors: true, metalness: .25, roughness: .28, clearcoat: .35, clearcoatRoughness: .1,
      emissive: new THREE.Color(b.fundoCor), emissiveIntensity: .7, envMapIntensity: .45, iridescence: .35, iridescenceIOR: 1.6,
      clippingPlanes: [corte], side: THREE.FrontSide, transparent: true, opacity: .82, depthWrite: true });
    ml.onBeforeCompile = sh => { sh.uniforms.rimCor = { value: cor.clone() };
      sh.fragmentShader = 'uniform vec3 rimCor;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += rimCor * pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 2.5) * .55;'); };
    const liq = new THREE.Mesh(gl, ml); liq.renderOrder = 1; logo.add(liq);
    // partículas magnéticas dentro do líquido (sobem devagar)
    { const n = b.flecha ? 26 : 16, pa = new Float32Array(n * 3), xs = b.x0 - 32 + ins;
      for (let q = 0; q < n; q++) pa.set([xs + Math.random() * (b.w - 2 * ins), Math.random() * b.topo, (Math.random() - .5) * (prof - 1)], q * 3);
      const gpp = new THREE.BufferGeometry(); gpp.setAttribute('position', new THREE.BufferAttribute(pa, 3));
      const pts = new THREE.Points(gpp, new THREE.PointsMaterial({ color: cor.clone().lerp(new THREE.Color('#ffffff'), .6), size: .55, transparent: true, opacity: .85, depthWrite: false, clippingPlanes: [corte], blending: THREE.AdditiveBlending }));
      pts.renderOrder = 0; logo.add(pts); particulas.push({ pts, topo: b.topo, xs, w: b.w - 2 * ins, prof }); }
    // superfície do líquido (com ondas)
    const sx = b.w - 2 * ins;
    const gs = new THREE.PlaneGeometry(sx, prof, 22, 12); gs.rotateX(-Math.PI / 2);
    const ms = new THREE.MeshPhysicalMaterial({ color: cor, metalness: .5, roughness: .06, clearcoat: 1,
      emissive: cor, emissiveIntensity: .9, envMapIntensity: .7, iridescence: .7, iridescenceIOR: 1.8 });
    const s = new THREE.Mesh(gs, ms); s.position.x = b.x0 - 32 + b.w / 2; logo.add(s);
    sup.push({ s, b, base: gs.attributes.position.array.slice(), sx, prof, ins });
    // espinhos magnéticos (ferrofluido): finos, discretos
    const ge = new THREE.ConeGeometry(.5, 2.4, 20, 1); ge.translate(0, 1.2, 0);
    const me = new THREE.MeshPhysicalMaterial({ color: cor.clone().multiplyScalar(.5), metalness: .85, roughness: .1, clearcoat: 1, emissive: cor, emissiveIntensity: .85, envMapIntensity: .9 });
    const pos = [[0, 0], [-.28, -.25], [.28, -.25], [-.28, .25], [.28, .25], [0, -.32], [0, .32]];
    pos.forEach(([px, pz], k) => { const e = new THREE.Mesh(ge, me); e.userData = { px: px * sx, pz: pz * prof, fase: k * 1.3 + i }; s.add(e); espinhos.push(e); });
  });

  // largura da superfície na altura h (a flecha afina no telhado)
  function larguraEm(b, h, ins) {
    if (!b.flecha) return b.w - 2 * ins;
    const ombro = 58 - 16 - ins * .6, ponta = 58 - 6 - ins * 1.9;
    if (h <= ombro) return b.w - 2 * ins;
    return Math.max(0, (b.w - 2 * ins) * (ponta - h) / (ponta - ombro));
  }

  // faíscas da comemoração
  const NF = 340, gp = new THREE.BufferGeometry(), pp = new Float32Array(NF * 3), pc = new Float32Array(NF * 3);
  gp.setAttribute('position', new THREE.BufferAttribute(pp, 3)); gp.setAttribute('color', new THREE.BufferAttribute(pc, 3));
  const cvs = document.createElement('canvas'); cvs.width = cvs.height = 32; const gg = cvs.getContext('2d'), r2 = gg.createRadialGradient(16, 16, 0, 16, 16, 16);
  r2.addColorStop(0, 'rgba(255,255,255,1)'); r2.addColorStop(.3, 'rgba(255,255,255,.6)'); r2.addColorStop(1, 'rgba(255,255,255,0)'); gg.fillStyle = r2; gg.fillRect(0, 0, 32, 32);
  const fais = new THREE.Points(gp, new THREE.PointsMaterial({ size: 5, sizeAttenuation: true, map: new THREE.CanvasTexture(cvs), vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  fais.visible = false; logo.add(fais);
  const cvo = document.createElement('canvas'); cvo.width = cvo.height = 128; const go = cvo.getContext('2d');
  go.strokeStyle = 'rgba(184,246,255,1)'; go.lineWidth = 5; go.shadowColor = '#22d3ee'; go.shadowBlur = 14; go.beginPath(); go.arc(64, 64, 52, 0, Math.PI * 2); go.stroke();
  const onda = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cvo), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
  onda.position.set(51.5 - 32, TOPO + 1, 0); logo.add(onda); let ondaT = -1;
  const vel = new Float32Array(NF * 3), vida = new Float32Array(NF);
  const PAL = ['#22d3ee', '#b8f6ff', '#ffffff', '#5b9bff', '#fbbf24', '#7c3aed'].map(c => new THREE.Color(c));
  function estourar() {
    fais.visible = true; ondaT = 0;
    for (let k = 0; k < NF; k++) {
      pp[k * 3] = 51.5 - 32; pp[k * 3 + 1] = TOPO + .5; pp[k * 3 + 2] = 0;
      const a = Math.random() * Math.PI * 2, el = Math.random() * 1.1 + .15, v = 10 + Math.random() * 30;
      vel[k * 3] = Math.cos(a) * Math.cos(el) * v; vel[k * 3 + 1] = Math.sin(el) * v + 6; vel[k * 3 + 2] = Math.sin(a) * Math.cos(el) * v;
      vida[k] = 1.4 + Math.random() * 1.4; const c = PAL[k % PAL.length]; pc[k * 3] = c.r; pc[k * 3 + 1] = c.g; pc[k * 3 + 2] = c.b;
    }
  }


  // ===== Códigos e algoritmos passando por trás, pela frente e ao redor =====
  const LINHAS = ['const meta = 1500.00;', 'let recebido = 539.90;', 'function evoluir(studio) {', '  return studio.clientes', '    .map(c => c.app.publicar());', '}',
    'if (recebido >= meta) comemorar();', 'while (online) {', '  pensa(); conecta(); executa();', '}', 'await gestao.sincronizar();', 'import { Logo } from "evolution";',
    'const nivel = recebido / meta;', 'liquido.encher(nivel);', 'export default EvolutionTech;', 'for (const loja of rota) {', '  loja.meta.atualizar();', '}',
    'git push origin main', 'supabase.rpc("kit_puxar")', '0x22D3EE  0x3B82F6  0x7C3AED', 'deploy --prod --web --apk',
    'cliente.status = "mensalista";', 'const ritmo = dia / 30;', 'render(cena, camera);', 'campo.magnetico.on();', 'return true;', '// Pensa. Conecta. Executa.', '// meta do mês do Studio', 'class Studio extends Evolution {'];
  function texCodigo(seed, larg, alt, tam) {
    const c = document.createElement('canvas'); c.width = larg; c.height = alt; const x = c.getContext('2d');
    x.font = `600 ${tam}px "JetBrains Mono", Menlo, Consolas, monospace`; x.textBaseline = 'top';
    const kw = /\b(const|let|function|return|if|while|await|import|export|default|for|of|from)\b/g;
    // cores do VS Code (tema Dark+)
    const VS = { ctl: '#C586C0', kw: '#569CD6', fn: '#DCDCAA', str: '#CE9178', num: '#B5CEA8', vari: '#9CDCFE', tipo: '#4EC9B0', pont: '#D4D4D4', com: '#6A9955' };
    const ctl = /^(if|while|for|return|await|import|export|default|from|of)$/, kws = /^(const|let|function|true|false|new|this)$/;
    const corDe = (tk, prox) => /^\/\//.test(tk) ? VS.com : /^["'`]/.test(tk) ? VS.str : /^(0x[0-9A-F]+|\d[\d.]*)$/i.test(tk) ? VS.num : ctl.test(tk) ? VS.ctl : kws.test(tk) ? VS.kw
      : /^[A-Z][A-Za-z]+$/.test(tk) ? VS.tipo : /^[A-Za-z_$][\w$]*$/.test(tk) ? (prox === '(' ? VS.fn : VS.vari) : VS.pont;
    let y = 4, i = seed; const re = /(\/\/.*$|"[^"]*"|'[^']*'|0x[0-9A-Fa-f]+|\d[\d.]*|[A-Za-z_$][\w$]*|\s+|.)/g;
    while (y < alt) { let px = 8 + ((i * 37) % 5) * tam;
      while (px < larg) { const ln = LINHAS[i % LINHAS.length].trim(); i += 5; const tks = ln.match(re) || [];
        tks.forEach((tk, j) => { if (/^\s+$/.test(tk)) { px += x.measureText(tk).width; return; } x.fillStyle = corDe(tk, (tks[j + 1] || '').trim()); x.fillText(tk, px, y); px += x.measureText(tk).width; });
        px += tam * 2.6; }
      y += tam * 1.6; i += 3; }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }
  const codMat = (tex, op, fadeX, fadeY) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { map: { value: tex }, off: { value: new THREE.Vector2() }, op: { value: op }, fx: { value: fadeX }, fy: { value: fadeY } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform sampler2D map; uniform vec2 off; uniform float op; uniform float fx; uniform float fy; varying vec2 vUv; void main(){ vec4 c = texture2D(map, vUv + off); float m = smoothstep(0., fx, vUv.x)*smoothstep(1., 1.-fx, vUv.x)*smoothstep(0., fy, vUv.y)*smoothstep(1., 1.-fy, vUv.y); float a = c.a*m*op; vec3 cc = c.rgb/max(c.a,.001); cc = mix(vec3(dot(cc,vec3(.3,.59,.11))), cc, 1.5)*1.25; gl_FragColor = vec4(cc*a, a); }' });
  const cods = [];
  // ao redor: 3 anéis de código (embaixo, no meio e em cima) que giram separados da logo
  const aneis = new THREE.Group(); cena.add(aneis);
  [[10, 38, 7, .85, .012, .06, 3], [27, 43, 6.5, .7, -.01, -.03, 19], [44, 40, 6, .6, .009, -.06, 11]].forEach(([y, r, h, op, v, inc, seed]) => {
    const m = codMat(texCodigo(seed, 2048, 128, 30), op, .0, .2);
    const cil = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 96, 1, true), m); cil.position.y = y; cil.rotation.z = inc; cil.renderOrder = 6; aneis.add(cil); cods.push({ m, v: [v, 0] }); });
  function animaCodigo(dt) { cods.forEach(o => { o.m.uniforms.off.value.x += o.v[0] * dt; o.m.uniforms.off.value.y += o.v[1] * dt; }); }

  // estado
  let alvo = Math.max(0, opt.pc || 0), nivelPc = opt.inicio != null ? opt.inicio : 0, t0 = performance.now(), ultimo = t0;
  let rotBase = -.42, rotVel = 0, giro = null, arrastando = false, xAnt = 0, movido = 0, tremor = 0, festa = 0, proxEstouro = 0;
  const encher = { de: nivelPc, para: Math.min(alvo, 1), ini: t0 + 250, dur: opt.durEncher || 2600 };
  const ease = x => 1 - Math.pow(1 - x, 3), easeIO = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

  const cv2 = renderer.domElement, raio = new THREE.Raycaster(), mira = new THREE.Vector2(), alvosLogo = [];
  logo.traverse(o => { if (o.isMesh) alvosLogo.push(o); });
  let anBase = 0, anVel = 0, anGiro = null, mexe = 'logo';
  function tocouLogo(e) { const r = cv2.getBoundingClientRect(); mira.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); raio.setFromCamera(mira, cam); return raio.intersectObjects(alvosLogo, false).length > 0; }
  cv2.addEventListener('pointerdown', e => { arrastando = true; xAnt = e.clientX; movido = 0; mexe = tocouLogo(e) ? 'logo' : 'aneis'; if (mexe === 'logo') rotVel = 0; else anVel = 0; cv2.setPointerCapture(e.pointerId); cv2.style.cursor = 'grabbing'; });
  cv2.addEventListener('pointermove', e => { if (!arrastando) return; const dx = e.clientX - xAnt; xAnt = e.clientX; movido += Math.abs(dx); if (mexe === 'logo') { rotBase += dx * .012; rotVel = dx * .012; giro = null; } else { anBase += dx * .012; anVel = dx * .012; anGiro = null; } });
  const solta = () => { if (!arrastando) return; arrastando = false; cv2.style.cursor = 'grab'; if (movido < 6) { if (mexe === 'logo') girar(); else anGiro = { de: anBase, ini: performance.now(), dur: 1500 }; } if (opt.aoTocar) opt.aoTocar(); };
  cv2.addEventListener('pointerup', solta); cv2.addEventListener('pointercancel', solta);
  function girar() { giro = { de: rotBase, ini: performance.now(), dur: 1500 }; }

  function quadro(agora) {
    const dt = Math.min(.05, (agora - ultimo) / 1000); ultimo = agora; const t = (agora - t0) / 1000;
    // enchimento
    const k = Math.min(1, Math.max(0, (agora - encher.ini) / encher.dur));
    nivelPc = encher.de + (encher.para - encher.de) * ease(k);
    const nivel = TOPO * nivelPc;
    corte.constant = nivel + .02;
    // superfícies e espinhos
    sup.forEach(({ s, b, base, sx, prof, ins }) => {
      const topoIn = b.flecha ? 58 - 6 - ins * 1.9 : b.topo - ins;
      const vis = nivel > ins + .05 && nivel < topoIn - .05;
      s.visible = vis; if (!vis) return;
      const lw = larguraEm(b, nivel, ins), esc = Math.max(.001, lw / sx);
      s.scale.set(esc, 1, 1); s.position.y = nivel;
      const p = s.geometry.attributes.position, A = p.array;
      for (let v = 0; v < A.length; v += 3) {
        const x = base[v], z = base[v + 2];
        A[v + 1] = Math.sin(x * .9 + t * 2.1) * .11 + Math.cos(z * 1.1 - t * 1.7) * .09 + Math.sin((x + z) * .6 + t * 3) * .05;
      }
      p.needsUpdate = true; s.geometry.computeVertexNormals();
      s.children.forEach(e => { const { px, pz, fase } = e.userData; e.position.set(px, 0, pz); const pulso = Math.pow(.5 + .5 * Math.sin(t * 1.3), 6); e.scale.set(1 / esc * (.8 + .2 * pulso), (.25 + .45 * (.5 + .5 * Math.sin(t * 2.2 + fase)) + .6 * pulso) * (nivelPc < 1 ? 1 : 0), 1); });
    });
    particulas.forEach(({ pts }, j) => { const A = pts.geometry.attributes.position.array; for (let q = 1; q < A.length; q += 3) { A[q] += dt * (1.2 + (q % 7) * .25); A[q - 1] += Math.sin(t * 1.3 + q) * dt * .4; if (A[q] > nivel) A[q] = .5; } pts.geometry.attributes.position.needsUpdate = true; });
    // giro e balanço
    if (giro) { const q = Math.min(1, (agora - giro.ini) / giro.dur); rotBase = giro.de + Math.PI * 2 * easeIO(q); if (q >= 1) giro = null; }
    else if (!(arrastando && mexe === 'logo')) { rotBase += rotVel; rotVel *= .93; }
    let ry = rotBase, rz = 0, py = 0;
    // giro bem leve e lento (hipnótico), parado enquanto você arrasta
    if (!(arrastando && mexe === 'logo') && !giro) rotBase += dt * (Math.PI * 2 / 48);
    if (anGiro) { const q = Math.min(1, (agora - anGiro.ini) / anGiro.dur); anBase = anGiro.de - Math.PI * 2 * easeIO(q); if (q >= 1) anGiro = null; }
    else if (!(arrastando && mexe === 'aneis')) { anBase += anVel; anVel *= .93; }
    aneis.rotation.y = anBase;
    ry = rotBase;
    logo.rotation.set(0, ry, rz); logo.position.y = py; animaCodigo(dt);
    renderer.render(cena, cam);
  }
  let vivo = true, visivel = true, ultQ = 0; try { new IntersectionObserver(e => { visivel = e[0].isIntersecting; }).observe(renderer.domElement); } catch (e) {}
  // 02/12: pausa fora da tela ou com a aba escondida e desenha no máximo 30 vezes por segundo (mais leve no PC e no celular)
  const loop = a => { if (!vivo) return; if (!document.hidden && visivel && a - ultQ >= 32) { ultQ = a; quadro(a); } requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  return {
    definir(p, durMs) { alvo = p; encher.de = nivelPc; encher.para = Math.min(p, 1); encher.ini = performance.now(); encher.dur = durMs || 1800; festa = 0; fais.visible = false; },
    estado() { return { logo: rotBase, aneis: anBase }; }, girar, parar() { vivo = false; renderer.dispose(); },
  };
}

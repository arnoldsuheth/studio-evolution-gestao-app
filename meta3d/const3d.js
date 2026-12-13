/* Constelação de clientes em 3D (prévia de opções A, B e C) */
import * as THREE from './vendor/three.module.min.js';
// aceita img (Image) ou ic (endereço do ícone); sem ícone usa a logo do Studio

const COR = { mensal: '#5eead4', andamento: '#22d3ee', teste: '#a78bfa', prospectar: '#64748b', meu: '#f59e0b' };
const VS = ['#C586C0', '#569CD6', '#DCDCAA', '#CE9178', '#B5CEA8', '#9CDCFE', '#4EC9B0'];

function cartao(img, nome, cor) { // ícone real arredondado + nome embaixo
  const c = document.createElement('canvas'); c.width = 256; c.height = 300; const x = c.getContext('2d');
  const r = 46, s = 176, ox = 40, oy = 14;
  x.shadowColor = cor; x.shadowBlur = 26; x.fillStyle = '#081430';
  x.beginPath(); x.roundRect(ox, oy, s, s, r); x.fill(); x.shadowBlur = 0;
  x.save(); x.beginPath(); x.roundRect(ox + 6, oy + 6, s - 12, s - 12, r - 6); x.clip();
  if (img) x.drawImage(img, ox + 6, oy + 6, s - 12, s - 12); x.restore();
  x.lineWidth = 5; x.strokeStyle = cor; x.beginPath(); x.roundRect(ox + 2, oy + 2, s - 4, s - 4, r - 2); x.stroke();
  const brilho = x.createLinearGradient(0, oy, 0, oy + s * .45); brilho.addColorStop(0, 'rgba(255,255,255,.28)'); brilho.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = brilho; x.beginPath(); x.roundRect(ox + 6, oy + 6, s - 12, s * .42, [r - 6, r - 6, 8, 8]); x.fill();
  x.font = '700 30px Sora, "Segoe UI", system-ui, sans-serif'; x.textAlign = 'center'; x.fillStyle = '#eef4ff';
  x.shadowColor = '#000'; x.shadowBlur = 8;
  // 12/12/2026 (revisão): nome longo vira nome curto (primeiras palavras que cabem), para não ficar minúsculo
  { const pal = String(nome).split(/\s+/); let curto = pal[0]; for (let k = 1; k < pal.length; k++) { const t2 = curto + ' ' + pal[k]; if (x.measureText(t2).width > 236 || /^(de|da|do|dos|das|e)$/i.test(pal[k])) break; curto = t2; } nome = curto; }
  let fs = 30; while (fs > 22 && x.measureText(nome).width > 244) { fs -= 2; x.font = '700 ' + fs + 'px Sora, "Segoe UI", system-ui, sans-serif'; } x.fillText(nome, 128, oy + s + 52);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function brilhoTex() { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }
function codigoTex() { // faixa de código nas cores do VS Code
  const L = ['clientes.forEach(c => c.app.publicar());', 'const studio = new Evolution();', 'if (c.status === "mensal") renovar(c);', 'await gestao.sincronizar();',
    'return clientes.length;', '// Pensa. Conecta. Executa.', 'orbita.girar(0.001);', 'export default Constelacao;'];
  const c = document.createElement('canvas'); c.width = 2048; c.height = 64; const x = c.getContext('2d'); x.font = '600 30px "JetBrains Mono", Menlo, monospace'; x.textBaseline = 'middle';
  let px = 10, i = 0; while (px < 2048) { const ln = L[i++ % L.length]; ln.split(/(\s+|[().;=>{}]+)/).forEach((tk, j) => { if (!tk) return; x.fillStyle = /^\/\//.test(ln) ? '#6A9955' : /^\s+$/.test(tk) ? '#000' : VS[(i + j) % VS.length]; x.fillText(tk, px, 34); px += x.measureText(tk).width; }); px += 60; }
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; return t; }

function logoStudio() { const c = document.createElement('canvas'); c.width = c.height = 180; const x = c.getContext('2d'); x.fillStyle = '#0b1a3a'; x.fillRect(0, 0, 180, 180);
  [[38, 100, 28, 46, '#2b4fb8'], [76, 76, 28, 70, '#3f86f0'], [114, 40, 28, 106, '#22d3ee']].forEach(([a, b, w, h, cor]) => { x.fillStyle = cor; x.beginPath(); x.roundRect(a, b, w, h, 7); x.fill(); }); return c; }
const carrega = u => new Promise(r => { if (!u) return r(logoStudio()); const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => { try { const t = document.createElement('canvas'); t.width = t.height = 4; const x = t.getContext('2d'); x.drawImage(i, 0, 0, 4, 4); x.getImageData(0, 0, 1, 1); r(i); } catch (e) { r(logoStudio()); } }; i.onerror = () => r(logoStudio()); i.src = u; });
export function montar(el, opt) {
  const vivoRef = { parar: null }; let parado = false;
  Promise.all(opt.clientes.map(c => c.img ? Promise.resolve(c.img) : carrega(c.ic))).then(imgs => { if (parado) return;
    const r = montar2(el, Object.assign({}, opt, { modo: 'C', clientes: opt.clientes.map((c, i) => Object.assign({}, c, { img: imgs[i] })) })); vivoRef.parar = r.parar; });
  return { parar() { parado = true; if (vivoRef.parar) vivoRef.parar(); } };
}
function montar2(el, opt) {
  const W = opt.largura || 350, H = opt.altura || 330, modo = opt.modo || 'A';
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!opt.captura });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); renderer.setSize(W, H); renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.style.cssText = `width:${W}px;height:${H}px;display:block;touch-action:pan-y;cursor:grab`; el.appendChild(renderer.domElement);
  const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, W / H, 1, 800);
  cam.position.set(0, modo === 'C' ? 92 : 34, modo === 'C' ? 128 : (modo === 'A' ? 175 : 150)); cam.lookAt(0, 0, 0); if (modo === 'C' && W / H < 1.3) cam.position.multiplyScalar(1.3 / (W / H) * .92); // 02/12 noite: tela mais quadrada (celular) afasta a câmera para nenhum projeto ficar cortado
  const mundo = new THREE.Group(); cena.add(mundo);
  const bTex = brilhoTex();
  // núcleo central
  const nucleo = new THREE.Sprite(new THREE.SpriteMaterial({ map: bTex, color: '#22d3ee', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); nucleo.scale.set(26, 26, 1); cena.add(nucleo);
  const nucleo2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: bTex, color: '#ffffff', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); nucleo2.scale.set(7, 7, 1); cena.add(nucleo2);
  const linhaMat = new THREE.LineBasicMaterial({ color: '#3b82f6', transparent: true, opacity: .35, blending: THREE.AdditiveBlending, depthWrite: false });
  const nos = [], pos = [];
  const C = opt.clientes, ESC = C.length > 24 ? .7 : C.length > 14 ? .8 : 1; /* 12/12/2026: muitos projetos = cartões menores */
  if (modo === 'A') { // órbita inclinada com anel de código como trilho
    C.forEach((c, i) => { const a = i / C.length * Math.PI * 2; pos.push(new THREE.Vector3(Math.cos(a) * 44, 0, Math.sin(a) * 44)); });
    const tx = codigoTex(); tx.repeat.set(2, 1);
    const anel = new THREE.Mesh(new THREE.CylinderGeometry(44, 44, 3.2, 128, 1, true), new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: .9, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
    anel.position.y = -7.5; mundo.add(anel); mundo.userData.anel = tx;
    mundo.rotation.x = .32;
  }
  if (modo === 'B') { // esfera de rede
    const N = C.length; C.forEach((c, i) => { const y = 1 - (i + .5) / N * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996; pos.push(new THREE.Vector3(Math.cos(a) * r * 36, y * 30, Math.sin(a) * r * 36)); });
    const P = [], NP = 900; for (let i = 0; i < NP; i++) { const y = 1 - (i + .5) / NP * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996; P.push(Math.cos(a) * r * 34, y * 34, Math.sin(a) * r * 34); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    mundo.add(new THREE.Points(g, new THREE.PointsMaterial({ size: .7, map: bTex, color: '#3b82f6', transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false })));
    pos.forEach((p, i) => { const d = pos.map((q, j) => [p.distanceTo(q), j]).sort((a, b) => a[0] - b[0]).slice(1, 3);
      d.forEach(([, j]) => { if (j > i) { const curva = new THREE.QuadraticBezierCurve3(p, p.clone().add(pos[j]).multiplyScalar(.6), pos[j]); mundo.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curva.getPoints(30)), new THREE.LineBasicMaterial({ color: '#22d3ee', transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false }))); } }); });
  }
  if (modo === 'C') { // galáxia de código: os braços são fitas de código (cores do VS Code) escorrendo para o centro
    const tx = codigoTex(); tx.wrapS = THREE.RepeatWrapping;
    const fitaMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      uniforms: { map: { value: tx }, off: { value: 0 } },
      vertexShader: 'varying vec2 vUv; varying float vF; attribute float f; void main(){ vUv = uv; vF = f; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'uniform sampler2D map; uniform float off; varying vec2 vUv; varying float vF; void main(){ vec4 c = texture2D(map, vec2(vUv.x + off, vUv.y)); float m = smoothstep(0., .15, vF)*(1. - smoothstep(.85, 1., vF)); float a = c.a*m*(.75 + .25*vF); vec3 cc = c.rgb/max(c.a,.001)*1.35; gl_FragColor = vec4(cc*a, a); }' });
    for (let braco = 0; braco < 2; braco++) {
      const N = 420, P = [], UV = [], F = [], I = []; let comp = 0, ant = null;
      for (let k = 0; k <= N; k++) { const f = k / N, a = f * 7 + braco * Math.PI, r = 6 + f * 39, c = new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r);
        const tg = new THREE.Vector3(-Math.sin(a) * r + Math.cos(a) * 39 / 7, 0, Math.cos(a) * r + Math.sin(a) * 39 / 7).normalize(), nrm = new THREE.Vector3(-tg.z, 0, tg.x), w = 3.2 + f * 4.2;
        if (ant) comp += c.distanceTo(ant); ant = c;
        const u = comp / 105; P.push(c.x, w / 2, c.z, c.x, -w / 2, c.z); UV.push(u, 1, u, 0); F.push(f, f);
        if (k) { const q = k * 2; I.push(q - 2, q - 1, q, q - 1, q + 1, q); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setAttribute('f', new THREE.Float32BufferAttribute(F, 1)); g.setIndex(I);
      const fita = new THREE.Mesh(g, fitaMat); fita.renderOrder = 2; mundo.add(fita); }
    mundo.userData.fita = fitaMat;
    const P2 = []; for (let i = 0; i < 500; i++) { const f = Math.random(), a = f * 7 + (i % 2) * Math.PI + (Math.random() - .5) * .5, r = 6 + f * 39; P2.push(Math.cos(a) * r, (Math.random() - .5) * 3, Math.sin(a) * r); }
    const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(P2, 3));
    mundo.add(new THREE.Points(g2, new THREE.PointsMaterial({ size: .6, map: bTex, color: '#5b9bff', transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false })));
    const faixa = { mensal: [.04, .24], andamento: [.26, .6], teste: [.58, .72], prospectar: [.74, 1], meu: [.1, .98] } /* 12/12/2026: faixas mais largas = cartões menos amontoados */, grupos = {};
    C.forEach((c, i) => { (grupos[c.st] = grupos[c.st] || []).push(i); });
    C.forEach((c, i) => { const g = grupos[c.st], k = g.indexOf(i), [f0, f1] = faixa[c.st], f = g.length === 1 ? (f0 + f1) / 2 : f0 + (f1 - f0) * k / (g.length - 1);
      const meu = c.st === 'meu', braco = (k + (c.st === 'andamento' || meu ? 1 : 0)) % 2, a = f * 7 + braco * Math.PI + (meu ? .55 : 0), r = 6 + f * 39; pos.push(new THREE.Vector3(Math.cos(a) * r, (meu ? -11 : 6) + ((i % 3) - 1) * 6, Math.sin(a) * r)); }); /* 12/12/2026: alturas alternadas para os vizinhos não se cobrirem */
  }
  C.forEach((c, i) => { const cor = COR[c.st];
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cartao(c.img, c.nome, cor), transparent: true, depthWrite: false })); sp.scale.set(14.5 * ESC, 17 * ESC, 1); /* 12/12/2026: um pouco menores para não cobrir o nome do vizinho */ sp.position.copy(pos[i]); sp.renderOrder = 10; mundo.add(sp); nos.push(sp);
    if (modo !== 'B') { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), pos[i]]), linhaMat); mundo.add(l); }
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: bTex, color: cor, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .5 })); halo.scale.set(20, 20, 1); halo.position.copy(pos[i]); mundo.add(halo);
  });
  // giro lento + arrastar
  let rot = 0, vel = 0, arr = false, xa = 0; const cv = renderer.domElement;
  let x0 = 0, y0 = 0; const ray = new THREE.Raycaster(), pt = new THREE.Vector2();
  cv.addEventListener('pointerdown', e => { arr = true; xa = e.clientX; x0 = e.clientX; y0 = e.clientY; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (!arr) return; const dx = e.clientX - xa; xa = e.clientX; rot += dx * .01; vel = dx * .01; });
  cv.addEventListener('pointerup', e => { arr = false; if (!opt.aoTocar || Math.hypot(e.clientX - x0, e.clientY - y0) > 8) return; // 02/12 noite: toque (sem arrastar) abre o projeto
    const b = cv.getBoundingClientRect(); pt.set((e.clientX - b.left) / b.width * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); ray.setFromCamera(pt, cam);
    const hit = ray.intersectObjects(nos, false)[0]; if (hit) { const i = nos.indexOf(hit.object); if (i > -1) opt.aoTocar(C[i]); } });
  let ult = performance.now(), t0 = ult, vivo = true, visivel = true, ultQ = 0; try { new IntersectionObserver(e => { visivel = e[0].isIntersecting; }).observe(renderer.domElement); } catch (e) {}
  // 02/12: pausa fora da tela ou com a aba escondida e desenha no máximo 30 vezes por segundo
  const loop = a => { if (!vivo) return; if (document.hidden || !visivel || a - ultQ < 32) { requestAnimationFrame(loop); return; } ultQ = a; const dt = Math.min(.05, (a - ult) / 1000); ult = a; const t = (a - t0) / 1000;
    if (!arr) { rot += vel + dt * (Math.PI * 2 / 60); vel *= .93; }
    mundo.rotation.y = rot; if (mundo.userData.anel) mundo.userData.anel.offset.x -= dt * .01; if (mundo.userData.fita) mundo.userData.fita.uniforms.off.value += dt * .06;
    nos.forEach(n => { const w = n.position.clone().applyMatrix4(mundo.matrixWorld); const prof = THREE.MathUtils.clamp((w.z + 50) / 100, 0, 1); n.material.opacity = .45 + .55 * prof; const s = .82 + .3 * prof; n.scale.set(17 * s * ESC, 20 * s * ESC, 1); });
    nucleo.material.opacity = .75 + Math.sin(t * 1.2) * .15;
    renderer.render(cena, cam); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  return { parar() { vivo = false; renderer.dispose(); } };
}

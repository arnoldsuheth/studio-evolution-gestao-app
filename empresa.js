/* EMPRESA (layout C: menu com áreas) - Studio Evolution Tech, 13/12/2026
   Arquivo separado (não reescreve o app.js). O que faz:
   1) Troca o menu: no PC uma lateral com busca e dois grupos; no celular uma barra embaixo e o "Mais".
   2) As áreas antigas continuam as mesmas: o menu novo só aperta o botão escondido do menu antigo.
   3) Desenha as áreas novas: Equipe, Projetos, Quadro fixo e Anúncios e sites.
   4) Botão de tema claro/escuro (guarda a escolha neste aparelho). */
(function(){
'use strict';
if(window.__empresa)return;window.__empresa=1;

/* ---------- tema ---------- */
var CHAVE='sg_tema';
function temaSalvo(){try{var t=localStorage.getItem(CHAVE);if(t==='claro'||t==='escuro')return t}catch(e){}return null}
function temaInicial(){var t=temaSalvo();if(t)return t;try{if(window.matchMedia&&matchMedia('(prefers-color-scheme: light)').matches)return 'claro'}catch(e){}return 'escuro'}
var tema=temaInicial();
function aplicarTema(t){tema=t;document.documentElement.setAttribute('data-tema',t);
 var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t==='claro'?'#EEF4FF':'#050B1F');
 var bs=document.querySelectorAll('[data-emp-tema]');for(var i=0;i<bs.length;i++){bs[i].setAttribute('aria-label',t==='claro'?'Trocar para o tema escuro':'Trocar para o tema claro');var r=bs[i].querySelector('.r');if(r)r.textContent=t==='claro'?'claro':'escuro'}}
function trocarTema(){var t=tema==='claro'?'escuro':'claro';try{localStorage.setItem(CHAVE,t)}catch(e){}aplicarTema(t)}
aplicarTema(tema);

/* ---------- dados fixos ---------- */
var MARCA='<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="38" width="13" height="20" rx="3.5" fill="#1E3A8A"/><rect x="25.5" y="26" width="13" height="32" rx="3.5" fill="#3B82F6"/><path d="M45 58V16l6.5-10L58 16v42z" fill="#22D3EE"/></svg>';
var IC_TEMA='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 0 0 16z" fill="currentColor" stroke="none"/></svg>';
var IC_SAIR='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10"/></svg>';
var QUADRO_CLAUDE='https://claude.ai/artifact/FDnvCW96XGp6EBi299BrqT';
var QUADRO_SITE='https://arnoldsuheth.github.io/super-visao-app/quadro/';
var LITE_PAINEL='https://www.studioevolutiontech.com.br/ainodelite/painel.html';
var GH='https://github.com/arnoldsuheth/';
/* Links dos projetos (só os que existem de verdade; Drive fica de fora até ter o link certo). */
var PROJ_INFO={
 sv:{d:'gestão pessoal e vistorias',abrir:'https://arnoldsuheth.github.io/super-visao-app/',gh:GH+'super-visao'},
 lite:{d:'produto para clientes',abrir:'https://www.studioevolutiontech.com.br/ainodelite/',gh:GH+'studio-evolution-tech/tree/main/ainodelite'},
 gest:{d:'este painel',abrir:'https://arnoldsuheth.github.io/studio-evolution-gestao-app/',gh:GH+'studio-evolution-gestao-app'},
 lt:{d:'apps das clientes',clientes:1},
 bs:{d:'marca e site',abrir:'https://www.blessaint.com.br/',gh:GH+'Blessaint'},
 nc:{d:'jogo web',abrir:'https://arnoldsuheth.github.io/super-visao-app/ninecrowns/',gh:GH+'nine-crowns'},
 sd:{d:'holograma no PC'},
 ins:{d:'estudos e ferramentas',abrir:'https://arnoldsuheth.github.io/super-visao-app/insight/',gh:GH+'super-visao-app/tree/main/insight'},
 site:{d:'portfólio',abrir:'https://arnoldsuheth.github.io/',gh:GH+'arnoldsuheth.github.io'},
 lab:{d:'aposentado',gh:GH+'evolution-lab'},
 cf:{d:'curso de 3D',abrir:'https://arnoldsuheth.github.io/super-visao-app/crownforge/',gh:GH+'super-visao-app/tree/main/crownforge'},
 em:{d:'no site do Studio',abrir:'https://www.studioevolutiontech.com.br/emotion/',gh:GH+'studio-evolution-tech/tree/main/emotion'},
 qt:{d:'reforma aos poucos'},
 qd:{d:'pendências e aprovações',abrir:QUADRO_SITE,gh:GH+'super-visao-app/tree/main/quadro'}
};
var SITES=[
 {n:'Studio Evolution Tech',u:'https://www.studioevolutiontech.com.br/'},
 {n:'AI Node Lite (página de venda)',u:'https://www.studioevolutiontech.com.br/ainodelite/'},
 {n:'&motion',u:'https://www.studioevolutiontech.com.br/emotion/'},
 {n:'BLESSAINT',u:'https://www.blessaint.com.br/'},
 {n:'Site pessoal (portfólio)',u:'https://arnoldsuheth.github.io/'}
];
/* Cópia de reserva da equipe (super-visao-app/equipe/dados.json de 13/12/2026), usada se a busca falhar. */
var RESERVA={"atualizado":"2026-12-13","projetos":[{"id":"sv","nome":"SUPER VISÃO","status":"ativo"},{"id":"lite","nome":"AI Node Lite","status":"ativo"},{"id":"gest","nome":"Gestão do Studio (painel da empresa)","status":"ativo"},{"id":"lt","nome":"Life Trail (clientes)","status":"ativo"},{"id":"bs","nome":"BLESSAINT","status":"ativo"},{"id":"nc","nome":"Nine Crowns","status":"ativo"},{"id":"sd","nome":"Soldado","status":"ativo"},{"id":"ins","nome":"INSIGHT e Oficina","status":"ativo"},{"id":"site","nome":"Site pessoal","status":"ativo"},{"id":"lab","nome":"Evolution Lab","status":"desativado"},{"id":"cf","nome":"Crown Forge (Davi)","status":"ativo"},{"id":"em","nome":"&motion","status":"parado"},{"id":"qt","nome":"Quarto studio","status":"pausado"},{"id":"qd","nome":"Quadro fixo","status":"ativo"}],"grupos":[{"nome":"Decide e coordena","cor":"#111111","membros":[{"nome":"Arnold","faz":"Dono. Responde e aprova tudo no Quadro","quando":"","projetos":["sv","lite","gest","lt","bs","nc","sd","ins","site","cf","em","qt","qd","lab"]},{"nome":"Claude (coordenador)","faz":"Recebe o pedido, chama o time, publica e salva","quando":"","projetos":["sv","lite","gest","lt","bs","nc","sd","ins","site","cf","em","qt","qd","lab"]}]},{"nome":"Agentes: fazem e revisam (os 5 primeiros em todos os projetos)","cor":"#ff7a1a","membros":[{"nome":"Construtor","faz":"Constrói telas, apps e páginas","quando":"quando você pede","projetos":["sv","lite","gest","lt","bs","nc","sd","ins","site","lab","cf","em","qt","qd"]},{"nome":"Revisor Visual","faz":"Confere cada tela por imagem, celular e PC","quando":"depois de cada mudança","projetos":["sv","lite","gest","lt","bs","nc","sd","ins","site","lab","cf","em","qt","qd"]},{"nome":"Revisor de Código","faz":"Acha erros reais no código","quando":"depois de cada mudança","projetos":["sv","lite","gest","lt","bs","nc","sd","ins","site","lab","cf","em","qt","qd"]},{"nome":"Verificador","faz":"Corta alarme falso dos revisores","quando":"depois dos revisores","projetos":["sv","lite","gest","lt","bs","nc","sd","ins","site","lab","cf","em","qt","qd"]},{"nome":"Designer de Opções","faz":"Imagens de opções para você aprovar qualquer visual","quando":"antes de mudar visual","projetos":["sv","lite","gest","lt","bs","nc","sd","ins","site","lab","cf","em","qt","qd"]},{"nome":"Publicador","faz":"Commit, GitHub, site e Drive","quando":"fim de cada etapa","projetos":["nc"]},{"nome":"Testador Celular","faz":"Joga deitado no celular (844x390)","quando":"antes de publicar","projetos":["nc"]},{"nome":"Caçador de Bugs","faz":"Varre o jogo e anota os erros","quando":"antes dos consertos","projetos":["nc"]},{"nome":"Guarda de Regressão","faz":"Roda os testes antes de publicar","quando":"antes de publicar","projetos":["nc"]},{"nome":"Guardião de Licenças","faz":"Confere créditos de arte e som","quando":"ao entrar arquivo de fora","projetos":["nc"]},{"nome":"Auditor de Economia","faz":"Preços, prêmios e drops do jogo","quando":"ao mudar loja ou prêmio","projetos":["nc"]}]},{"nome":"Automáticos: trabalham sozinhos","cor":"#b45309","membros":[{"nome":"Atualização 8:40","faz":"Números da Meta no painel e no Quadro","quando":"todo dia 8:40","projetos":["lite","qd"]},{"nome":"Aviso de saldo da Meta","faz":"Avisa quando o saldo dos anúncios acaba","quando":"a cada 2 h","projetos":["lite"]},{"nome":"Professor do Soldado","faz":"Ensina o Soldado sobre o seu dia","quando":"todo dia 23:20","projetos":["sd"]},{"nome":"Lembrete das pendências","faz":"Pendências no seu celular","quando":"todo dia 23:30","projetos":["qd"]}]},{"nome":"Assistentes do dia a dia","cor":"#6b6f78","membros":[{"nome":"Soldado","faz":"Voz no PC: rotina, treino, lembretes","quando":"sempre ligado","projetos":["sd","sv"]},{"nome":"PWS (menu)","faz":"Comandos no PC: salvar, publicar, limpar","quando":"quando você pede","projetos":["sv","lite","gest","lt","bs","nc","sd","ins","site","cf","em","qt","qd","lab"]},{"nome":"AI Node (app)","faz":"Botões no celular que mandam o PWS","quando":"quando você toca","projetos":["sv","lite","bs","gest"]}]}]};

/* ---------- menu ---------- */
var GRUPOS=[
 {nome:'Empresa',itens:[
  {id:'overview',rot:'Início',velho:'Início',ab:'IN'},
  {id:'equipe',rot:'Equipe',novo:1,ab:'EQ'},
  {id:'projetos',rot:'Projetos',novo:1,ab:'PJ'},
  {id:'quadro',rot:'Quadro fixo',novo:1,ab:'QF'},
  {id:'anuncios',rot:'Anúncios e sites',novo:1,ab:'AN'},
  {id:'studio',rot:'O estúdio',velho:'O estúdio'}]},
 {nome:'Clientes e dinheiro',itens:[
  {id:'clients',rot:'Clientes',velho:'Clientes',ab:'CL'},
  {id:'finance',rot:'Financeiro',velho:'Financeiro'},
  {id:'tasks',rot:'Tarefas',velho:'Tarefas'},
  {id:'bonus',rot:'Bonificações',velho:'Bonificações'},
  {id:'packages',rot:'Pacotes e preços',velho:'Pacotes e preços'},
  {id:'dados',rot:'Dados',velho:'Dados'}]}
];
var ITENS=[];GRUPOS.forEach(function(g){g.itens.forEach(function(i){ITENS.push(i)})});
function item(id){for(var i=0;i<ITENS.length;i++)if(ITENS[i].id===id)return ITENS[i];return null}
var BARRA=['overview','equipe','projetos','quadro','clients'];

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function sem(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')}

var atual=null;      /* área nova aberta (ou null = área antiga) */
var fundo=0;         /* quantas telas dá para voltar (botão Voltar do app instalado) */
var velhaAtiva='overview';
var equipe=null,filtroEq='',buscaEq='',filtroPj='',buscaPj='',buscaMenu='';

/* ---------- navegação: área antiga = aperta o botão do menu antigo ---------- */
function botaoVelho(rot){var bs=document.querySelectorAll('.app-shell>.sidebar nav button');for(var i=0;i<bs.length;i++){var s=bs[i].querySelector('span');if(((s?s.textContent:bs[i].textContent)||'').trim()===rot)return bs[i]}return null}
function lerVelhaAtiva(){var b=document.querySelector('.app-shell>.sidebar nav button.active');if(!b)return;var s=b.querySelector('span'),t=((s?s.textContent:b.textContent)||'').trim();for(var i=0;i<ITENS.length;i++)if(ITENS[i].velho===t){velhaAtiva=ITENS[i].id;return}}
function ir(id,semHistorico){
 var it=item(id);if(!it)return;fecharMais();
 if(!semHistorico&&location.hash!=='#'+id){try{history.pushState(null,'',location.pathname+location.search+'#'+id);fundo++}catch(e){}}
 if(it.novo){atual=id;document.documentElement.classList.add('emp-on');desenharArea();scrollTo(0,0)}
 else{atual=null;document.documentElement.classList.remove('emp-on');var b=botaoVelho(it.velho);if(b)b.click();velhaAtiva=id;scrollTo(0,0)}
 marcar();
}
function doHash(e){if(e&&e.type==='popstate')fundo=Math.max(0,fundo-1);
 var h=location.hash.slice(1)||'overview',it=item(h);
 if(it&&it.novo){if(atual!==h)ir(h,true)}
 else if(it){if(atual||velhaAtiva!==h)ir(h,true)}
 else if(atual){atual=null;document.documentElement.classList.remove('emp-on');setTimeout(function(){lerVelhaAtiva();marcar()},0);marcar()}
 voltarBt()}
function voltarBt(){var tb=document.querySelector('.app-shell .topbar');if(!tb)return;var b=document.getElementById('emp-voltar');
 if(!b){b=document.createElement('button');b.type='button';b.id='emp-voltar';b.setAttribute('aria-label','Voltar');b.innerHTML='&#8249;';b.addEventListener('click',function(){try{history.back()}catch(x){}});tb.insertBefore(b,tb.firstChild)}
 b.hidden=!fundo}

/* ---------- desenho do menu ---------- */
function contagem(id){if(!equipe)return '';if(id==='equipe')return String(totalMembros());if(id==='projetos')return String((equipe.projetos||[]).length);return ''}
function listaMenu(){var q=sem(buscaMenu),h='',achou=0;
 GRUPOS.forEach(function(g){var its=g.itens.filter(function(i){return !q||sem(i.rot).indexOf(q)>-1});if(!its.length)return;achou+=its.length;
  h+='<div class="emp-mt">'+esc(g.nome)+'</div>';
  its.forEach(function(i){var c=contagem(i.id);h+='<button type="button" class="emp-mi" data-emp-ir="'+i.id+'"><span>'+esc(i.rot)+'</span>'+(c?'<span class="c">'+c+'</span>':'')+'</button>'})});
 if(!achou)h='<div class="emp-vazio">nada com "'+esc(buscaMenu)+'"</div>';
 return h}
function pe(){return '<div class="emp-pe"><div class="lbl">Arnold · privado</div>'+
 '<button type="button" class="emp-acao" data-emp-tema>'+IC_TEMA+'<span>tema</span><span class="r">'+(tema==='claro'?'claro':'escuro')+'</span></button>'+
 '<button type="button" class="emp-acao" data-emp-sair>'+IC_SAIR+'<span>Sair</span></button></div>'}
function busca(id,ph,val,kbd){return '<label class="emp-busca"><span class="p">&gt;</span><input id="'+id+'" type="search" autocomplete="off" placeholder="'+esc(ph)+'" value="'+esc(val)+'" aria-label="'+esc(ph)+'">'+(kbd?'<kbd>/</kbd>':'')+'</label>'}
function montarMenu(){
 var side=document.getElementById('emp-side');
 if(!side){side=document.createElement('aside');side.id='emp-side';side.className='emp';side.setAttribute('aria-label','Menu');document.body.appendChild(side)}
 side.innerHTML='<a class="emp-brand" href="#overview" data-emp-ir="overview">'+MARCA+'<div><b>STUDIO EVOLUTION TECH</b><small>GESTÃO</small></div></a>'+busca('emp-bm','buscar no menu',buscaMenu,1)+'<nav class="emp-lm">'+listaMenu()+'</nav>'+pe();
 var bar=document.getElementById('emp-barra');
 if(!bar){bar=document.createElement('nav');bar.id='emp-barra';bar.className='emp';bar.setAttribute('aria-label','Menu');document.body.appendChild(bar)}
 bar.innerHTML=BARRA.map(function(id){var i=item(id);return '<button type="button" data-emp-ir="'+id+'"><i>'+i.ab+'</i>'+esc(i.id==='quadro'?'Quadro':i.rot).toUpperCase()+'</button>'}).join('')+'<button type="button" data-emp-mais><i>···</i>MAIS</button>';
 var mais=document.getElementById('emp-mais');
 if(!mais){mais=document.createElement('div');mais.id='emp-mais';mais.className='emp';mais.setAttribute('role','dialog');mais.setAttribute('aria-modal','true');mais.setAttribute('aria-label','Menu completo');document.body.appendChild(mais)}
 mais.innerHTML='<div class="sombra" data-emp-fechar></div><div class="folha"><div class="topo"><a class="emp-brand" href="#overview" data-emp-ir="overview">'+MARCA+'<div><b>STUDIO EVOLUTION TECH</b><small>GESTÃO</small></div></a><button type="button" class="fechar" data-emp-fechar>fechar</button></div>'+busca('emp-bm2','buscar no menu',buscaMenu,0)+'<nav class="emp-lm">'+listaMenu()+'</nav>'+pe()+'</div>';
 marcar();aplicarTema(tema);
}
function marcar(){var on=atual||velhaAtiva;
 var ms=document.querySelectorAll('.emp-mi');for(var i=0;i<ms.length;i++){var x=ms[i].getAttribute('data-emp-ir')===on;ms[i].classList.toggle('on',x);if(x)ms[i].setAttribute('aria-current','page');else ms[i].removeAttribute('aria-current')}
 var bs=document.querySelectorAll('#emp-barra [data-emp-ir]'),naBarra=false;for(var j=0;j<bs.length;j++){var y=bs[j].getAttribute('data-emp-ir')===on;if(y)naBarra=true;bs[j].classList.toggle('on',y)}
 var m=document.querySelector('#emp-barra [data-emp-mais]');if(m)m.classList.toggle('on',!naBarra);
 var bc=document.querySelector('.topbar .breadcrumbs');if(bc){if(atual)bc.setAttribute('data-emp',item(atual).rot);else bc.removeAttribute('data-emp')}
}
function atualizarListaMenu(){var ls=document.querySelectorAll('.emp-lm');for(var i=0;i<ls.length;i++)ls[i].innerHTML=listaMenu();marcar()}
var focoAntes=null;
function abrirMais(){var m=document.getElementById('emp-mais');if(!m)return;focoAntes=document.activeElement;m.classList.add('on');document.documentElement.style.overflow='hidden';var f=m.querySelector('.fechar');if(f)f.focus()}
function fecharMais(){var m=document.getElementById('emp-mais');if(!m||!m.classList.contains('on'))return;m.classList.remove('on');document.documentElement.style.overflow='';if(focoAntes&&focoAntes.focus)try{focoAntes.focus()}catch(e){}}

/* ---------- botão de tema no topo (celular) ---------- */
function botaoTopo(){var ta=document.querySelector('.topbar .top-actions');if(!ta||ta.querySelector('.emp-tema-topo'))return;
 var b=document.createElement('button');b.type='button';b.className='emp-tema-topo emp';b.setAttribute('data-emp-tema','');b.innerHTML=IC_TEMA;ta.insertBefore(b,ta.firstChild);aplicarTema(tema)}

/* ---------- equipe e projetos ---------- */
function tipoGrupo(g){var n=sem(g.nome);if(n.indexOf('agente')===0)return 'ag';if(n.indexOf('automatic')===0)return 'auto';if(n.indexOf('assistente')===0)return 'as';return 'dec'}
var NOME_GRUPO={dec:'Decide e coordena',ag:'Agentes',auto:'Automáticos',as:'Assistentes'};
function totalMembros(){var t=0;(equipe.grupos||[]).forEach(function(g){t+=(g.membros||[]).length});return t}
function iniciais(n){var w=String(n).replace(/\(.*?\)/g,'').split(/\s+/).filter(function(x){return /^[A-Za-zÀ-ÿ&]/.test(x)&&!/^(de|do|da|das|dos|e)$/i.test(x)});
 if(!w.length)return '··';if(w.length===1)return w[0].slice(0,2).toUpperCase();return (w[0][0]+w[1][0]).toUpperCase()}
function proj(id){var ps=equipe.projetos||[];for(var i=0;i<ps.length;i++)if(ps[i].id===id)return ps[i];return null}
function stInfo(s){s=sem(s);if(s==='ativo')return{c:'ob',t:'ativo',dot:''};if(s==='no ar')return{c:'ar',t:'no ar',dot:'ar'};return{c:'pa',t:s||'?',dot:'pa'}}
function ehParado(p){return sem(p.status)!=='ativo'}

function areaEquipe(){
 var gs=(equipe.grupos||[]).map(function(g){return{t:tipoGrupo(g),g:g}});
 var cont={ag:0,auto:0,as:0};gs.forEach(function(x){if(cont[x.t]!=null)cont[x.t]+=(x.g.membros||[]).length});
 var q=sem(buscaEq),h='<div class="emp-h"><h1><span>&gt;</span> Equipe</h1><span class="sub">'+totalMembros()+' membros</span>'+busca('emp-be','buscar na equipe',buscaEq,0)+'</div>';
 h+='<div class="emp-chips" role="group" aria-label="Filtrar equipe">'+['ag','auto','as'].map(function(t){return '<button type="button" class="emp-chip'+(filtroEq===t?' on':'')+'" data-emp-feq="'+t+'" aria-pressed="'+(filtroEq===t)+'">'+NOME_GRUPO[t]+' <span class="n">'+cont[t]+'</span></button>'}).join('')+'</div>';
 var algum=0;
 gs.forEach(function(x,gi){if(filtroEq&&x.t!==filtroEq)return;
  var ms=(x.g.membros||[]).map(function(m,mi){return{m:m,k:gi+'-'+mi}}).filter(function(o){return !q||sem(o.m.nome+' '+o.m.faz+' '+o.m.quando).indexOf(q)>-1});if(!ms.length)return;algum+=ms.length;
  h+='<div class="emp-grp">'+esc(NOME_GRUPO[x.t])+' <span class="n">'+ms.length+'</span></div><div class="emp-lista emp-mira">';
  ms.forEach(function(o){var m=o.m,ps=(m.projetos||[]).map(proj).filter(Boolean);
   h+='<div class="emp-pess" data-k="'+o.k+'"><button type="button" aria-expanded="false" data-emp-pess><span class="emp-ini '+x.t+'">'+esc(iniciais(m.nome))+'</span><span class="n">'+esc(m.nome)+'<small>'+esc(m.faz)+'</small></span><span class="q">'+ps.length+' proj.</span><span class="seta" aria-hidden="true">&gt;</span></button>'+
    '<div class="emp-det">'+(m.quando?'<p>quando: '+esc(m.quando)+'</p>':'')+'<div class="pjs">'+ps.map(function(p){var s=stInfo(p.status);return '<button type="button" class="emp-pj" data-emp-vpj="'+esc(p.id)+'"><span class="emp-dot '+s.dot+'"></span>'+esc(p.nome)+'</button>'}).join('')+'</div></div></div>'});
  h+='</div>'});
 if(!algum)h+='<div class="emp-vazio">ninguém com "'+esc(buscaEq)+'"</div>';
 return h}

function areaProjetos(){
 var ps=equipe.projetos||[],at=ps.filter(function(p){return !ehParado(p)}).length,pa=ps.length-at,q=sem(buscaPj);
 var h='<div class="emp-h"><h1><span>&gt;</span> Projetos</h1><span class="sub">'+ps.length+' · '+at+' ativos · '+pa+' parados</span>'+busca('emp-bp','buscar nos projetos',buscaPj,0)+'</div>';
 h+='<div class="emp-chips" role="group" aria-label="Filtrar projetos">'+[['','todos'],['at','ativos'],['pa','parados']].map(function(f){return '<button type="button" class="emp-chip'+(filtroPj===f[0]?' on':'')+'" data-emp-fpj="'+f[0]+'" aria-pressed="'+(filtroPj===f[0])+'">'+f[1]+'</button>'}).join('')+'</div>';
 var lista=ps.filter(function(p){if(filtroPj==='at'&&ehParado(p))return false;if(filtroPj==='pa'&&!ehParado(p))return false;var inf=PROJ_INFO[p.id]||{};return !q||sem(p.nome+' '+(inf.d||'')).indexOf(q)>-1});
 h+='<div class="emp-grade">';
 lista.forEach(function(p){var inf=PROJ_INFO[p.id]||{},s=stInfo(p.status),quem=membrosDe(p.id);
  h+='<div class="emp-card emp-mira" data-pj="'+esc(p.id)+'"><div class="t"><span class="emp-dot '+s.dot+'"></span><b title="'+esc(p.nome)+'">'+esc(p.nome)+'</b><span class="emp-st '+s.c+'">'+esc(s.t)+'</span></div>'+
   (inf.d?'<div class="d">'+esc(inf.d)+'</div>':'')+
   '<div class="ls">'+(inf.abrir?'<a class="emp-lk" href="'+esc(inf.abrir)+'" target="_blank" rel="noopener noreferrer">ABRIR &#8599;</a>':'')+(inf.gh?'<a class="emp-lk" href="'+esc(inf.gh)+'" target="_blank" rel="noopener noreferrer">GITHUB</a>':'')+(inf.clientes?'<button type="button" class="emp-lk" data-emp-ir="clients">VER CLIENTES</button>':'')+'</div>'+
   '<div class="eq"><button type="button" data-emp-quem aria-expanded="false">&gt; equipe: '+quem.length+'</button><div class="nomes">'+esc(quem.join(', '))+'</div></div></div>'});
 h+='</div>';
 if(!lista.length)h+='<div class="emp-vazio">nenhum projeto aqui</div>';
 h+='<div class="emp-faixa emp-mira"><span class="tx">Pendências e aprovações ficam no Quadro fixo.</span><button type="button" class="emp-btn" data-emp-ir="quadro">Ver Quadro fixo</button></div>';
 return h}
function membrosDe(id){var r=[];(equipe.grupos||[]).forEach(function(g){(g.membros||[]).forEach(function(m){if((m.projetos||[]).indexOf(id)>-1)r.push(m.nome)})});return r}

function areaQuadro(){
 return '<div class="emp-h"><h1><span>&gt;</span> Quadro fixo</h1><span class="sub">pendências e aprovações</span></div>'+
  '<div class="emp-bloco emp-mira"><h2>Abrir o Quadro</h2><p>O Quadro fixo guarda o que está esperando você: aprovar, responder ou decidir.</p>'+
  '<div class="emp-bts"><a class="emp-btn" href="'+QUADRO_CLAUDE+'" target="_blank" rel="noopener noreferrer">Abrir no Claude &#8599;</a><a class="emp-btn sec" href="'+QUADRO_SITE+'" target="_blank" rel="noopener noreferrer">Abrir versão do site &#8599;</a></div></div>'}

function areaAnuncios(){
 return '<div class="emp-h"><h1><span>&gt;</span> Anúncios e sites</h1><span class="sub">'+SITES.length+' sites</span></div>'+
  '<div class="emp-bloco emp-mira"><h2>Anúncios</h2><p>Os números dos anúncios ficam no painel do AI Node Lite.</p><div class="emp-bts"><a class="emp-btn" href="'+LITE_PAINEL+'" target="_blank" rel="noopener noreferrer">Abrir painel do AI Node Lite &#8599;</a></div></div>'+
  '<div class="emp-bloco emp-mira"><h2>Sites no ar</h2><div>'+SITES.map(function(s){return '<div class="emp-site"><span class="n">'+esc(s.n)+'<small>'+esc(s.u.replace(/^https:\/\//,'').replace(/\/$/,''))+'</small></span><a class="emp-lk" href="'+esc(s.u)+'" target="_blank" rel="noopener noreferrer">ABRIR &#8599;</a></div>'}).join('')+'</div></div>'}

function garantirArea(){var main=document.querySelector('.app-shell>main.main');if(!main)return null;var a=document.getElementById('emp-area');
 if(!a||a.parentNode!==main){if(!a){a=document.createElement('section');a.id='emp-area';a.className='emp';a.setAttribute('aria-live','polite')}main.appendChild(a)}return a}
function desenharArea(manterFoco){var a=garantirArea();if(!a||!atual)return;
 var foco=manterFoco&&document.activeElement&&document.activeElement.id,pos=foco?document.activeElement.selectionStart:0;
 if(!equipe&&(atual==='equipe'||atual==='projetos')){a.innerHTML='<div class="emp-vazio">carregando...</div>';return}
 a.setAttribute('data-a',atual);a.innerHTML=atual==='equipe'?areaEquipe():atual==='projetos'?areaProjetos():atual==='quadro'?areaQuadro():areaAnuncios();
 if(foco){var el=document.getElementById(foco);if(el){el.focus();try{el.setSelectionRange(pos,pos)}catch(e){}}}}

function carregarEquipe(){
 var pronto=function(d){if(equipe)return;equipe=d;atualizarListaMenu();if(atual)desenharArea()};
 var t=setTimeout(function(){pronto(RESERVA)},6000);
 try{fetch('/super-visao-app/equipe/dados.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){clearTimeout(t);if(d&&d.grupos&&d.projetos)pronto(d);else pronto(RESERVA)}).catch(function(){clearTimeout(t);pronto(RESERVA)})}catch(e){clearTimeout(t);pronto(RESERVA)}
}

/* ---------- cliques e teclas ---------- */
document.addEventListener('click',function(e){var t=e.target;if(!t.closest)return;
 var x;
 if((x=t.closest('[data-emp-ir]'))){e.preventDefault();ir(x.getAttribute('data-emp-ir'));return}
 if(t.closest('[data-emp-tema]')){trocarTema();return}
 if(t.closest('[data-emp-mais]')){abrirMais();return}
 if(t.closest('[data-emp-fechar]')){fecharMais();return}
 if(t.closest('[data-emp-sair]')){fecharMais();var s=document.querySelector('.app-shell>.sidebar .sidebar-share');if(s)s.click();return}
 if((x=t.closest('[data-emp-feq]'))){var f=x.getAttribute('data-emp-feq');filtroEq=filtroEq===f?'':f;desenharArea();return}
 if((x=t.closest('[data-emp-fpj]'))){filtroPj=x.getAttribute('data-emp-fpj');desenharArea();return}
 if((x=t.closest('[data-emp-pess]'))){var p=x.parentNode,ab=!p.classList.contains('aberto');p.classList.toggle('aberto',ab);x.setAttribute('aria-expanded',String(ab));return}
 if((x=t.closest('[data-emp-quem]'))){var c=x.closest('.emp-card'),ab2=!c.classList.contains('aberto');c.classList.toggle('aberto',ab2);x.setAttribute('aria-expanded',String(ab2));return}
 if((x=t.closest('[data-emp-vpj]'))){var nome=(proj(x.getAttribute('data-emp-vpj'))||{}).nome||'';buscaPj=nome;filtroPj='';ir('projetos');return}
});
function aoDigitar(e){var id=e.target&&e.target.id;if(e.isComposing)return;
 if(id==='emp-bm'||id==='emp-bm2'){buscaMenu=e.target.value;var ls=document.querySelectorAll('.emp-lm');for(var i=0;i<ls.length;i++)ls[i].innerHTML=listaMenu();marcar()}
 else if(id==='emp-be'){buscaEq=e.target.value;desenharArea(true)}
 else if(id==='emp-bp'){buscaPj=e.target.value;desenharArea(true)}}
document.addEventListener('input',aoDigitar);document.addEventListener('compositionend',aoDigitar);
document.addEventListener('keydown',function(e){
 if(e.key==='Escape'){fecharMais();return}
 if((e.target.id==='emp-bm'||e.target.id==='emp-bm2')&&e.key==='Enter'){var b=e.target.closest('#emp-side,#emp-mais').querySelector('.emp-mi');if(b){e.preventDefault();b.click()}return}
 if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){var tg=e.target,tag=(tg.tagName||'').toLowerCase();if(tag==='input'||tag==='textarea'||tag==='select'||tg.isContentEditable||document.querySelector('dialog[open]'))return;var s=document.getElementById('emp-bm');if(s&&s.offsetParent){e.preventDefault();s.focus()}}});
addEventListener('hashchange',doHash);addEventListener('popstate',doHash);

/* ---------- liga quando o app terminar de montar (depois do cadeado) ---------- */
var obsVelho=null;
function ligar(){
 var shell=document.querySelector('.app-shell'),nav=document.querySelector('.app-shell>.sidebar nav');
 if(!shell||!nav){document.documentElement.classList.remove('emp-pronto','emp-on');fecharMais();return}
 if(!document.documentElement.classList.contains('emp-pronto')){
  document.documentElement.classList.add('emp-pronto');montarMenu();lerVelhaAtiva();
  var h=location.hash.slice(1),it=item(h);if(!it){try{history.replaceState(null,'',location.pathname+location.search+'#'+velhaAtiva)}catch(e){}}if(it&&it.novo)ir(h,true);else marcar();
  if(obsVelho)obsVelho.disconnect();
  obsVelho=new MutationObserver(function(){if(!atual){lerVelhaAtiva();marcar()}});obsVelho.observe(nav,{subtree:true,attributes:true,attributeFilter:['class']});
 }
 botaoTopo();voltarBt();if(atual){garantirArea();marcar()}
}
function iniciar(){var root=document.getElementById('root');if(!root){setTimeout(iniciar,50);return}
 var pend=0;new MutationObserver(function(){if(pend)return;pend=1;requestAnimationFrame(function(){pend=0;ligar()})}).observe(root,{childList:true,subtree:true});ligar();carregarEquipe()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else iniciar();
})();

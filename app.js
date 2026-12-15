'use strict';
/* SARESP 2026, anos finais, URE São José do Rio Preto.
   Resultado parcial: só anos finais. O ensino médio (Provão Paulista)
   ainda entra na conta das escolas que têm EM e da URE.
   Disciplinas: Língua Portuguesa, Matemática, Geografia, História, Inglês, Ciências. */
const D = window.DATA, AG = D.agregados, PUB = window.PUBLIC_ONLY;
const DISC = AG.disciplinas;
const ANOS = [6, 7, 8, 9];
const fmt = (v, c = 2) => v == null || Number.isNaN(v) ? '—' : Number(v).toFixed(c).replace('.', ',');
const sinal = v => v == null ? '—' : (v > 0 ? '+' : '') + fmt(v);
const inteiro = v => Number(v).toLocaleString('pt-BR');
const esc = s => String(s ?? '').replace(/[&<>"]/g,
  c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const farol = f => `<span class="farol f-${f === 'sem nota' ? 'sem' : f}">${esc(f)}</span>`;
document.getElementById(PUB ? 'aviso-publico' : 'aviso-interno').hidden = false;

/* Etapas por escola. Fonte: Transparência Educação (SEDUC), atualização 10/2026,
   página de cada escola por CIE. af/em/novotec são quantidades de turmas. */
const ETAPAS = {"28685":{"pei":null,"af":17,"em":10,"novotec":0,"temEM":true},"917291":{"pei":null,"af":15,"em":0,"novotec":0,"temEM":false},"908149":{"pei":null,"af":18,"em":11,"novotec":1,"temEM":true},"28769":{"pei":null,"af":17,"em":15,"novotec":2,"temEM":true},"28666":{"pei":null,"af":9,"em":22,"novotec":2,"temEM":true},"35828":{"pei":null,"af":6,"em":10,"novotec":0,"temEM":true},"918313":{"pei":null,"af":16,"em":15,"novotec":0,"temEM":true},"918337":{"pei":null,"af":17,"em":10,"novotec":1,"temEM":true},"28745":{"pei":null,"af":20,"em":12,"novotec":0,"temEM":true},"914411":{"pei":null,"af":14,"em":13,"novotec":0,"temEM":true},"436239":{"pei":null,"af":16,"em":11,"novotec":2,"temEM":true},"27820":{"pei":null,"af":14,"em":15,"novotec":4,"temEM":true},"28617":{"pei":null,"af":12,"em":5,"novotec":4,"temEM":true},"27765":{"pei":null,"af":9,"em":6,"novotec":0,"temEM":true},"28859":{"pei":null,"af":8,"em":6,"novotec":0,"temEM":true},"28897":{"pei":"7 HORAS","af":8,"em":4,"novotec":2,"temEM":true},"28927":{"pei":null,"af":14,"em":10,"novotec":4,"temEM":true},"28903":{"pei":"7 HORAS","af":15,"em":5,"novotec":1,"temEM":true},"28782":{"pei":"9 HORAS","af":9,"em":5,"novotec":0,"temEM":true},"43047":{"pei":"9 HORAS","af":11,"em":0,"novotec":0,"temEM":false},"907169":{"pei":null,"af":21,"em":0,"novotec":0,"temEM":false},"43059":{"pei":"7 HORAS","af":20,"em":9,"novotec":3,"temEM":true},"28678":{"pei":"9 HORAS","af":10,"em":4,"novotec":0,"temEM":true},"28551":{"pei":null,"af":24,"em":0,"novotec":0,"temEM":false},"921221":{"pei":"9 HORAS","af":14,"em":0,"novotec":0,"temEM":false},"911461":{"pei":null,"af":11,"em":7,"novotec":0,"temEM":true},"28599":{"pei":"9 HORAS","af":12,"em":0,"novotec":0,"temEM":false},"565052":{"pei":null,"af":13,"em":7,"novotec":0,"temEM":true},"565064":{"pei":null,"af":15,"em":5,"novotec":3,"temEM":true},"919688":{"pei":null,"af":16,"em":12,"novotec":0,"temEM":true},"28733":{"pei":"9 HORAS","af":17,"em":0,"novotec":0,"temEM":false},"28848":{"pei":"9 HORAS","af":15,"em":0,"novotec":0,"temEM":false},"908150":{"pei":null,"af":19,"em":10,"novotec":2,"temEM":true},"44180":{"pei":"9 HORAS","af":12,"em":0,"novotec":0,"temEM":false},"28605":{"pei":null,"af":20,"em":0,"novotec":0,"temEM":false}};
/* Presença consolidada até a semana 37 e IFA de cada escola regular.
   Fonte: painel de monitoramento da URE (escolas regulares). */
const IFA = {"27765":{"presenca":91.2,"ifa":84.0},"28605":{"presenca":90.1,"ifa":84.0},"28666":{"presenca":87.3,"ifa":83.1},"917291":{"presenca":93.9,"ifa":84.0},"565064":{"presenca":88.3,"ifa":84.0},"28745":{"presenca":86.0,"ifa":82.7},"565052":{"presenca":87.6,"ifa":84.0},"911461":{"presenca":86.9,"ifa":84.0},"918337":{"presenca":78.6,"ifa":83.0},"918313":{"presenca":85.0,"ifa":84.0},"28927":{"presenca":86.8,"ifa":84.0},"28685":{"presenca":84.3,"ifa":84.0},"28551":{"presenca":89.0,"ifa":84.0},"907169":{"presenca":87.5,"ifa":84.0},"436239":{"presenca":88.5,"ifa":82.9},"28617":{"presenca":89.8,"ifa":84.0},"914411":{"presenca":88.6,"ifa":83.0},"35828":{"presenca":85.6,"ifa":84.0},"908150":{"presenca":85.7,"ifa":82.6},"908149":{"presenca":85.8,"ifa":82.8},"27820":{"presenca":83.0,"ifa":83.4},"919688":{"presenca":85.9,"ifa":82.4},"28859":{"presenca":84.8,"ifa":82.7},"28769":{"presenca":81.7,"ifa":82.9}};

/* ---------- valores calculados a partir da base ---------- */
const escolas = D.escolas.map(nome => {
  const g = AG.escolas[nome].geral, m = D.metas[nome] || {};
  const media = g.geral ? g.geral.media : null;
  const etapas = ETAPAS[m.codigo] || null;
  const ifa = IFA[m.codigo] || null;
  const turmasEM = etapas ? etapas.em + etapas.novotec : 0;
  const totalTurmasEtapas = etapas ? etapas.af + turmasEM : 0;
  return {
    nome, g, m, media, etapas, ifa,
    delta: media != null && m.resultado_2025_consolidado != null
      ? media - m.resultado_2025_consolidado : null,
    faltaOuro: media != null && m.meta_ouro != null ? m.meta_ouro - media : null,
    faltaDiamante: media != null && m.meta_diamante != null ? m.meta_diamante - media : null,
    /* Peso estimado do EM pela proporção de turmas. Não é o peso oficial,
       que depende dos participantes de cada etapa. */
    pesoEM: etapas && etapas.temEM && totalTurmasEtapas
      ? turmasEM / totalTurmasEtapas : null
  };
});
const ranking = [...escolas].sort((a, b) => (b.media ?? -1) - (a.media ?? -1));
const comDelta = escolas.filter(x => x.delta != null).sort((a, b) => b.delta - a.delta);
const farois = {verde: 0, amarelo: 0, vermelho: 0, 'sem nota': 0};
escolas.forEach(x => { farois[x.g.farol] = (farois[x.g.farol] || 0) + 1; });
const totalTurmas = ANOS.reduce((s, a) => s + (D.auditoria.turmas_por_ano[a] || 0), 0);
const mediaURE = AG.ure.geral.media, metaURE = D.metas.URE;
const comEM = escolas.filter(x => x.etapas && x.etapas.temEM);
const soAF = escolas.filter(x => x.etapas && !x.etapas.temEM);
const semEtapas = escolas.filter(x => !x.etapas);
const turmasAFURE = Object.values(ETAPAS).reduce((s, e) => s + e.af, 0);
const turmasEMURE = Object.values(ETAPAS).reduce((s, e) => s + e.em + e.novotec, 0);
const pesoEMURE = turmasEMURE / (turmasAFURE + turmasEMURE);
const turmasSemNota = AG.turmas.filter(t => !t.geral || t.geral.media == null);
const estudantesSemNota = turmasSemNota.reduce((s, t) => s + t.estudantes, 0);

function selos(x) {
  if (!x.etapas) return '<span class="selo selo-cinza">etapas não confirmadas</span>';
  let s = x.etapas.temEM
    ? '<span class="selo selo-em">com ensino médio</span>'
    : '<span class="selo selo-af">só anos finais</span>';
  if (x.etapas.pei) s += `<span class="selo selo-pei">PEI ${esc(x.etapas.pei.replace(' HORAS', 'h'))}</span>`;
  return s;
}
function classeTurma(t) {
  const cv = t.dispersao_alunos.cv, m = t.geral.media;
  if (cv <= 0.35 && m <= 4.0) return 'homogênea baixa';
  if (cv <= 0.35) return 'homogênea';
  if (cv >= 0.55) return 'heterogênea';
  return 'intermediária';
}
const turmasComMedia = AG.turmas.filter(t => t.dispersao_alunos && t.com_media >= 10);
const gruposTurmas = {'homogênea': [], 'homogênea baixa': [], 'intermediária': [], 'heterogênea': []};
turmasComMedia.forEach(t => gruposTurmas[classeTurma(t)].push(t));

const celulas = [];
ANOS.forEach(ano => DISC.forEach((d, i) => {
  const s = AG.ure_ano[ano].por_disciplina[i];
  if (s) celulas.push({media: s.media, ano, disciplina: d, pct: s.pct_abaixo4});
}));
celulas.sort((a, b) => a.media - b.media);

/* ---------- partes usadas nas seções ---------- */
const kpi = (valor, rotulo, detalhe = '') =>
  `<div class="kpi"><div class="valor">${valor}</div><div class="rotulo">${rotulo}</div>` +
  (detalhe ? `<div class="detalhe">${detalhe}</div>` : '') + '</div>';

function barras(titulo, itens, leitura) {
  return `<div class="grafico"><div class="titulo">${esc(titulo)}</div>
    <p class="legenda">Unidade: média de acertos por estudante, escala de 0 a 10.
    Base: notas do SARESP 2026 dos estudantes da URE.</p>` +
    itens.map(([rotulo, valor, classe]) => `<div class="barra-linha">
      <span>${esc(rotulo)}</span>
      <span class="barra-trilho"><span class="barra ${classe || ''}"
        style="display:block;width:${valor == null ? 0 : Math.min(100, valor * 10)}%"></span></span>
      <span class="barra-valor">${fmt(valor)}</span></div>`).join('') +
    `<div class="escala"><span></span><span class="eixo"><span>0</span><span>5</span><span>10</span></span><span></span></div>` +
    (leitura ? `<p class="leitura-grafico"><strong>Leitura:</strong> ${leitura}</p>` : '') +
    '</div>';
}
const abertura = texto => `<div class="abertura"><p>${texto}</p></div>`;
const implicacao = texto =>
  `<div class="implicacao"><strong>Encaminhamento para 2027:</strong> ${texto}</div>`;
const comoCalculado = (itens, titulo = 'Como o número foi obtido') =>
  `<div class="como-calculado"><h3>${titulo}</h3><ul>` +
  itens.map(i => `<li>${i}</li>`).join('') + '</ul></div>';
function caixaFarol() {
  return `<div class="caixa-farol"><h3>Como ler o farol</h3>
  <p>Classificação de leitura da URE sobre a média de 2026 de cada escola ou turma:
  ${farol('verde')} <strong>5,1 ou mais</strong> (piso do IQ dos anos finais),
  ${farol('amarelo')} <strong>acima de 4,0 e abaixo de 5,1</strong>,
  ${farol('vermelho')} <strong>4,0 ou menos</strong>.
  Se 50% ou mais dos estudantes tiverem média individual de até 4,0, o farol cai um nível.
  A regra evita que uma média geral razoável esconda muitos estudantes com resultado baixo.</p></div>`;
}
/* Aviso que acompanha toda leitura de meta. O resultado ainda é parcial. */
const avisoParcial = () => `<div class="aviso-parcial"><strong>Resultado parcial.</strong>
  Os números desta página são só dos anos finais (6º ao 9º ano). Nas ${comEM.length} escolas com
  ensino médio e na URE, ainda falta entrar o resultado do ensino médio no Provão Paulista e o
  peso dele na conta da unidade. Nada aqui é resultado fechado de meta.</div>`;
const blocoSemNota = () => `<div class="bloco-sem-nota">
  <h3>⏳ Turmas ainda sem nota: aplicação extra</h3>
  <p><strong>EE Maria de Lourdes Murad de Camargo, 8º A, 8º B, 8º C, 8º D e 8º E</strong>
  (${inteiro(estudantesSemNota)} estudantes). A escola fez a prova em data extra e as notas
  ainda não subiram para o sistema. Por isso essas cinco turmas estão fora de todas as médias
  desta página. Quando a nota for lançada, a média da escola e a da URE mudam.</p></div>`;
const falta = v => v == null ? '—' : v <= 0 ? `${fmt(v)} (já acima)` : `faltam ${fmt(v)}`;
/* Nota do EM necessária: (meta − peso_AF × média_AF) ÷ peso_EM. */
const emValor = (meta, af, pesoEM) =>
  meta == null || af == null || !pesoEM ? null : (meta - (1 - pesoEM) * af) / pesoEM;
function emCelula(meta, af, pesoEM) {
  const v = emValor(meta, af, pesoEM);
  if (v == null) return '<td class="n">—</td>';
  if (v <= 0) return '<td class="n garantido">já garantido pelos anos finais</td>';
  if (v > 10) return `<td class="n inviavel">${fmt(v)}: não fecha só pelo EM</td>`;
  return `<td class="n"><strong>${fmt(v)}</strong></td>`;
}
const bloco = (titulo, intro, corpo) =>
  `<section class="bloco"><h2>${esc(titulo)}</h2>` +
  (intro ? `<p class="intro">${intro}</p>` : '') + corpo + '</section>';
const tabela = (cabecalho, linhas, classe = '') =>
  `<div class="rolagem"><table class="${classe}"><thead><tr>${cabecalho}</tr></thead><tbody>${linhas}</tbody></table></div>`;
const subnav = itens => `<div class="subnav">${itens.map(([id, rotulo]) =>
  `<a href="#${id}">${rotulo}</a>`).join('')}</div>`;

/* ---------- 1. Visão geral ---------- */
function visaoGeral() {
  const u = AG.ure;
  const emOuroURE = emValor(metaURE.meta_ouro, mediaURE, pesoEMURE);
  const emDiamanteURE = emValor(metaURE.meta_diamante, mediaURE, pesoEMURE);
  return bloco('Visão geral',
    'Resultados dos anos finais, do 6º ao 9º ano, nas 36 escolas da URE. Os cálculos usam as ' +
    'notas por estudante reunidas nesta base.',
    avisoParcial() +
    abertura(`<span class="abertura-destaque">Nos anos finais, a média parcial da URE ficou a
      0,02 ponto da meta Ouro.</span><br>
      A média calculada foi ${fmt(mediaURE)}. A meta Ouro é ${fmt(metaURE.meta_ouro, 1)} e a
      Diamante, ${fmt(metaURE.meta_diamante, 1)}. Isso ainda não fecha a meta: falta o ensino
      médio. Com o peso do EM estimado pelas turmas (${fmt(pesoEMURE * 100, 0)}%), o EM precisa
      de ${fmt(emOuroURE)} de média no Provão Paulista para a URE alcançar o Ouro e de
      ${fmt(emDiamanteURE)} para a Diamante. Se o EM ficar abaixo disso, a URE não alcança a meta,
      mesmo com os anos finais a 0,02 ponto dela.`) +
    `<div class="conclusoes">
      <h3>Conclusões do resultado parcial</h3>
      <ol>
        <li>Nos anos finais, faltam ${fmt(metaURE.meta_ouro - mediaURE)} ponto para o Ouro e
        ${fmt(metaURE.meta_diamante - mediaURE)} ponto para o Diamante. O fechamento depende do
        ensino médio: ${comEM.length} das 36 escolas têm EM e entram nessa conta.</li>
        <li>Matemática e Geografia tiveram as menores médias da URE (${fmt(AG.ure.por_disciplina[1].media)} e
        ${fmt(AG.ure.por_disciplina[2].media)}), com Matemática no 9º ano em
        ${fmt(celulas[0].media)}.</li>
        <li>A diferença entre as escolas aparece no farol: ${farois.verde} escolas no farol verde,
        ${farois.amarelo} no amarelo e ${farois.vermelho} no vermelho.
        ${fmt(AG.ure.pct_alunos_ate4, 1)}% dos estudantes estão em média de até 4,0.</li>
        <li>O atendimento precisa variar conforme a turma.
        ${gruposTurmas['homogênea baixa'].length} turmas homogêneas baixas precisam de trabalho
        com a sala toda. ${gruposTurmas['heterogênea'].length} heterogêneas precisam de
        atendimento por grupo.</li>
        <li>Três escolas regulares estão abaixo do próprio IFA na semana 37: Celso Abbade Mourão,
        Francisco Marques Pinto e Antônio de Barros Serra. Escola que não atinge o IFA não recebe
        a bonificação, mesmo batendo a meta do SARESP. O detalhe está na seção Frequência (IFA).</li>
      </ol>
    </div>
    <div class="recomendacoes">
      <h3>Recomendações para 2027</h3>
      <ol>
        <li>Organizar o trabalho de Matemática e Geografia nos anos finais, começando por Matemática no 9º ano e Geografia no 8º ano.</li>
        <li>Acompanhar de perto as ${farois.vermelho} escolas do farol vermelho, com meta por bimestre e registro das ações para a URE. As três menores médias foram de ${ranking.slice(-3).map(x => esc(x.nome) + ' (' + fmt(x.media) + ')').join(', ')}.</li>
        <li>Atender as ${gruposTurmas['homogênea baixa'].length} turmas homogêneas baixas com retomada de conteúdo para a sala toda. Nas ${gruposTurmas['heterogênea'].length} heterogêneas, separar grupos conforme o resultado dos estudantes.</li>
        <li>Tratar anos finais e ensino médio no mesmo plano de cada escola com EM, com a nota necessária do Provão Paulista calculada escola a escola na seção Metas.</li>
        <li>Recuperar a frequência das três escolas abaixo do IFA antes do fechamento do ano.</li>
      </ol>
    </div>
    <div class="kpis">
      ${kpi(fmt(mediaURE), 'Média parcial da URE', 'anos finais, escala de 0 a 10')}
      ${kpi(inteiro(D.auditoria.total_registros), 'Estudantes na base',
        `${inteiro(u.com_media)} com média calculada`)}
      ${kpi('36', 'Escolas', `${inteiro(totalTurmas)} turmas de 6º a 9º ano`)}
      ${kpi(fmt(u.pct_alunos_ate4, 1) + '%', 'Estudantes com média até 4,0',
        'primeiro grupo para atendimento em 2027')}
      ${kpi(`${farois.verde} · ${farois.amarelo} · ${farois.vermelho}`,
        'Escolas por farol', 'verde · amarelo · vermelho')}
      ${kpi(fmt(metaURE.meta_ouro, 1) + ' / ' + fmt(metaURE.meta_diamante, 1),
        'Metas da URE', 'Ouro / Diamante, fechamento com o EM')}
    </div>
    ${blocoSemNota()}
    ${comoCalculado([
      `<strong>Média da URE (${fmt(mediaURE)}):</strong> média das ${inteiro(AG.ure.geral.n)} notas ` +
      `dos estudantes dos 6º aos 9º anos nas seis disciplinas, entre os ` +
      `${inteiro(AG.ure.com_media)} estudantes com média calculada (de ` +
      `${inteiro(D.auditoria.total_registros)} registros na base). Cada nota é o desempenho do ` +
      `estudante na disciplina, em escala de 0 a 10.`,
      `<strong>Estudantes com média até 4,0 (${fmt(AG.ure.pct_alunos_ate4, 1)}%):</strong> ` +
      `primeiro calcula-se a média individual de cada estudante. Depois conta-se quantos ficaram ` +
      `em 4,0 ou menos e divide-se pelo total de estudantes com média.`,
      `<strong>Escolas por farol:</strong> cada uma das 36 escolas é classificada pela sua média ` +
      `de 2026, com o critério da caixa “Como ler o farol”, logo abaixo.`,
      `<strong>Metas Ouro (${fmt(metaURE.meta_ouro, 1)}) e Diamante (${fmt(metaURE.meta_diamante, 1)}):</strong> ` +
      `metas oficiais da URE para o ciclo, definidas a partir do resultado consolidado de 2025 ` +
      `(${fmt(metaURE.resultado_2025_consolidado, 1)}). A nota que fecha a meta junta anos finais ` +
      `e ensino médio. A média desta página é só a parte dos anos finais.`,
      `<strong>Peso estimado do EM (${fmt(pesoEMURE * 100, 0)}% na URE):</strong> turmas de ensino ` +
      `médio e NOVOTEC (${turmasEMURE}) divididas pelo total de turmas das 35 escolas com etapas ` +
      `confirmadas (${turmasAFURE + turmasEMURE}). É uma estimativa para montar cenários. O peso ` +
      `oficial depende da quantidade de participantes de cada etapa e sai na consolidação da SEDUC.`
    ], 'Conta dos números desta página')}
    ${caixaFarol()}
    <h3>URE: de onde saiu, onde está nos anos finais e o que falta</h3>
    ${tabela('<th class="n">Resultado 2025 (base oficial)</th><th class="n">Média parcial 2026 (anos finais)</th>' +
             '<th class="n">Meta Ouro</th><th class="n">Falta nos anos finais</th>' +
             '<th class="n">EM necessário p/ Ouro</th><th class="n">Meta Diamante</th>' +
             '<th class="n">EM necessário p/ Diamante</th>',
      `<tr><td class="n">${fmt(metaURE.resultado_2025_consolidado, 1)}</td>
        <td class="n"><strong>${fmt(mediaURE)}</strong></td>
        <td class="n">${fmt(metaURE.meta_ouro, 1)}</td>
        <td class="n">${falta(metaURE.meta_ouro - mediaURE)} ponto</td>
        <td class="n"><strong>${fmt(emOuroURE)}</strong></td>
        <td class="n">${fmt(metaURE.meta_diamante, 1)}</td>
        <td class="n"><strong>${fmt(emDiamanteURE)}</strong></td></tr>`)}
    <p>A coluna do EM usa o peso estimado pelas turmas (${fmt(pesoEMURE * 100, 0)}%). Os cenários
    com pesos de 30%, 40% e 50% estão na seção Metas Ouro e Diamante.</p>
    <div class="grade2">
      <div>${barras('Média da URE por ano (6º ao 9º)', ANOS.map(a =>
        [`${a}º ano · ${inteiro(AG.ure_ano[a].estudantes)} estudantes`,
         AG.ure_ano[a].geral ? AG.ure_ano[a].geral.media : null]),
        'as médias dos quatro anos ficaram entre ' +
        fmt(Math.min(...ANOS.map(a => AG.ure_ano[a].geral.media))) + ' e ' +
        fmt(Math.max(...ANOS.map(a => AG.ure_ano[a].geral.media))) +
        '. Nenhum ano, sozinho, explica a média geral da URE.')}</div>
      <div>${barras('Média da URE por disciplina (6º ao 9º ano)', DISC.map((d, i) =>
        [d, AG.ure.por_disciplina[i] ? AG.ure.por_disciplina[i].media : null,
         i < 2 ? 'forte' : '']),
        'Matemática (' + fmt(AG.ure.por_disciplina[1].media) + ') e Geografia (' +
        fmt(AG.ure.por_disciplina[2].media) + '), em azul escuro, tiveram as menores médias. Língua Portuguesa ficou com ' +
        fmt(AG.ure.por_disciplina[0].media) + '.')}</div>
    </div>
    <h3>Médias anteriores dos 8º e 9º anos</h3>
    ${tabela('<th>Ano</th><th class="n">2023</th><th class="n">2024</th>' +
             '<th class="n">2025</th><th class="n">2026</th>',
      ['8', '9'].map(k => `<tr><td>${k}º ano</td>` +
        D.historico[k].slice(1).map(v => `<td class="n">${fmt(v)}</td>`).join('') +
        '</tr>').join(''))}
    <p><small>Os valores de 2023 a 2026 vieram do levantamento anterior da URE. O ano de 2022
    entra na série quando o boletim correspondente for localizado. A média geral de 2026 deste
    relatório inclui do 6º ao 9º ano.</small></p>
    ${implicacao('fechar 2026 com o ensino médio no Provão Paulista e a frequência das escolas ' +
      'abaixo do IFA. Em 2027, manter o acompanhamento dos anos finais para ganhar os 0,02 ponto ' +
      'que faltam para o Ouro e os 0,32 ponto da Diamante.')}`);
}

/* ---------- 2. Respostas ---------- */
function respostas() {
  const altas = comDelta.slice(0, 3), quedas = comDelta.slice(-3).reverse();
  const listaDelta = arr => arr.map(x =>
    `<strong>${esc(x.nome)}</strong> (${sinal(x.delta)}, média ${fmt(x.media)})`).join('; ');
  return bloco('Respostas às perguntas do planejamento',
    'Quatro perguntas foram feitas para organizar o trabalho de 2027. As respostas abaixo usam os resultados calculados nesta base.',
    avisoParcial() +
    abertura(`A maior parte das turmas ficou na faixa intermediária de dispersão. Matemática e
      Geografia tiveram as menores médias. Poucas escolas concentraram os maiores avanços e os
      maiores recuos. Nos anos finais, a URE ficou a ${fmt(metaURE.meta_ouro - mediaURE)} ponto
      da meta Ouro e a ${fmt(metaURE.meta_diamante - mediaURE)} ponto da Diamante. O fechamento
      depende do ensino médio.`) +
    comoCalculado([
      `<strong>Homogeneidade:</strong> para cada turma, mede-se o quanto as médias individuais dos ` +
      `estudantes estão espalhadas em torno da média da turma (coeficiente de variação). Turmas com ` +
      `espalhamento pequeno são homogêneas. Com espalhamento grande, são heterogêneas.`,
      `<strong>Menores médias por componente:</strong> média de todas as notas da disciplina na URE, ` +
      `do 6º ao 9º ano. A menor média entre disciplina e ano indica onde o resultado foi mais baixo.`,
      `<strong>Δ (avanço ou recuo):</strong> média calculada de 2026 menos o resultado consolidado ` +
      `oficial de 2025. Δ positivo é avanço. Δ negativo é recuo.`,
      `<strong>Falta para a meta:</strong> meta menos média atual dos anos finais. Para o Ouro: ` +
      `${fmt(metaURE.meta_ouro, 1)} − ${fmt(mediaURE)} = ${fmt(metaURE.meta_ouro - mediaURE)} ponto. ` +
      `Nas escolas com ensino médio, a conta final ainda recebe o resultado do Provão Paulista.`
    ], 'Critérios usados nas respostas') +
    caixaFarol() +
    `<div class="resposta">
      <p class="pergunta">1 · As turmas foram homogêneas?</p>
      <p class="conclusao">Nem todas. De ${inteiro(turmasComMedia.length)} turmas
      com média, ${gruposTurmas['homogênea'].length} são homogêneas,
      ${gruposTurmas['intermediária'].length} intermediárias,
      ${gruposTurmas['homogênea baixa'].length} homogêneas baixas e
      ${gruposTurmas['heterogênea'].length} heterogêneas.</p>
      <p>Nas ${gruposTurmas['homogênea baixa'].length} turmas homogêneas baixas, o trabalho precisa
      alcançar a sala toda, com retomada de conteúdo. Nas ${gruposTurmas['heterogênea'].length}
      heterogêneas, há estudantes abaixo de 4,0 e acima de 5,1 na mesma sala. Por isso, o
      atendimento deve ser separado por grupo. A lista das turmas está na seção “Homogeneidade”.</p>
    </div>
    <div class="resposta">
      <p class="pergunta">2 · Quais componentes tiveram as menores médias?</p>
      <p class="conclusao">Matemática (${fmt(AG.ure.por_disciplina[1].media)}) e Geografia
      (${fmt(AG.ure.por_disciplina[2].media)}) tiveram as menores médias da URE.</p>
      <p>Os menores resultados por disciplina e ano foram ${celulas.slice(0, 5).map(c =>
        `<strong>${esc(c.disciplina)} no ${c.ano}º ano (${fmt(c.media)})</strong>`).join(', ')}.
      O trabalho de 2027 deve começar por esses componentes e anos. A tabela completa está na
      seção “Anos e componentes”.</p>
    </div>
    <div class="resposta">
      <p class="pergunta">3 · Quais escolas progrediram e quais não progrediram?</p>
      <p class="conclusao">Maiores avanços: ${listaDelta(altas)}.</p>
      <p>Maiores recuos: ${listaDelta(quedas)}. O Δ é a média de 2026 menos o resultado consolidado
      de 2025. A lista das 36 escolas está na seção “Escolas”.</p>
    </div>
    <div class="resposta">
      <p class="pergunta">4 · Quanto falta para Ouro e Diamante?</p>
      <p class="conclusao">Nos anos finais, a URE está a ${fmt(metaURE.meta_ouro - mediaURE)} ponto
      da meta Ouro e a ${fmt(metaURE.meta_diamante - mediaURE)} ponto da meta Diamante. O resultado
      final ainda depende do ensino médio.</p>
      <p>Com o peso do EM estimado pelas turmas (${fmt(pesoEMURE * 100, 0)}%), o ensino médio
      precisa de ${fmt(emValor(metaURE.meta_ouro, mediaURE, pesoEMURE))} de média no Provão
      Paulista para o Ouro e de ${fmt(emValor(metaURE.meta_diamante, mediaURE, pesoEMURE))} para a
      Diamante. Faltar 0,02 ponto nos anos finais não garante a meta: se o EM ficar abaixo do
      necessário, a nota final da URE cai abaixo do Ouro. Além da média, a URE precisa manter IFA
      de ${fmt(metaURE.ifa, 1)}% e participação de ${fmt(metaURE.tps, 0)}%. Abaixo desses valores,
      o índice de cumprimento é zerado. Os cenários por escola estão na seção “Metas Ouro e
      Diamante” e a frequência, na seção “Frequência (IFA)”.</p>
    </div>
    ${implicacao('começar 2027 por Matemática e Geografia, acompanhar as escolas que recuaram e ' +
      'incluir a meta do ensino médio no Provão Paulista no plano de cada escola.')}`);
}

/* ---------- 3. Escolas ---------- */
function linhaRanking(x, posicao) {
  const ifaTxt = !x.ifa ? '<span class="txt-cinza">fora do painel</span>'
    : x.ifa.presenca < x.ifa.ifa
      ? `<span class="txt-alerta">⚠️ ${fmt(x.ifa.presenca, 1)}% / ${fmt(x.ifa.ifa, 1)}%</span>`
      : `<span class="txt-ok">✓ ${fmt(x.ifa.presenca, 1)}%</span>`;
  return `<tr><td class="n">${posicao}</td>
    <td><strong>${esc(x.nome)}</strong><br>${selos(x)}</td>
    <td class="n"><strong>${fmt(x.media)}</strong></td>
    <td class="n ${x.delta == null ? '' : x.delta >= 0 ? 'pos' : 'neg'}">${sinal(x.delta)}</td>
    <td class="n">${fmt(x.g.pct_alunos_ate4, 0)}%</td>
    <td>${farol(x.g.farol)}</td><td class="n">${ifaTxt}</td></tr>`;
}
function detalheEscola(nome) {
  const x = escolas.find(e => e.nome === nome);
  const anos = AG.escolas[nome].anos;
  const turmas = AG.turmas.filter(t => t.escola === nome);
  const emOuro = x.etapas && x.etapas.temEM ? emValor(x.m.meta_ouro, x.media, x.pesoEM) : null;
  const emDiamante = x.etapas && x.etapas.temEM ? emValor(x.m.meta_diamante, x.media, x.pesoEM) : null;
  const etapasTxt = !x.etapas
    ? 'Etapas não confirmadas na base de metas. Escola nova, ainda sem meta.'
    : `${x.etapas.af} turmas de anos finais` +
      (x.etapas.temEM
        ? `, ${x.etapas.em} de ensino médio` +
          (x.etapas.novotec ? ` e ${x.etapas.novotec} de NOVOTEC` : '') +
          `. Peso estimado do EM pelas turmas: ${fmt(x.pesoEM * 100, 0)}%.`
        : ', sem ensino médio. A projeção da escola fecha nos anos finais.') +
      (x.etapas.pei ? ` Escola PEI de ${esc(x.etapas.pei.replace(' HORAS', ' horas'))}.` : ' Escola regular.');
  const ifaTxt = !x.ifa
    ? (x.etapas && x.etapas.pei
        ? 'Escola PEI, fora do painel de frequência das regulares. O IFA dela é acompanhado em outro levantamento.'
        : 'Sem dado de frequência no painel das regulares.')
    : `Presença consolidada até a semana 37: <strong>${fmt(x.ifa.presenca, 1)}%</strong>. ` +
      `IFA da escola: <strong>${fmt(x.ifa.ifa, 1)}%</strong>. ` +
      (x.ifa.presenca < x.ifa.ifa
        ? `<span class="txt-alerta">⚠️ Abaixo do IFA por ${fmt(x.ifa.ifa - x.ifa.presenca, 1)} ponto percentual.</span> ` +
          'Se fechar o ano assim, a escola não recebe a bonificação, mesmo batendo a meta do SARESP.'
        : `<span class="txt-ok">✓ Acima do IFA por ${fmt(x.ifa.presenca - x.ifa.ifa, 1)} ponto percentual.</span>`);
  return `<h3>${esc(nome)} ${farol(x.g.farol)}</h3>
  <p>${selos(x)}</p>
  <div class="grade2">
    <div class="cartao"><h4>Resultado parcial e metas</h4>
      <p>Média dos anos finais em 2026: <strong>${fmt(x.media)}</strong><br>
      Resultado consolidado de 2025: ${fmt(x.m.resultado_2025_consolidado, 1)} · Δ ${sinal(x.delta)}<br>
      Meta Ouro: ${fmt(x.m.meta_ouro, 1)} · Meta Diamante: ${fmt(x.m.meta_diamante, 1)}<br>
      ${fmt(x.g.pct_alunos_ate4, 1)}% dos estudantes com média até 4,0.</p>
      ${x.etapas && x.etapas.temEM
        ? `<p>Resultado parcial: falta o ensino médio. Com o peso estimado do EM
           (${fmt(x.pesoEM * 100, 0)}%), o EM precisa de <strong>${fmt(emOuro)}</strong> no Provão
           Paulista para o Ouro e de <strong>${fmt(emDiamante)}</strong> para a Diamante.</p>`
        : x.etapas
          ? `<p>Escola só de anos finais. Nos anos finais, ${falta(x.faltaOuro)} para o Ouro e
             ${falta(x.faltaDiamante)} para a Diamante.</p>`
          : '<p>Sem meta definida nesta base.</p>'}
    </div>
    <div class="cartao"><h4>Etapas e frequência</h4>
      <p>${etapasTxt}</p><p>${ifaTxt}</p></div>
  </div>
  <h4>Média por ano e disciplina</h4>
  ${tabela('<th>Ano</th><th class="n">Estudantes</th><th class="n">Média</th>' +
           DISC.map(d => `<th class="n">${esc(d)}</th>`).join('') + '<th>Farol</th>',
    ANOS.map(a => {
      const y = anos[a];
      if (!y || !y.geral) return `<tr><td>${a}º ano</td><td class="n" colspan="9">sem dados nesta base</td></tr>`;
      return `<tr><td>${a}º ano</td><td class="n">${inteiro(y.estudantes)}</td>
        <td class="n"><strong>${fmt(y.geral.media)}</strong></td>` +
        DISC.map((d, i) => `<td class="n">${fmt(y.por_disciplina[i] ? y.por_disciplina[i].media : null)}</td>`).join('') +
        `<td>${farol(y.farol)}</td></tr>`;
    }).join(''))}
  <h4>Turmas da escola</h4>
  ${tabela('<th class="n">Ano</th><th class="n">Turma</th><th class="n">Estudantes</th>' +
           '<th class="n">Média</th><th class="n">% até 4,0</th><th>Homogeneidade</th><th>Farol</th>',
    turmas.map(t => `<tr><td class="n">${t.ano}º</td><td class="n">${esc(t.turma)}</td>
      <td class="n">${inteiro(t.estudantes)}</td>
      <td class="n"><strong>${fmt(t.geral ? t.geral.media : null)}</strong></td>
      <td class="n">${t.pct_alunos_ate4 == null ? 'sem nota' : fmt(t.pct_alunos_ate4, 0) + '%'}</td>
      <td>${t.dispersao_alunos ? esc(classeTurma(t)) : 'sem nota'}</td>
      <td>${farol(t.farol)}</td></tr>`).join(''))}`;
}
function escolasSecao() {
  const compacta = arr => tabela(
    '<th>Escola</th><th class="n">Δ 2025→2026</th><th class="n">Média 2026</th><th>Farol</th>',
    arr.map(x => `<tr><td>${esc(x.nome)}<br>${selos(x)}</td>
      <td class="n ${x.delta >= 0 ? 'pos' : 'neg'}"><strong>${sinal(x.delta)}</strong></td>
      <td class="n">${fmt(x.media)}</td><td>${farol(x.g.farol)}</td></tr>`).join(''));
  return bloco('Escolas',
    'Resultado parcial dos anos finais nas 36 escolas. Use a busca e os filtros para achar uma ' +
    'escola, ou abra o detalhe para ver anos, disciplinas, turmas, etapas e frequência.',
    avisoParcial() +
    abertura(`${farois.verde} escolas estão no farol verde, ${farois.amarelo} no amarelo e
      ${farois.vermelho} no vermelho. A maior média dos anos finais é a de
      ${esc(ranking[0].nome)} (${fmt(ranking[0].media)}) e a menor, a de
      ${esc(ranking[ranking.length - 1].nome)} (${fmt(ranking[ranking.length - 1].media)}).
      ${comEM.length} escolas têm ensino médio e ainda dependem do Provão Paulista para fechar a
      meta. ${soAF.length} são só de anos finais.`) +
    subnav([['esc-ranking', 'Ranking'], ['esc-detalhe', 'Detalhe da escola'],
            ['esc-comparacao', 'Avanços e recuos']]) +
    caixaFarol() +
    comoCalculado([
      `<strong>Média 2026 da escola:</strong> média de todas as notas dos estudantes da escola ` +
      `(6º ao 9º ano, seis disciplinas), em escala de 0 a 10. É resultado parcial nas escolas com EM.`,
      `<strong>Δ 2025→2026:</strong> média de 2026 menos o resultado consolidado oficial de 2025.`,
      `<strong>% até 4,0:</strong> percentual dos estudantes da escola, entre os que têm média ` +
      `calculada, cuja média individual ficou em 4,0 ou menos.`,
      `<strong>Selos:</strong> “com ensino médio” e “só anos finais” vêm das turmas de cada escola ` +
      `no Transparência Educação (10/2026). “PEI 7h/9h” marca as escolas do Programa Ensino ` +
      `Integral. As demais são regulares.`,
      `<strong>Coluna IFA:</strong> presença consolidada até a semana 37 comparada ao IFA da ` +
      `escola, no painel das regulares. ⚠️ indica presença abaixo do IFA.`
    ], 'Conta da tabela das escolas') +
    `<h3 id="esc-ranking">Ranking dos anos finais</h3>
    <div class="filtros">
      <label>Buscar escola <input id="esc-busca" type="search" size="24" placeholder="Nome da escola"></label>
      <label>Farol <select id="esc-farol"><option value="">Todos</option>
        <option value="verde">Verde</option><option value="amarelo">Amarelo</option>
        <option value="vermelho">Vermelho</option></select></label>
      <label>Etapas <select id="esc-etapas"><option value="">Todas</option>
        <option value="em">Com ensino médio</option>
        <option value="af">Só anos finais</option>
        <option value="pei">PEI</option>
        <option value="regular">Regulares</option></select></label>
    </div>
    <p class="contagem" id="esc-cont"></p>
    <div class="rolagem" id="esc-res"></div>
    <p><button type="button" id="esc-mais" class="botao-suave">Mostrar todas as escolas</button></p>
    <h3 id="esc-detalhe">Detalhe da escola</h3>
    <div class="filtros"><label>Escola
      <select id="detalhe-escola">${ranking.map(x =>
        `<option>${esc(x.nome)}</option>`).join('')}</select></label></div>
    <div id="detalhe-conteudo"></div>
    <h3 id="esc-comparacao">Avanços e recuos em relação a 2025</h3>
    <div class="grade2">
      <div><h4>Maiores avanços</h4>${compacta(comDelta.slice(0, 5))}</div>
      <div><h4>Maiores recuos</h4>${compacta(comDelta.slice(-5).reverse())}</div>
    </div>
    ${implicacao('acompanhar de perto as escolas do farol vermelho e as que tiveram maior recuo. ' +
      'Registrar o que foi feito nas escolas com maior avanço para discutir com as demais equipes.')}`);
}
function ligarEscolas() {
  const norm = s => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toUpperCase();
  let mostrarTodas = false;
  const cab = '<th class="n">Pos.</th><th>Escola</th><th class="n">Média 2026 (anos finais)</th>' +
    '<th class="n">Δ 2025→2026</th><th class="n">% até 4,0</th><th>Farol</th>' +
    '<th class="n">Presença / IFA (semana 37)</th>';
  const rodar = () => {
    const q = norm(document.getElementById('esc-busca').value),
      f = document.getElementById('esc-farol').value,
      et = document.getElementById('esc-etapas').value;
    const res = ranking.filter(x =>
      (!q || norm(x.nome).includes(q)) &&
      (!f || x.g.farol === f) &&
      (!et || (et === 'em' && x.etapas && x.etapas.temEM) ||
              (et === 'af' && x.etapas && !x.etapas.temEM) ||
              (et === 'pei' && x.etapas && x.etapas.pei) ||
              (et === 'regular' && x.etapas && !x.etapas.pei)));
    const limite = mostrarTodas ? res.length : Math.min(12, res.length);
    document.getElementById('esc-cont').textContent =
      `${res.length} de 36 escolas. Exibindo ${limite}.`;
    document.getElementById('esc-res').innerHTML =
      `<table><thead><tr>${cab}</tr></thead><tbody>` +
      res.slice(0, limite).map(x => linhaRanking(x, ranking.indexOf(x) + 1)).join('') +
      '</tbody></table>';
    const btn = document.getElementById('esc-mais');
    btn.textContent = mostrarTodas ? 'Mostrar só as 12 primeiras' : 'Mostrar todas as escolas';
    btn.hidden = res.length <= 12;
  };
  ['esc-busca', 'esc-farol', 'esc-etapas'].forEach(id =>
    document.getElementById(id).addEventListener('input', rodar));
  document.getElementById('esc-mais').addEventListener('click', () => {
    mostrarTodas = !mostrarTodas; rodar();
  });
  rodar();
  const sel = document.getElementById('detalhe-escola');
  if (!sel.value) sel.value = ranking[0].nome;
  const mostrar = () => {
    document.getElementById('detalhe-conteudo').innerHTML = detalheEscola(sel.value);
  };
  sel.addEventListener('change', mostrar);
  mostrar();
}

/* ---------- 4. Metas Ouro e Diamante ---------- */
function metas() {
  const comMeta = escolas.filter(x => x.m.meta_ouro != null && x.media != null);
  const afComMeta = soAF.filter(x => x.m.meta_ouro != null)
    .sort((a, b) => a.faltaOuro - b.faltaOuro);
  const emComMeta = comEM.filter(x => x.m.meta_ouro != null)
    .sort((a, b) => a.faltaOuro - b.faltaOuro);
  const pesos = [0.3, 0.4, 0.5];
  const faixaEM = (meta, af) => {
    const vals = pesos.map(p => emValor(meta, af, p)).filter(v => v != null);
    const lo = Math.min(...vals), hi = Math.max(...vals);
    if (hi <= 0) return 'já garantido pelos anos finais';
    return `${fmt(Math.max(lo, 0))} a ${fmt(hi)}`;
  };
  const sensibilidade = [4.0, 4.5, 5.0, 5.5].map(em => {
    const unidade = (1 - pesoEMURE) * mediaURE + pesoEMURE * em;
    const situacao = unidade >= metaURE.meta_diamante ? '🥇 Diamante'
      : unidade >= metaURE.meta_ouro ? '🥇 Ouro' : 'abaixo do Ouro';
    return `<tr><td class="n">${fmt(em, 1)}</td><td class="n"><strong>${fmt(unidade)}</strong></td>
      <td>${situacao}</td></tr>`;
  }).join('');
  return bloco('Metas Ouro e Diamante',
    'Projeção parcial a partir dos anos finais. Nas escolas só de anos finais, a conta fecha ' +
    'nesta etapa. Nas escolas com ensino médio, a tabela mostra quanto o EM precisa obter no ' +
    'Provão Paulista para cada meta.',
    avisoParcial() +
    abertura(`Nos anos finais, a URE está a ${fmt(metaURE.meta_ouro - mediaURE)} ponto do Ouro e a
      ${fmt(metaURE.meta_diamante - mediaURE)} ponto da Diamante. Isso não garante meta nenhuma.
      Com o peso do EM estimado pelas turmas (${fmt(pesoEMURE * 100, 0)}%), o ensino médio precisa
      de ${fmt(emValor(metaURE.meta_ouro, mediaURE, pesoEMURE))} para o Ouro e de
      ${fmt(emValor(metaURE.meta_diamante, mediaURE, pesoEMURE))} para a Diamante. Se o EM fizer
      uma média baixa, a nota final da URE cai e o Ouro escapa, mesmo com os anos finais a 0,02
      ponto dele.`) +
    comoCalculado([
      `<strong>Falta nos anos finais = meta − média atual.</strong> Na URE, para o Ouro: ` +
      `${fmt(metaURE.meta_ouro, 1)} − ${fmt(mediaURE)} = ${fmt(metaURE.meta_ouro - mediaURE)} ponto.`,
      `<strong>Nota necessária do EM:</strong> a nota da unidade é a média ponderada das duas ` +
      `etapas. Conta: (meta − peso dos anos finais × média dos anos finais) ÷ peso do EM.`,
      `<strong>Peso estimado do EM:</strong> turmas de EM e NOVOTEC divididas pelo total de ` +
      `turmas da escola, pelo Transparência Educação (10/2026). É estimativa para cenário. O ` +
      `peso oficial depende dos participantes de cada etapa. Por isso a tabela também mostra a ` +
      `faixa com pesos de 30% a 50%.`,
      `<strong>Escolas só de anos finais (${soAF.length}):</strong> ${soAF.map(x => esc(x.nome)).join(', ')}. ` +
      `Nessas escolas não entra Provão Paulista na conta da unidade.`
    ], 'Conta da projeção') +
    `<h3>URE: cenários possíveis e necessários</h3>
    ${tabela('<th class="n">Anos finais 2026 (parcial)</th><th class="n">Meta</th>' +
             `<th class="n">EM necessário no peso estimado (${fmt(pesoEMURE * 100, 0)}%)</th>` +
             pesos.map(p => `<th class="n">EM necessário se o peso for ${fmt(p * 100, 0)}%</th>`).join(''),
      [['Ouro', metaURE.meta_ouro], ['Diamante', metaURE.meta_diamante]].map(([rotulo, meta]) =>
        `<tr><td class="n"><strong>${fmt(mediaURE)}</strong></td>
          <td class="n">${rotulo} ${fmt(meta, 1)}</td>` +
          emCelula(meta, mediaURE, pesoEMURE) +
          pesos.map(p => emCelula(meta, mediaURE, p)).join('') + '</tr>').join(''))}
    <h4>O que acontece conforme a média do ensino médio</h4>
    <p>Conta com o peso estimado do EM (${fmt(pesoEMURE * 100, 0)}%) e os anos finais em
    ${fmt(mediaURE)}. Cada 0,10 ponto a mais ou a menos na média do EM move a nota final da URE
    em ${fmt(pesoEMURE * 0.1)} ponto.</p>
    ${tabela('<th class="n">Se o EM fizer média</th><th class="n">Nota final da URE</th><th>Situação</th>',
      sensibilidade)}
    <p>Abaixo de ${fmt(emValor(metaURE.meta_ouro, mediaURE, pesoEMURE))} de média no EM, a URE
    perde o Ouro. A partir de ${fmt(emValor(metaURE.meta_diamante, mediaURE, pesoEMURE))}, alcança
    a Diamante, sempre no peso estimado.</p>
    <div class="como-calculado"><h3>Exemplo da conta: URE, meta Ouro, peso estimado do EM</h3>
    <ol>
      <li>Peso estimado do EM: ${turmasEMURE} turmas de EM e NOVOTEC em
      ${turmasAFURE + turmasEMURE} turmas no total, ou seja, ${fmt(pesoEMURE * 100, 1)}%.
      Os anos finais pesam ${fmt((1 - pesoEMURE) * 100, 1)}%.</li>
      <li>Parte dos anos finais na nota da URE: ${fmt(1 - pesoEMURE, 3)} × ${fmt(mediaURE)} =
      ${fmt((1 - pesoEMURE) * mediaURE)}.</li>
      <li>Para a meta Ouro de ${fmt(metaURE.meta_ouro, 1)}, faltam
      ${fmt(metaURE.meta_ouro, 1)} − ${fmt((1 - pesoEMURE) * mediaURE)} =
      ${fmt(metaURE.meta_ouro - (1 - pesoEMURE) * mediaURE)} pontos, que precisam vir do EM.</li>
      <li>Nota necessária do EM: ${fmt(metaURE.meta_ouro - (1 - pesoEMURE) * mediaURE)} ÷
      ${fmt(pesoEMURE, 3)} = <strong>${fmt(emValor(metaURE.meta_ouro, mediaURE, pesoEMURE))}</strong>.</li>
    </ol></div>
    <h3>Escolas só de anos finais: a projeção fecha nesta etapa (${afComMeta.length})</h3>
    <p>Nestas escolas não há ensino médio. A distância mostrada é a distância final para a meta,
    salvo a consolidação oficial da SEDUC e as travas de frequência e participação.</p>
    ${tabela('<th>Escola</th><th class="n">Resultado 2025</th><th class="n">Média 2026</th>' +
             '<th class="n">Meta Ouro</th><th class="n">Falta p/ Ouro</th>' +
             '<th class="n">Meta Diamante</th><th class="n">Falta p/ Diamante</th><th>Farol</th>',
      afComMeta.map(x => `<tr><td>${esc(x.nome)}<br>${selos(x)}</td>
        <td class="n">${fmt(x.m.resultado_2025_consolidado, 1)}</td>
        <td class="n"><strong>${fmt(x.media)}</strong></td>
        <td class="n">${fmt(x.m.meta_ouro, 1)}</td>
        <td class="n ${x.faltaOuro <= 0 ? 'pos' : ''}">${falta(x.faltaOuro)}</td>
        <td class="n">${fmt(x.m.meta_diamante, 1)}</td>
        <td class="n ${x.faltaDiamante <= 0 ? 'pos' : ''}">${falta(x.faltaDiamante)}</td>
        <td>${farol(x.g.farol)}</td></tr>`).join(''))}
    <h3>Escolas com ensino médio: projeção parcial, falta o Provão (${emComMeta.length})</h3>
    <p>A média de 2026 é só dos anos finais. As colunas do EM mostram a nota que o ensino médio
    precisa obter no Provão Paulista, no peso estimado pelas turmas da escola e na faixa de
    pesos de 30% a 50%.</p>
    ${tabela('<th>Escola</th><th class="n">Anos finais 2026</th><th class="n">Peso est. do EM</th>' +
             '<th class="n">Meta Ouro</th><th class="n">EM p/ Ouro (peso est.)</th>' +
             '<th class="n">EM p/ Ouro (30% a 50%)</th><th class="n">Meta Diamante</th>' +
             '<th class="n">EM p/ Diamante (peso est.)</th><th>Farol</th>',
      emComMeta.map(x => `<tr><td>${esc(x.nome)}<br>${selos(x)}</td>
        <td class="n"><strong>${fmt(x.media)}</strong></td>
        <td class="n">${fmt(x.pesoEM * 100, 0)}%</td>
        <td class="n">${fmt(x.m.meta_ouro, 1)}</td>` +
        emCelula(x.m.meta_ouro, x.media, x.pesoEM) +
        `<td class="n">${faixaEM(x.m.meta_ouro, x.media)}</td>
        <td class="n">${fmt(x.m.meta_diamante, 1)}</td>` +
        emCelula(x.m.meta_diamante, x.media, x.pesoEM) +
        `<td>${farol(x.g.farol)}</td></tr>`).join(''))}
    ${semEtapas.length ? `<p class="nota-metodo">${semEtapas.map(x => esc(x.nome)).join(', ')}:
      escola nova, ainda sem meta e com etapas não confirmadas nesta base.</p>` : ''}
    <div class="nota"><p><strong>Frequência e participação também contam.</strong> A URE precisa
    manter IFA de ${fmt(metaURE.ifa, 1)}% e participação de ${fmt(metaURE.tps, 0)}%. Abaixo
    desses valores, o índice de cumprimento é zerado. Na escola, quem não atinge o próprio IFA
    não recebe a bonificação, mesmo batendo a meta do SARESP. Veja a seção Frequência (IFA).</p></div>
    ${implicacao('acompanhar anos finais e ensino médio no mesmo plano de cada escola, com a nota ' +
      'necessária do Provão Paulista registrada por escola. Frequência e participação precisam de ' +
      'verificação durante o ano, não só no fechamento.')}`);
}

/* ---------- 5. Frequência (IFA) ---------- */
function frequencia() {
  const regulares = escolas.filter(x => x.ifa)
    .sort((a, b) => (a.ifa.presenca - a.ifa.ifa) - (b.ifa.presenca - b.ifa.ifa));
  const abaixo = regulares.filter(x => x.ifa.presenca < x.ifa.ifa);
  const peiFora = escolas.filter(x => x.etapas && x.etapas.pei && !x.ifa);
  return bloco('Frequência (IFA)',
    'Presença consolidada até a semana 37 nas escolas regulares, comparada ao IFA de cada ' +
    'escola. A projeção de fechamento, semana a semana, está no painel de monitoramento da URE.',
    abertura(`⚠️ ${abaixo.length} escolas regulares estão abaixo do próprio IFA na semana 37:
      ${abaixo.map(x => `<strong>${esc(x.nome)}</strong> (${fmt(x.ifa.presenca, 1)}% de presença
      para IFA de ${fmt(x.ifa.ifa, 1)}%)`).join(', ')}. As outras
      ${regulares.length - abaixo.length} escolas do painel estão acima do IFA.`) +
    `<div class="nota"><p><strong>Como a trava funciona.</strong> Escola que não atinge o IFA não
    recebe a bonificação, mesmo batendo a meta do SARESP: o índice de cumprimento da escola é
    zerado. Isso não derruba automaticamente a URE. O resultado da URE depende do IFA agregado
    (${fmt(metaURE.ifa, 1)}%) e da participação agregada (${fmt(metaURE.tps, 0)}%). A escola perde
    sozinha, e a URE só perde se o agregado dela ficar abaixo do exigido.</p></div>
    <div class="cartoes-alerta">
      ${abaixo.map(x => `<div class="cartao cartao-alerta">
        <h4>⚠️ ${esc(x.nome)}</h4>
        <p>Presença até a semana 37: <strong>${fmt(x.ifa.presenca, 1)}%</strong><br>
        IFA da escola: <strong>${fmt(x.ifa.ifa, 1)}%</strong><br>
        Faltam <strong>${fmt(x.ifa.ifa - x.ifa.presenca, 1)} ponto percentual</strong> de presença.</p>
        <p>${selos(x)}</p></div>`).join('')}
    </div>
    ${comoCalculado([
      `<strong>Presença:</strong> percentual consolidado de presença dos estudantes da escola da ` +
      `1ª semana até a semana 37, no painel de monitoramento das escolas regulares.`,
      `<strong>IFA da escola:</strong> índice de frequência exigido daquela escola. A comparação é ` +
      `direta: presença menor que o IFA deixa a escola abaixo da trava.`,
      `<strong>Diferença:</strong> presença menos IFA, em pontos percentuais. Valor negativo é o ` +
      `que falta recuperar até o fechamento do ano.`
    ], 'Conta da frequência')}
    <h3>Escolas regulares: presença até a semana 37 e IFA</h3>
    ${tabela('<th>Escola</th><th class="n">Presença (semana 37)</th><th class="n">IFA da escola</th>' +
             '<th class="n">Diferença</th><th>Situação</th>',
      regulares.map(x => {
        const dif = x.ifa.presenca - x.ifa.ifa;
        return `<tr><td>${esc(x.nome)}<br>${selos(x)}</td>
          <td class="n"><strong>${fmt(x.ifa.presenca, 1)}%</strong></td>
          <td class="n">${fmt(x.ifa.ifa, 1)}%</td>
          <td class="n ${dif < 0 ? 'neg' : 'pos'}">${sinal(dif)}</td>
          <td>${dif < 0 ? '<span class="txt-alerta">⚠️ abaixo do IFA</span>'
                        : '<span class="txt-ok">✓ acima do IFA</span>'}</td></tr>`;
      }).join(''))}
    <p>Quase todas as escolas desta lista são regulares. As ${peiFora.length} escolas PEI
    (${peiFora.map(x => esc(x.nome)).join(', ')}) ficam fora do painel de regulares e têm a
    frequência acompanhada em outro levantamento. Por isso não aparecem na tabela.</p>
    <p><a href="https://lucianopectec.github.io/projetoIFAfireBase/" target="_blank" rel="noopener">
    Abrir o painel de monitoramento de frequência da URE</a> para ver a projeção de fechamento
    das semanas 38 a 42.</p>
    ${implicacao('recuperar a presença das três escolas abaixo do IFA antes do fechamento e ' +
      'manter o acompanhamento semanal nas demais, para nenhuma cair abaixo da trava no fim do ano.')}`);
}

/* ---------- 6. Anos e componentes ---------- */
function anosComponentes() {
  const classeCelula = v => v == null ? '' : v < 4.3 ? 'c-baixa' : v < 4.7 ? 'c-media-baixa'
    : v < 5.1 ? 'c-media' : 'c-alta';
  const seloCelula = v => v < 4.3 ? '🔴' : v < 4.7 ? '🟠' : v < 5.1 ? '🔵' : '🟢';
  const cartoes = celulas.slice(0, 8).map((c, i) => `<div class="cartao-celula">
      <div class="celula-topo"><span class="celula-pos">${i + 1}º</span>
        <span>${seloCelula(c.media)}</span></div>
      <div class="celula-nome">${esc(c.disciplina)}<br><small>${c.ano}º ano</small></div>
      <div class="celula-media">${fmt(c.media)}</div>
      <div class="barra-trilho"><span class="barra ${c.media < 4.3 ? 'barra-baixa' : ''}"
        style="display:block;width:${Math.min(100, c.media * 10)}%"></span></div>
      <div class="celula-detalhe">${fmt(c.pct, 0)}% das notas até 4,0</div>
    </div>`).join('');
  return bloco('Anos e componentes',
    'Média da URE por ano e por disciplina. As médias mais baixas indicam onde o trabalho de 2027 deve começar.',
    abertura(`Matemática (${fmt(AG.ure.por_disciplina[1].media)}) e Geografia
      (${fmt(AG.ure.por_disciplina[2].media)}) tiveram as menores médias da URE. O menor resultado
      por disciplina e ano foi Matemática no 9º ano, com ${fmt(celulas[0].media)}. As médias
      representam acertos por estudante, numa escala de 0 a 10.`) +
    comoCalculado([
      `<strong>Cada valor da tabela:</strong> média de todas as notas daquela disciplina ` +
      `naquele ano, somando os estudantes das 36 escolas. Exemplo: Matemática no 9º ano ` +
      `(${fmt(celulas[0].media)}) é a média das notas de Matemática de todos os estudantes ` +
      `de 9º ano da URE.`,
      `<strong>% até 4,0:</strong> percentual de notas daquela disciplina e ano que ficaram em 4,0 ou menos.`,
      `<strong>Coluna “URE 6º–9º”:</strong> média da disciplina juntando os quatro anos. ` +
      `<strong>Linha “Média do ano”:</strong> média de todas as notas daquele ano, nas seis disciplinas.`,
      `<strong>Cores da tabela:</strong> vermelho abaixo de 4,3, amarelo de 4,3 a 4,7, azul de 4,7 ` +
      `a 5,1 e verde a partir de 5,1.`
    ], 'Conta da tabela por ano e disciplina') +
    tabela('<th>Disciplina</th>' + ANOS.map(a =>
        `<th class="n">${a}º ano</th><th class="n">% até 4,0</th>`).join('') +
        '<th class="n">URE 6º–9º</th>',
      DISC.map((d, i) => `<tr><td><strong>${esc(d)}</strong></td>` + ANOS.map(a => {
        const s = AG.ure_ano[a].por_disciplina[i];
        return `<td class="celula ${classeCelula(s ? s.media : null)}">${fmt(s ? s.media : null)}</td>` +
          `<td class="n">${fmt(s ? s.pct_abaixo4 : null, 0)}%</td>`;
      }).join('') +
      `<td class="celula ${classeCelula(AG.ure.por_disciplina[i].media)}">${fmt(AG.ure.por_disciplina[i].media)}</td></tr>`).join('') +
      `<tr class="destaque"><td>Média do ano</td>` + ANOS.map(a =>
        `<td class="n">${fmt(AG.ure_ano[a].geral.media)}</td><td class="n">${fmt(AG.ure_ano[a].pct_alunos_ate4, 0)}%</td>`).join('') +
        `<td class="n">${fmt(mediaURE)}</td></tr>`) +
    `<h3>Onde o resultado foi mais baixo</h3>
    <p>As oito menores médias por disciplina e ano, da menor para a maior. A barra mostra a média
    na escala de 0 a 10.</p>
    <div class="grade-celulas">${cartoes}</div>
    <p>Matemática aparece três vezes nessa lista e Geografia, duas. São os dois componentes para
    começar o trabalho de 2027, com atenção ao 9º ano em Matemática
    (${fmt(celulas[0].media)}) e ao 8º ano em Geografia
    (${fmt(AG.ure_ano[8].por_disciplina[2].media)}).</p>
    ${barras('Média da URE por disciplina (6º ao 9º ano)', DISC.map((d, i) =>
      [d, AG.ure.por_disciplina[i].media, i < 2 ? 'forte' : '']),
      'Língua Portuguesa ficou com ' + fmt(AG.ure.por_disciplina[0].media) +
      ' e Matemática, com ' + fmt(AG.ure.por_disciplina[1].media) + '. A diferença é de ' +
      fmt(AG.ure.por_disciplina[0].media - AG.ure.por_disciplina[1].media) +
      ' ponto. O trabalho de 2027 precisa reduzir essa distância.')}
    <p class="nota-metodo">Os valores por disciplina são de 2026. A comparação com anos anteriores
    entra quando os anexos oficiais por disciplina e série estiverem organizados na base.</p>
    ${implicacao('priorizar formação e material de Matemática e Geografia em 2027. Começar pelo ' +
      '9º ano em Matemática e pelo 8º ano em Geografia.')}`);
}

/* ---------- 7. Homogeneidade ---------- */
function linhaGrupo(t) {
  const d = t.dispersao_alunos;
  return `<tr><td>${esc(t.escola)}</td><td class="n">${esc(t.turma)}</td>
    <td class="n">${inteiro(t.com_media)}</td><td class="n"><strong>${fmt(t.geral.media)}</strong></td>
    <td class="n">${fmt(d.mediana)}</td><td class="n">${fmt(t.pct_alunos_ate4, 0)}%</td>
    <td>${farol(t.farol)}</td></tr>`;
}
const cabGrupo = '<th>Escola</th><th class="n">Turma</th><th class="n">Estudantes</th>' +
  '<th class="n">Média</th><th class="n">Mediana</th><th class="n">% até 4,0</th><th>Farol</th>';

function homogeneidade() {
  const total = turmasComMedia.length;
  const pct = n => fmt(100 * n / total, 1) + '%';
  const baixas = [...gruposTurmas['homogênea baixa']].sort((a, b) => a.geral.media - b.geral.media);
  const heterogeneas = [...gruposTurmas['heterogênea']]
    .sort((a, b) => b.dispersao_alunos.cv - a.dispersao_alunos.cv);
  const cartaoGrupo = (emoji, titulo, n, texto, classe) => `<div class="cartao-grupo ${classe}">
    <div class="grupo-emoji">${emoji}</div>
    <div class="grupo-numero">${n}</div>
    <div class="grupo-titulo">${titulo}</div>
    <div class="grupo-pct">${pct(n)} das turmas</div>
    <p>${texto}</p></div>`;
  return bloco('Homogeneidade das turmas',
    'Duas turmas podem ter a mesma média e composições bem diferentes. Numa, os estudantes estão ' +
    'perto da média. Na outra, parte está muito abaixo e parte, muito acima. Esta seção mostra ' +
    'esse espalhamento em cada turma. O atendimento muda conforme o caso.',
    abertura(`De ${inteiro(total)} turmas com média, a maior parte está no meio do caminho:
      ${gruposTurmas['intermediária'].length} intermediárias e
      ${gruposTurmas['homogênea'].length} homogêneas. O cuidado maior é com dois grupos menores:
      ${gruposTurmas['homogênea baixa'].length} turmas em que a sala toda está baixa e
      ${gruposTurmas['heterogênea'].length} em que os resultados estão muito espalhados.`) +
    `<div class="grade-grupos">
      ${cartaoGrupo('🙂', 'Homogêneas', gruposTurmas['homogênea'].length,
        'Resultados parecidos e acima de 4,0. Seguir o currículo e acompanhar.', 'grupo-verde')}
      ${cartaoGrupo('🤝', 'Homogêneas baixas', gruposTurmas['homogênea baixa'].length,
        'A sala toda está com resultado baixo. Trabalho com a turma inteira, com retomada de conteúdo.', 'grupo-ambar')}
      ${cartaoGrupo('📚', 'Intermediárias', gruposTurmas['intermediária'].length,
        'Dispersão moderada, comum nas turmas da rede. Variar as atividades e acompanhar quem está até 4,0.', 'grupo-azul')}
      ${cartaoGrupo('👥', 'Heterogêneas', gruposTurmas['heterogênea'].length,
        'Resultados muito diferentes na mesma sala. Separar grupos pelo resultado dos estudantes.', 'grupo-roxo')}
    </div>
    ${comoCalculado([
      `<strong>Primeiro passo, média de cada estudante:</strong> média das notas das disciplinas que ele fez.`,
      `<strong>Segundo passo, espalhamento da turma:</strong> o desvio-padrão mede, em pontos, o quanto ` +
      `as médias dos estudantes costumam se afastar da média da turma. Valor pequeno indica resultados ` +
      `parecidos. Valor grande indica resultados muito diferentes na mesma sala.`,
      `<strong>Terceiro passo, coeficiente de variação (CV):</strong> desvio-padrão dividido pela média ` +
      `da turma. CV até 0,35 é turma homogênea. De 0,55 para cima, heterogênea. Entre os dois, ` +
      `intermediária. Homogênea com média até 4,0 recebe o nome de “homogênea baixa”.`,
      `<strong>Mediana nas tabelas:</strong> média do estudante do meio da turma. Metade está acima ` +
      `dela e metade, abaixo. Entram na análise as ${inteiro(total)} turmas com pelo menos 10 ` +
      `estudantes com média calculada.`
    ], 'Conta da homogeneidade')}
    ${caixaFarol()}
    <h3>🤝 Turmas homogêneas baixas: trabalho com a sala toda (${baixas.length})</h3>
    <p>As dez turmas de menor média aparecem primeiro. A lista completa abre no botão abaixo da tabela.</p>
    ${tabela(cabGrupo, baixas.slice(0, 10).map(linhaGrupo).join(''))}
    ${baixas.length > 10 ? `<details class="expansao"><summary>Ver as outras
      ${baixas.length - 10} turmas homogêneas baixas</summary>
      ${tabela(cabGrupo, baixas.slice(10).map(linhaGrupo).join(''))}</details>` : ''}
    <h3>👥 Turmas heterogêneas: atendimento por grupo (${heterogeneas.length})</h3>
    <p>Nessas salas, uma parte dos estudantes está até 4,0 e outra já passou de 5,1. O trabalho
    precisa alcançar os dois grupos, sem deixar nenhum para trás.</p>
    ${tabela(cabGrupo, heterogeneas.slice(0, 8).map(linhaGrupo).join(''))}
    ${heterogeneas.length > 8 ? `<details class="expansao"><summary>Ver as outras
      ${heterogeneas.length - 8} turmas heterogêneas</summary>
      ${tabela(cabGrupo, heterogeneas.slice(8).map(linhaGrupo).join(''))}</details>` : ''}
    ${implicacao('organizar o atendimento pelo tipo de turma. Nas homogêneas baixas, trabalhar com ' +
      'a sala toda. Nas heterogêneas, separar grupos conforme o resultado dos estudantes.')}`);
}

/* ---------- 8. Dados por turma, sem nomes ---------- */
const ABREV_DISC = ['LP', 'MAT', 'GEO', 'HIST', 'ING', 'CIE'];
function turmasSecao() {
  const todas = AG.turmas;
  const comMedia = todas.filter(t => t.geral && t.geral.media != null).length;
  const contaFarol = f => todas.filter(t => t.farol === f).length;
  return bloco('Dados por turma',
    'Cada linha da tabela corresponde a uma turma, como 6ºA, 6ºB ou 7ºA. Os valores resumem ' +
    'os resultados dos estudantes nas seis disciplinas. Nenhum estudante é identificado nesta ' +
    'seção. Os dados apresentados são da turma.',
    abertura(`A URE tem ${inteiro(todas.length)} turmas dos anos finais nesta base.
      ${inteiro(comMedia)} já têm média calculada. As outras ${turmasSemNota.length} aguardam o
      lançamento da data extra. Pelo farol, ${contaFarol('verde')} turmas estão no verde,
      ${contaFarol('amarelo')} no amarelo e ${contaFarol('vermelho')} no vermelho.`) +
    blocoSemNota() +
    comoCalculado([
      `<strong>Dados da turma:</strong> cada linha reúne os resultados dos estudantes da turma em ` +
      `poucos valores. Não há nome, iniciais nem código de estudante.`,
      `<strong>Média da turma:</strong> soma de todas as notas lançadas da turma nas seis ` +
      `disciplinas, dividida pelo número de notas. Disciplina sem nota (“S/N”) não entra na conta. ` +
      `Zero verdadeiro entra.`,
      `<strong>Mediana:</strong> média individual do estudante que ocupa a posição central da turma.`,
      `<strong>% até 4,0:</strong> estudantes com média individual de até 4,0, divididos pelos ` +
      `estudantes com média calculada, vezes 100.`,
      `<strong>Médias por disciplina (LP a CIE):</strong> soma das notas da turma naquela ` +
      `disciplina, dividida pelos estudantes com nota nela.`
    ], 'Conta dos dados por turma') +
    caixaFarol() +
    `<div class="filtros">
      <label>Escola <select id="t-escola"><option value="">Todas as escolas</option>
        ${D.escolas.map(e => `<option>${esc(e)}</option>`).join('')}</select></label>
      <label>Ano <select id="t-ano"><option value="">6º ao 9º</option>
        ${ANOS.map(x => `<option value="${x}">${x}º ano</option>`).join('')}</select></label>
      <label>Farol <select id="t-farol"><option value="">Todos os faróis</option>
        <option value="verde">Verde</option>
        <option value="amarelo">Amarelo</option>
        <option value="vermelho">Vermelho</option>
        <option value="sem nota">Sem nota</option></select></label>
    </div>
    <p class="contagem" id="t-cont"></p>
    <div class="rolagem" id="t-res"></div>
    <p class="legenda-disc">Disciplinas: <strong>LP</strong> Língua Portuguesa ·
    <strong>MAT</strong> Matemática · <strong>GEO</strong> Geografia ·
    <strong>HIST</strong> História · <strong>ING</strong> Inglês ·
    <strong>CIE</strong> Ciências. Clique em “Média” no cabeçalho para ordenar as turmas
    da maior para a menor média, e clique de novo para inverter.</p>` +
    implicacao('usar a tabela para definir o atendimento de cada sala em 2027. Turmas vermelhas ' +
      'e homogêneas baixas precisam de trabalho com a sala toda. Nas heterogêneas, o atendimento ' +
      'deve ser separado por grupo.'));
}
function ligarTurmas() {
  let ordemMedia = null;
  const rodar = () => {
    const e = document.getElementById('t-escola').value,
      ano = document.getElementById('t-ano').value,
      f = document.getElementById('t-farol').value;
    let res = AG.turmas.filter(t =>
      (!e || t.escola === e) && (!ano || t.ano == ano) && (!f || t.farol === f));
    if (ordemMedia) {
      const sinalOrdem = ordemMedia === 'desc' ? -1 : 1;
      res = [...res].sort((a, b) => {
        const ma = a.geral ? a.geral.media : null, mb = b.geral ? b.geral.media : null;
        if (ma == null && mb == null) return 0;
        if (ma == null) return 1;
        if (mb == null) return -1;
        return sinalOrdem * (ma - mb);
      });
    }
    /* Com uma escola selecionada, a coluna Escola sai da tabela. */
    const cabecalho = (e ? '' : '<th>Escola</th>') +
      '<th class="n">Ano</th><th class="n">Turma</th><th class="n">Estudantes</th>' +
      `<th class="n"><button type="button" id="t-ordena" class="ordenar" ` +
      `title="Ordenar por média">Média ${ordemMedia === 'desc' ? '↓' : ordemMedia === 'asc' ? '↑' : '↕'}</button></th>` +
      '<th class="n">Mediana</th><th class="n">% até 4,0</th><th>Farol</th><th>Homogeneidade</th>' +
      ABREV_DISC.map((a, i) => `<th class="n" title="${esc(DISC[i])}">${a}</th>`).join('');
    const linha = t => {
      const d = t.dispersao_alunos;
      return '<tr>' + (e ? '' : `<td>${esc(t.escola)}</td>`) +
        `<td class="n">${t.ano}º</td><td class="n">${esc(t.turma)}</td>` +
        `<td class="n">${inteiro(t.estudantes)}` +
        (t.com_media !== t.estudantes ? `<br><small>${inteiro(t.com_media)} com média</small>` : '') +
        `</td><td class="n"><strong>${fmt(t.geral ? t.geral.media : null)}</strong></td>` +
        `<td class="n">${fmt(d ? d.mediana : null)}</td>` +
        `<td class="n">${t.pct_alunos_ate4 == null ? 'sem nota' : fmt(t.pct_alunos_ate4, 0) + '%'}</td>` +
        `<td>${farol(t.farol)}</td>` +
        `<td>${d ? esc(classeTurma(t)) : 'sem nota'}</td>` +
        t.por_disciplina.map(x => `<td class="n disc">${fmt(x ? x.media : null)}</td>`).join('') +
        '</tr>';
    };
    document.getElementById('t-cont').textContent =
      `${inteiro(res.length)} de ${inteiro(AG.turmas.length)} turmas exibidas` +
      (e ? `, somente ${e}` : '') +
      (ordemMedia ? `, ordenadas por média (${ordemMedia === 'desc' ? 'maior para a menor' : 'menor para a maior'})` : '') + '.';
    document.getElementById('t-res').innerHTML =
      `<table class="turmas"><thead><tr>${cabecalho}</tr></thead><tbody>` +
      res.map(linha).join('') + '</tbody></table>';
    document.getElementById('t-ordena').addEventListener('click', () => {
      ordemMedia = ordemMedia === 'desc' ? 'asc' : 'desc';
      rodar();
    });
  };
  ['t-escola', 't-ano', 't-farol'].forEach(id =>
    document.getElementById(id).addEventListener('input', rodar));
  rodar();
}

/* ---------- 9. Estudantes (consulta) ---------- */
function estudantes() {
  const titulo = PUB ? 'Estudantes por código anônimo' : 'Consulta nominal de estudantes';
  const explicacao = PUB
    ? 'Cada linha traz código, escola, ano, turma, notas e média de um estudante. Não há nome nem iniciais.'
    : 'Base nominal completa, para uso interno da URE e das escolas.';
  const lgpd = PUB
    ? `<div class="nota"><p><strong>Por que não há nomes nesta página.</strong> Nome de estudante
       menor de idade, junto com escola, turma e notas, é dado pessoal protegido pela LGPD
       (Lei nº 13.709/2018) e pelo ECA Digital (Lei nº 15.211/2025). Esse tipo de informação não
       vai para página pública. Por isso cada estudante aparece só por código, sem nome e sem
       iniciais. A ligação entre código e estudante fica na base interna, com acesso autorizado.</p></div>`
    : `<div class="nota"><p><strong>Uso interno.</strong> Esta versão traz nomes de estudantes
       menores de idade, dado pessoal protegido pela LGPD (Lei nº 13.709/2018) e pelo ECA Digital
       (Lei nº 15.211/2025). Ela não deve ser publicada em página aberta. Para publicação, use a
       versão com código anônimo.</p></div>`;
  return bloco(titulo, explicacao,
    lgpd +
    abertura(PUB
      ? `Cada linha corresponde a um estudante identificado por código anônimo. As notas por
         disciplina e a média individual usam a escala de 0 a 10. Nenhum nome aparece nesta versão.`
      : `Cada linha corresponde a um estudante da base nominal interna. As notas por disciplina
         e a média individual usam a escala de 0 a 10.`) +
    comoCalculado([
      `<strong>Média de cada linha:</strong> média das notas das disciplinas que o estudante fez, ` +
      `em escala de 0 a 10. Disciplina sem nota (“S/N”) não entra na conta. Zero verdadeiro entra.`,
      PUB
        ? `<strong>Código anônimo:</strong> identificador gerado para esta versão pública, sem nome ` +
          `nem iniciais. A ligação entre código e estudante existe somente na base interna.`
        : `<strong>Base nominal:</strong> registros internos da URE, com a fonte de cada turma ` +
          `indicada na última coluna.`
    ], 'Conta da média de cada estudante') +
    `<div class="filtros">
      <label>${PUB ? 'Código' : 'Nome'}
        <input id="q" type="search" size="26" placeholder="${PUB ? 'EST-…' : 'Nome do estudante'}"></label>
      <label>Escola <select id="q-escola"><option value="">Todas as escolas</option>
        ${D.escolas.map(e => `<option>${esc(e)}</option>`).join('')}</select></label>
      <label>Ano <select id="q-ano"><option value="">6º ao 9º</option>
        ${ANOS.map(x => `<option value="${x}">${x}º ano</option>`).join('')}</select></label>
      <label>Faixa de média <select id="q-faixa"><option value="">Todas</option>
        <option value="baixo">Até 4,0</option>
        <option value="meio">Acima de 4,0 e abaixo de 5,1</option>
        <option value="alto">5,1 ou mais</option>
        <option value="sem">Sem nota</option></select></label>
    </div>
    <p class="contagem" id="q-cont"></p>
    <div class="rolagem" id="q-res"></div>
    ${implicacao(PUB
      ? 'usar os códigos para acompanhar os resultados sem expor nomes. O atendimento individual ' +
        'deve ser feito pela base interna, com acesso autorizado.'
      : 'usar a consulta nominal para acompanhar os estudantes com média de até 4,0 em cada escola.')}`);
}
function ligarEstudantes() {
  const norm = s => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toUpperCase();
  const fonte = PUB
    ? (D.anon || []).map(r => ({nome: r[0], escola: D.escolas[r[1]], ano: r[2], turma: r[3],
        notas: r[4], media: r[5], excluido: !!r[6], fonte: 'código anônimo'}))
    : (D.base || []);
  const rodar = () => {
    const q = norm(document.getElementById('q').value),
      e = document.getElementById('q-escola').value,
      ano = document.getElementById('q-ano').value,
      faixa = document.getElementById('q-faixa').value;
    const res = fonte.filter(r =>
      (!q || norm(r.nome).includes(q)) && (!e || r.escola === e) &&
      (!ano || r.ano == ano) && (!faixa ||
        (faixa === 'sem' ? r.media == null : r.media != null &&
          (faixa === 'baixo' ? r.media <= 4 : faixa === 'alto' ? r.media >= 5.1
            : r.media > 4 && r.media < 5.1))));
    document.getElementById('q-cont').textContent =
      `${inteiro(res.length)} estudantes encontrados (exibindo até 300)` +
      (e ? `, somente ${e}` : '') + '.';
    /* Com uma escola selecionada, a coluna Escola sai da tabela. */
    document.getElementById('q-res').innerHTML =
      '<table><thead><tr><th>' + (PUB ? 'Código' : 'Estudante') + '</th>' +
      (e ? '' : '<th>Escola</th>') +
      '<th class="n">Turma</th>' + DISC.map(d => `<th class="n">${esc(d)}</th>`).join('') +
      '<th class="n">Média</th><th>Fonte</th></tr></thead><tbody>' +
      res.slice(0, 300).map(r => `<tr><td>${esc(r.nome)}${r.dispensa ? ' <em>(dispensa LM)</em>' : ''}${r.excluido ? ' <em>(fora da média)</em>' : ''}</td>` +
        (e ? '' : `<td>${esc(r.escola)}</td>`) +
        `<td class="n">${esc(r.turma)}</td>` +
        r.notas.map(n => `<td class="n">${fmt(n, 1)}</td>`).join('') +
        `<td class="n"><strong>${fmt(r.media)}</strong></td>` +
        `<td><small>${esc(r.fonte)}</small></td></tr>`).join('') + '</tbody></table>';
  };
  ['q', 'q-escola', 'q-ano', 'q-faixa'].forEach(id =>
    document.getElementById(id).addEventListener('input', rodar));
  rodar();
}

/* ---------- 10. Cobertura e método ---------- */
function coberturaMetodo() {
  const a = D.auditoria;
  const fonteCurta = c => {
    if (c.status.includes('FALTANTE')) return ['Sem fonte', 'cob-faltante'];
    if (c.status.includes('PARCIAL')) return ['Parcial, Sala do Futuro', 'cob-faltante'];
    const f = (c.fontes || []).join(' ');
    if (f.includes('online') && f.includes('planilha')) return ['Sala do Futuro e planilha', 'cob-online'];
    if (f.includes('online')) return ['Sala do Futuro', 'cob-online'];
    if (f.includes('dashboard')) return ['Painel dos 9º anos', ''];
    return ['Planilha da escola', ''];
  };
  return bloco('Cobertura e método',
    'Fontes dos dados, cobertura das escolas e regras usadas nos cálculos.',
    abertura(`A base tem ${inteiro(a.total_registros)} estudantes das 36 escolas. A conferência na
      Sala do Futuro foi concluída em 30 escolas. Nas outras seis, entraram as planilhas
      fornecidas pela URE. O 8º ano da EE Maria de Lourdes Murad de Camargo aguarda o lançamento
      da data extra.`) +
    blocoSemNota() +
    `<h3>Fontes utilizadas</h3>
    <p>Base reunida em ${esc(a.gerado_em)} com ${inteiro(a.total_registros)} registros
    (${ANOS.map(x => `${x}º ano: ${inteiro(a.por_ano[x])}`).join(' · ')}).
    Quando havia mais de uma fonte para a mesma turma, foi usada primeiro a conferência na Sala
    do Futuro. Na falta dela, entrou a planilha fornecida pela URE. O painel público dos 9º anos
    foi a terceira opção.</p>
    ${tabela('<th>Fonte</th><th class="n">Registros</th>',
      Object.entries(a.por_fonte).sort((x, y) => y[1] - x[1])
        .map(([fonte, n]) => `<tr><td>${esc(fonte)}</td><td class="n">${inteiro(n)}</td></tr>`).join(''))}
    <h3>Cobertura por escola e ano</h3>
    <p>Cada célula indica a fonte usada naquele ano e a quantidade de turmas e estudantes.</p>
    ${tabela('<th>Escola</th>' + ANOS.map(x => `<th>${x}º ano</th>`).join(''),
      D.escolas.map(e => `<tr><td>${esc(e)}</td>` + ANOS.map(x => {
        const c = D.cobertura[e][x];
        const [rotulo, classe] = fonteCurta(c);
        return `<td class="${classe}">${rotulo}<br><small>${c.turmas} turmas · ${inteiro(c.estudantes)} estudantes</small></td>`;
      }).join('') + '</tr>').join(''))}
    <h3>Anos sem fonte</h3>
    <ul>${a.lacunas.map(l => `<li>${esc(l)}</li>`).join('')}</ul>
    <h3>Regras de cálculo</h3>
    <ul>
      <li>Disciplinas sempre nesta ordem: Língua Portuguesa, Matemática, Geografia, História,
      Inglês e Ciências.</li>
      <li>“S/N” e valores nulos ficam fora das médias. Zero verdadeiro entra na conta, exceto nas
      turmas da data extra da EE Maria de Lourdes Murad de Camargo e no zero de dispensa por
      licença médica. Dispensas sinalizadas: ${a.dispensas}. Registros fora da média:
      ${inteiro(a.excluidos_media)}. Sem nenhuma nota: ${inteiro(a.sem_nenhuma_nota)}.</li>
      <li><strong>Farol:</strong> verde com média de 5,1 ou mais, amarelo acima de 4,0 e abaixo
      de 5,1, vermelho até 4,0. O farol é rebaixado um nível quando 50% ou mais dos estudantes
      têm média individual de até 4,0.</li>
      <li>As médias de 2026 são calculadas das notas por estudante reunidas nesta base e
      servem para o planejamento da URE. A nota final oficial da Bonificação por Resultados será
      a da consolidação feita pela SEDUC, com o ensino médio nas escolas que têm EM.</li>
      <li>Etapas e turmas de cada escola: Transparência Educação (SEDUC), atualização de 10/2026.
      O peso estimado do EM sai da proporção de turmas e serve para montar cenários. O peso
      oficial depende dos participantes de cada etapa.</li>
      <li>Presença e IFA: painel de monitoramento das escolas regulares, presença consolidada até
      a semana 37.</li>
      <li>Foram aplicadas ${a.correcoes_rotulo.length} correções de rótulo de turma nas planilhas
      recebidas, como turmas de 8º ano rotuladas como 9º. A lista completa fica no registro
      interno da base.</li>
      <li>O ano de 2022 entra na série histórica quando o boletim correspondente for localizado.</li>
    </ul>
    <h3>Glossário</h3>
    ${tabela('<th>Termo</th><th>Significado</th>',
      `<tr><td><strong>Média</strong></td><td>Soma de todas as notas dividida pela quantidade de notas. Neste relatório, cada nota vai de 0 a 10.</td></tr>
       <tr><td><strong>Média individual</strong></td><td>Média das notas das disciplinas que o estudante fez. É a base do percentual de estudantes até 4,0.</td></tr>
       <tr><td><strong>Mediana</strong></td><td>O valor do meio: metade dos estudantes está acima dele e metade, abaixo.</td></tr>
       <tr><td><strong>Desvio-padrão</strong></td><td>O quanto as médias dos estudantes costumam se afastar da média da turma, em pontos.</td></tr>
       <tr><td><strong>CV (coeficiente de variação)</strong></td><td>Desvio-padrão dividido pela média. Esse valor classifica a turma como homogênea, intermediária ou heterogênea.</td></tr>
       <tr><td><strong>Farol</strong></td><td>Classificação adotada pela URE: verde a partir de 5,1, amarelo entre 4,0 e 5,1, vermelho até 4,0, com rebaixamento quando metade ou mais dos estudantes está até 4,0.</td></tr>
       <tr><td><strong>Resultado parcial</strong></td><td>Resultado só dos anos finais. Nas escolas com ensino médio, a nota final da unidade ainda recebe o resultado do Provão Paulista.</td></tr>
       <tr><td><strong>Meta Ouro / Diamante</strong></td><td>Valores oficiais de resultado para o ciclo, definidos a partir do resultado de 2025.</td></tr>
       <tr><td><strong>Δ (delta)</strong></td><td>Diferença entre dois valores: média de 2026 menos resultado de 2025.</td></tr>
       <tr><td><strong>Nota necessária do EM</strong></td><td>Nota que o ensino médio precisa obter no Provão Paulista para a escola alcançar a meta, considerando o resultado dos anos finais.</td></tr>
       <tr><td><strong>IFA e participação (TPS)</strong></td><td>Frequência e participação dos estudantes. Abaixo dos valores de referência, o índice de cumprimento é zerado.</td></tr>`)}
    ${implicacao('buscar as fontes que faltam e concluir o lançamento da data extra antes de ' +
      'fechar a versão consolidada dos resultados.')}`);
}

/* Capi, mascote da URE. Desenho próprio em SVG, sem arquivo externo.
   O acessório muda conforme a seção aberta. */
const CAPI_ACESSORIOS = {
  'Visão geral': '<path d="M8 34V18M20 34V10M32 34V24" stroke-width="6"/><path d="M4 38h34"/>',
  'Respostas': '<circle cx="20" cy="20" r="13"/><path d="M30 30l12 12"/>',
  'Escolas': '<path d="M6 38V16l16-9 16 9v22"/><path d="M16 38V26h12v12M2 38h40"/>',
  'Metas Ouro e Diamante': '<circle cx="22" cy="27" r="12"/><path d="M22 20l2.4 4.8 5.3.8-3.8 3.7.9 5.3-4.8-2.5-4.8 2.5.9-5.3-3.8-3.7 5.3-.8z" fill="#c19a3d" stroke="none"/><path d="M15 17L8 4M29 17l7-13"/>',
  'Frequência (IFA)': '<rect x="6" y="8" width="32" height="30" rx="2"/><path d="M6 16h32M14 4v8M30 4v8"/><path d="M14 27l6 6 11-12"/>',
  'Anos e componentes': '<path d="M22 10c-5-4-12-5-17-3v28c5-2 12-1 17 3 5-4 12-5 17-3V7c-5-2-12-1-17 3z"/><path d="M22 10v28"/>',
  'Homogeneidade': '<circle cx="13" cy="25" r="8"/><circle cx="31" cy="17" r="11"/><circle cx="34" cy="33" r="5"/>',
  'Turmas': '<rect x="5" y="7" width="15" height="13"/><rect x="24" y="7" width="15" height="13"/><rect x="5" y="24" width="15" height="13"/><rect x="24" y="24" width="15" height="13"/>',
  'Estudantes': '<rect x="4" y="9" width="37" height="26" rx="3"/><circle cx="16" cy="20" r="5"/><path d="M8 31c2-5 14-5 16 0M27 18h9M27 25h9"/>',
  'Cobertura e método': '<rect x="10" y="6" width="25" height="34" rx="2"/><path d="M17 6h11v7H17zM16 22l5 5 9-10"/>',
  'Rodapé': '<path d="M10 40V6"/><path d="M10 8h24l-5 7 5 7H10" fill="#123a5f"/>'
};
function capiSVG(secao) {
  const acessorio = CAPI_ACESSORIOS[secao] || CAPI_ACESSORIOS['Visão geral'];
  return `<svg viewBox="0 0 220 145" role="img" aria-label="Capi, mascote da URE, na seção ${esc(secao)}">
    <g class="capi-acessorio" transform="translate(4 4)" fill="none" stroke="#123a5f"
       stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${acessorio}</g>
    <g class="capi-corpo">
      <rect x="48" y="108" width="17" height="27" rx="7" fill="#7c5138"/>
      <rect x="112" y="108" width="17" height="27" rx="7" fill="#7c5138"/>
      <ellipse cx="92" cy="82" rx="64" ry="39" fill="#9a6b4f"/>
      <ellipse cx="88" cy="94" rx="43" ry="24" fill="#b08263"/>
      <path d="M126 52q8-17 34-18 27 0 39 20 11 19 0 36-12 18-40 19-27 0-36-19-8-18 3-38z" fill="#a57557"/>
      <ellipse cx="188" cy="83" rx="19" ry="17" fill="#bd8d6b"/>
      <ellipse class="capi-orelha" cx="139" cy="39" rx="10" ry="14" fill="#7c5138"/>
      <ellipse cx="140" cy="40" rx="5" ry="8" fill="#c49a78"/>
      <circle class="capi-olho" cx="163" cy="65" r="4.5" fill="#24313d"/>
      <circle cx="199" cy="79" r="3.2" fill="#5d3b28"/>
      <path d="M185 94q8 5 17 1" fill="none" stroke="#5d3b28" stroke-width="3" stroke-linecap="round"/>
      <path d="M128 91q13 12 31 13l-4 13q-20-2-34-15z" fill="#123a5f"/>
      <circle cx="143" cy="117" r="7" fill="#c19a3d"/>
      <path d="M143 112l1.6 3.2 3.5.5-2.5 2.5.6 3.5-3.2-1.7-3.2 1.7.6-3.5-2.5-2.5 3.5-.5z" fill="#0b2c4a"/>
    </g>
  </svg>`;
}
function atualizarCapi(secao) {
  const cabecalho = document.getElementById('capi-cabecalho');
  if (cabecalho) {
    cabecalho.innerHTML = capiSVG(secao);
    cabecalho.setAttribute('aria-label', 'Capi, mascote da URE, na seção ' + secao);
  }
  document.body.dataset.secao = secao;
}
const capiRodape = document.getElementById('capi-rodape');
if (capiRodape) capiRodape.innerHTML = capiSVG('Rodapé');
atualizarCapi('Visão geral');

/* ---------- navegação ---------- */
const SECOES = [
  ['Visão geral', visaoGeral],
  ['Respostas', respostas],
  ['Escolas', escolasSecao, ligarEscolas],
  ['Metas Ouro e Diamante', metas],
  ['Frequência (IFA)', frequencia],
  ['Anos e componentes', anosComponentes],
  ['Homogeneidade', homogeneidade],
  ['Turmas', turmasSecao, ligarTurmas],
  ['Estudantes', estudantes, ligarEstudantes],
  ['Cobertura e método', coberturaMetodo]
];
const nav = document.getElementById('abas'), app = document.getElementById('app');
const botoes = SECOES.map(([nome, fn, ligar]) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = nome;
  b.onclick = () => abrirSecao(nome, fn, ligar, b);
  nav.appendChild(b);
  return b;
});
function abrirSecao(nome, fn, ligar, botao) {
  botoes.forEach(x => { x.classList.remove('ativo'); x.removeAttribute('aria-current'); });
  botao.classList.add('ativo');
  botao.setAttribute('aria-current', 'page');
  app.innerHTML = fn();
  atualizarCapi(nome);
  if (ligar) ligar();
  window.scrollTo(0, 0);
  if (botao.scrollIntoView) botao.scrollIntoView({block: 'nearest', inline: 'center'});
}
const btnImprimir = document.createElement('button');
btnImprimir.type = 'button';
btnImprimir.className = 'imprimir';
btnImprimir.textContent = 'Imprimir seção';
btnImprimir.onclick = () => window.print();
nav.appendChild(btnImprimir);
botoes[0].click();

/* Botão de retorno ao topo, visível depois da rolagem. */
const btnTopo = document.createElement('button');
btnTopo.type = 'button';
btnTopo.className = 'voltar-topo';
btnTopo.textContent = '↑ Topo';
btnTopo.setAttribute('aria-label', 'Voltar ao topo da página');
btnTopo.hidden = true;
btnTopo.onclick = () => window.scrollTo({top: 0, behavior: 'smooth'});
document.body.appendChild(btnTopo);
window.addEventListener('scroll', () => { btnTopo.hidden = window.scrollY < 600; },
  {passive: true});

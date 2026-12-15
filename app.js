'use strict';
/* SARESP 2026 — Anos Finais · URE São José do Rio Preto
   Relatório de apresentação: respostas prontas a partir dos dados agregados.
   Sem entrada de dados de simulação. Ordem das disciplinas:
   Língua Portuguesa, Matemática, Geografia, História, Inglês, Ciências. */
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

/* ---------- dados derivados (somente leitura) ---------- */
const escolas = D.escolas.map(nome => {
  const g = AG.escolas[nome].geral, m = D.metas[nome] || {};
  const media = g.geral ? g.geral.media : null;
  return {
    nome, g, m, media,
    delta: media != null && m.resultado_2025_consolidado != null
      ? media - m.resultado_2025_consolidado : null,
    faltaOuro: media != null && m.meta_ouro != null ? m.meta_ouro - media : null,
    faltaDiamante: media != null && m.meta_diamante != null ? m.meta_diamante - media : null
  };
});
const ranking = [...escolas].sort((a, b) => (b.media ?? -1) - (a.media ?? -1));
const comDelta = escolas.filter(x => x.delta != null).sort((a, b) => b.delta - a.delta);
const farois = {verde: 0, amarelo: 0, vermelho: 0, 'sem nota': 0};
escolas.forEach(x => { farois[x.g.farol] = (farois[x.g.farol] || 0) + 1; });
const totalTurmas = ANOS.reduce((s, a) => s + (D.auditoria.turmas_por_ano[a] || 0), 0);
const mediaURE = AG.ure.geral.media, metaURE = D.metas.URE;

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
  if (s) celulas.push({media: s.media, ano, disciplina: d});
}));
celulas.sort((a, b) => a.media - b.media);

/* ---------- componentes de apresentação ---------- */
const kpi = (valor, rotulo, detalhe = '') =>
  `<div class="kpi"><div class="valor">${valor}</div><div class="rotulo">${rotulo}</div>` +
  (detalhe ? `<div class="detalhe">${detalhe}</div>` : '') + '</div>';

function barras(titulo, itens, leitura) {
  /* itens: [rótulo, valor, classe?]. Unidade: média de acertos, escala de 0 a 10. */
  return `<div class="grafico"><div class="titulo">${esc(titulo)}</div>
    <p class="legenda">Unidade: média de acertos por estudante, escala de 0 a 10 ·
    base: notas do SARESP 2026 dos estudantes da URE.</p>` +
    itens.map(([rotulo, valor, classe]) => `<div class="barra-linha">
      <span>${esc(rotulo)}</span>
      <span class="barra-trilho"><span class="barra ${classe || ''}"
        style="display:block;width:${valor == null ? 0 : Math.min(100, valor * 10)}%"></span></span>
      <span class="barra-valor">${fmt(valor)}</span></div>`).join('') +
    `<div class="escala"><span></span><span class="eixo"><span>0</span><span>5</span><span>10</span></span><span></span></div>` +
    (leitura ? `<p class="leitura-grafico"><strong>O que este gráfico mostra:</strong> ${leitura}</p>` : '') +
    '</div>';
}
const abertura = texto => `<div class="abertura"><p>${texto}</p></div>`;
const implicacao = texto =>
  `<div class="implicacao"><strong>Implicação para 2027:</strong> ${texto}</div>`;
/* Caixa padrão de transparência de método: como cada número foi obtido. */
const comoCalculado = itens =>
  `<div class="como-calculado"><h3>Como este número é calculado</h3><ul>` +
  itens.map(i => `<li>${i}</li>`).join('') + '</ul></div>';
function caixaFarol() {
  return `<div class="caixa-farol"><h3>Como ler o farol</h3>
  <p>Classificação de leitura da URE sobre a média de 2026 de cada escola ou turma:
  ${farol('verde')} <strong>5,1 ou mais</strong> (piso do IQ dos anos finais) ·
  ${farol('amarelo')} <strong>acima de 4,0 e abaixo de 5,1</strong> ·
  ${farol('vermelho')} <strong>4,0 ou menos</strong>.
  Quando 50% ou mais dos estudantes têm média individual de até 4,0, o farol desce um nível:
  a média da escola não mascara uma maioria em patamar crítico.</p></div>`;
}
/* Falta = meta − média atual. Positivo: ainda falta. Negativo: já está acima da meta. */
const falta = v => v == null ? '—' : v <= 0 ? `${fmt(v)} (já acima)` : `faltam ${fmt(v)}`;
/* Projeção inversa do EM: NF_unidade = peso_AF × NF_AF + peso_EM × NF_EM. */
function emNecessario(meta, af, pesoEM) {
  if (meta == null || af == null) return '<td class="n">—</td>';
  const v = (meta - (1 - pesoEM) * af) / pesoEM;
  if (v <= 0) return '<td class="n garantido">já garantido pelos anos finais</td>';
  if (v > 10) return `<td class="n inviavel">${fmt(v)} — inviável só pelo EM</td>`;
  return `<td class="n"><strong>${fmt(v)}</strong></td>`;
}
const bloco = (titulo, intro, corpo) =>
  `<section class="bloco"><h2>${esc(titulo)}</h2>` +
  (intro ? `<p class="intro">${intro}</p>` : '') + corpo + '</section>';
const tabela = (cabecalho, linhas) =>
  `<div class="rolagem"><table><thead><tr>${cabecalho}</tr></thead><tbody>${linhas}</tbody></table></div>`;

/* ---------- 1. Visão geral ---------- */
function visaoGeral() {
  const u = AG.ure;
  return bloco('Visão geral — a URE a 0,02 ponto do Ouro',
    'Retrato dos anos finais (6º ao 9º ano) das 36 escolas da URE no SARESP 2026, ' +
    'a partir das notas por estudante reunidas nesta base.',
    abertura(`<span class="manchete">A URE fecha o SARESP 2026 praticamente sobre a meta Ouro.</span><br>
      Média de ${fmt(mediaURE)} contra meta de ${fmt(metaURE.meta_ouro, 1)} — e a
      ${fmt(metaURE.meta_diamante - mediaURE)} ponto do Diamante. O desafio de 2027 não é a média
      geral: é a desigualdade entre escolas e os ${fmt(AG.ure.pct_alunos_ate4, 1)}% de estudantes
      ainda em média de até 4,0.`) +
    `<div class="conclusoes">
      <h3>Conclusões</h3>
      <ol>
        <li><strong>Ouro ao alcance, Diamante como horizonte.</strong> Faltam
        ${fmt(metaURE.meta_ouro - mediaURE)} ponto para o Ouro e
        ${fmt(metaURE.meta_diamante - mediaURE)} ponto para o Diamante.</li>
        <li><strong>Matemática e Geografia limitam a média.</strong> São os componentes mais
        fracos da URE (${fmt(AG.ure.por_disciplina[1].media)} e
        ${fmt(AG.ure.por_disciplina[2].media)}), com Matemática no 9º ano em
        ${fmt(celulas[0].media)}.</li>
        <li><strong>A rede é desigual.</strong> ${farois.verde} escolas no farol verde,
        ${farois.amarelo} no amarelo e ${farois.vermelho} no vermelho;
        ${fmt(AG.ure.pct_alunos_ate4, 1)}% dos estudantes estão em média de até 4,0.</li>
        <li><strong>Há turmas que pedem ação distinta.</strong>
        ${gruposTurmas['homogênea baixa'].length} turmas homogêneas baixas precisam de intervenção
        para a turma inteira; ${gruposTurmas['heterogênea'].length} heterogêneas, de grupos focais.</li>
      </ol>
    </div>
    <div class="recomendacoes">
      <h3>Recomendações para 2027</h3>
      <ol>
        <li><strong>Plano de Matemática e Geografia</strong> nos anos finais, com prioridade para
        Matemática no 9º ano e Geografia no 8º ano.</li>
        <li><strong>Acompanhamento intensivo das ${farois.vermelho} escolas do farol vermelho</strong>,
        com metas intermediárias por bimestre e devolutiva à URE.</li>
        <li><strong>Intervenção nas ${gruposTurmas['homogênea baixa'].length} turmas homogêneas
        baixas</strong> (ensino para a turma inteira) e <strong>grupos focais nas
        ${gruposTurmas['heterogênea'].length} heterogêneas</strong>.</li>
        <li><strong>Fechar o gap do ensino médio no Provão Paulista</strong>: no cenário de peso
        de 40%, o EM precisa de ${fmt((metaURE.meta_ouro - 0.6 * mediaURE) / 0.4)} para o Ouro e
        ${fmt((metaURE.meta_diamante - 0.6 * mediaURE) / 0.4)} para o Diamante.</li>
      </ol>
    </div>
    <div class="kpis">
      ${kpi(fmt(mediaURE), 'Média geral da URE', 'escala de 0 a 10')}
      ${kpi(inteiro(D.auditoria.total_registros), 'Estudantes na base',
        `${inteiro(u.com_media)} com média calculada`)}
      ${kpi('36', 'Escolas', `${inteiro(totalTurmas)} turmas de 6º a 9º ano`)}
      ${kpi(fmt(u.pct_alunos_ate4, 1) + '%', 'Estudantes com média até 4,0',
        'grupo prioritário para 2027')}
      ${kpi(`${farois.verde} · ${farois.amarelo} · ${farois.vermelho}`,
        'Escolas por farol', 'verde · amarelo · vermelho')}
      ${kpi(fmt(metaURE.meta_ouro, 1) + ' / ' + fmt(metaURE.meta_diamante, 1),
        'Metas da URE', 'Ouro / Diamante')}
    </div>
    ${comoCalculado([
      `<strong>Média da URE (${fmt(mediaURE)}):</strong> média das ${inteiro(AG.ure.geral.n)} notas ` +
      `dos estudantes dos 6º aos 9º anos nas seis disciplinas, entre os ` +
      `${inteiro(AG.ure.com_media)} estudantes com média calculada (de ` +
      `${inteiro(D.auditoria.total_registros)} registros na base). Cada nota é o desempenho do ` +
      `estudante na disciplina, em escala de 0 a 10.`,
      `<strong>Estudantes com média até 4,0 (${fmt(AG.ure.pct_alunos_ate4, 1)}%):</strong> ` +
      `primeiro calcula-se a média individual de cada estudante (média das disciplinas que ele fez); ` +
      `depois conta-se quantos ficaram em 4,0 ou menos e divide-se pelo total de estudantes com média.`,
      `<strong>Escolas por farol:</strong> cada uma das 36 escolas é classificada pela sua média ` +
      `de 2026, com o critério da caixa “Como ler o farol”, logo abaixo.`,
      `<strong>Metas Ouro (${fmt(metaURE.meta_ouro, 1)}) e Diamante (${fmt(metaURE.meta_diamante, 1)}):</strong> ` +
      `metas oficiais da URE para o ciclo, definidas a partir do resultado consolidado de 2025 ` +
      `(${fmt(metaURE.resultado_2025_consolidado, 1)}).`
    ])}
    ${caixaFarol()}
    <h3>Projeção da URE: de onde saímos, onde estamos, para onde vamos, quanto falta</h3>
    ${tabela('<th>Resultado 2025 (base oficial)</th><th class="n">Média 2026 calculada (onde estamos)</th>' +
             '<th class="n">Meta Ouro</th><th class="n">Falta para o Ouro</th>' +
             '<th class="n">Meta Diamante</th><th class="n">Falta para o Diamante</th>',
      `<tr><td class="n">${fmt(metaURE.resultado_2025_consolidado, 1)}</td>
        <td class="n"><strong>${fmt(mediaURE)}</strong></td>
        <td class="n">${fmt(metaURE.meta_ouro, 1)}</td>
        <td class="n">${falta(metaURE.meta_ouro - mediaURE)} ponto</td>
        <td class="n">${fmt(metaURE.meta_diamante, 1)}</td>
        <td class="n">${falta(metaURE.meta_diamante - mediaURE)} ponto</td></tr>`)}
    <p>“Falta” é a diferença, em pontos de média, entre a meta e a média de 2026 calculada
    nesta base: valor positivo é o que ainda precisa ser ganho; valor negativo significa que
    o patamar já foi superado.</p>
    <div class="grade2">
      <div>${barras('Média da URE por ano (6º ao 9º)', ANOS.map(a =>
        [`${a}º ano · ${inteiro(AG.ure_ano[a].estudantes)} estudantes`,
         AG.ure_ano[a].geral ? AG.ure_ano[a].geral.media : null]),
        'os quatro anos estão em patamar próximo (entre ' +
        fmt(Math.min(...ANOS.map(a => AG.ure_ano[a].geral.media))) + ' e ' +
        fmt(Math.max(...ANOS.map(a => AG.ure_ano[a].geral.media))) +
        '); não há um ano isolado puxando a média da URE para baixo.')}</div>
      <div>${barras('Média da URE por disciplina (6º ao 9º ano)', DISC.map((d, i) =>
        [d, AG.ure.por_disciplina[i] ? AG.ure.por_disciplina[i].media : null,
         i < 2 ? 'forte' : '']),
        'Matemática (' + fmt(AG.ure.por_disciplina[1].media) + ') e Geografia (' +
        fmt(AG.ure.por_disciplina[2].media) + '), em azul escuro, são os componentes de menor ' +
        'média; Língua Portuguesa (' + fmt(AG.ure.por_disciplina[0].media) + ') é o maior.')}</div>
    </div>
    <h3>Série histórica disponível (médias da URE, sistema anterior)</h3>
    ${tabela('<th>Ano</th><th class="n">2022</th><th class="n">2023</th><th class="n">2024</th>' +
             '<th class="n">2025</th><th class="n">2026</th>',
      ['8', '9'].map(k => `<tr><td>${k}º ano</td>` +
        D.historico[k].map(v => `<td class="n">${v == null ? 'pendente' : fmt(v)}</td>`).join('') +
        '</tr>').join(''))}
    <p><small>Série dos 8º e 9º anos do levantamento anterior da URE; 2022 aguarda o boletim-fonte.
    A média geral de 2026 deste relatório cobre do 6º ao 9º ano.</small></p>
    ${implicacao('sustentar a trajetória de avanço dos anos finais e converter a proximidade do ' +
      'Ouro em resultado consolidado, com o Diamante como meta de gestão de 2027.')}`);
}

/* ---------- 2. Respostas ---------- */
function respostas() {
  const altas = comDelta.slice(0, 3), quedas = comDelta.slice(-3).reverse();
  const listaDelta = arr => arr.map(x =>
    `<strong>${esc(x.nome)}</strong> (${sinal(x.delta)}, média ${fmt(x.media)})`).join('; ');
  const icOuro = 0.5 * Math.pow(Math.max(0,
    (mediaURE - metaURE.resultado_2025_consolidado) /
    (metaURE.meta_ouro - metaURE.resultado_2025_consolidado)), 3);
  return bloco('Respostas para a decisão',
    'As quatro perguntas do planejamento de 2027, respondidas diretamente a partir dos resultados.',
    abertura(`turmas majoritariamente intermediárias em dispersão,
      Matemática e Geografia como componentes críticos, avanços e recuos concentrados em poucas
      escolas e a URE a ${fmt(metaURE.meta_ouro - mediaURE)} ponto do Ouro e a
      ${fmt(metaURE.meta_diamante - mediaURE)} ponto do Diamante.`) +
    comoCalculado([
      `<strong>Homogeneidade:</strong> para cada turma, mede-se o quanto as médias individuais dos ` +
      `estudantes estão espalhadas em torno da média da turma (coeficiente de variação). Turmas com ` +
      `espalhamento pequeno são homogêneas; com espalhamento grande, heterogêneas.`,
      `<strong>Componentes mais fracos:</strong> média de todas as notas da disciplina na URE, ` +
      `do 6º ao 9º ano; a célula mais crítica é a menor média entre as combinações de disciplina e ano.`,
      `<strong>Δ (avanço ou recuo):</strong> média calculada de 2026 menos o resultado consolidado ` +
      `oficial de 2025. Δ positivo é avanço; Δ negativo, recuo.`,
      `<strong>Falta para a meta:</strong> meta menos média atual. Para o Ouro: ` +
      `${fmt(metaURE.meta_ouro, 1)} − ${fmt(mediaURE)} = ${fmt(metaURE.meta_ouro - mediaURE)} ponto.`
    ]) +
    caixaFarol() +
    `<div class="resposta">
      <p class="pergunta">1 · As turmas foram homogêneas?</p>
      <p class="conclusao">Na maioria, não completamente: de ${inteiro(turmasComMedia.length)} turmas
      com média, ${gruposTurmas['homogênea'].length} são homogêneas,
      ${gruposTurmas['intermediária'].length} intermediárias,
      ${gruposTurmas['homogênea baixa'].length} homogêneas em patamar baixo e
      ${gruposTurmas['heterogênea'].length} heterogêneas.</p>
      <p>As ${gruposTurmas['homogênea baixa'].length} turmas homogêneas baixas pedem ação de ensino
      para a turma inteira (retomada de conteúdo e metodologia). As
      ${gruposTurmas['heterogênea'].length} heterogêneas pedem trabalho com grupos focais, porque
      reúnem, na mesma sala, estudantes abaixo de 4,0 e acima de 5,1. O detalhamento está na
      seção “Homogeneidade”.</p>
    </div>
    <div class="resposta">
      <p class="pergunta">2 · Em quais componentes estamos mais fracos?</p>
      <p class="conclusao">Matemática (${fmt(AG.ure.por_disciplina[1].media)}) e Geografia
      (${fmt(AG.ure.por_disciplina[2].media)}) são os componentes de menor média da URE.</p>
      <p>As células mais críticas são ${celulas.slice(0, 5).map(c =>
        `<strong>${esc(c.disciplina)} no ${c.ano}º ano (${fmt(c.media)})</strong>`).join(', ')}.
      É nesses componentes — e nessas células — que a ação de 2027 tem maior retorno.
      Detalhamento na seção “Anos e componentes”.</p>
    </div>
    <div class="resposta">
      <p class="pergunta">3 · Quais escolas progrediram e quais não progrediram?</p>
      <p class="conclusao">Maiores avanços: ${listaDelta(altas)}.</p>
      <p>Maiores recuos: ${listaDelta(quedas)}. O Δ compara a média de 2026 com o resultado
      consolidado de 2025 que fundamenta as metas. Ranking completo na seção “Escolas”.</p>
    </div>
    <div class="resposta">
      <p class="pergunta">4 · Qual é a projeção para Ouro e Diamante?</p>
      <p class="conclusao">A URE está a ${fmt(metaURE.meta_ouro - mediaURE)} ponto da meta Ouro e a
      ${fmt(metaURE.meta_diamante - mediaURE)} ponto da meta Diamante.</p>
      <p>Com média calculada de ${fmt(mediaURE)}, resultado de 2025 de
      ${fmt(metaURE.resultado_2025_consolidado, 1)} e metas Ouro ${fmt(metaURE.meta_ouro, 1)} e
      Diamante ${fmt(metaURE.meta_diamante, 1)}, o índice de cumprimento estimado para o Ouro
      fica em torno de ${fmt(Math.min(icOuro, 0.5), 3)} de 0,500 nesta aproximação. As travas
      registradas para a URE são IFA de ${fmt(metaURE.ifa, 1)}% e participação de
      ${fmt(metaURE.tps, 0)}%: abaixo desses patamares, o índice é zerado. A tabela por escola e
      os cenários do Provão Paulista estão na seção “Metas Ouro e Diamante”.</p>
    </div>
    ${implicacao('priorizar Matemática e Geografia, acompanhar de perto as escolas em recuo e ' +
      'tratar o gap do ensino médio como parte da meta da unidade, não como etapa separada.')}`);
}

/* ---------- 3. Escolas ---------- */
function linhaEscola(x, posicao) {
  return `<tr><td class="n">${posicao}</td><td>${esc(x.nome)}</td>
    <td class="n">${inteiro(x.g.estudantes)}</td>
    <td class="n">${fmt(x.m.resultado_2025_consolidado, 1)}</td>
    <td class="n"><strong>${fmt(x.media)}</strong></td>
    <td class="n ${x.delta == null ? '' : x.delta >= 0 ? 'pos' : 'neg'}">${sinal(x.delta)}</td>
    <td class="n">${fmt(x.m.meta_ouro, 1)}</td><td class="n">${fmt(x.m.meta_diamante, 1)}</td>
    <td class="n">${x.faltaOuro == null ? 'sem meta' : falta(x.faltaOuro)}</td>
    <td class="n">${fmt(x.g.pct_alunos_ate4, 0)}%</td><td>${farol(x.g.farol)}</td></tr>`;
}
const cabEscolas = '<th class="n">Pos.</th><th>Escola</th><th class="n">Estudantes</th>' +
  '<th class="n">Resultado 2025 (base oficial)</th><th class="n">Média 2026 calculada</th>' +
  '<th class="n">Δ 2025→2026</th><th class="n">Meta Ouro</th><th class="n">Meta Diamante</th>' +
  '<th class="n">Falta para o Ouro</th><th class="n">% até 4,0</th><th>Farol</th>';

function detalheEscola(nome) {
  const x = escolas.find(e => e.nome === nome);
  const anos = AG.escolas[nome].anos;
  return `<h3>${esc(nome)} ${farol(x.g.farol)}</h3>
  <p>Média geral 2026: <strong>${fmt(x.media)}</strong> · resultado 2025:
  ${fmt(x.m.resultado_2025_consolidado, 1)} · Δ ${sinal(x.delta)} · metas Ouro
  ${fmt(x.m.meta_ouro, 1)} e Diamante ${fmt(x.m.meta_diamante, 1)} ·
  ${fmt(x.g.pct_alunos_ate4, 1)}% dos estudantes com média até 4,0.</p>
  ${tabela('<th>Ano</th><th class="n">Estudantes</th><th class="n">Média</th>' +
           DISC.map(d => `<th class="n">${esc(d)}</th>`).join('') + '<th>Farol</th>',
    ANOS.map(a => {
      const y = anos[a];
      if (!y || !y.geral) return `<tr><td>${a}º ano</td><td class="n" colspan="9">sem dados nesta base</td></tr>`;
      return `<tr><td>${a}º ano</td><td class="n">${inteiro(y.estudantes)}</td>
        <td class="n"><strong>${fmt(y.geral.media)}</strong></td>` +
        DISC.map((d, i) => `<td class="n">${fmt(y.por_disciplina[i] ? y.por_disciplina[i].media : null)}</td>`).join('') +
        `<td>${farol(y.farol)}</td></tr>`;
    }).join(''))}`;
}
function escolasSecao() {
  return bloco('Escolas',
    'Ranking das 36 escolas pela média de 2026. O Δ compara 2026 com o resultado consolidado ' +
    'de 2025 que fundamenta as metas. José Antônio da Silva Artista, escola nova, ainda não tem ' +
    'meta; na EE Maria de Lourdes Murad de Camargo, o 8º ano fez a prova em data extra e entra ' +
    'no fechamento oficial.',
    abertura(`${farois.verde} escolas estão no farol
      verde, ${farois.amarelo} no amarelo e ${farois.vermelho} no vermelho; a maior média é a de
      ${esc(ranking[0].nome)} (${fmt(ranking[0].media)}) e a menor, a de
      ${esc(ranking[ranking.length - 1].nome)} (${fmt(ranking[ranking.length - 1].media)}).`) +
    caixaFarol() +
    comoCalculado([
      `<strong>Média 2026 da escola:</strong> média de todas as notas dos estudantes da escola ` +
      `(6º ao 9º ano, seis disciplinas), em escala de 0 a 10. O ranking ordena as escolas da ` +
      `maior para a menor média.`,
      `<strong>Δ 2025→2026:</strong> média de 2026 menos o resultado consolidado oficial de 2025 ` +
      `da escola. Exemplo: Δ de +0,50 significa média meio ponto acima do resultado de 2025.`,
      `<strong>Falta para o Ouro:</strong> meta Ouro da escola menos a média de 2026. Valor ` +
      `negativo ou “já acima” significa que a escola já está no patamar da meta.`,
      `<strong>% até 4,0:</strong> percentual dos estudantes da escola, entre os que têm média ` +
      `calculada, cuja média individual ficou em 4,0 ou menos.`
    ]) +
    tabela(cabEscolas, ranking.map((x, i) => linhaEscola(x, i + 1)).join('')) +
    `<div class="grade2">
      <div><h3>Maiores avanços</h3>${tabela(cabEscolas,
        comDelta.slice(0, 8).map((x, i) => linhaEscola(x, i + 1)).join(''))}</div>
      <div><h3>Maiores recuos</h3>${tabela(cabEscolas,
        comDelta.slice(-8).reverse().map((x, i) => linhaEscola(x, i + 1)).join(''))}</div>
    </div>
    <h3>Detalhe por escola</h3>
    <div class="filtros"><label>Escola
      <select id="detalhe-escola">${ranking.map(x =>
        `<option>${esc(x.nome)}</option>`).join('')}</select></label></div>
    <div id="detalhe-conteudo"></div>
    ${implicacao('as escolas do farol vermelho e as de maior recuo entram em acompanhamento ' +
      'intensivo; as de maior avanço viram referência de prática para a rede.')}`);
}
function ligarEscolas() {
  const sel = document.getElementById('detalhe-escola');
  const mostrar = () => {
    document.getElementById('detalhe-conteudo').innerHTML = detalheEscola(sel.value);
  };
  sel.addEventListener('change', mostrar);
  mostrar();
}

/* ---------- 4. Anos e componentes ---------- */
function anosComponentes() {
  const classeCelula = v => v == null ? '' : v < 4.3 ? 'c-baixa' : v < 4.7 ? 'c-media-baixa'
    : v < 5.1 ? 'c-media' : 'c-alta';
  return bloco('Anos e componentes',
    'Média da URE por ano e por disciplina. A leitura é direta: quanto menor a média da célula, ' +
    'maior a prioridade de ação em 2027.',
    abertura(`Matemática
      (${fmt(AG.ure.por_disciplina[1].media)}) e Geografia
      (${fmt(AG.ure.por_disciplina[2].media)}) são os componentes mais fracos da URE, e a célula
      mais crítica é Matemática no 9º ano (${fmt(celulas[0].media)}). Todas as médias são médias
      de acertos por estudante, escala de 0 a 10.`) +
    comoCalculado([
      `<strong>Cada célula da matriz:</strong> média de todas as notas daquela disciplina ` +
      `naquele ano, somando os estudantes das 36 escolas. Exemplo: Matemática no 9º ano ` +
      `(${fmt(celulas[0].media)}) é a média das notas de Matemática de todos os estudantes ` +
      `de 9º ano da URE.`,
      `<strong>% até 4,0 ao lado de cada célula:</strong> percentual de notas daquela disciplina ` +
      `e ano que ficaram em 4,0 ou menos.`,
      `<strong>Coluna “URE 6º–9º”:</strong> média da disciplina juntando os quatro anos. ` +
      `<strong>Linha “Média do ano”:</strong> média de todas as notas daquele ano, nas seis disciplinas.`,
      `<strong>Cores das células:</strong> apenas um destaque visual por faixa de média — ` +
      `vermelho abaixo de 4,3, amarelo de 4,3 a 4,7, azul de 4,7 a 5,1 e verde a partir de 5,1.`
    ]) +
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
    `<div class="grade2">
      <div>${barras('Média da URE por disciplina (6º ao 9º ano)', DISC.map((d, i) =>
        [d, AG.ure.por_disciplina[i].media, i < 2 ? 'forte' : '']),
        'a distância entre o componente mais forte (Língua Portuguesa, ' +
        fmt(AG.ure.por_disciplina[0].media) + ') e o mais fraco (Matemática, ' +
        fmt(AG.ure.por_disciplina[1].media) + ') é de ' +
        fmt(AG.ure.por_disciplina[0].media - AG.ure.por_disciplina[1].media) +
        ' ponto — é essa diferença que a ação de 2027 precisa fechar.')}</div>
      <div><h3>Células mais críticas (disciplina × ano)</h3>
        <ol>${celulas.slice(0, 8).map(c =>
          `<li><strong>${esc(c.disciplina)} — ${c.ano}º ano:</strong> média ${fmt(c.media)}</li>`).join('')}</ol>
        <p>Matemática é o componente mais fraco da URE e atinge o ponto mais baixo no 9º ano
        (${fmt(celulas[0].media)}). Geografia aparece em seguida, com o 8º ano em
        ${fmt(AG.ure_ano[8].por_disciplina[2].media)}.</p></div>
    </div>
    <p class="nota-metodo">Nota de método: o retrato por componente é o de 2026; a comparação
    ano a ano por disciplina será incorporada com os anexos oficiais por disciplina-série.</p>
    ${implicacao('o plano de 2027 concentra formação e material em Matemática e Geografia, ' +
      'começando pelas células mais críticas da matriz.')}`);
}

/* ---------- 5. Homogeneidade ---------- */
function linhaTurma(t) {
  const d = t.dispersao_alunos;
  return `<tr><td>${esc(t.escola)}</td><td class="n">${esc(t.turma)}</td>
    <td class="n">${inteiro(t.com_media)}</td><td class="n"><strong>${fmt(t.geral.media)}</strong></td>
    <td class="n">${fmt(d.mediana)}</td><td class="n">${fmt(d.dp)}</td><td class="n">${fmt(d.cv)}</td>
    <td class="n">${fmt(d.q1, 1)}–${fmt(d.q3, 1)}</td>
    <td class="n">${fmt(t.pct_alunos_ate4, 0)}%</td><td>${farol(t.farol)}</td></tr>`;
}
const cabTurmas = '<th>Escola</th><th class="n">Turma</th><th class="n">Estudantes</th>' +
  '<th class="n">Média</th><th class="n">Mediana</th><th class="n">Desvio-padrão</th>' +
  '<th class="n">CV</th><th class="n">Q1–Q3</th><th class="n">% até 4,0</th><th>Farol</th>';

function homogeneidade() {
  const total = turmasComMedia.length;
  const pct = n => fmt(100 * n / total, 1) + '%';
  const baixas = [...gruposTurmas['homogênea baixa']].sort((a, b) => a.geral.media - b.geral.media);
  const heterogeneas = [...gruposTurmas['heterogênea']]
    .sort((a, b) => b.dispersao_alunos.cv - a.dispersao_alunos.cv);
  return bloco('Homogeneidade das turmas',
    'Duas turmas podem ter a mesma média e situações muito diferentes: numa, todos os estudantes ' +
    'estão perto da média; na outra, metade está muito abaixo e metade muito acima. Esta seção ' +
    'mede esse espalhamento turma a turma — porque cada situação pede uma ação distinta.',
    abertura(`de ${inteiro(turmasComMedia.length)} turmas
      com média, ${gruposTurmas['homogênea'].length} são homogêneas,
      ${gruposTurmas['intermediária'].length} intermediárias,
      ${gruposTurmas['homogênea baixa'].length} homogêneas em patamar baixo (ação para a turma
      inteira) e ${gruposTurmas['heterogênea'].length} heterogêneas (grupos focais).`) +
    `<div class="kpis">
      ${kpi(gruposTurmas['homogênea'].length, 'Homogêneas', pct(gruposTurmas['homogênea'].length) + ' das turmas')}
      ${kpi(gruposTurmas['homogênea baixa'].length, 'Homogêneas baixas', pct(gruposTurmas['homogênea baixa'].length) + ' das turmas')}
      ${kpi(gruposTurmas['intermediária'].length, 'Intermediárias', pct(gruposTurmas['intermediária'].length) + ' das turmas')}
      ${kpi(gruposTurmas['heterogênea'].length, 'Heterogêneas', pct(gruposTurmas['heterogênea'].length) + ' das turmas')}
    </div>
    ${comoCalculado([
      `<strong>Passo 1 — média de cada estudante:</strong> média das notas das disciplinas que ele fez.`,
      `<strong>Passo 2 — espalhamento da turma:</strong> o desvio-padrão mede, em pontos, o quanto ` +
      `as médias dos estudantes costumam se afastar da média da turma. Desvio-padrão pequeno = ` +
      `estudantes parecidos entre si; desvio-padrão grande = patamares muito diferentes na mesma sala.`,
      `<strong>Passo 3 — coeficiente de variação (CV):</strong> desvio-padrão dividido pela média ` +
      `da turma. Ele permite comparar turmas com médias diferentes: CV até 0,35 é turma homogênea; ` +
      `de 0,55 para cima, heterogênea; entre os dois, intermediária. Homogênea com média até 4,0 ` +
      `é “homogênea baixa”: a turma inteira está em patamar baixo.`,
      `<strong>Mediana e Q1–Q3 nas tabelas:</strong> a mediana é a média do estudante do meio da ` +
      `turma (metade está acima, metade abaixo); Q1–Q3 é o intervalo onde está a metade central ` +
      `dos estudantes. Entram na análise as ${inteiro(turmasComMedia.length)} turmas com pelo ` +
      `menos 10 estudantes com média calculada.`
    ])}
    ${tabela('<th>Grupo</th><th class="n">Turmas</th><th>Leitura</th><th>Ação indicada para 2027</th>',
      `<tr><td><strong>Homogênea</strong> (CV até 0,35)</td><td class="n">${gruposTurmas['homogênea'].length}</td>
        <td>Estudantes em patamar semelhante, acima do nível crítico.</td>
        <td>Progressão regular do currículo, com monitoramento.</td></tr>
       <tr><td><strong>Homogênea baixa</strong> (CV até 0,35 e média até 4,0)</td>
        <td class="n">${gruposTurmas['homogênea baixa'].length}</td>
        <td>A turma inteira está em patamar baixo; não é problema de poucos estudantes.</td>
        <td>Ação de ensino ampla: retomada de conteúdo, metodologia e acompanhamento da turma.</td></tr>
       <tr><td><strong>Intermediária</strong> (CV entre 0,35 e 0,55)</td>
        <td class="n">${gruposTurmas['intermediária'].length}</td>
        <td>Dispersão moderada, típica da rede.</td>
        <td>Diferenciação dentro da aula e atenção ao grupo até 4,0.</td></tr>
       <tr><td><strong>Heterogênea</strong> (CV de 0,55 ou mais)</td>
        <td class="n">${gruposTurmas['heterogênea'].length}</td>
        <td>Patamares muito diferentes na mesma sala.</td>
        <td>Grupos focais: intervenção específica para quem está até 4,0, sem travar quem já avançou.</td></tr>`)}
    ${caixaFarol()}
    <h3>Turmas homogêneas baixas — ação ampla de ensino (${baixas.length})</h3>
    ${tabela(cabTurmas, baixas.map(linhaTurma).join(''))}
    <h3>Turmas heterogêneas — grupos focais (${heterogeneas.length})</h3>
    ${tabela(cabTurmas, heterogeneas.map(linhaTurma).join(''))}
    ${implicacao('diferenciar a intervenção por tipo de turma — ensino amplo onde a turma inteira ' +
      'está baixa, grupos focais onde os patamares se misturam — em vez de uma ação única para a rede.')}`);
}

/* ---------- 6. Metas Ouro e Diamante ---------- */
function metas() {
  const comMeta = escolas.filter(x => x.m.meta_ouro != null && x.media != null);
  const noOuro = comMeta.filter(x => x.media >= x.m.meta_ouro).length;
  const noDiamante = comMeta.filter(x => x.media >= x.m.meta_diamante).length;
  const ordenadas = [...escolas].sort((a, b) => (a.faltaOuro ?? 99) - (b.faltaOuro ?? 99));
  const pesos = [0.3, 0.4, 0.5];
  return bloco('Metas Ouro e Diamante',
    'Projeção sempre no mesmo formato: de onde saímos (resultado 2025, base oficial), onde ' +
    'estamos (média de 2026 calculada nesta base), para onde vamos (metas Ouro e Diamante) e ' +
    'quanto falta (meta menos média atual, em pontos de média; valor negativo significa que ' +
    'o patamar já foi superado).',
    abertura(`a URE saiu de
      ${fmt(metaURE.resultado_2025_consolidado, 1)} em 2025, está em ${fmt(mediaURE)} na média
      calculada de 2026 e precisa de mais ${fmt(metaURE.meta_ouro - mediaURE)} ponto para o Ouro
      (${fmt(metaURE.meta_ouro, 1)}) e de mais ${fmt(metaURE.meta_diamante - mediaURE)} ponto para
      o Diamante (${fmt(metaURE.meta_diamante, 1)}); ${noOuro} das ${comMeta.length} escolas com
      meta já estão no patamar Ouro e ${noDiamante} no Diamante.`) +
    comoCalculado([
      `<strong>Onde estamos:</strong> média de 2026 calculada das notas dos estudantes dos anos ` +
      `finais, como explicado na Visão geral. <strong>De onde saímos:</strong> resultado ` +
      `consolidado oficial de 2025. <strong>Para onde vamos:</strong> metas oficiais Ouro e Diamante.`,
      `<strong>Falta para a meta = meta − média atual.</strong> Na URE, para o Ouro: ` +
      `${fmt(metaURE.meta_ouro, 1)} − ${fmt(mediaURE)} = ${fmt(metaURE.meta_ouro - mediaURE)} ponto. ` +
      `Para o Diamante: ${fmt(metaURE.meta_diamante, 1)} − ${fmt(mediaURE)} = ` +
      `${fmt(metaURE.meta_diamante - mediaURE)} ponto. Valor negativo significa patamar já superado.`,
      `<strong>Escolas no patamar:</strong> contagem das escolas cuja média de 2026 já é igual ou ` +
      `maior que a própria meta, entre as ${comMeta.length} escolas com meta definida.`
    ]) +
    `<h3>URE: de onde → onde estamos → para onde → quanto falta</h3>
    ${tabela('<th>Resultado 2025 (base oficial)</th><th class="n">Média 2026 calculada (onde estamos)</th>' +
             '<th class="n">Meta Ouro</th><th class="n">Falta para o Ouro</th>' +
             '<th class="n">Meta Diamante</th><th class="n">Falta para o Diamante</th>',
      `<tr><td class="n">${fmt(metaURE.resultado_2025_consolidado, 1)}</td>
        <td class="n"><strong>${fmt(mediaURE)}</strong></td>
        <td class="n">${fmt(metaURE.meta_ouro, 1)}</td>
        <td class="n">${falta(metaURE.meta_ouro - mediaURE)} ponto</td>
        <td class="n">${fmt(metaURE.meta_diamante, 1)}</td>
        <td class="n">${falta(metaURE.meta_diamante - mediaURE)} ponto</td></tr>`)}
    <div class="kpis">
      ${kpi(fmt(mediaURE), 'Média calculada da URE', '2026, 6º ao 9º ano, escala 0 a 10')}
      ${kpi(falta(metaURE.meta_ouro - mediaURE), 'Para a meta Ouro', 'em pontos de média')}
      ${kpi(falta(metaURE.meta_diamante - mediaURE), 'Para a meta Diamante', 'em pontos de média')}
      ${kpi(`${noOuro} de ${comMeta.length}`, 'Escolas no patamar Ouro',
        `${noDiamante} no patamar Diamante`)}
    </div>
    ${caixaFarol()}
    <h3>Escolas: de onde → onde estamos → para onde → quanto falta</h3>
    ${tabela('<th>Escola</th><th class="n">Resultado 2025 (base oficial)</th>' +
             '<th class="n">Média 2026 calculada</th><th class="n">Meta Ouro</th>' +
             '<th class="n">Falta para o Ouro</th><th class="n">Meta Diamante</th>' +
             '<th class="n">Falta para o Diamante</th><th>Farol</th>',
      ordenadas.map(x => `<tr><td>${esc(x.nome)}</td>
        <td class="n">${fmt(x.m.resultado_2025_consolidado, 1)}</td>
        <td class="n"><strong>${fmt(x.media)}</strong></td>
        <td class="n">${fmt(x.m.meta_ouro, 1)}</td>
        <td class="n ${x.faltaOuro != null && x.faltaOuro <= 0 ? 'pos' : ''}">${
          x.faltaOuro == null ? 'sem meta' : falta(x.faltaOuro)}</td>
        <td class="n">${fmt(x.m.meta_diamante, 1)}</td>
        <td class="n ${x.faltaDiamante != null && x.faltaDiamante <= 0 ? 'pos' : ''}">${
          x.faltaDiamante == null ? 'sem meta' : falta(x.faltaDiamante)}</td>
        <td>${farol(x.g.farol)}</td></tr>`).join(''))}
    <h3>Gap do ensino médio: quanto o EM precisa atingir no Provão Paulista</h3>
    <p>Para as escolas que têm ensino médio, a nota da unidade combina os anos finais (já
    obtidos) com o ensino médio (Provão Paulista). Dado o resultado dos anos finais, o que o
    ensino médio precisa atingir para a unidade fechar cada meta é:</p>
    <p class="formula">NF da unidade = peso<sub>AF</sub> × NF dos anos finais +
    peso<sub>EM</sub> × NF do EM &nbsp;→&nbsp; NF do EM necessária =
    (meta − peso<sub>AF</sub> × NF dos anos finais) ÷ peso<sub>EM</sub></p>
    <p class="nota-metodo">Nota de método: cenários de peso do ensino médio de 30%, 40% e 50%,
    até a consolidação do inventário de turmas do EM; o peso de cada escola segue sua composição
    de participantes. Escolas só de anos finais fecham a meta pela tabela anterior.</p>
    <h4>URE</h4>
    ${tabela('<th>Anos finais 2026 (calculado)</th><th class="n">Meta</th>' +
             pesos.map(p => `<th class="n">EM necessário se o peso do EM for ${fmt(p * 100, 0)}%</th>`).join(''),
      [['Ouro', metaURE.meta_ouro], ['Diamante', metaURE.meta_diamante]].map(([rotulo, meta]) =>
        `<tr><td class="n"><strong>${fmt(mediaURE)}</strong></td>
          <td class="n">${rotulo} ${fmt(meta, 1)}</td>` +
          pesos.map(p => emNecessario(meta, mediaURE, p)).join('') + '</tr>').join(''))}
    <p>Leitura: no cenário de referência (peso do EM de 40%), o ensino médio da URE precisa de
    média de ${fmt((metaURE.meta_ouro - 0.6 * mediaURE) / 0.4)} no Provão Paulista para fechar o
    Ouro e de ${fmt((metaURE.meta_diamante - 0.6 * mediaURE) / 0.4)} para fechar o Diamante,
    dado o resultado já obtido nos anos finais.</p>
    <div class="como-calculado"><h3>Exemplo resolvido — URE, meta Ouro, peso do EM de 40%</h3>
    <ol>
      <li>A nota da unidade é a média ponderada: 60% vêm dos anos finais e 40% do ensino médio.</li>
      <li>Os anos finais já entregaram ${fmt(mediaURE)}. A contribuição deles é
      0,60 × ${fmt(mediaURE)} = ${fmt(0.6 * mediaURE)}.</li>
      <li>Para fechar a meta Ouro de ${fmt(metaURE.meta_ouro, 1)}, faltam
      ${fmt(metaURE.meta_ouro, 1)} − ${fmt(0.6 * mediaURE)} = ${fmt(metaURE.meta_ouro - 0.6 * mediaURE)}
      pontos, que precisam vir dos 40% do ensino médio.</li>
      <li>Portanto, o ensino médio precisa de ${fmt(metaURE.meta_ouro - 0.6 * mediaURE)} ÷ 0,40 =
      <strong>${fmt((metaURE.meta_ouro - 0.6 * mediaURE) / 0.4)}</strong> de média no Provão Paulista.
      É essa conta, repetida para cada meta e cada cenário de peso, que gera as tabelas acima e abaixo.</li>
    </ol></div>
    <h4>Escolas</h4>
    ${tabela('<th>Escola</th><th class="n">Anos finais 2026</th><th class="n">Meta Ouro</th>' +
             pesos.map(p => `<th class="n">EM p/ Ouro (${fmt(p * 100, 0)}%)</th>`).join('') +
             '<th class="n">Meta Diamante</th>' +
             pesos.map(p => `<th class="n">EM p/ Diamante (${fmt(p * 100, 0)}%)</th>`).join(''),
      ordenadas.filter(x => x.m.meta_ouro != null).map(x => `<tr><td>${esc(x.nome)}</td>
        <td class="n"><strong>${fmt(x.media)}</strong></td>
        <td class="n">${fmt(x.m.meta_ouro, 1)}</td>` +
        pesos.map(p => emNecessario(x.m.meta_ouro, x.media, p)).join('') +
        `<td class="n">${fmt(x.m.meta_diamante, 1)}</td>` +
        pesos.map(p => emNecessario(x.m.meta_diamante, x.media, p)).join('') + '</tr>').join(''))}
    <div class="nota"><p><strong>Condição de cumprimento.</strong> Além da média, a URE precisa
    manter IFA de ${fmt(metaURE.ifa, 1)}% e participação de ${fmt(metaURE.tps, 0)}%: abaixo
    desses patamares, o índice de cumprimento é zerado.</p></div>
    ${implicacao('gerir Ouro e Diamante como meta da unidade inteira — anos finais e ensino ' +
      'médio no mesmo plano, com frequência e participação monitoradas ao longo do ano.')}`);
}


/* ---------- 7. Cobertura e método ---------- */
function coberturaMetodo() {
  const a = D.auditoria;
  const celulaCobertura = c => {
    const classe = c.status.includes('FALTANTE') || c.status.includes('PARCIAL')
      ? 'cob-faltante' : c.status.includes('online') && !c.status.includes('misto')
      ? 'cob-online' : '';
    return `<td class="${classe}">${esc(c.status)}<br><small>${c.turmas} turmas · ${inteiro(c.estudantes)} estudantes</small></td>`;
  };
  return bloco('Cobertura e método',
    'Base, fontes e regras de cálculo que sustentam os resultados apresentados.',
    abertura(`a base reúne
      ${inteiro(D.auditoria.total_registros)} estudantes das 36 escolas, com
      ${D.auditoria.lacunas.length} lacunas declaradas (anos sem fonte) e o 8º ano da EE Maria de
      Lourdes Murad de Camargo aguardando o fechamento da data extra.`) +
    `<h3>Fontes e precedência</h3>
    <p>Base reunida em ${esc(a.gerado_em)} com ${inteiro(a.total_registros)} registros
    (${ANOS.map(x => `${x}º ano: ${inteiro(a.por_ano[x])}`).join(' · ')}).
    Precedência por turma: conferência online na Sala do Futuro, depois planilha fornecida
    pela URE, depois o painel público dos 9º anos.</p>
    ${tabela('<th>Fonte</th><th class="n">Registros</th>',
      Object.entries(a.por_fonte).sort((x, y) => y[1] - x[1])
        .map(([fonte, n]) => `<tr><td>${esc(fonte)}</td><td class="n">${inteiro(n)}</td></tr>`).join(''))}
    <h3>Cobertura por escola e ano</h3>
    <p>Conferência online concluída em 30 das 36 escolas; nas demais, a fonte é a planilha
    fornecida pela URE, identificada na tabela.</p>
    ${tabela('<th>Escola</th>' + ANOS.map(x => `<th>${x}º ano</th>`).join(''),
      D.escolas.map(e => `<tr><td>${esc(e)}</td>` +
        ANOS.map(x => celulaCobertura(D.cobertura[e][x])).join('') + '</tr>').join(''))}
    <h3>Lacunas de cobertura</h3>
    <ul>${a.lacunas.map(l => `<li>${esc(l)}</li>`).join('')}</ul>
    <h3>Regras de cálculo</h3>
    <ul>
      <li>Disciplinas sempre nesta ordem: Língua Portuguesa, Matemática, Geografia, História,
      Inglês e Ciências.</li>
      <li>“S/N” e valores nulos ficam fora das médias; zero verdadeiro entra — exceto o 8º ano da
      EE Maria de Lourdes Murad de Camargo (data extra, nota ainda não lançada) e zero de
      dispensa por licença médica. Dispensas sinalizadas: ${a.dispensas}; registros fora da
      média: ${inteiro(a.excluidos_media)}; sem nenhuma nota: ${inteiro(a.sem_nenhuma_nota)}.</li>
      <li><strong>Farol:</strong> verde com média de 5,1 ou mais; amarelo acima de 4,0 e abaixo
      de 5,1; vermelho até 4,0. O farol é rebaixado um nível quando 50% ou mais dos estudantes
      têm média individual de até 4,0.</li>
      <li>As médias de 2026 são calculadas das notas por estudante reunidas nesta base e
      orientam o planejamento; a nota final oficial da Bonificação por Resultados segue a
      consolidação da SEDUC.</li>
      <li>Os cenários do ensino médio usam pesos de 30%, 40% e 50% até a consolidação do
      inventário de turmas do EM.</li>
      <li>A série histórica de 2022 aguarda o boletim-fonte.</li>
    </ul>
    <h3>Glossário</h3>
    ${tabela('<th>Termo</th><th>O que significa, em linguagem simples</th>',
      `<tr><td><strong>Média</strong></td><td>Soma de todas as notas dividida pela quantidade de notas. ` +
      `Neste relatório, cada nota vai de 0 a 10.</td></tr>
       <tr><td><strong>Média individual</strong></td><td>Média das notas das disciplinas que o ` +
      `estudante fez. É a base do percentual de estudantes até 4,0.</td></tr>
       <tr><td><strong>Mediana</strong></td><td>O valor do meio: metade dos estudantes está acima ` +
      `dele e metade, abaixo. Mostra o estudante típico, sem ser puxada por extremos.</td></tr>
       <tr><td><strong>Desvio-padrão</strong></td><td>O quanto as médias dos estudantes costumam se ` +
      `afastar da média da turma, em pontos. Pequeno = turma parecida; grande = turma espalhada.</td></tr>
       <tr><td><strong>CV (coeficiente de variação)</strong></td><td>Desvio-padrão dividido pela média. ` +
      `É o critério que classifica a turma como homogênea, intermediária ou heterogênea.</td></tr>
       <tr><td><strong>Farol</strong></td><td>Classificação de leitura da URE: verde a partir de 5,1, ` +
      `amarelo entre 4,0 e 5,1, vermelho até 4,0, com rebaixamento quando metade ou mais dos ` +
      `estudantes está até 4,0.</td></tr>
       <tr><td><strong>Meta Ouro / Diamante</strong></td><td>Patamares oficiais de resultado para o ` +
      `ciclo, definidos a partir do resultado de 2025. Diamante é o patamar mais alto.</td></tr>
       <tr><td><strong>Δ (delta)</strong></td><td>Diferença entre dois valores: média de 2026 menos ` +
      `resultado de 2025. Positivo é avanço; negativo, recuo.</td></tr>
       <tr><td><strong>Gap do EM</strong></td><td>Quanto o ensino médio precisa atingir no Provão ` +
      `Paulista para a unidade fechar a meta, dado o resultado já obtido nos anos finais.</td></tr>
       <tr><td><strong>IFA e participação (TPS)</strong></td><td>Frequência e participação dos ` +
      `estudantes. Abaixo dos patamares de referência, o índice de cumprimento é zerado.</td></tr>`)}
    <h3>Correções de rótulo aplicadas</h3>
    <ul>${a.correcoes_rotulo.map(c => `<li>${esc(c)}</li>`).join('')}</ul>
    ${implicacao('completar as lacunas de cobertura e o fechamento da data extra para a versão ' +
      'consolidada dos resultados.')}`);
}

/* ---------- 8. Turmas — microdados (sem nomes) ---------- */
const ABREV_DISC = ['LP', 'MAT', 'GEO', 'HIST', 'ING', 'CIE'];
function turmasSecao() {
  const todas = AG.turmas;
  const comMedia = todas.filter(t => t.geral && t.geral.media != null).length;
  const semNota = todas.length - comMedia;
  const contaFarol = f => todas.filter(t => t.farol === f).length;
  return bloco('Turmas — microdados',
    'A base completa turma a turma: cada linha é uma turma (6ºA, 6ºB, 7ºA...) com o resumo ' +
    'dos seus estudantes nas seis disciplinas. Nenhum estudante é identificado nesta seção — ' +
    'o microdado é da turma, não da pessoa.',
    abertura(`são ${inteiro(todas.length)} turmas dos anos finais na URE: ` +
      `${inteiro(comMedia)} com média calculada e ${semNota} aguardando o lançamento da data ` +
      `extra. Pelo farol, ${contaFarol('verde')} turmas estão no verde, ` +
      `${contaFarol('amarelo')} no amarelo e ${contaFarol('vermelho')} no vermelho — ` +
      `é nesta tabela que a rede enxerga, sala a sala, onde a ação de 2027 precisa chegar.`) +
    comoCalculado([
      `<strong>O que é o microdado por turma:</strong> cada linha resume todos os estudantes ` +
      `daquela turma em poucos números. Não há nome, iniciais nem código de estudante: ` +
      `quem lê sabe como a turma foi, sem saber como foi cada pessoa.`,
      `<strong>Média da turma:</strong> soma de todas as notas lançadas da turma nas seis ` +
      `disciplinas, dividida pelo número de notas. Cada nota é o número de acertos do ` +
      `estudante, em escala de 0 a 10. Disciplina sem nota (“S/N”) não entra na conta; ` +
      `zero verdadeiro entra.`,
      `<strong>Mediana:</strong> é a média individual do estudante do meio da turma — metade ` +
      `dos estudantes está acima dela, metade abaixo. Mediana bem abaixo da média indica ` +
      `um grupo puxando o resultado para baixo.`,
      `<strong>% até 4,0:</strong> estudantes com média individual de até 4,0, divididos ` +
      `pelos estudantes com média calculada, vezes 100. É a parcela da turma em patamar ` +
      `crítico.`,
      `<strong>Médias por disciplina (LP a CIE):</strong> soma das notas da turma naquela ` +
      `disciplina, dividida pelos estudantes com nota nela. Permite ver em qual componente ` +
      `cada turma precisa de reforço.`,
      `<strong>Homogeneidade:</strong> o quanto as médias dos estudantes se espalham dentro ` +
      `da turma, medido pelo coeficiente de variação (CV): até 0,35, homogênea (homogênea ` +
      `baixa se a média é até 4,0); de 0,55 para cima, heterogênea; entre os dois, ` +
      `intermediária. O passo a passo está na seção Homogeneidade.`,
      `<strong>Turmas “sem nota”:</strong> são as turmas da data extra, com lançamento ainda ` +
      `pendente; aparecem na tabela para a cobertura ficar completa, sem média nem farol.`
    ]) +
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
    <p class="legenda-disc">Disciplinas: <strong>LP</strong> Língua Portuguesa · ` +
    `<strong>MAT</strong> Matemática · <strong>GEO</strong> Geografia · ` +
    `<strong>HIST</strong> História · <strong>ING</strong> Inglês · ` +
    `<strong>CIE</strong> Ciências. Clique em “Média” no cabeçalho para ordenar as turmas ` +
    `da maior para a menor média, e clique de novo para inverter.</p>` +
    implicacao('o planejamento de 2027 desce da escola para a sala: turmas vermelhas e ' +
      'homogêneas baixas recebem ação ampla de ensino, turmas heterogêneas recebem grupos ' +
      'focais, e cada disciplina entra onde a sua média por turma mostra necessidade.'));
}
function ligarTurmas() {
  let ordemMedia = null; /* null = escola/ano/turma; 'desc'/'asc' = por média */
  const cabecalho = () => '<th>Escola</th><th class="n">Ano</th><th class="n">Turma</th>' +
    '<th class="n">Estudantes</th>' +
    `<th class="n"><button type="button" id="t-ordena" class="ordenar" ` +
    `title="Ordenar por média">Média ${ordemMedia === 'desc' ? '↓' : ordemMedia === 'asc' ? '↑' : '↕'}</button></th>` +
    '<th class="n">Mediana</th><th class="n">% até 4,0</th><th>Farol</th><th>Homogeneidade</th>' +
    ABREV_DISC.map((a, i) => `<th class="n" title="${esc(DISC[i])}">${a}</th>`).join('');
  const linha = t => {
    const d = t.dispersao_alunos;
    return `<tr><td>${esc(t.escola)}</td><td class="n">${t.ano}º</td>` +
      `<td class="n">${esc(t.turma)}</td>` +
      `<td class="n">${inteiro(t.estudantes)}` +
      (t.com_media !== t.estudantes ? `<br><small>${inteiro(t.com_media)} com média</small>` : '') +
      `</td><td class="n"><strong>${fmt(t.geral ? t.geral.media : null)}</strong></td>` +
      `<td class="n">${fmt(d ? d.mediana : null)}</td>` +
      `<td class="n">${t.pct_alunos_ate4 == null ? '—' : fmt(t.pct_alunos_ate4, 0) + '%'}</td>` +
      `<td>${farol(t.farol)}</td>` +
      `<td>${d ? esc(classeTurma(t)) : 'sem nota'}</td>` +
      t.por_disciplina.map(x => `<td class="n disc">${fmt(x ? x.media : null)}</td>`).join('') +
      '</tr>';
  };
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
        if (ma == null) return 1; /* sem nota sempre por último */
        if (mb == null) return -1;
        return sinalOrdem * (ma - mb);
      });
    }
    document.getElementById('t-cont').textContent =
      `${inteiro(res.length)} de ${inteiro(AG.turmas.length)} turmas exibidas` +
      (ordemMedia ? `, ordenadas por média (${ordemMedia === 'desc' ? 'maior para a menor' : 'menor para a maior'})` : '') + '.';
    document.getElementById('t-res').innerHTML =
      `<table class="turmas"><thead><tr>${cabecalho()}</tr></thead><tbody>` +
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
    ? 'Uma linha por estudante, sem nome nem iniciais: código, escola, ano, turma, notas e ' +
      'média. A chave que liga o código ao estudante permanece apenas na base interna fechada.'
    : 'Base nominal completa, para uso interno da URE e das escolas.';
  return bloco(titulo, explicacao,
    abertura(PUB
      ? `cada linha é um estudante identificado só por
         código anônimo, com notas por disciplina e média individual na escala de 0 a 10 —
         nenhum nome aparece nesta versão.`
      : `cada linha é um estudante da base nominal
         interna, com notas por disciplina e média individual na escala de 0 a 10.`) +
    comoCalculado([
      `<strong>Média de cada linha:</strong> média das notas das disciplinas que o estudante fez, ` +
      `em escala de 0 a 10. Disciplina sem nota (“S/N”) não entra na conta; zero verdadeiro entra.`,
      PUB
        ? `<strong>Código anônimo:</strong> identificador gerado para esta versão pública, sem nome ` +
          `nem iniciais. A ligação entre código e estudante existe apenas na base interna fechada.`
        : `<strong>Base nominal:</strong> registros internos da URE, com a fonte de cada turma ` +
          `indicada na última coluna.`,
      `<strong>Coluna “Fonte”:</strong> de onde veio o registro da turma — conferência online na ` +
      `Sala do Futuro, planilha fornecida pela URE ou painel público dos 9º anos.`
    ]) +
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
      ? 'a leitura por código sustenta a análise pública; o acompanhamento individual acontece ' +
        'na base interna, com acesso credenciado.'
      : 'a consulta nominal orienta o acompanhamento individual dos estudantes em média de até ' +
        '4,0, escola a escola.')}`);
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
      `${inteiro(res.length)} estudantes encontrados (exibindo até 300).`;
    document.getElementById('q-res').innerHTML =
      '<table><thead><tr><th>' + (PUB ? 'Código' : 'Estudante') + '</th><th>Escola</th>' +
      '<th class="n">Turma</th>' + DISC.map(d => `<th class="n">${esc(d)}</th>`).join('') +
      '<th class="n">Média</th><th>Fonte</th></tr></thead><tbody>' +
      res.slice(0, 300).map(r => `<tr><td>${esc(r.nome)}${r.dispensa ? ' <em>(dispensa LM)</em>' : ''}${r.excluido ? ' <em>(fora da média)</em>' : ''}</td>
        <td>${esc(r.escola)}</td><td class="n">${esc(r.turma)}</td>
        ${r.notas.map(n => `<td class="n">${fmt(n, 1)}</td>`).join('')}
        <td class="n"><strong>${fmt(r.media)}</strong></td>
        <td><small>${esc(r.fonte)}</small></td></tr>`).join('') + '</tbody></table>';
  };
  ['q', 'q-escola', 'q-ano', 'q-faixa'].forEach(id =>
    document.getElementById(id).addEventListener('input', rodar));
  rodar();
}

/* ---------- navegação ---------- */
const SECOES = [
  ['Visão geral', visaoGeral],
  ['Respostas', respostas],
  ['Escolas', escolasSecao, ligarEscolas],
  ['Anos e componentes', anosComponentes],
  ['Homogeneidade', homogeneidade],
  ['Metas Ouro e Diamante', metas],
  ['Cobertura e método', coberturaMetodo],
  ['Turmas', turmasSecao, ligarTurmas],
  ['Estudantes', estudantes, ligarEstudantes]
];
const nav = document.getElementById('abas'), app = document.getElementById('app');
SECOES.forEach(([nome, fn, ligar], i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = nome;
  b.onclick = () => {
    nav.querySelectorAll('button').forEach(x => x.classList.remove('ativo'));
    b.classList.add('ativo');
    app.innerHTML = fn();
    if (ligar) ligar();
    window.scrollTo(0, 0);
  };
  nav.appendChild(b);
  if (i === 0) b.click();
});
const btnImprimir = document.createElement('button');
btnImprimir.type = 'button';
btnImprimir.className = 'imprimir';
btnImprimir.textContent = 'Imprimir seção';
btnImprimir.onclick = () => window.print();
nav.appendChild(btnImprimir);

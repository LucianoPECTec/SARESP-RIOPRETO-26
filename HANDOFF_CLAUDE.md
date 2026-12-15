# HANDOFF — Sistema SARESP 2026 URE São José do Rio Preto

> Documento vivo. Atualizado a cada etapa. Se você é o Claude (ou outro agente)
> continuando este trabalho: leia isto inteiro antes de mexer. Não invente números.

## Contexto e ordem vigente (14/12/2026, noite)

- Luciano (PEC, URE São José do Rio Preto) mandou **parar a conferência online**
  na Sala do Futuro às 21:37 (encerrada no lote 149, Sônia Venturelli 7º A;
  30/36 escolas fechadas) e **criar o sistema com os dados já coletados/fornecidos**.
- Às 21:38 determinou: consumir o restante do limite (~10%) entregando algo
  **funcional**, com esta documentação para o Claude terminar se o Muse não conseguir.
- Escopo congelado: checkpoint funcional primeiro (base unificada → planilha →
  sistema estático), avançados (calculadora/projeções/gráficos) só se sobrar fôlego.
- **Não reabrir a Sala do Futuro, não pedir credenciais, não enviar nada por WhatsApp.**

## Estado (atualizar a cada etapa)

- [x] Estrutura de pastas + este handoff + README (14/12 21:4x)
- [x] `scripts/build_data.py` (15.359 registros: 6º 3.481, 7º 3.675, 8º 4.070, 9º 4.133; lacunas: 6º Voluntários/Waldemiro/Yvete/Zulmira, 7º Victor/Voluntários, Sônia 7º parcial) → `data/base.json`, `data/agregados.json`,
      `data/cobertura.json`, `data/auditoria.json`, `data.js` (raiz) e `public/data.js`
- [x] Planilha final (1,2 MB, 4 abas, 15.359 linhas) `~/workspace/your_files/saresp-2026-base-completa.xlsx`
      via `scripts/build_planilha.py`
- [x] Sistema estático raiz (8 abas; render testado em Node nas duas versões, sem undefined/NaN) (completo, nominal, uso interno) abrindo em `file://`
- [x] Versão `public/` (amostra de 416 nomes testada: zero vazamento; sem chave `base`) só agregados (sem nomes) para GitHub Pages
- [x] Testes: contagens reconciliadas, sintaxe JS, abertura local, grep de nomes em `public/`
- [x] Calculadora SARESP melhorada + projeção Ouro/Diamante/Provão inverso (peso EM editável) — entregue no checkpoint
- [ ] Refinos opcionais p/ Claude: recuperar lotes iniciais do transcript; comparação 2025×2026 por disciplina com anexos oficiais; inventário EM; boletim 2022; conferência visual no navegador

## Como regenerar

```bash
cd ~/workspace/saresp-sistema-2026
python3 scripts/build_data.py      # fontes -> data/*.json + data.js + public/data.js
python3 scripts/build_planilha.py  # data/base.json -> ~/workspace/your_files/saresp-2026-base-completa.xlsx
# abrir: index.html (completo) ou public/index.html (agregados) no navegador, file:// funciona
```

## Mapa de fontes (todas em ~/workspace/saresp-coleta/ salvo indicação)

| Fonte | Conteúdo | Observações |
|---|---|---|
| `lotes/lote-001-adahir-6a.txt` + `~/workspace/agents/6b642c04-*/subagent-output/*-{result,context}-*.txt` | Lotes online Sala do Futuro 1–149, formato `nº;NOME;nota` sob cabeçalho `Escola \| Turma \| Disciplina \| total` | Extrair por script, nunca redigitar. Deduplicar Clemente 8A (lotes 76/77, preferir o mais recente). Decimais com vírgula/ponto; `S/N` = sem nota. **Lotes 2–8 (Adahir 6B–D, 7A–D) só existem no transcript da conversa** — fallback: planilhas 6º/7º do Adahir; recuperar do transcript é tarefa pendente opcional. |
| `6-anos-luciano.xlsx` | 6º anos, 31 escolas | Ordem na planilha: LP, MAT, GEO, HIST, **CIE, ING** (reordenar). Faltam Voluntários de 32, Waldemiro, Yvete, Zulmira. Aurea não tem 6º. Branco pode = sem nota. |
| `onedrive-pirota/SARESP 2026/*.xlsx` | 7º anos, 26 escolas, 1 aba/turma | Colunas: Nº, Situação, Nome, SARESP×6 na ordem LP, GEO, CIE, HIST, MAT, ING (ler cabeçalho linha 3). |
| `7-anos-luciano-parcial.xlsx` | 7º de Noêmia, Aroeiras, Nova Esperança, Waldemiro, Zulmira | Blocos lado a lado; ordem LP, MAT, GEO, HIST, ING, CIÊNC. Waldemiro 7F é só cabeçalho vazio. |
| `8-anos-google.xlsx` | 8º anos, 36 abas | Blocos lado a lado, ordem LP, MAT, GEO, HIST, ING, CIÊNC. Rótulos errados: turmas "9x" que são 8x (Dinorath, Joaquim Pequito, Maria de Lourdes, Yvete, Noêmia, Waldemiro); duplicados Barros Serra 8C×2, Bento 8D×2. Layouts variados (Oscar Dória, Oscar Salgado, Waldemiro, Maria Galante). |
| `notas-9anos-dashboard.json` | 9º anos, 36 escolas, 133 turmas, 4.133 estudantes | `v` na ordem LP, MAT, GEO, HIST, ING, CIE; `excluded` sinaliza exclusão. |
| `metas-26-27.csv` | 2025 consolidado, Ouro, Diamante, IFA, TPS por escola + URE (4,2/4,7/5,0) | José A. Artista sem meta (escola nova). |
| `calculadora-rafaeis.xlsx` | Calculadora dos Rafaéis (aba oculta `SAEB SARESP`) | Versão melhorada: só SARESP, sem SAEB, sem Provão dentro da calculadora, sem crescimento % uniforme. Questões 6º–8º: LP20 MAT20 ING4 GEO10 HIST10 CIE16; 9º: LP24 MAT24 ING4 GEO10 HIST10 CIE16. |
| `~/workspace/saresp-engenharia-reversa/relatorio-faggin-br2025.md` + `fontes/` | Regras BR: IC cúbico `0,5×[(NF−base)/(meta−base)]³`, IQ piso (AF 5,1), travas IFA/participação | Ler antes de usar. |
| `~/workspace/saresp-8anos/` | Sistema anterior; históricos 2023–2026 (8º URE 4,21→4,22→4,83→4,96; 9º 4,33→4,52→4,94→4,70) | Série desde 2022 só com fonte real; sem boletim 2022, marcar pendente. |

## Regras de dados (inegociáveis)

1. **Precedência**: online (Sala do Futuro) > planilha fornecida > dashboard (9º).
   Escolas não conferidas no 8º (Sônia, Victor, Voluntários, Waldemiro, Yvete,
   Zulmira): usar planilha corrigindo rótulos de forma documentada, status
   "não conferido online".
2. **Maria de Lourdes Murad de Camargo = escola da data extra**: zeros do 8º =
   nota ainda não lançada. Excluir de médias/farol/projeção, sinalizar em toda
   parte, documentar o que a planilha do 8º traz para ela.
3. **S/N e nulos fora das médias; zero verdadeiro entra** (exceto Maria de Lourdes).
4. **Dispensa Licença-LM**: manter registro sinalizado; nota real entra com
   ressalva; zero de dispensa fora da média.
5. **Bento 6B e 8A** vazios/remanejados: turmas sem estudantes ativos, não é falta de coleta.
6. **Lacunas nunca preenchidas com estimativa disfarçada.** Matriz de cobertura
   escola×ano com fonte/status visível no sistema e na planilha.
   Lacunas conhecidas: 6º de Voluntários/Waldemiro/Yvete/Zulmira; 7º de Sônia
   (só 7A online), Victor, Voluntários.
7. Disciplinas sempre na ordem: **LP, Matemática, Geografia, História, Inglês, Ciências**.
8. Farol: verde ≥5,1; amarelo >4,0 e <5,1; vermelho ≤4,0; rebaixar um nível se
   ≥50% dos estudantes com média individual ≤4,0.
9. ~~Nenhuma menção ao nome do Dirigente Regional dentro do sistema.~~ **Revertido em 14/12/2026 (22:50): nome e endereço da URE entram no cabeçalho/rodapé institucional, sem exaltação nem narrativa política.**
10. Nada de SAEB. Provão Paulista só na projeção inversa (quanto o EM precisaria),
    nunca dentro da calculadora SARESP. **Inventário de turmas EM não foi coletado**:
    projeção com pesos/quantidades editáveis e cenários declarados, sem inventar inventário.

## Privacidade / GitHub (decisão do Luciano: "colocar tudo")

- Conta `LucianoPECTec` conectada ao Muse, mas criar repositório via integração
  retornou **403** — não tentar criar/push nem pedir credenciais.
- Luciano disse que não tem importância ser aberto; arquitetura mantida mesmo assim: aberto/Pages só agregados (`public/`), completo nominal separado p/ uso interno/repo privado. Luciano criará repo **privado** vazio `saresp-2026-ure-rio-preto` e liberará no app.
- GitHub Pages pessoal é **público mesmo com repo privado**. Por isso duas versões:
  - **Raiz** = app completo com base nominal → só repo privado / uso interno
    (aviso na tela inicial).
  - **`public/`** = só agregados por turma/escola/URE, **zero nomes** → GitHub Pages.
- Publicar: push da pasta para o repo privado; Pages apontando para a pasta
  `public/` (branch main, /public) ou repo separado só com `public/`.

## Perguntas que o sistema responde (Rosangela Pirota, CEC)

1. Turmas homogêneas? → dispersão (DP, CV, mediana, IQR, % <4,0 / 4,0–5,1 / >5,1,
   % zeros/sem nota) + leitura de ação.
2. Em quais componentes caímos? → disciplina×ano vs. melhor base real; sem base
   2025 por disciplina utilizável, declarar limitação.
3. Quais escolas progrediram / quais não? → 2025 (metas) × 2026 calculado, rankings, farol.
4. Projeção Ouro/Diamante → distância, IC cúbico, travas IFA/TPS, Provão inverso editável.
5. Busca nominal com filtros, detalhe escola/turma, prioridades de ação 2027.
6. Calculadora SARESP melhorada (gap, acertos por disciplina, estudantes ganhando
   1 acerto, sliders what-if, custo-benefício).

## Para o Claude terminar (ordem sugerida)

1. Rodar os dois scripts e conferir contagens contra `data/auditoria.json`.
2. Completar o que estiver desmarcado no "Estado" acima, nesta ordem.
3. Conferir visualmente (tema claro, layout próprio e ousado mas legível, pt-BR,
   imprimível, gráficos SVG/canvas próprios, sem CDN — precisa funcionar offline/file://).
4. Grep de nomes de estudantes em `public/` = zero ocorrências.
5. Atualizar este handoff e o README com o estado final e limitações restantes.

## Atualização 14/12 21:51 — código anônimo + acesso autenticado futuro

- Luciano aceitou o meio-termo: versão aberta/Pages traz **uma linha por estudante
  com código anônimo** (`EST-XXXXXXXX`, hash truncado; aba "Estudantes (código)"),
  escola/ano/turma/notas/média, **sem nome nem iniciais**. Implementado em
  `public/data.js` (`window.DATA.anon`, 15.359 linhas) e `app.js` (ramo PUB da
  busca). Atenção: `scripts/build_data.py` ainda **não** regenera `anon` — ao
  rodá-lo, reaplicar a geração ou incorporar ao script. Chave código → nome só
  existe na base interna (`data/base.json`), nunca no repo público.
- Repositório público criado por Luciano: `LucianoPECTec/saresp-2026-ure-rio-preto`
  (vazio em 14/12 21:44). Push via integração retornou 403 até ele liberar o repo
  no app do Muse. Pasta de staging pronta para push: `~/workspace/saresp-sistema-2026-pages/`
  (index/app/data/style da versão aberta + README + este handoff).
- **Login futuro (pedido do Luciano):** GitHub Pages é estático — tela de
  login/senha só no front-end **não protege nada**, pois os arquivos de dados
  continuam baixáveis. Para credenciais de verdade acessarem a base fechada, a
  arquitetura correta é: Pages (front aberto, agregados + código anônimo) +
  backend com autenticação e autorização por usuário (ex.: Supabase Auth +
  Postgres com RLS, Firebase Auth + Firestore Rules, ou Cloudflare Access +
  Worker/D1), com a base nominal **somente no servidor**, papéis por escola/URE,
  log de acesso e nunca senha compartilhada embutida no JS. Não embutir base
  nominal "criptografada com senha" no Pages como substituto de autenticação.


## Atualização 14/12 22:50–22:52 — redesenho institucional (feedback do Luciano)

- Luciano reprovou o visual anterior ("parece um cartoon ou um site do início da
  década de 2000") e pediu referência estética do site da URE, da SEDUC e da DIAVAL:
  sóbrio, profissional, institucional. `index.html`, `style.css` e `app.js` foram
  **reescritos** (dados intactos) e copiados para `public/` e para a pasta de
  staging `~/workspace/saresp-sistema-2026-pages/`. Azul-marinho institucional,
  dourado só como fio, tabelas com cabeçalho azul-marinho, tema claro, sem mascote,
  sem neo-brutalismo, sem cores berrantes.
- Cabeçalho fixo: faixa "Governo do Estado de São Paulo · Secretaria da Educação",
  título "SARESP 2026 — Anos Finais", URE São José do Rio Preto, Dirigente Regional
  de Ensino Rizomar Passos Nogueira e endereço Rua Maximiano Mendes, 55 — Vila
  Santa Cruz, São José do Rio Preto/SP — CEP 15014-190; rodapé repete e cita a
  DIAVAL/SEDUC-SP como referência. **Isto reverte a decisão anterior de não citar o
  Dirigente** (regra 9 acima): citação institucional, sem exaltação.
- **Calculadora removida** (aba, sliders e what-if): o sistema é de apresentação,
  com respostas prontas, não ferramenta de alimentar. Oito seções: Visão geral,
  Respostas, Escolas, Anos e componentes, Homogeneidade, Metas Ouro e Diamante,
  Cobertura e método, Estudantes. Cada seção abre com a resposta em uma frase.
- Complemento das 22:52 incorporado: caixa **"Como ler o farol"** onde o farol
  aparece (classificação operacional, não oficial; verde ≥5,1 = piso do IQ dos anos
  finais; rebaixamento com ≥50% até 4,0; média calculada ≠ NF oficial); todo
  gráfico com unidade (média de acertos 0–10), escala, base e leitura em uma frase;
  projeção sempre "de onde (2025 oficial) → onde estamos (2026 calculado) → para
  onde (Ouro/Diamante) → quanto falta" (falta assinada, negativo = já acima; URE:
  4,2 → 4,68 → Ouro 4,7 faltam 0,02 → Diamante 5,0 faltam 0,32); **gap do EM** em
  tabela-resposta com a fórmula da projeção inversa, cenários fixos de peso do EM
  (30/40/50%), marcas "já garantido pelos anos finais" (≤0) e "inviável só pelo EM"
  (>10), e ressalva de que o inventário EM não foi coletado e a base não identifica
  quais escolas têm EM (tabela para todas as com meta, sem inventar).
- Testes do redesenho: `node --check` nas três cópias; renderização das 8 seções
  nas versões interna e pública com stub de DOM, sem `undefined`/`NaN`; grep de
  "calculadora"/sliders = zero; nomes de estudantes em `public/` = zero
  (15.359 nomes conferidos); zip `saresp-2026-pages.zip` reconstruído da staging.

## Atualização 14/12 22:54 — passe executivo de apresentação

- Audiência: Rosangela Pirota (CEC) apresentando à liderança regional (Elder) na SEDUC.
  Tom executivo institucional, confiante e orientado a decisão. Removida toda linguagem
  meta/autodepreciativa ("leitura honesta", ressalvas longas no corpo); cautelas factuais
  ficam uma vez, curtas, em nota de método (seção Cobertura e método).
- Visão geral abre com manchete, 4 conclusões numeradas e 4 recomendações para 2027.
  Cada seção fecha com "Implicação para 2027".
- Transparência de método (pedido do Luciano): caixas "Como este número é calculado" em
  todas as seções, explicando fonte, soma/divisão, denominador e critério em linguagem
  simples; exemplo numérico resolvido do gap do EM; glossário na seção de método.
- Botão "Imprimir seção" e CSS de impressão (sem navegação/filtros, cabeçalho de tabela
  repetido, blocos sem quebra interna).

## Atualização 14/12 22:56 — seção Turmas (microdados)

- Pedido do Luciano: microdados acessíveis a todos ao menos por turma, sem nomes.
  Nova seção **Turmas** (antes de Estudantes), nas versões interna e pública:
  tabela das 474 turmas de `DATA.agregados.turmas` (469 com média; 5 sem nota da
  data extra) com escola, ano, turma, estudantes, média, mediana das médias
  individuais, % até 4,0, farol, homogeneidade e médias LP/MAT/GEO/HIST/ING/CIE;
  filtros de leitura (escola, ano, farol) e ordenação clicável por média
  (sem nota sempre por último). Abertura-resposta, caixa "Como este número é
  calculado", caixa do farol e "Implicação para 2027", no padrão das demais seções.
- Testes: `node --check` nas três cópias; render das 9 seções nas duas versões
  sem undefined/NaN; 474 linhas conferidas, filtros (6º ano = 109, vermelho =
  154) e ordenação (8,36 → 2,91) validados; zero nomes em `public/`; zip
  reconstruído.

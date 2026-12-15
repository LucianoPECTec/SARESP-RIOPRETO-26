# SARESP 2026 — URE São José do Rio Preto

Sistema estático (HTML/CSS/JS, sem build, sem CDN) de análise dos anos finais
(6º–9º) do SARESP 2026 para planejamento de ações de 2027. Funciona em `file://`
e em GitHub Pages.

> **Continuidade:** leia [`HANDOFF_CLAUDE.md`](HANDOFF_CLAUDE.md) — estado exato,
> regras de dados, limitações e passo a passo para terminar/publicar.

## Duas versões (privacidade)

| Pasta | Conteúdo | Onde pode ir |
|---|---|---|
| raiz (`index.html`) | App **completo**, com busca nominal de estudantes | Só uso interno / repositório **privado** |
| `public/` | Mesmo app, agregados por turma/escola/URE + estudantes por código anônimo, zero nomes | GitHub Pages (público) |

O GitHub Pages pessoal é público mesmo a partir de repositório privado — por isso
a base nominal nunca entra em `public/`. Luciano disse que não tem importância
ser aberto; a arquitetura foi mantida assim mesmo: aberto com agregados e código anônimo,
completo nominal separado.

## O que o sistema responde

Relatório de **apresentação** (respostas prontas, sem calculadora nem entrada de
simulação), em estética institucional SEDUC/URE/DIAVAL: faixa do Governo do Estado,
cabeçalho com a URE, o Dirigente Regional de Ensino (Rizomar Passos Nogueira) e o
endereço (Rua Maximiano Mendes, 55 — Vila Santa Cruz, São José do Rio Preto/SP —
CEP 15014-190), repetidos no rodapé com a referência à DIAVAL/SEDUC-SP. Cada seção
abre com a resposta em uma frase e depois apresenta a evidência.

- **Visão geral:** KPIs da URE, leitura executiva, projeção “de onde → onde estamos
  → para onde → quanto falta” e gráficos com unidade, escala, base e leitura.
- **Respostas:** as quatro perguntas do planejamento respondidas em blocos.
- **Escolas:** ranking completo com farol, Δ vs. 2025, distância para as metas e
  detalhe por escola (ano × disciplina).
- **Anos e componentes:** matriz ano × disciplina e células mais críticas
  (limitação da base 2025 por disciplina declarada na tela).
- **Homogeneidade:** distribuição das turmas (homogêneas, homogêneas baixas,
  intermediárias, heterogêneas), ação indicada por grupo e tabelas das turmas
  homogêneas baixas e heterogêneas.
- **Metas Ouro e Diamante:** tabela por escola (2025 oficial → média 2026 calculada
  → metas → falta assinada) e gap do ensino médio: quanto o EM precisa atingir no
  Provão Paulista, em cenários fixos de peso do EM (30%, 40%, 50%), com fórmula,
  marcas de “já garantido”/“inviável só pelo EM” e ressalva de que o inventário de
  turmas do EM não foi coletado e a base não identifica quais escolas têm EM.
- **Cobertura e método:** fontes, lacunas, regras e limitações.
- **Turmas — microdados:** as 474 turmas (469 com média, 5 sem nota da data extra),
  uma linha por turma sem identificar estudantes: escola, ano, turma, estudantes,
  média, mediana, % até 4,0, farol, homogeneidade e médias das seis disciplinas,
  com filtros por escola/ano/farol e ordenação clicável por média. Nas duas versões.
- **Estudantes:** consulta nominal (só versão completa) ou por código anônimo
  (versão aberta), sem nome nem iniciais.

O **farol** é explicado na tela onde aparece (“Como ler o farol”): classificação
operacional de leitura rápida, não indicador oficial SEDUC — verde ≥5,1 (piso do IQ
dos anos finais na Bonificação por Resultados), amarelo >4,0 e <5,1, vermelho ≤4,0,
com rebaixamento de um nível quando ≥50% dos estudantes têm média individual ≤4,0.
A média classificada é a média calculada das notas por estudante na base de 2026,
não a NF oficial.

## Regenerar os dados

```bash
python3 scripts/build_data.py      # fontes em ~/workspace/saresp-coleta -> data/*.json, data.js, public/data.js
python3 scripts/build_planilha.py  # -> ~/workspace/your_files/saresp-2026-base-completa.xlsx
```

Planilha final nominal (6º–9º, filtros, média do estudante, resumo escola×ano,
cobertura/fontes, correções/auditoria): `saresp-2026-base-completa.xlsx`.

## Regras de dados (resumo)

Precedência por turma: online (Sala do Futuro) > planilha > dashboard 9º.
S/N e nulos fora das médias; zero verdadeiro entra — exceto Maria de Lourdes
Murad de Camargo 8º (data extra, nota não lançada) e zero de dispensa LM.
Farol: verde ≥5,1; amarelo >4,0 e <5,1; vermelho ≤4,0; rebaixado se ≥50% dos
estudantes com média ≤4,0. Média 2026 é aproximação operacional, não a NF oficial.
Detalhes e limitações: `HANDOFF_CLAUDE.md` e seção Cobertura e método do sistema.

## Publicar no GitHub

1. Criar repositório **privado** vazio `saresp-2026-ure-rio-preto` e liberar no app do Muse.
2. Push desta pasta para o repo privado (app completo + dados + scripts).
3. GitHub Pages apontando para a pasta `public/` (ou repo separado só com `public/`).

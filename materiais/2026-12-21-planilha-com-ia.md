# Palavra: PLANILHA: prompts para montar uma planilha de gastos com IA (sem saber fórmula)

Troque o que está entre [colchetes]. Funciona em Excel, Google Planilhas e similares. NÃO cole extrato com número de conta, cartão, CPF ou senha: use só data, descrição genérica e valor.

## Passo 1: peça a estrutura
> Quero uma planilha de gastos pessoais do mês. Colunas: Data, Descrição, Categoria, Valor.
> Categorias: [Moradia, Mercado, Transporte, Lazer, Saúde, Outros].
> Me diga passo a passo como montar, e crie uma segunda aba "Resumo" com o total gasto por categoria e o total geral.

## Passo 2: peça a fórmula em português
> Minha planilha tem a Categoria na coluna C e o Valor na coluna D, da linha 2 até a 500.
> Me dê a fórmula que soma todos os valores da categoria "Mercado". Use ponto e vírgula como separador (planilha em português) e explique cada parte.

Fórmula de exemplo (confira com seus dados):
`=SOMASE(C:C;"Mercado";D:D)`
Total geral: `=SOMA(D:D)`

## Passo 3: teste e corrija
> Tenho estes 3 lançamentos: [Mercado 50; Mercado 30; Lazer 20]. A fórmula deveria dar 80 para Mercado. Dá isso?
> Apareceu este erro na célula: [cole a mensagem]. O que aconteceu e como corrijo?
> Explique a fórmula como se eu nunca tivesse usado planilha.

## Extras
- "Crie uma coluna que mostra a porcentagem de cada categoria no total."
- "Sugira uma regra de cor: valor acima de R$ [X] fica vermelho."
- "Faça um gráfico de pizza com o Resumo e me diga onde clicar."

## Erros comuns
- Colar a fórmula e não testar: confira com 3 linhas que você já sabe o resultado.
- Colar extrato completo com número de conta ou cartão: remova esses dados antes.
- Esquecer que a planilha em português usa ponto e vírgula (;) em vez de vírgula nas fórmulas.
- Categoria escrita de jeitos diferentes ("mercado" e "Mercado ") pode quebrar a soma: peça à IA uma lista de categorias fixa.

Feito com IA. Revise tudo antes de usar; a IA pode errar.

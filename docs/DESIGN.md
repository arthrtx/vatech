# DESIGN — vatech

**Estado:** direcção (do /start). Os tokens medidos e os componentes saem da execução (E2).
**Fonte da direcção:** capturas de ecrã do projecto HUROH do dono (`C:\Users\arthu\Documents\HUROH\Claude outputs\`: `01-dashboard.png`, `09-dashboard-claro.png`, `cal-claro.png`, `14-menu-lateral.png`). É só **referência de princípios**, nada se copia (logo, nome, cartão, ilustrações).

## Princípios observados na referência

- **Tema escuro e claro** em paridade, com alternador na barra de topo.
- **Layout:** barra lateral com secções ("Principal", "Conta"), ícones de linha + texto; área principal em painel arredondado.
- **Barra de topo** com relógio/data, pílula com a página actual, pesquisa, alternador de tema, notificações com contador, menu do utilizador.
- **Cartões grandes de cantos muito arredondados**, com efeito vidro e gradientes suaves de cor. Cada cartão responde a uma pergunta (saldo, próximos eventos).
- **Saudação personalizada** no topo do início ("Bom dia, <nome>") com a frase-resumo e as acções principais em botões grandes.
- **Número grande como protagonista** do cartão; legenda pequena por baixo; rótulos em maiúsculas pequenas.
- **Calendário em faixa de dias** com o dia actual destacado e pontos nos dias com eventos.
- **Menu lateral só com ícones** (aplicado, ver "Menu lateral").
- **Cor de acento verde** para estado positivo e acção principal; vermelho para o negativo.

## Regras do dono

- **Sem setas** na interface (parecem "feitas por IA"): ligações e acções só com texto. Ícones de seta e chevrons ficam de fora, inclusive nos menus. Fonte: preferência do Arthur.

## Adaptações para a vatech (a validar na execução)

- Os cartões da referência (saldo, cartão bancário) viram: saldo de dias de férias, próximos pedidos, estado do pedido, quem está fora hoje.
- Em ferramenta de RH, os gradientes fortes da referência podem cansar. Na E2 propõem-se variantes dentro desta direcção (`design-shotgun`) antes de fixar.
- Tema escuro e claro entram na v1 só se o custo for pequeno; senão, claro primeiro. `TODO: decisão do dono`.

## Tokens

Desde 2026-12-02 (D25) a marca é a da Setuptech e substitui a direção HUROH nas cores, nos raios e na fonte; onde os princípios acima falam de cantos muito arredondados ou gradientes, vale esta secção. Forma e espaço vêm do sistema de design (`frontend/src/design-system`); cores e fonte foram medidas em setup.technology e declaradas em `frontend/src/app/globals.css`.

| Token | Claro | Escuro |
|---|---|---|
| fundo | `#f2f2f2` (`--paper`) | `#1a181e` (`--ink`) |
| painel | `#ffffff` | tinta com 6% de branco |
| texto | `#1a181e` | `#ffffff` |
| botão principal (D26) | `#256abf` com texto branco | `#3987e5` com texto `#0d0d0d` |
| item ativo do menu (D26) | texto `#184f95`, fundo `#256abf` a 12% | texto `#6da7ec`, fundo `#3987e5` a 16% |
| contador de notificações (D26) | `#d03b3b` com texto branco | igual |
| restantes estados de ação | `#1a181e` com texto branco | `#08f2b0` (`--mint`) com texto `#1a181e` |
| destaque e foco | `#ff0b71` (`--pink`) | igual |
| raios controlo / superfície / destaque | 8 / 10 / 14 px | igual |
| fonte | Epilogue (`next/font`) | igual |

Os tons suaves e as linhas são misturas destas cores. Etiquetas do sistema de design mantêm a forma de pílula.

## Menu lateral

Desde a D26: barra de 288px com ícone e texto, logótipo sem fundo (`logo-setuptech-claro.png` e `-escuro.png`). O parágrafo seguinte descreve a versão anterior.

Barra estreita em `primaria`, só ícones de linha (estilo "onyx icons": traço 1.75, pontas redondas), com dica ao passar o rato/focar e `aria-label`. Ordem: Dashboard, Pedidos, Agenda, Funcionários (admin); em baixo Definições e Sair (ícone de energia, porque o da referência é uma seta). Pesquisa na barra de topo, com Ctrl+K.

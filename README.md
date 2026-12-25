# FluxoCaixa

Aplicativo de controle de fluxo de caixa pessoal, com interface editorial em
modo escuro, 100% offline e sem dependências de backend.

## Funcionalidades

- Cadastro de lançamentos de **Receita** e **Despesa** com valor, descrição,
  categoria e data.
- Saldo atual destacado na tela, com totais de entradas e saídas.
- Barra de comprometimento entre despesas e receitas.
- Histórico estilo tabela editorial, com filtro por tipo e busca em tempo real.
- Persistência local via `localStorage` — funciona 100% offline.
- Exportação de planilha `.csv` com todos os lançamentos.

## Estrutura do projeto

```text
fluxo-caixa-app/
├── opensource/          # código-fonte aberto
│   ├── src/             # HTML, CSS e JS puro (Web App)
│   ├── electron/        # main.js (Desktop Windows)
│   ├── package.json
│   ├── electron-builder.config.json
│   ├── README.md
│   ├── LICENSE          # MIT (2026, FluxoCaixa Contributors)
│   └── .gitignore
└── dist/                # executável compilado para Windows (.exe)
```

## Como rodar

Pré-requisitos: Node.js 18+ e npm.

```bash
cd opensource
npm install
npm start
```

*(Dica: Você também pode abrir o arquivo `opensource/src/index.html` diretamente no navegador ou hospedá-lo como Web App no celular).*

## Gerar o executável do Windows (.exe)

```bash
cd opensource
npm run build:win
```

O aplicativo compilado será gerado automaticamente na pasta `../dist/`.

## Licença

MIT © 2026 FluxoCaixa Contributors.

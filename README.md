# FluxoCaixa

Aplicativo de controle de fluxo de caixa pessoal, com interface editorial em modo escuro, 100% offline e sem dependências de backend.

## Funcionalidades

- Cadastro de lançamentos de **Receita** e **Despesa** com valor, descrição, categoria e data.
- Edição e exclusão rápida de lançamentos diretamente no extrato.
- Saldo atual destacado na tela, com totais de entradas e saídas.
- Barra de comprometimento proporcional entre despesas e receitas.
- Histórico estilo tabela editorial, com filtro por tipo e busca em tempo real.
- Persistência local via `localStorage` — funciona 100% offline.
- Exportação de planilha `.csv` compatível com Excel e Google Planilhas.

## Estrutura do projeto

```text
fluxo-caixa-app/
├── opensource/          # Código-fonte aberto
│   ├── src/             # HTML, CSS e JS puro (Web App)
│   ├── electron/        # main.js (Desktop Windows)
│   ├── package.json
│   ├── electron-builder.config.json
│   ├── README.md
│   ├── LICENSE          # MIT (2026, FluxoCaixa Contributors)
│   └── .gitignore
└── dist/                # Executável compilado para Windows (.exe)
```

## Como rodar (Modo Desenvolvimento)

**Pré-requisitos:** Node.js 18+ e npm.

```bash
cd opensource
npm install
npm start
```

> **Nota para usuários de Node.js 26+:** Versões recentes do `npm` bloqueiam scripts de pós-instalação por padrão. Caso o `npm start` exiba o erro *"Electron failed to install correctly"*, aprove o pacote e reconstrua antes de iniciar:
> ```bash
> npm install-scripts approve electron
> npm rebuild electron
> npm start
> ```

*(Dica: Você também pode abrir o arquivo `opensource/src/index.html` diretamente em qualquer navegador sem precisar instalar o Node.js).*

## Gerar o executável do Windows (`.exe`)

```bash
cd opensource
npm run build:win
```

O aplicativo portátil será gerado na pasta `../dist/win-unpacked/`.

> **Aviso sobre erros de compilação no Windows (`winCodeSign` / Symlink):** Caso o `electron-builder` exiba erro de privilégio ao criar links simbólicos (`Cannot create symbolic link`), ative o **Modo de Desenvolvedor** nas configurações do Windows (*Configurações -> Privacidade e segurança -> Para desenvolvedores*) e rode o comando novamente.
>
> **Aviso do Windows SmartScreen:** Por ser um projeto independente sem assinatura digital paga da Microsoft, o Windows pode exibir uma tela de alerta ao abrir o `.exe` pela primeira vez. Basta clicar em **"Mais informações"** e depois em **"Executar assim mesmo"**.

## Isenção de Responsabilidade (Disclaimer)

Este software é fornecido **"como está" (as is)**, sob a Licença MIT, sem garantias de qualquer tipo, expressas ou implícitas. 

- Os autores e colaboradores **não se responsabilizam** por eventuais falhas técnicas, erros de ambiente/compilação, incompatibilidades de sistema ou perda de dados armazenados localmente no navegador (`localStorage`).
- Recomenda-se utilizar regularmente a função **"Exportar CSV"** do aplicativo para manter cópias de segurança externas dos seus registros financeiros.

## Licença

MIT © 2026 FluxoCaixa Contributors.

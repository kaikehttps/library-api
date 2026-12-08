# Diagrama de Arquitetura

Clean Architecture em quatro camadas. As setas indicam a direção da dependência: sempre para dentro, em direção ao domínio.

## Visão geral do sistema

Front-end, API e deploy. O Express serve o front-end estático e a API na mesma origem; na Vercel, o app Express roda como função serverless.

```mermaid
flowchart LR
    USER([Usuário no navegador])

    subgraph FRONT["Front-end — frontend/"]
        UI["index.html + app.js + style.css"]
    end

    OL[("Open Library API<br/>(capas e dados por ISBN)")]

    subgraph VERCEL["Vercel"]
        STATIC["Arquivos estáticos<br/>(front-end)"]
        FN["Função serverless<br/>api/index.js"]
    end

    subgraph LOCAL["Execução local"]
        SERVER["src/server.js<br/>(npm start, porta 3000)"]
    end

    APP{{"Express app<br/>src/app.js — createApp()"}}
    DB[("SQLite<br/>prisma/dev.db (local)<br/>demo.db copiado para /tmp (Vercel)")]

    USER --> UI
    UI -- "fetch /livros, /usuarios, /emprestimos" --> APP
    UI -- "fetch por ISBN" --> OL
    USER -- "/api-docs" --> APP
    STATIC -. serve .-> UI
    FN --> APP
    SERVER --> APP
    APP --> DB
```

## Camadas da API (Clean Architecture)

```mermaid
flowchart TD
    CLIENT([Cliente HTTP / Front-end]) --> ROUTES

    subgraph INTERFACES["Interfaces — src/interfaces"]
        ROUTES[Routes] --> MW["Middlewares (CORS, erros) + Validators Zod"]
        MW --> CTRL[Controllers]
    end

    subgraph APPLICATION["Application — src/application"]
        UC["Use Cases<br/>(livros, usuários, empréstimos)"]
    end

    subgraph DOMAIN["Domain — src/domain"]
        ENT["Entities: Book, User, Loan"]
        STR["Strategy + Factory Method<br/>(prazo de devolução)"]
        REPOI["Contratos de Repository"]
    end

    subgraph INFRA["Infrastructure — src/infrastructure"]
        REPOP["Repositórios Prisma"]
        PRISMA[Prisma Client]
    end

    subgraph TESTES["Testes — tests/"]
        REPOM["Repositórios em memória"]
    end

    DB[("SQLite")]
    CONTAINER{{"config/container.js<br/>Composition Root"}}
    SWAGGER[/"Swagger UI — /api-docs<br/>(src/docs/openapi.js)"/]
    FRONTSTATIC[/"Front-end estático<br/>(express.static)"/]

    CTRL --> UC
    UC --> ENT
    UC --> STR
    UC --> REPOI
    REPOP -. implementa .-> REPOI
    REPOM -. implementa .-> REPOI
    REPOP --> PRISMA --> DB
    CONTAINER -. injeta .-> CTRL
    CONTAINER -. injeta .-> UC
    CONTAINER -. instancia .-> REPOP
    REPOM -. "injetado via createApp()" .-> CONTAINER

    SWAGGER -.- ROUTES
    FRONTSTATIC -.- ROUTES
```

## Observações

- **Domínio puro:** `Book`, `User` e `Loan` não importam Prisma nem Express.
- **Testes:** os testes de integração chamam `createApp()` passando repositórios em memória no lugar dos de Prisma.
- **Vercel:** o sistema de arquivos é somente leitura e não persiste entre execuções. A função `api/index.js` copia o banco de demonstração (`prisma/demo.db`, criado e populado no build) para a pasta temporária. O que for cadastrado vale só naquela instância e volta ao estado do seed quando ela reinicia.

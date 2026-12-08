# Diagrama de Arquitetura

Clean Architecture em quatro camadas. As setas indicam a direção da dependência: sempre para dentro, em direção ao domínio.

```mermaid
flowchart TD
    CLIENT([Cliente HTTP / Frontend]) --> ROUTES

    subgraph INTERFACES["Interfaces — src/interfaces"]
        ROUTES[Routes] --> MW[Middlewares + Validators Zod]
        MW --> CTRL[Controllers]
    end

    subgraph APPLICATION["Application — src/application"]
        UC[Use Cases]
    end

    subgraph DOMAIN["Domain — src/domain"]
        ENT[Entities: Book, User, Loan]
        STR[Strategy + Factory Method]
        REPOI[Contratos de Repository]
    end

    subgraph INFRA["Infrastructure — src/infrastructure"]
        REPOP[Repositórios Prisma]
        PRISMA[Prisma Client]
    end

    DB[(SQLite)]
    CONTAINER{{"config/container.js<br/>Composition Root"}}

    CTRL --> UC
    UC --> ENT
    UC --> STR
    UC --> REPOI
    REPOP -. implementa .-> REPOI
    REPOP --> PRISMA --> DB
    CONTAINER -. injeta .-> CTRL
    CONTAINER -. injeta .-> UC
    CONTAINER -. instancia .-> REPOP

    SWAGGER[/Swagger UI — /api-docs/] -.- ROUTES
```

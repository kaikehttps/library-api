<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/logo-claro.png" />
  <img src="docs/logo.png" alt="Logo da Library API — ratinho leitor" width="180" />
</picture>

# 📚 Library API

### 🚀 [Acesse a aplicação no ar → library-api-gamma-pink.vercel.app](https://library-api-gamma-pink.vercel.app/)

[![Abrir aplicação](https://img.shields.io/badge/🌐_APLICAÇÃO_ONLINE-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://library-api-gamma-pink.vercel.app/)
[![Swagger](https://img.shields.io/badge/📖_DOCUMENTAÇÃO-Swagger-85EA2D?style=for-the-badge&logo=swagger&logoColor=black)](https://library-api-gamma-pink.vercel.app/api-docs)

</div>

---

> API REST para gerenciamento de biblioteca — livros, usuários e empréstimos —
> desenvolvida como projeto acadêmico aplicando Clean Architecture, DDD, SOLID e padrões de projeto.

![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.x-000000?style=flat-square&logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-6.x-2D3748?style=flat-square&logo=prisma&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-3.x-3E67B1?style=flat-square&logo=zod&logoColor=white)
![Jest](https://img.shields.io/badge/Jest-29.x-C21325?style=flat-square&logo=jest&logoColor=white)
![Swagger](https://img.shields.io/badge/Swagger-85EA2D?style=flat-square&logo=swagger&logoColor=black)
![ESLint](https://img.shields.io/badge/ESLint-9.x-4B32C3?style=flat-square&logo=eslint&logoColor=white)
![Prettier](https://img.shields.io/badge/Prettier-3.x-F7B93E?style=flat-square&logo=prettier&logoColor=black)
![License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)

---

## 🚦 Status do projeto

O projeto está em desenvolvimento. Esta tabela reflete **exatamente** o que já existe no código:

| Camada / Item                                             | Status       |
| --------------------------------------------------------- | ------------ |
| Configuração do projeto (ESLint, Prettier, Jest, scripts) | ✅ Concluído |
| Banco de dados (schema, migration, seed)                  | ✅ Concluído |
| Domínio — entidades `Book`, `User`, `Loan`                | ✅ Concluído |
| Domínio — Strategy + Factory Method                       | ✅ Concluído |
| Tratamento de erros — `AppError`                          | ✅ Concluído |
| Repositories (abstrações + implementações Prisma)         | ✅ Concluído |
| Use Cases (books / users / loans)                         | ✅ Concluído |
| Controllers, Routes e Middlewares                         | ✅ Concluído |
| `app.js` / `server.js` / container de dependências        | ✅ Concluído |
| Validação com Zod                                         | ✅ Concluído |
| Regra 3 (bloqueio por atraso) — desenvolvida com TDD      | ✅ Concluído |
| Documentação Swagger                                      | ✅ Concluído |
| Testes (Jest + Supertest)                                 | ✅ Concluído |

> ✅ Todos os itens planejados estão implementados. A API valida a entrada com Zod, aplica as
> 8 regras de negócio, tem documentação interativa em `/api-docs` e 76 testes automatizados.

---

## 📑 Índice

- [Sobre o projeto](#-sobre-o-projeto)
- [Funcionalidades](#-funcionalidades)
- [Regras de negócio](#-regras-de-negócio)
- [Tecnologias](#️-tecnologias)
- [Arquitetura](#️-arquitetura)
- [Padrões de projeto](#-padrões-de-projeto)
- [SOLID](#-solid)
- [Banco de dados](#️-banco-de-dados)
- [Endpoints](#-endpoints)
- [Swagger](#-swagger)
- [Testes](#-testes)
- [TDD](#-tdd)
- [Como executar](#-como-executar)
- [Estrutura do projeto](#-estrutura-do-projeto)
- [Integrantes](#-integrantes)
- [Contexto acadêmico](#-contexto-acadêmico)

---

## 📖 Sobre o projeto

Bibliotecas que controlam empréstimos manualmente enfrentam três problemas recorrentes:
não sabem quantos exemplares de um título ainda estão disponíveis, não conseguem impedir
que um usuário inadimplente leve mais livros, e não têm como aplicar prazos diferentes
para perfis diferentes de usuário.

A **Library API** resolve isso centralizando o acervo e os empréstimos em uma API REST.
O sistema controla o estoque de exemplares a cada empréstimo e devolução, calcula
automaticamente o prazo de devolução conforme o perfil do usuário e bloqueia operações
que violem as regras da biblioteca.

O objetivo acadêmico é demonstrar, em um domínio realista, a aplicação de
**Clean Architecture**, **DDD**, princípios **SOLID** e **padrões de projeto GoF/GRASP**.

---

## ✨ Funcionalidades

### Implementadas

- [x] Modelagem do acervo, dos usuários e dos empréstimos (entidades de domínio)
- [x] Controle de estoque de exemplares (baixa no empréstimo, retorno na devolução)
- [x] Cálculo automático do prazo de devolução conforme o tipo de usuário
- [x] Identificação de empréstimos em atraso
- [x] Bloqueio de devolução duplicada
- [x] Ajuste seguro da quantidade total de exemplares de um livro
- [x] Erros de negócio com status HTTP próprio (`AppError`)
- [x] Persistência em SQLite via Prisma (schema + migration)
- [x] Seed com dados de demonstração
- [x] CRUD de livros e de usuários via HTTP
- [x] Criação, consulta e listagem de empréstimos (com filtros por usuário, livro e status)
- [x] Endpoint de devolução
- [x] Limite de 3 empréstimos ativos por usuário
- [x] Tratamento global de erros (middleware)
- [x] Empréstimo e devolução gravados de forma atômica (empréstimo + estoque na mesma transação)
- [x] Bloqueio de novo empréstimo para quem tem empréstimo atrasado (Regra 3, via TDD)
- [x] Validação de entrada com Zod (erros `400` com a lista de campos inválidos)
- [x] Documentação Swagger (OpenAPI 3) em `/api-docs`
- [x] Testes automatizados — unitários (Jest) e de integração HTTP (Supertest)
- [x] Front-end (HTML/CSS/JS) integrado à API, com modo claro e modo escuro preto

---

## 📋 Regras de negócio

O domínio implementa as regras abaixo. A coluna **Onde está** aponta o arquivo real que contém cada uma:

| #   | Regra                                                              | Onde está                                          | Status                                               |
| --- | ------------------------------------------------------------------ | -------------------------------------------------- | ---------------------------------------------------- |
| 1   | Um usuário pode ter no máximo **3 empréstimos ativos** simultâneos | `Loan.js` → `LIMITE_EMPRESTIMOS_ATIVOS`, `CreateLoanUseCase.js` | ✅                                      |
| 2   | **Professor** tem prazo maior que **aluno**: 14 dias contra 7      | `StudentLoanStrategy.js`, `TeacherLoanStrategy.js` | ✅                                                   |
| 3   | Usuário com empréstimo **atrasado** não pode fazer novo empréstimo | `CreateLoanUseCase.js` → `#garantirSemAtraso()`    | ✅ (desenvolvida com [TDD](#-tdd))                   |
| 4   | Livro **sem exemplar disponível** não pode ser emprestado          | `Book.js` → `emprestarExemplar()`                  | ✅                                                   |
| 5   | Empréstimo **diminui em 1** a quantidade disponível                | `Book.js` → `emprestarExemplar()`                  | ✅                                                   |
| 6   | Devolução **aumenta em 1** a quantidade disponível                 | `Book.js` → `devolverExemplar()`                   | ✅                                                   |
| 7   | Empréstimo já devolvido **não pode ser devolvido novamente**       | `Loan.js` → `devolver()`                           | ✅                                                   |
| 8   | Empréstimo ativo vencido passa a ser considerado **ATRASADO**      | `Loan.js` → `estaAtrasado()` / `statusAtual()`     | ✅                                                   |

### Prazos de devolução

| Tipo de usuário | Prazo   |
| --------------- | ------- |
| `ALUNO`         | 7 dias  |
| `PROFESSOR`     | 14 dias |

### Detalhe de implementação — o status `ATRASADO`

O atraso **não é gravado no banco por uma rotina agendada**. Ele é derivado no momento da
consulta, comparando a data atual com a `dataDevolucaoPrevista`:

```js
statusAtual(dataReferencia = new Date()) {
  if (this.estaDevolvido()) return STATUS_EMPRESTIMO.DEVOLVIDO;
  return this.estaAtrasado(dataReferencia) ? STATUS_EMPRESTIMO.ATRASADO : STATUS_EMPRESTIMO.ATIVO;
}
```

Assim o sistema continua correto mesmo que a API fique dias sem ser usada, e o parâmetro
`dataReferencia` torna o comportamento testável sem depender do relógio da máquina.

---

## 🛠️ Tecnologias

| Tecnologia                               | Utilização                    | Status no projeto                 |
| ---------------------------------------- | ----------------------------- | --------------------------------- |
| **Node.js 18+**                          | Runtime                       | Em uso                            |
| **Express 4**                            | Framework HTTP / API REST     | Em uso                            |
| **Prisma 6**                             | ORM                           | Em uso                            |
| **SQLite**                               | Banco de dados                | Em uso                            |
| **Zod 3**                                | Validação de entrada          | Em uso                            |
| **Jest 29**                              | Testes unitários              | Em uso                            |
| **Supertest 7**                          | Testes de integração HTTP     | Em uso                            |
| **swagger-ui-express**                   | Documentação da API           | Em uso                            |
| **ESLint 9**                             | Análise estática              | Em uso                            |
| **Prettier 3**                           | Formatação de código          | Em uso                            |
| **dotenv**                               | Variáveis de ambiente         | Em uso                            |
| **nodemon**                              | Hot reload em desenvolvimento | Instalado                         |

---

## 🏗️ Arquitetura

O projeto segue **Clean Architecture em camadas**. A regra fundamental é que as dependências
apontam sempre **para dentro**: o domínio não conhece ninguém, e a infraestrutura é um
detalhe substituível.

> 📐 Diagramas UML: [Diagrama de Classes](docs/diagrama-de-classes.md) e
> [Diagrama de Arquitetura](docs/diagrama-de-arquitetura.md).

```
Request → Routes → Validators (Zod) → Controllers → Use Cases → Repositories → Prisma → SQLite
```

| Camada             | Pasta                | Responsabilidade                                   | Pode depender de       |
| ------------------ | -------------------- | -------------------------------------------------- | ---------------------- |
| **Domain**         | `src/domain`         | Entidades, regras de negócio, Strategies e Factory | Nada (JavaScript puro) |
| **Application**    | `src/application`    | Use Cases — orquestram domínio e repositórios      | Domínio e abstrações   |
| **Infrastructure** | `src/infrastructure` | Prisma Client e repositórios concretos             | Domínio e Prisma       |
| **Interfaces**     | `src/interfaces`     | Controllers, Routes, Middlewares, Validators       | Application            |

```mermaid
flowchart TD
    FRONT([Front-end — frontend/]) --> REQ([HTTP Request])
    REQ --> ROUTES[Routes]
    ROUTES --> VAL[Validators / Zod]
    VAL --> CTRL[Controllers]
    CTRL --> UC[Use Cases]
    UC --> REPO[Repositories]
    REPO --> PRISMA[Prisma Client]
    PRISMA --> DB[(SQLite)]

    UC --> DOM[Domain / Entities]
    UC --> STR[Strategies + Factory]

    classDef pronto fill:#166534,stroke:#0b3d20,color:#ffffff
    classDef pendente fill:#475569,stroke:#1e293b,color:#e2e8f0,stroke-dasharray: 5 5

    class FRONT,REQ,ROUTES,VAL,CTRL,UC,REPO,DOM,STR,PRISMA,DB pronto
```

> 🟩 verde = implementado. A validação com Zod fica entre as rotas e os controllers: dados inválidos
> são barrados com `400` antes de chegar aos Use Cases.

### Montagem das dependências

`src/config/container.js` é o **Composition Root**: o único ponto do sistema que conhece as
classes concretas. Ele cria os repositórios Prisma, injeta nos Use Cases e injeta os Use Cases
nos Controllers. Os testes podem chamar `createApp()` passando repositórios em memória no
lugar dos de Prisma.

### Por que o domínio não conhece o Prisma

As entidades `Book`, `User` e `Loan` são classes JavaScript puras. Elas não importam
Express nem Prisma, o que significa que as regras de negócio podem ser testadas sem
subir servidor e sem tocar no banco — e que trocar SQLite por PostgreSQL não altera
uma linha de regra de negócio.

---

## 🎯 Padrões de projeto

### Strategy (GoF) ✅

|              |                                                                                                                                      |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| **Problema** | O prazo de devolução muda conforme o tipo de usuário. Resolver com `if (tipo === 'PROFESSOR')` espalharia condicionais pelo sistema. |
| **Solução**  | Cada tipo de usuário tem uma estratégia com o mesmo contrato. Quem calcula o prazo é a estratégia, não o chamador.                   |
| **Onde**     | `src/domain/strategies/LoanDeadlineStrategy.js` (abstração), `StudentLoanStrategy.js` (7 dias), `TeacherLoanStrategy.js` (14 dias)   |
| **Por quê**  | Adicionar um novo perfil de usuário vira uma classe nova, sem alterar código existente.                                              |

A aritmética de datas fica na classe abstrata; cada estratégia concreta declara apenas o próprio prazo:

```js
class StudentLoanStrategy extends LoanDeadlineStrategy {
  getDiasDePrazo() {
    return DIAS_PRAZO_ALUNO; // 7
  }
}
```

### Factory Method (GoF) ✅

|              |                                                                                                                                     |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Problema** | Alguém precisa decidir **qual** estratégia usar. Se essa decisão ficar no Use Case, volta o `if/else` que o Strategy veio eliminar. |
| **Solução**  | Centralizar a seleção em uma fábrica que recebe o tipo do usuário e devolve a estratégia correta.                                   |
| **Onde**     | `src/domain/strategies/LoanStrategyFactory.js`                                                                                      |
| **Porquê**  | O Use Case pede a estratégia e recebe algo que respeita o contrato, sem conhecer as classes concretas.                              |

A seleção usa um mapa em vez de `switch`, o que torna a extensão trivial:

```js
const ESTRATEGIAS_POR_TIPO = {
  [TIPOS_USUARIO.ALUNO]: StudentLoanStrategy,
  [TIPOS_USUARIO.PROFESSOR]: TeacherLoanStrategy,
};
```

### Information Expert (GRASP) ✅

Quem sabe quantos exemplares existem é o próprio livro — então é o `Book` que controla a
baixa e o retorno de exemplares, protegendo a própria invariante:

```js
emprestarExemplar() {
  if (!this.temExemplarDisponivel()) {
    throw new AppError('Nao ha exemplares disponiveis deste livro para emprestimo.', 409);
  }
  this.quantidadeDisponivel -= 1;
}
```

### Repository (GRASP) ✅

|              |                                                                                                                                                  |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Problema** | Se o Use Case chamasse o Prisma direto, a regra de negócio ficaria presa ao banco e não poderia ser testada sem ele.                             |
| **Solução**  | Contratos no domínio (`BookRepository`, `UserRepository`, `LoanRepository`) e implementações Prisma na infraestrutura, que devolvem entidades.   |
| **Onde**     | `src/domain/repositories/` (contratos) e `src/infrastructure/repositories/` (`PrismaBookRepository`, `PrismaUserRepository`, `PrismaLoanRepository`) |
| **Detalhe**  | `registrarEmprestimo` e `registrarDevolucao` gravam o empréstimo e o estoque do livro na mesma transação (`prisma.$transaction`): tudo ou nada.   |

---

## 🧱 SOLID

| Princípio | Onde aparece hoje no código                                                                                                                                                               |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **SRP**   | Cada entidade cuida apenas das próprias invariantes: `Book` controla estoque, `Loan` controla status e devolução. O cálculo de prazo não está em nenhuma das duas — está nas estratégias. |
| **OCP**   | Incluir um perfil "BIBLIOTECARIO com 30 dias" exige uma classe nova e **uma linha** no mapa da `LoanStrategyFactory`. Nenhum código existente é alterado.                                 |
| **LSP**   | `StudentLoanStrategy` e `TeacherLoanStrategy` substituem `LoanDeadlineStrategy` sem quebrar nada: mesmo contrato, sem pré-condições adicionais.                                           |
| **ISP**   | A abstração `LoanDeadlineStrategy` expõe apenas o necessário — `getDiasDePrazo()` e `calcularDataDevolucao()`. Nenhuma estratégia é obrigada a implementar método que não usa.            |
| **DIP**   | Os Use Cases recebem os repositórios pelo construtor e dependem apenas dos contratos de `src/domain/repositories/`, nunca do Prisma. Quem escolhe as implementações é `src/config/container.js`. |

---

## 🗄️ Banco de dados

**SQLite** gerenciado pelo **Prisma ORM**. O banco é criado em `prisma/dev.db` pela migration.

### Entidades e relacionamentos

- Um **livro** pode ter vários empréstimos (1:N)
- Um **usuário** pode ter vários empréstimos (1:N)
- Um **empréstimo** pertence a exatamente um livro e um usuário

```mermaid
erDiagram
    books ||--o{ loans : "é emprestado em"
    users ||--o{ loans : "realiza"

    books {
        int id PK
        string titulo
        string autor
        string isbn UK
        string categoria
        int quantidadeTotal
        int quantidadeDisponivel
        string sinopse "opcional"
        datetime createdAt
        datetime updatedAt
    }

    users {
        int id PK
        string nome
        string matricula UK
        string email UK
        string tipo "ALUNO | PROFESSOR"
        datetime createdAt
        datetime updatedAt
    }

    loans {
        int id PK
        int livroId FK
        int usuarioId FK
        datetime dataEmprestimo
        datetime dataDevolucaoPrevista
        datetime dataDevolucaoReal "nullable"
        string status "ATIVO | DEVOLVIDO | ATRASADO"
        datetime createdAt
        datetime updatedAt
    }
```

### Por que `tipo` e `status` são `String` e não `enum`

O provider **SQLite não suporta `enum` no Prisma** — é uma limitação do banco, não do ORM.
Os valores válidos são garantidos em duas camadas:

1. **Domínio** — as constantes `TIPOS_USUARIO` e `STATUS_EMPRESTIMO` são a fonte da verdade;
2. **Borda da aplicação** — validação com `z.enum` antes de os dados chegarem ao Use Case.

### Chaves estrangeiras

As FKs usam `ON DELETE RESTRICT`: não é possível apagar um livro ou usuário que ainda
possua empréstimos registrados.

### Dados de demonstração (seed)

O seed popula o banco com um cenário preparado para demonstrar as regras de negócio:

| Registro                                | Serve para demonstrar                   |
| --------------------------------------- | --------------------------------------- |
| Aluno com 1 empréstimo ativo            | Prazo de 7 dias                         |
| Professor sem empréstimos               | Prazo de 14 dias                        |
| Aluno com empréstimo vencido há 20 dias | Bloqueio por atraso e status `ATRASADO` |
| Livro com `quantidadeDisponivel: 0`     | Bloqueio por falta de exemplar          |
| 23 livros (programação e mangás) e 5 usuários | Listagem, busca e filtros |

---

## 🔌 Endpoints

Com a API no ar (`npm run dev`), as rotas ficam em `http://localhost:3000`.

| Método   | Rota                            | Descrição                                                         | Respostas        |
| -------- | ------------------------------- | ----------------------------------------------------------------- | ---------------- |
| `GET`    | `/livros`                       | Lista os livros                                                   | 200              |
| `GET`    | `/livros/:id`                   | Busca um livro                                                    | 200, 400, 404    |
| `POST`   | `/livros`                       | Cadastra um livro                                                 | 201, 400, 409    |
| `PUT`    | `/livros/:id`                   | Atualiza um livro (só os campos enviados)                         | 200, 400, 404, 409 |
| `DELETE` | `/livros/:id`                   | Remove um livro sem empréstimos                                   | 204, 404, 409    |
| `GET`    | `/usuarios`                     | Lista os usuários                                                 | 200              |
| `GET`    | `/usuarios/:id`                 | Busca um usuário                                                  | 200, 400, 404    |
| `POST`   | `/usuarios`                     | Cadastra um usuário (`ALUNO` ou `PROFESSOR`)                      | 201, 400, 409    |
| `PUT`    | `/usuarios/:id`                 | Atualiza um usuário (só os campos enviados)                       | 200, 400, 404, 409 |
| `DELETE` | `/usuarios/:id`                 | Remove um usuário sem empréstimos                                 | 204, 404, 409    |
| `GET`    | `/emprestimos`                  | Lista empréstimos. Filtros: `usuarioId`, `livroId`, `status`      | 200, 400         |
| `GET`    | `/emprestimos/:id`              | Busca um empréstimo                                               | 200, 400, 404    |
| `POST`   | `/emprestimos`                  | Realiza um empréstimo (`livroId`, `usuarioId`)                    | 201, 400, 404, 409 |
| `PATCH`  | `/emprestimos/:id/devolucao`    | Registra a devolução                                              | 200, 404, 409    |

Os erros sempre voltam no formato `{ "erro": "mensagem" }`. Rotas inexistentes retornam `404`
e corpo JSON inválido retorna `400`.

Erros de validação (Zod) trazem também a lista dos campos com problema:

```json
{
  "erro": "Dados de entrada invalidos.",
  "detalhes": [
    { "campo": "isbn", "mensagem": "O campo isbn e obrigatorio." },
    { "campo": "quantidadeTotal", "mensagem": "O campo quantidadeTotal deve ser maior que zero." }
  ]
}
```

Campos que não fazem parte do schema são descartados — por exemplo, enviar `quantidadeDisponivel`
no cadastro de um livro não tem efeito, porque o estoque livre é calculado pela entidade `Book`.

Nas respostas de empréstimo, o campo `status` já vem calculado no momento da consulta
(`ATIVO`, `DEVOLVIDO` ou `ATRASADO`), junto com `diasDeAtraso`.

Exemplo:

```bash
curl -X POST http://localhost:3000/emprestimos \
  -H "Content-Type: application/json" \
  -d '{"livroId": 1, "usuarioId": 1}'
```

> ⚠️ Os ids dependem do banco. Consulte `GET /livros` e `GET /usuarios` para ver os ids reais
> depois de rodar o seed.

---

## 📚 Swagger

Com a API no ar, a documentação interativa fica em **http://localhost:3000/api-docs**.
Por ela é possível ver todos os endpoints, os formatos de entrada e saída, os possíveis
erros e testar as requisições direto no navegador. A especificação em JSON fica em
`/api-docs.json`.

A especificação OpenAPI 3 está em `src/docs/openapi.js`. Ela foi escrita à mão porque o
`swagger-autogen` analisa o código de forma estática e não consegue seguir rotas montadas
por funções que recebem o controller (`bookRoutes(bookController)`). Os enums (`tipo`,
`status`) são importados do domínio, então a documentação acompanha o código.

Para exportar a especificação para um arquivo (útil para importar no Postman ou Insomnia):

```bash
npm run swagger   # gera swagger.json na raiz (ignorado pelo git)
```

---

## 🧪 Testes

**76 testes** em 7 arquivos, todos passando. Nenhum deles precisa de banco de dados: os testes
usam repositórios em memória (`tests/helpers/inMemoryRepositories.js`) que implementam os
mesmos contratos dos repositórios Prisma. É o DIP na prática — a infraestrutura é trocada sem
alterar nenhuma regra de negócio.

| Arquivo                                                  | Tipo       | O que cobre                                                     |
| -------------------------------------------------------- | ---------- | --------------------------------------------------------------- |
| `tests/unit/entities/Book.test.js`                       | Unitário   | Regras 4, 5 e 6 e ajuste da quantidade total                    |
| `tests/unit/entities/Loan.test.js`                       | Unitário   | Regras 7 e 8 (devolução, status `ATRASADO`, dias de atraso)     |
| `tests/unit/strategies/LoanStrategies.test.js`           | Unitário   | Regra 2, Strategy e Factory Method                              |
| `tests/unit/useCases/CreateLoanUseCase.regra3.test.js`   | Unitário   | Regra 3 — escrito antes da implementação ([TDD](#-tdd))         |
| `tests/unit/useCases/loanUseCases.test.js`               | Unitário   | Empréstimo, devolução, listagem e filtros                       |
| `tests/unit/useCases/bookAndUserUseCases.test.js`        | Unitário   | CRUD de livros e usuários, unicidade e remoção bloqueada        |
| `tests/integration/api.test.js`                          | Integração | Requisições HTTP reais (Supertest): rotas, Zod, erros e Swagger |

Os testes de integração chamam `createApp(repositoriosEmMemoria)`: a requisição passa por
rotas → validação Zod → controllers → use cases, exatamente como em produção.

Cobertura atual (`npm run test:coverage`): **88% das linhas**, contra o mínimo de 40%.
O que fica de fora são os repositórios Prisma e as classes abstratas dos repositórios, que só
seriam exercitados por testes contra um banco real.

O Jest está configurado em `jest.config.js`, com:

- ambiente `node`;
- busca por arquivos em `tests/**/*.test.js`;
- limite mínimo de cobertura de **40%** — o comando de cobertura falha se ficar abaixo disso;
- `src/server.js` e `src/infrastructure/database/prisma.js` fora da medição, por serem apenas bootstrap.

Comandos disponíveis no `package.json`:

```bash
npm test              # executa os testes
npm run test:watch    # modo watch
npm run test:coverage # gera o relatório de cobertura
```

---

## 🔴🟢 TDD

A **Regra 3** — _"usuário com empréstimo atrasado não pode realizar novo empréstimo"_ — foi
desenvolvida com TDD, no `CreateLoanUseCase`.

### 🔴 Red

Primeiro foi escrito `tests/unit/useCases/CreateLoanUseCase.regra3.test.js`, com 4 cenários.
As datas são passadas explicitamente ao Use Case, então o teste não depende do relógio:

| Cenário                                                 | Esperado      |
| ------------------------------------------------------- | ------------- |
| Usuário com empréstimo atrasado tenta novo empréstimo   | `409`         |
| Empréstimo bloqueado por atraso não dá baixa no estoque | estoque igual |
| Empréstimo em aberto, mas ainda no prazo                | permitido     |
| O empréstimo atrasado foi devolvido                     | permitido     |

Executado antes da implementação, o resultado foi:

```text
Tests:       2 failed, 2 passed, 4 total

  ● bloqueia novo emprestimo (409) quando o usuario tem emprestimo atrasado
    Received promise resolved instead of rejected
```

Os dois cenários de bloqueio falharam (o empréstimo era criado normalmente). Os dois cenários
"permitido" já passavam, o que é esperado: eles garantem que a regra nova não bloqueie demais.

### 🟢 Green

A implementação mínima para os testes passarem foi uma verificação no `CreateLoanUseCase`,
reaproveitando a entidade `Loan` (Regra 8) para saber se cada empréstimo em aberto está atrasado:

```js
if (emprestimosEmAberto.some((emprestimo) => emprestimo.estaAtrasado(dataEmprestimo))) {
  throw new AppError('O usuario possui emprestimo atrasado e nao pode realizar novo emprestimo.', 409);
}
```

```text
Tests:       4 passed, 4 total
```

### 🔵 Refactor

Com os testes verdes, as verificações das regras 1 e 3 saíram do corpo do `execute` e foram
para métodos privados com nome próprio. O `execute` passou a ser lido como uma sequência de regras:

```js
const emprestimosEmAberto = await this.loanRepository.findNaoDevolvidosByUsuarioId(usuarioId);
this.#garantirLimiteDeEmprestimos(emprestimosEmAberto); // Regra 1
this.#garantirSemAtraso(emprestimosEmAberto, dataEmprestimo); // Regra 3
```

Os 4 testes continuaram passando depois da refatoração. A regra também é verificada de ponta a
ponta em `tests/integration/api.test.js`, onde `POST /emprestimos` retorna `409`.

---

## 🚀 Como executar

### Pré-requisitos

- Node.js 18 ou superior
- npm

### 1. Clonar e instalar

```bash
git clone https://github.com/kaikehttps/library-api.git
cd library-api
npm install
```

### 2. Configurar as variáveis de ambiente

Copie o modelo `.env.example` para `.env`:

```bash
# Windows (PowerShell)
Copy-Item .env.example .env

# Linux / macOS
cp .env.example .env
```

O `.env` não vem no repositório porque está no `.gitignore` — arquivos de ambiente não devem ser versionados.
O conteúdo do modelo é:

```env
# Conexão do Prisma com o SQLite.
# O caminho é relativo à pasta "prisma/", então o banco é criado em prisma/dev.db
DATABASE_URL="file:./dev.db"

# Porta HTTP da API
PORT=3000

# Ambiente de execução (development | test | production)
NODE_ENV=development
```

Atalho para criar o arquivo já preenchido:

```bash
# Windows (PowerShell)
@('DATABASE_URL="file:./dev.db"', 'PORT=3000', 'NODE_ENV=development') | Set-Content -Encoding utf8 .env

# Linux / macOS
printf 'DATABASE_URL="file:./dev.db"\nPORT=3000\nNODE_ENV=development\n' > .env
```

### 3. Preparar o banco de dados

```bash
npx prisma generate     # gera o Prisma Client
npx prisma migrate dev  # cria o banco e aplica as migrations (inclui a coluna `sinopse`)
npm run seed            # popula com dados de demonstração
```

### 4. Qualidade de código

```bash
npm run lint         # verifica problemas
npm run lint:fix     # corrige automaticamente
npm run format       # formata com Prettier
npm run format:check # apenas verifica a formatação
```

### 5. Subir a API

```bash
npm run dev   # desenvolvimento, com hot reload (nodemon)
npm start     # produção
```

Com a API no ar:

| O quê                     | Endereço                           |
| ------------------------- | ---------------------------------- |
| **Front-end**             | http://localhost:3000              |
| Documentação interativa   | http://localhost:3000/api-docs     |

O front-end (pasta `frontend/`) é servido pelo próprio Express, na mesma origem da API, e
consome os endpoints reais: todos os dados vêm do banco e todas as regras de negócio (limite de
3 empréstimos, bloqueio por atraso, estoque, prazo por tipo de usuário) são aplicadas pela API —
a tela só exibe as mensagens de erro que ela devolve. O botão de tema alterna entre claro e escuro
(preto) e a escolha fica salva no navegador.

As **capas dos livros** são as reais: o front busca a imagem pelo ISBN no
[Open Library](https://openlibrary.org/dev/docs/api/covers), sem guardar nada no banco — um livro
cadastrado com um ISBN válido já ganha a capa sozinho. Sem internet, ou para ISBNs sem capa, o
front mostra uma capa gerada com o título e o autor.

O **verso** (visível ao girar o livro 3D) também vem pelo ISBN, nesta ordem:

1. uma foto sua em `frontend/assets/versos/<isbn>.jpg` (ex.: `9780321125217.jpg`), se existir;
2. a **contracapa real do Google Books**, buscada pelo ISBN;
3. se o livro não tiver contracapa em nenhuma das duas, uma contracapa **gerada** com a sinopse
   (campo opcional `sinopse`, até 600 caracteres), editora e páginas (Open Library), a cor média
   da capa e um **código de barras EAN-13 desenhado a partir do ISBN**.

O catálogo do seed (`prisma/catalogo.js`) só inclui livros que têm **capa e contracapa reais**
confirmadas pelo ISBN, uma edição de cada. A contracapa do Google Books só é confiável no tamanho
padrão (128 px de largura), por isso ela aparece um pouco suave. Imagens de capa: Open Library;
contracapas: Google Books.

Os livros são **3D** (CSS puro, sem biblioteca): na grade o livro inclina para onde o mouse está e,
ao abrir um livro, dá para **arrastar para girá-lo** (ou usar as setas do teclado e os botões
Capa / Lombada / Verso / Páginas). O giro automático para assim que você pega no livro e respeita a
preferência de "reduzir movimento" do sistema.

Para ter dados na tela, rode o seed antes (`npm run seed`). O CORS está liberado, então abrir
`frontend/index.html` direto do disco também funciona, desde que a API esteja em `localhost:3000`.

### 6. Testes

```bash
npm test              # executa os testes
npm run test:coverage # testes + relatório de cobertura
```

### 7. Deploy na Vercel

O projeto está publicado em **https://library-api-gamma-pink.vercel.app** (front-end, API e `/api-docs`).
Para publicar de novo, na raiz do projeto: `npx vercel deploy --prod`.

Como funciona: `vercel.json` serve a pasta `frontend/` como site estático e encaminha as rotas da API
(`/livros`, `/usuarios`, `/emprestimos`, `/api-docs`) para a função `api/index.js`, que exporta o mesmo app
Express usado localmente. No *build* (`npm run vercel-build`) o Prisma gera o client, aplica as migrations e
roda o seed num banco `prisma/demo.db`, que vai junto com a função.

> ⚠️ **Os dados não são permanentes.** A Vercel não guarda arquivos entre execuções, então o banco SQLite
> é copiado para a pasta temporária de cada instância. O que for cadastrado no site publicado vale só para
> aquela instância e volta ao estado do seed quando ela reinicia. É suficiente para demonstração; para
> dados permanentes seria preciso trocar o SQLite por um banco hospedado (Postgres, Turso...).

### Utilitário

```bash
npx prisma studio  # interface visual para inspecionar o banco
```

---

## 📁 Estrutura do projeto

Árvore real do repositório:

```text
library-api/
├── prisma/
│   ├── migrations/
│   │   └── 20260914173406_init/
│   │       └── migration.sql
│   ├── schema.prisma
│   └── seed.js
│
├── src/
│   ├── app.js                   (monta o Express, sem abrir porta)
│   ├── server.js                (abre a porta HTTP)
│   │
│   ├── docs/
│   │   └── openapi.js           (especificação Swagger / OpenAPI 3)
│   │
│   ├── domain/
│   │   ├── entities/
│   │   │   ├── Book.js
│   │   │   ├── Loan.js
│   │   │   └── User.js
│   │   ├── repositories/
│   │   │   ├── BookRepository.js
│   │   │   ├── LoanRepository.js
│   │   │   └── UserRepository.js
│   │   └── strategies/
│   │       ├── LoanDeadlineStrategy.js
│   │       ├── LoanStrategyFactory.js
│   │       ├── StudentLoanStrategy.js
│   │       └── TeacherLoanStrategy.js
│   │
│   ├── application/
│   │   └── useCases/
│   │       ├── books/           (Create, List, GetById, Update, Delete)
│   │       ├── loans/           (Create, Return, List, GetById)
│   │       └── users/           (Create, List, GetById, Update, Delete)
│   │
│   ├── infrastructure/
│   │   ├── database/
│   │   │   └── prisma.js
│   │   └── repositories/
│   │       ├── PrismaBookRepository.js
│   │       ├── PrismaLoanRepository.js
│   │       └── PrismaUserRepository.js
│   │
│   ├── interfaces/
│   │   ├── controllers/         (Book, User, Loan, parseId)
│   │   ├── middlewares/         (asyncHandler, errorHandler, notFound, validate, cors)
│   │   ├── routes/              (livros, usuarios, emprestimos, index)
│   │   └── validators/          (schemas Zod de livros, usuários e empréstimos)
│   │
│   ├── utils/
│   │   └── errors/
│   │       └── AppError.js
│   │
│   └── config/
│       └── container.js         (injeção de dependências)
│
├── frontend/                    (index.html, app.js, style.css, assets/ratinho-leitor.svg)
│
├── tests/
│   ├── helpers/
│   │   └── inMemoryRepositories.js
│   ├── integration/
│   │   └── api.test.js
│   └── unit/
│       ├── entities/            (Book, Loan)
│       ├── strategies/          (Strategy + Factory)
│       └── useCases/            (livros, usuários, empréstimos, Regra 3)
│
├── docs/
│   └── relatorio-library-api.html
├── .gitignore
├── .prettierrc
├── .prettierignore
├── eslint.config.js
├── jest.config.js
├── package.json
├── swagger.js                   (npm run swagger: exporta swagger.json)
└── README.md
```

### Decisões de estrutura

- **`src/domain/repositories/`** — guarda os contratos dos repositórios. Ter as abstrações como arquivos concretos é o que torna a inversão de dependência verificável, e não apenas uma intenção.
- **`src/config/`** — guarda a composição central das dependências (`container.js`). Fica fora de `interfaces/` para não misturar tratamento de HTTP com montagem de objetos.
- **`AppError` em `src/utils/errors/`** — módulo transversal sem dependências, podendo ser usado tanto pelo domínio quanto pelas demais camadas sem violar a regra de dependência.

---

## 👥 Integrantes

- Kaike Ferreira Alves
- Pedro Victor da Silva Lima

---

## 🎓 Contexto acadêmico

Projeto desenvolvido como atividade acadêmica, com foco na aplicação prática de:

- APIs REST
- Clean Architecture
- Domain-Driven Design (DDD)
- Princípios SOLID
- Padrões de projeto GoF e GRASP
- Test-Driven Development (TDD)
- Documentação de APIs

---

<div align="center">

Licenciado sob **MIT**

</div>

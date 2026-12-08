# Diagrama de Classes

Classes do domínio, contratos de repositório, Strategy + Factory Method e Use Cases de empréstimo.

```mermaid
classDiagram
    direction LR

    class Book {
        +id
        +titulo
        +autor
        +isbn
        +categoria
        +quantidadeTotal
        +quantidadeDisponivel
        +sinopse
        +temExemplarDisponivel() bool
        +emprestarExemplar()
        +devolverExemplar()
        +exemplaresEmprestados() int
        +alterarQuantidadeTotal(n)
    }

    class User {
        +id
        +nome
        +matricula
        +email
        +tipo
        +isProfessor() bool
        +isAluno() bool
    }

    class Loan {
        +id
        +livroId
        +usuarioId
        +dataEmprestimo
        +dataDevolucaoPrevista
        +dataDevolucaoReal
        +status
        +estaDevolvido() bool
        +estaAtrasado(data) bool
        +statusAtual(data) string
        +devolver(data)
        +diasDeAtraso(data) int
    }

    class LoanDeadlineStrategy {
        <<abstract>>
        +getDiasDePrazo() int
        +calcularDataDevolucao(data) Date
    }
    class StudentLoanStrategy {
        +getDiasDePrazo() int
    }
    class TeacherLoanStrategy {
        +getDiasDePrazo() int
    }
    class LoanStrategyFactory {
        +create(tipoUsuario)$ LoanDeadlineStrategy
    }

    class BookRepository {
        <<interface>>
        +findAll()
        +findById(id)
        +findByIsbn(isbn)
        +create(book)
        +update(book)
        +delete(id)
    }
    class UserRepository {
        <<interface>>
        +findAll()
        +findById(id)
        +findByMatricula(m)
        +findByEmail(e)
        +create(user)
        +update(user)
        +delete(id)
    }
    class LoanRepository {
        <<interface>>
        +findAll(filtros)
        +findById(id)
        +findNaoDevolvidosByUsuarioId(id)
        +existsByLivroId(id)
        +existsByUsuarioId(id)
        +registrarEmprestimo(loan, book)
        +registrarDevolucao(loan, book)
    }

    class PrismaBookRepository
    class PrismaUserRepository
    class PrismaLoanRepository

    class CreateLoanUseCase {
        +execute(livroId, usuarioId, data)
        -garantirLimiteDeEmprestimos()
        -garantirSemAtraso()
    }
    class ReturnLoanUseCase {
        +execute(id)
    }
    class LoanController

    LoanDeadlineStrategy <|-- StudentLoanStrategy
    LoanDeadlineStrategy <|-- TeacherLoanStrategy
    LoanStrategyFactory ..> LoanDeadlineStrategy : cria
    LoanStrategyFactory ..> StudentLoanStrategy
    LoanStrategyFactory ..> TeacherLoanStrategy

    BookRepository <|.. PrismaBookRepository
    UserRepository <|.. PrismaUserRepository
    LoanRepository <|.. PrismaLoanRepository

    Loan "*" --> "1" Book : livroId
    Loan "*" --> "1" User : usuarioId

    LoanController --> CreateLoanUseCase
    LoanController --> ReturnLoanUseCase
    CreateLoanUseCase --> LoanRepository
    CreateLoanUseCase --> BookRepository
    CreateLoanUseCase --> UserRepository
    CreateLoanUseCase ..> LoanStrategyFactory
    ReturnLoanUseCase --> LoanRepository
    ReturnLoanUseCase --> BookRepository
```

const { PrismaBookRepository } = require('../infrastructure/repositories/PrismaBookRepository');
const { PrismaUserRepository } = require('../infrastructure/repositories/PrismaUserRepository');
const { PrismaLoanRepository } = require('../infrastructure/repositories/PrismaLoanRepository');

const { CreateBookUseCase } = require('../application/useCases/books/CreateBookUseCase');
const { ListBooksUseCase } = require('../application/useCases/books/ListBooksUseCase');
const { GetBookByIdUseCase } = require('../application/useCases/books/GetBookByIdUseCase');
const { UpdateBookUseCase } = require('../application/useCases/books/UpdateBookUseCase');
const { DeleteBookUseCase } = require('../application/useCases/books/DeleteBookUseCase');

const { CreateUserUseCase } = require('../application/useCases/users/CreateUserUseCase');
const { ListUsersUseCase } = require('../application/useCases/users/ListUsersUseCase');
const { GetUserByIdUseCase } = require('../application/useCases/users/GetUserByIdUseCase');
const { UpdateUserUseCase } = require('../application/useCases/users/UpdateUserUseCase');
const { DeleteUserUseCase } = require('../application/useCases/users/DeleteUserUseCase');

const { CreateLoanUseCase } = require('../application/useCases/loans/CreateLoanUseCase');
const { ReturnLoanUseCase } = require('../application/useCases/loans/ReturnLoanUseCase');
const { ListLoansUseCase } = require('../application/useCases/loans/ListLoansUseCase');
const { GetLoanByIdUseCase } = require('../application/useCases/loans/GetLoanByIdUseCase');

const { BookController } = require('../interfaces/controllers/BookController');
const { UserController } = require('../interfaces/controllers/UserController');
const { LoanController } = require('../interfaces/controllers/LoanController');

/**
 * COMPOSITION ROOT: o unico lugar do sistema que conhece as classes concretas.
 *
 * Aqui os repositorios Prisma sao criados e injetados nos Use Cases, que por
 * sua vez sao injetados nos Controllers. Os testes podem chamar esta funcao
 * passando repositorios em memoria no lugar dos de Prisma.
 */
function buildContainer({
  bookRepository = new PrismaBookRepository(),
  userRepository = new PrismaUserRepository(),
  loanRepository = new PrismaLoanRepository(),
} = {}) {
  const repos = { bookRepository, userRepository, loanRepository };

  const bookController = new BookController({
    createBook: new CreateBookUseCase(repos),
    listBooks: new ListBooksUseCase(repos),
    getBookById: new GetBookByIdUseCase(repos),
    updateBook: new UpdateBookUseCase(repos),
    deleteBook: new DeleteBookUseCase(repos),
  });

  const userController = new UserController({
    createUser: new CreateUserUseCase(repos),
    listUsers: new ListUsersUseCase(repos),
    getUserById: new GetUserByIdUseCase(repos),
    updateUser: new UpdateUserUseCase(repos),
    deleteUser: new DeleteUserUseCase(repos),
  });

  const loanController = new LoanController({
    createLoan: new CreateLoanUseCase(repos),
    returnLoan: new ReturnLoanUseCase(repos),
    listLoans: new ListLoansUseCase(repos),
    getLoanById: new GetLoanByIdUseCase(repos),
  });

  return { bookController, userController, loanController };
}

module.exports = { buildContainer };

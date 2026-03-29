# Express + Prisma + PostgreSQL API

API REST construída com **Node.js**, **Express**, **TypeScript**, **Prisma ORM** e **PostgreSQL**. Inclui gerenciamento de usuários e posts, paginação, tratamento de erros centralizado e testes automatizados.

---

## Tecnologias

| Tecnologia       | Versão   |
| ---------------- | -------- |
| Node.js          | >= 18    |
| TypeScript       | ^6       |
| Express          | ^5       |
| Prisma ORM       | ^7       |
| PostgreSQL       | 17       |
| Jest + Supertest | ^30 / ^7 |
| Docker           | qualquer |

---

## Pré-requisitos

- [Node.js](https://nodejs.org/) >= 18
- [Docker](https://www.docker.com/) e Docker Compose
- [npm](https://www.npmjs.com/)

---

## Instalação

```bash
# Clone o repositório
git clone <url-do-repositorio>
cd node-postgres-prisma

# Instale as dependências
npm install
```

---

## Variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto com o seguinte conteúdo:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/prisma"
PORT=3000
```

> O valor de `DATABASE_URL` corresponde às configurações padrão definidas no `docker-compose.yml`.

---

## Banco de dados (Docker)

Suba o container do PostgreSQL:

```bash
docker compose up -d
```

Isso cria um container chamado `postgres` na porta `5432` com:

- **Usuário:** `postgres`
- **Senha:** `postgres`
- **Banco:** `prisma`

---

## Migrations (Prisma)

Após o banco estar rodando, execute as migrations para criar as tabelas:

```bash
npm run prisma:migrate
```

Para gerar o Prisma Client manualmente:

```bash
npm run prisma:generate
```

Para abrir o Prisma Studio (painel visual do banco):

```bash
npm run prisma:studio
```

---

## Rodando o servidor

### Modo desenvolvimento (com hot-reload)

```bash
npm run dev
```

O servidor será iniciado em `http://localhost:3000`.

### Build para produção

```bash
npm run watch
```

Os arquivos compilados são gerados na pasta `lib/`.

---

## Endpoints da API

### Health check

| Método | Rota    | Descrição                         |
| ------ | ------- | --------------------------------- |
| `GET`  | `/ping` | Verifica se o servidor está no ar |

**Resposta:**

```json
{ "pong": true }
```

---

### Usuários — `/users`

| Método   | Rota            | Descrição                            |
| -------- | --------------- | ------------------------------------ |
| `POST`   | `/users`        | Cria um usuário (com post inicial)   |
| `POST`   | `/users/batch`  | Cria múltiplos usuários              |
| `GET`    | `/users`        | Lista usuários (com paginação)       |
| `GET`    | `/users/:email` | Busca usuário pelo e-mail            |
| `PUT`    | `/users/:id`    | Atualiza um usuário                  |
| `PATCH`  | `/users`        | Cria ou atualiza um usuário (upsert) |
| `DELETE` | `/users/:id`    | Remove um usuário                    |

#### `POST /users`

```json
// Body
{ "name": "João Silva", "email": "joao@example.com" }

// Resposta 201
{ "user": { "id": "uuid", "name": "João Silva", "email": "joao@example.com" } }
```

#### `POST /users/batch`

```json
// Body
{
  "users": [
    { "name": "Maria", "email": "maria@example.com" },
    { "name": "Carlos", "email": "carlos@example.com" }
  ]
}

// Resposta 201
{ "results": { "count": 2 } }
```

#### `GET /users`

Suporta filtragem e paginação via query params:

```
GET /users?page=1&pageSize=10
GET /users?name=joão&page=1&pageSize=5
```

```json
// Resposta 200
{
  "users": [{ "id": "uuid", "name": "João", "email": "joao@example.com", "posts": [] }],
  "page": 1,
  "pageSize": 10
}
```

#### `GET /users/:email`

```
GET /users/joao@example.com
```

#### `PUT /users/:id`

```json
// Body
{ "name": "João Atualizado" }

// Resposta 200
{ "user": { "id": "uuid", "name": "João Atualizado", "email": "joao@example.com" } }
```

#### `PATCH /users` (upsert)

```json
// Body
{ "name": "João", "email": "joao@example.com" }
```

Cria o usuário se não existir; atualiza se já existir (baseado no e-mail).

#### `DELETE /users/:id`

Resposta: `204 No Content`

---

## Modelos do banco de dados

### User

| Campo       | Tipo                | Descrição           |
| ----------- | ------------------- | ------------------- |
| `id`        | `String (UUID)`     | Identificador único |
| `name`      | `String`            | Nome do usuário     |
| `email`     | `String`            | E-mail único        |
| `role`      | `Role (USER/ADMIN)` | Papel do usuário    |
| `status`    | `Boolean`           | Ativo/Inativo       |
| `posts`     | `Post[]`            | Posts do usuário    |
| `createdAt` | `DateTime`          | Data de criação     |
| `updatedAt` | `DateTime`          | Data de atualização |

### Post

| Campo       | Tipo            | Descrição            |
| ----------- | --------------- | -------------------- |
| `id`        | `String (UUID)` | Identificador único  |
| `title`     | `String`        | Título               |
| `subtitle`  | `String?`       | Subtítulo (opcional) |
| `content`   | `String`        | Conteúdo             |
| `published` | `Boolean`       | Publicado            |
| `userId`    | `String`        | FK do usuário        |
| `createdAt` | `DateTime`      | Data de criação      |
| `updatedAt` | `DateTime`      | Data de atualização  |

---

## Tratamento de erros

Todos os erros são tratados centralmente pelo middleware `errorHandler`. Os erros operacionais utilizam a classe `AppError`:

```ts
throw new AppError(404, 'User not found.');
```

**Formato da resposta de erro:**

```json
{ "error": "Mensagem descritiva do erro." }
```

Rotas não encontradas retornam `404` automaticamente via middleware `notFound`.

---

## Testes

Os testes cobrem **controllers** e **services**, utilizando mocks para isolar a camada de banco de dados.

```bash
# Executar todos os testes
npm test

# Modo watch
npm run test:watch
```

Estrutura dos testes:

```
src/__tests__/
  controllers/
    user.controller.test.ts   # Testes de integração dos endpoints (Supertest)
  services/
    user.service.test.ts      # Testes unitários dos services
```

---

## Estrutura do projeto

```
src/
├── app.ts                  # Configuração do Express
├── server.ts               # Inicialização do servidor
├── prisma.config.ts        # Configuração do Prisma
├── controllers/
│   └── user.controller.ts  # Handlers das rotas de usuário
├── services/
│   └── user.ts             # Lógica de negócio
├── routes/
│   ├── index.ts            # Router principal
│   └── user.routes.ts      # Rotas de usuário
├── middlewares/
│   ├── errorHandler.ts     # Tratamento centralizado de erros
│   └── notFound.ts         # Rota 404
├── errors/
│   └── AppError.ts         # Classe de erro customizado
├── libs/
│   └── prisma.ts           # Instância do Prisma Client
├── generated/
│   └── prisma/             # Tipos gerados pelo Prisma
└── __tests__/              # Testes automatizados
prisma/
├── schema.prisma           # Schema do banco de dados
└── migrations/             # Histórico de migrations
```

---

## Scripts disponíveis

| Comando                   | Descrição                                     |
| ------------------------- | --------------------------------------------- |
| `npm run dev`             | Inicia em modo desenvolvimento com hot-reload |
| `npm run watch`           | Compila o TypeScript em modo watch            |
| `npm test`                | Executa os testes                             |
| `npm run test:watch`      | Executa os testes em modo watch               |
| `npm run prisma:migrate`  | Executa as migrations do banco                |
| `npm run prisma:generate` | Gera o Prisma Client                          |
| `npm run prisma:studio`   | Abre o painel visual do banco                 |

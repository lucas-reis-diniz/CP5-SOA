# SisHotel - Sistema de Reserva de Hotel

API REST para gestao de reservas de hotel com check-in e check-out.  
**CP2 - Arquitetura Orientada a Servico (FIAP 3ESPS - 2026)**

---

## Stack e Tecnologias

| Camada        | Tecnologia                        |
|---------------|-----------------------------------|
| Runtime       | Node.js 18+ / TypeScript 5        |
| Framework     | Express 4                         |
| Banco de Dados| SQLite (via sql.js, in-memory)    |
| Validacao     | class-validator + class-transformer |
| Documentacao  | Swagger UI (swagger-ui-express)   |
| IDs           | UUID v4                           |

---

## Como executar localmente

### Pre-requisitos

- Node.js >= 18
- npm >= 9

### Passos

```bash
# 1. Clonar o repositorio
git clone <url-do-repo>
cd sishotel

# 2. Instalar dependencias
npm install

# 3. Compilar TypeScript
npm run build

# 4. Copiar arquivos SQL para dist (necessario para migracoes e seeds)
cp -r src/database/migrations dist/database/
cp -r src/database/seeds dist/database/

# 5. Iniciar o servidor
npm start
```

O servidor roda em **http://localhost:3000** por padrao (variavel `PORT` configuravel).

Ao iniciar, o servidor automaticamente:
1. Cria as tabelas (migracao `V1__init_schema.sql`)
2. Insere dados iniciais (seed com 3 hospedes, 5 quartos e 1 reserva)

### Swagger UI

Acesse **http://localhost:3000/api-docs** para ver e testar todos os endpoints interativamente.

---

## Configuracao do Banco de Dados

O projeto usa **SQLite in-memory** via `sql.js` (WebAssembly puro, sem dependencia nativa). O banco e recriado a cada reinicio do servidor com migracoes e seeds automaticos.

### Migracoes

Os scripts de migracao ficam em `src/database/migrations/` e seguem o padrao de versionamento:

```
src/database/migrations/
  V1__init_schema.sql    # Criacao das tabelas guests, rooms, reservations
```

### Seeds

Dados iniciais ficam em `src/database/seeds/seed.sql` e sao carregados automaticamente.

---

## Estrutura do Projeto (Arquitetura MVC - 3 Camadas)

```
src/
  config/
    database.ts          # Conexao SQLite (sql.js)
    swagger.ts           # Especificacao OpenAPI 3.0 completa
  controllers/           # Camada de apresentacao (HTTP)
    guest.controller.ts
    room.controller.ts
    reservation.controller.ts
  services/              # Camada de dominio (regras de negocio)
    guest.service.ts
    room.service.ts
    reservation.service.ts
  repositories/          # Camada de persistencia (acesso a dados)
    guest.repository.ts
    room.repository.ts
    reservation.repository.ts
  dtos/                  # Data Transfer Objects com validacao
    guest.dto.ts
    room.dto.ts
    reservation.dto.ts
  exceptions/            # Excecoes de negocio tipadas
    index.ts
  middlewares/
    errorHandler.ts      # Tratamento de erros centralizado
    validateBody.ts      # Validacao automatica via class-validator
  routes/                # Definicao de rotas Express
    guest.routes.ts
    room.routes.ts
    reservation.routes.ts
  database/
    migrations/          # Scripts SQL versionados
    seeds/               # Dados iniciais
  app.ts                 # Configuracao do Express
  server.ts              # Bootstrap (migracoes + seeds + listen)
```

### Diagrama de Camadas

```
┌──────────────────────────────────────────────────┐
│                   Cliente HTTP                    │
└──────────────────────┬───────────────────────────┘
                       │
┌──────────────────────▼───────────────────────────┐
│              Routes + Middlewares                 │
│   (validateBody, errorHandler)                   │
└──────────────────────┬───────────────────────────┘
                       │
┌──────────────────────▼───────────────────────────┐
│                Controllers                        │
│   Recebem Request, delegam ao Service,           │
│   retornam Response com Status Code correto      │
└──────────────────────┬───────────────────────────┘
                       │
┌──────────────────────▼───────────────────────────┐
│                 Services                          │
│   Regras de negocio, validacoes de dominio,      │
│   FSM de status, calculo de valores              │
└──────────────────────┬───────────────────────────┘
                       │
┌──────────────────────▼───────────────────────────┐
│               Repositories                        │
│   Acesso a dados (SQL), queries preparadas       │
└──────────────────────┬───────────────────────────┘
                       │
┌──────────────────────▼───────────────────────────┐
│             SQLite (sql.js in-memory)             │
└──────────────────────────────────────────────────┘
```

---

## Endpoints da API

### Hospedes (`/api/guests`)

| Metodo | Rota              | Descricao              | Status Sucesso |
|--------|-------------------|------------------------|----------------|
| GET    | /api/guests       | Listar todos           | 200            |
| GET    | /api/guests/:id   | Buscar por ID          | 200            |
| POST   | /api/guests       | Cadastrar              | 201            |
| PUT    | /api/guests/:id   | Atualizar              | 200            |
| DELETE | /api/guests/:id   | Remover                | 204            |

### Quartos (`/api/rooms`)

| Metodo | Rota             | Descricao                        | Status Sucesso |
|--------|------------------|----------------------------------|----------------|
| GET    | /api/rooms       | Listar todos                     | 200            |
| GET    | /api/rooms/:id   | Buscar por ID                    | 200            |
| POST   | /api/rooms       | Cadastrar                        | 201            |
| PUT    | /api/rooms/:id   | Atualizar (incluindo status)     | 200            |
| DELETE | /api/rooms/:id   | Remover (bloqueia se ha reservas)| 204            |

### Reservas (`/api/reservations`)

| Metodo | Rota                              | Descricao                   | Status Sucesso |
|--------|-----------------------------------|-----------------------------|----------------|
| GET    | /api/reservations                 | Listar todas                | 200            |
| GET    | /api/reservations/:id             | Buscar por ID               | 200            |
| GET    | /api/reservations/guest/:guestId  | Listar por hospede          | 200            |
| POST   | /api/reservations                 | Criar reserva               | 201            |
| PATCH  | /api/reservations/:id/checkin     | Realizar check-in           | 200            |
| PATCH  | /api/reservations/:id/checkout    | Realizar check-out          | 200            |
| PATCH  | /api/reservations/:id/cancel      | Cancelar reserva            | 200            |

---

## Exemplos de Requisicoes (cURL)

### Cadastrar hospede

```bash
curl -X POST http://localhost:3000/api/guests \
  -H 'Content-Type: application/json' \
  -d '{
    "full_name": "Maria Oliveira",
    "document": "55566677788",
    "email": "maria@example.com",
    "phone": "+55-11-91234-5678"
  }'
```

Resposta (201):
```json
{
  "id": "uuid-gerado",
  "full_name": "Maria Oliveira",
  "document": "55566677788",
  "email": "maria@example.com",
  "phone": "+55-11-91234-5678",
  "created_at": "2026-05-06T12:00:00.000Z"
}
```

### Cadastrar quarto

```bash
curl -X POST http://localhost:3000/api/rooms \
  -H 'Content-Type: application/json' \
  -d '{
    "number": 401,
    "type": "SUITE",
    "capacity": 4,
    "price_per_night": 620.00
  }'
```

### Criar reserva

```bash
curl -X POST http://localhost:3000/api/reservations \
  -H 'Content-Type: application/json' \
  -d '{
    "guest_id": "11111111-1111-1111-1111-111111111111",
    "room_id": "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
    "checkin_expected": "2025-12-01",
    "checkout_expected": "2025-12-05",
    "num_guests": 2
  }'
```

Resposta (201):
```json
{
  "id": "uuid-gerado",
  "guest_id": "11111111-1111-1111-1111-111111111111",
  "room_id": "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
  "checkin_expected": "2025-12-01",
  "checkout_expected": "2025-12-05",
  "checkin_at": null,
  "checkout_at": null,
  "status": "CREATED",
  "estimated_amount": 1520.00,
  "final_amount": null,
  "created_at": "2026-05-06T12:00:00.000Z",
  "updated_at": "2026-05-06T12:00:00.000Z"
}
```

### Check-in

```bash
curl -X PATCH http://localhost:3000/api/reservations/<id>/checkin
```

### Check-out

```bash
curl -X PATCH http://localhost:3000/api/reservations/<id>/checkout
```

### Cancelar reserva

```bash
curl -X PATCH http://localhost:3000/api/reservations/<id>/cancel
```

### Exemplo de erro padronizado (409)

```json
{
  "errorCode": "ROOM_UNAVAILABLE",
  "message": "O quarto nao esta disponivel para o periodo solicitado.",
  "timestamp": "2026-05-06T12:00:00.000Z",
  "path": "/api/reservations"
}
```

### Exemplo de erro de validacao (400)

```json
{
  "errorCode": "VALIDATION_ERROR",
  "message": "Erro de validacao nos dados enviados.",
  "timestamp": "2026-05-06T12:00:00.000Z",
  "path": "/api/guests",
  "details": {
    "full_name": ["full_name deve ter pelo menos 3 caracteres."],
    "document": ["document deve ser uma string."],
    "email": ["email deve ser um endereco de e-mail valido."]
  }
}
```

---

## Regras de Negocio Implementadas

1. **Datas validas**: `checkout_expected > checkin_expected` (400 Bad Request)
2. **Disponibilidade**: sem sobreposicao de datas no mesmo quarto, exceto reservas canceladas (409 Conflict)
3. **Capacidade**: `num_guests <= capacity` do quarto (400 Bad Request)
4. **FSM de status**: CREATED -> CHECKED_IN -> CHECKED_OUT; CREATED -> CANCELED (409 Conflict para transicoes invalidas)
5. **Janela de check-in**: permitido apenas na data prevista de check-in (422 Unprocessable Entity)
6. **Calculo de valor**: `valorFinal = max(1, dias) * precoBaseQuarto` no check-out
7. **Protecao de exclusao**: quartos com reservas nao podem ser deletados (409 Conflict); usar campo `status: INATIVO`

---

## Decisoes de Arquitetura (ADRs)

### ADR-001: SQLite in-memory com sql.js

**Contexto**: Necessidade de persistencia sem exigir instalacao de banco externo.  
**Decisao**: Usar `sql.js` (SQLite compilado para WebAssembly) com banco in-memory.  
**Justificativa**: Zero dependencias nativas (nao precisa de compilacao C/C++), funciona em qualquer SO com Node.js, ideal para desenvolvimento e avaliacao.  
**Consequencia**: Dados sao perdidos ao reiniciar o servidor; migracoes e seeds rodam a cada boot.

### ADR-002: Validacao nos DTOs com class-validator

**Contexto**: Necessidade de validar dados de entrada antes de chegar na camada de servico.  
**Decisao**: Usar `class-validator` com decorators nos DTOs e middleware de validacao automatica.  
**Justificativa**: Validacao declarativa, mensagens customizadas em portugues, separacao clara entre validacao de campo (DTO) e validacao de negocio (Service).  
**Consequencia**: Requer `reflect-metadata` e `experimentalDecorators` habilitados no TypeScript.

### ADR-003: Tratamento de erros com excecoes tipadas

**Contexto**: Diferentes regras de negocio geram diferentes HTTP status codes.  
**Decisao**: Criar hierarquia de excecoes (`AppError` -> `InvalidDateRangeException`, `RoomUnavailableException`, etc.) com `statusCode` e `errorCode` embutidos.  
**Justificativa**: Controllers ficam limpos (apenas try/catch + next), toda logica de erro fica centralizada no `errorHandler` middleware com payload padronizado (errorCode, message, timestamp, path).  
**Consequencia**: Novos erros de negocio exigem apenas criar uma nova classe que estenda `AppError`.

---

## Contrato da API

A especificacao OpenAPI 3.0 completa esta disponivel em:

- **Swagger UI interativo**: http://localhost:3000/api-docs
- **Arquivo fonte**: `src/config/swagger.ts` (objeto JSON exportado como modulo)

O Swagger documenta todos os endpoints, schemas de request/response, codigos de erro e exemplos.

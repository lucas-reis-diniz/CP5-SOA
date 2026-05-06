const swaggerDefinition = {
  openapi: '3.0.3',
  info: {
    title: 'SisHotel - API de Reservas de Hotel',
    version: '1.0.0',
    description: 'API REST para gestão de reservas de hotel com check-in e check-out. CP2 - Arquitetura Orientada a Serviço (FIAP 3ESPS).',
    contact: {
      name: 'Equipe SisHotel',
    },
  },
  servers: [
    { url: 'http://localhost:3000/api', description: 'Servidor local' },
  ],
  tags: [
    { name: 'Hóspedes', description: 'CRUD de hóspedes' },
    { name: 'Quartos', description: 'CRUD de quartos' },
    { name: 'Reservas', description: 'Gestão de reservas, check-in, check-out e cancelamento' },
  ],
  paths: {
    '/guests': {
      get: {
        tags: ['Hóspedes'],
        summary: 'Listar todos os hóspedes',
        responses: {
          200: {
            description: 'Lista de hóspedes',
            content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/GuestResponse' } } } },
          },
        },
      },
      post: {
        tags: ['Hóspedes'],
        summary: 'Cadastrar novo hóspede',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateGuest' } } },
        },
        responses: {
          201: { description: 'Hóspede criado', content: { 'application/json': { schema: { $ref: '#/components/schemas/GuestResponse' } } } },
          400: { description: 'Dados inválidos', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          409: { description: 'Documento ou e-mail duplicado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
    },
    '/guests/{id}': {
      get: {
        tags: ['Hóspedes'],
        summary: 'Buscar hóspede por ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          200: { description: 'Hóspede encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/GuestResponse' } } } },
          404: { description: 'Não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
      put: {
        tags: ['Hóspedes'],
        summary: 'Atualizar hóspede',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateGuest' } } },
        },
        responses: {
          200: { description: 'Hóspede atualizado', content: { 'application/json': { schema: { $ref: '#/components/schemas/GuestResponse' } } } },
          404: { description: 'Não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          409: { description: 'Conflito de dados', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
      delete: {
        tags: ['Hóspedes'],
        summary: 'Remover hóspede',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          204: { description: 'Removido com sucesso' },
          404: { description: 'Não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
    },
    '/rooms': {
      get: {
        tags: ['Quartos'],
        summary: 'Listar todos os quartos',
        responses: {
          200: { description: 'Lista de quartos', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/RoomResponse' } } } } },
        },
      },
      post: {
        tags: ['Quartos'],
        summary: 'Cadastrar novo quarto',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateRoom' } } },
        },
        responses: {
          201: { description: 'Quarto criado', content: { 'application/json': { schema: { $ref: '#/components/schemas/RoomResponse' } } } },
          400: { description: 'Dados inválidos', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          409: { description: 'Número de quarto duplicado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
    },
    '/rooms/{id}': {
      get: {
        tags: ['Quartos'],
        summary: 'Buscar quarto por ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          200: { description: 'Quarto encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/RoomResponse' } } } },
          404: { description: 'Não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
      put: {
        tags: ['Quartos'],
        summary: 'Atualizar quarto',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateRoom' } } },
        },
        responses: {
          200: { description: 'Quarto atualizado', content: { 'application/json': { schema: { $ref: '#/components/schemas/RoomResponse' } } } },
          404: { description: 'Não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          409: { description: 'Conflito', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
      delete: {
        tags: ['Quartos'],
        summary: 'Remover quarto (bloqueia se houver reservas)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          204: { description: 'Removido com sucesso' },
          404: { description: 'Não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          409: { description: 'Quarto possui reservas associadas', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
    },
    '/reservations': {
      get: {
        tags: ['Reservas'],
        summary: 'Listar todas as reservas',
        responses: {
          200: { description: 'Lista de reservas', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/ReservationResponse' } } } } },
        },
      },
      post: {
        tags: ['Reservas'],
        summary: 'Criar nova reserva',
        description: 'Valida datas, disponibilidade, capacidade e calcula valor estimado.',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateReservation' } } },
        },
        responses: {
          201: { description: 'Reserva criada', content: { 'application/json': { schema: { $ref: '#/components/schemas/ReservationResponse' } } } },
          400: { description: 'Dados/datas inválidos ou capacidade excedida', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          404: { description: 'Hóspede ou quarto não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          409: { description: 'Quarto indisponível no período', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
    },
    '/reservations/{id}': {
      get: {
        tags: ['Reservas'],
        summary: 'Buscar reserva por ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          200: { description: 'Reserva encontrada', content: { 'application/json': { schema: { $ref: '#/components/schemas/ReservationResponse' } } } },
          404: { description: 'Não encontrada', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
    },
    '/reservations/guest/{guestId}': {
      get: {
        tags: ['Reservas'],
        summary: 'Listar reservas de um hóspede',
        parameters: [{ name: 'guestId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          200: { description: 'Reservas do hóspede', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/ReservationResponse' } } } } },
          404: { description: 'Hóspede não encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
    },
    '/reservations/{id}/checkin': {
      patch: {
        tags: ['Reservas'],
        summary: 'Realizar check-in',
        description: 'Altera status de CREATED para CHECKED_IN. Permitido apenas na data prevista.',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          200: { description: 'Check-in realizado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ReservationResponse' } } } },
          404: { description: 'Reserva não encontrada', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          409: { description: 'Status inválido para check-in', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          422: { description: 'Fora da janela de check-in', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
    },
    '/reservations/{id}/checkout': {
      patch: {
        tags: ['Reservas'],
        summary: 'Realizar check-out',
        description: 'Altera status de CHECKED_IN para CHECKED_OUT e calcula valor final.',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          200: { description: 'Check-out realizado', content: { 'application/json': { schema: { $ref: '#/components/schemas/ReservationResponse' } } } },
          404: { description: 'Reserva não encontrada', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          409: { description: 'Status inválido para check-out', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
    },
    '/reservations/{id}/cancel': {
      patch: {
        tags: ['Reservas'],
        summary: 'Cancelar reserva',
        description: 'Altera status de CREATED para CANCELED. Não é possível cancelar após check-in.',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          200: { description: 'Reserva cancelada', content: { 'application/json': { schema: { $ref: '#/components/schemas/ReservationResponse' } } } },
          404: { description: 'Reserva não encontrada', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          409: { description: 'Status inválido para cancelamento', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
        },
      },
    },
  },
  components: {
    schemas: {
      CreateGuest: {
        type: 'object',
        required: ['full_name', 'document', 'email'],
        properties: {
          full_name: { type: 'string', minLength: 3, maxLength: 120, example: 'Maria Oliveira' },
          document: { type: 'string', minLength: 5, maxLength: 30, example: '55566677788' },
          email: { type: 'string', format: 'email', example: 'maria@example.com' },
          phone: { type: 'string', example: '+55-11-91234-5678' },
        },
      },
      UpdateGuest: {
        type: 'object',
        properties: {
          full_name: { type: 'string', minLength: 3, maxLength: 120 },
          document: { type: 'string', minLength: 5, maxLength: 30 },
          email: { type: 'string', format: 'email' },
          phone: { type: 'string' },
        },
      },
      GuestResponse: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          full_name: { type: 'string' },
          document: { type: 'string' },
          email: { type: 'string' },
          phone: { type: 'string', nullable: true },
          created_at: { type: 'string', format: 'date-time' },
        },
      },
      CreateRoom: {
        type: 'object',
        required: ['number', 'type', 'capacity', 'price_per_night'],
        properties: {
          number: { type: 'integer', minimum: 1, example: 401 },
          type: { type: 'string', enum: ['STANDARD', 'DELUXE', 'SUITE'], example: 'DELUXE' },
          capacity: { type: 'integer', minimum: 1, maximum: 20, example: 3 },
          price_per_night: { type: 'number', format: 'double', minimum: 0.01, example: 380.00 },
        },
      },
      UpdateRoom: {
        type: 'object',
        properties: {
          number: { type: 'integer', minimum: 1 },
          type: { type: 'string', enum: ['STANDARD', 'DELUXE', 'SUITE'] },
          capacity: { type: 'integer', minimum: 1, maximum: 20 },
          price_per_night: { type: 'number', format: 'double', minimum: 0.01 },
          status: { type: 'string', enum: ['ATIVO', 'INATIVO'] },
        },
      },
      RoomResponse: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          number: { type: 'integer' },
          type: { type: 'string' },
          capacity: { type: 'integer' },
          price_per_night: { type: 'number' },
          status: { type: 'string' },
        },
      },
      CreateReservation: {
        type: 'object',
        required: ['guest_id', 'room_id', 'checkin_expected', 'checkout_expected'],
        properties: {
          guest_id: { type: 'string', format: 'uuid', example: '11111111-1111-1111-1111-111111111111' },
          room_id: { type: 'string', format: 'uuid', example: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb' },
          checkin_expected: { type: 'string', format: 'date', example: '2025-12-01' },
          checkout_expected: { type: 'string', format: 'date', example: '2025-12-05' },
          num_guests: { type: 'integer', minimum: 1, description: 'Quantidade de hóspedes (default: 1)', example: 2 },
        },
      },
      ReservationResponse: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          guest_id: { type: 'string', format: 'uuid' },
          room_id: { type: 'string', format: 'uuid' },
          checkin_expected: { type: 'string', format: 'date' },
          checkout_expected: { type: 'string', format: 'date' },
          checkin_at: { type: 'string', format: 'date-time', nullable: true },
          checkout_at: { type: 'string', format: 'date-time', nullable: true },
          status: { type: 'string', enum: ['CREATED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELED'] },
          estimated_amount: { type: 'number', nullable: true },
          final_amount: { type: 'number', nullable: true },
          created_at: { type: 'string', format: 'date-time' },
          updated_at: { type: 'string', format: 'date-time', nullable: true },
        },
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          errorCode: { type: 'string', example: 'RESOURCE_NOT_FOUND' },
          message: { type: 'string', example: 'Quarto com id \'xyz\' não encontrado(a).' },
          timestamp: { type: 'string', format: 'date-time' },
          path: { type: 'string', example: '/api/rooms/xyz' },
          details: {
            type: 'object',
            nullable: true,
            description: 'Detalhes de validação (apenas para erros 400 de validação)',
            additionalProperties: { type: 'array', items: { type: 'string' } },
          },
        },
      },
    },
  },
};

export default swaggerDefinition;

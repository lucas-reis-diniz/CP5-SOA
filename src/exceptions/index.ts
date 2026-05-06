export class AppError extends Error {
  public readonly statusCode: number;
  public readonly errorCode: string;

  constructor(message: string, statusCode: number, errorCode: string) {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class InvalidDateRangeException extends AppError {
  constructor(message = 'A data de check-out deve ser posterior à data de check-in.') {
    super(message, 400, 'INVALID_DATE_RANGE');
  }
}

export class CapacityExceededException extends AppError {
  constructor(message = 'Número de hóspedes excede a capacidade do quarto.') {
    super(message, 400, 'CAPACITY_EXCEEDED');
  }
}

export class RoomUnavailableException extends AppError {
  constructor(message = 'O quarto não está disponível para o período solicitado.') {
    super(message, 409, 'ROOM_UNAVAILABLE');
  }
}

export class InvalidReservationStateException extends AppError {
  constructor(message = 'Transição de status da reserva inválida.') {
    super(message, 409, 'INVALID_RESERVATION_STATE');
  }
}

export class ResourceNotFoundException extends AppError {
  constructor(resource: string, id: string) {
    super(`${resource} com id '${id}' não encontrado(a).`, 404, 'RESOURCE_NOT_FOUND');
  }
}

export class DuplicateResourceException extends AppError {
  constructor(message: string) {
    super(message, 409, 'DUPLICATE_RESOURCE');
  }
}

export class RoomHasReservationsException extends AppError {
  constructor(message = 'Não é possível excluir o quarto pois existem reservas associadas.') {
    super(message, 409, 'ROOM_HAS_RESERVATIONS');
  }
}

export class CheckinWindowException extends AppError {
  constructor(message = 'Check-in permitido apenas na data prevista de check-in.') {
    super(message, 422, 'CHECKIN_OUTSIDE_WINDOW');
  }
}

export class ValidationException extends AppError {
  public readonly details: Record<string, string[]>;

  constructor(details: Record<string, string[]>) {
    super('Erro de validação nos dados enviados.', 400, 'VALIDATION_ERROR');
    this.details = details;
  }
}

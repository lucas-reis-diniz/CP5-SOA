import { Request, Response, NextFunction } from 'express';
import { AppError, ValidationException } from '../exceptions';

export interface ErrorResponse {
  errorCode: string;
  message: string;
  timestamp: string;
  path: string;
  details?: Record<string, string[]>;
}

export function errorHandler(err: Error, req: Request, res: Response, _next: NextFunction): void {
  const timestamp = new Date().toISOString();
  const path = req.originalUrl;

  if (err instanceof ValidationException) {
    const body: ErrorResponse = {
      errorCode: err.errorCode,
      message: err.message,
      timestamp,
      path,
      details: err.details,
    };
    res.status(err.statusCode).json(body);
    return;
  }

  if (err instanceof AppError) {
    const body: ErrorResponse = {
      errorCode: err.errorCode,
      message: err.message,
      timestamp,
      path,
    };
    res.status(err.statusCode).json(body);
    return;
  }

  // Erro inesperado
  console.error('Erro interno:', err);
  const body: ErrorResponse = {
    errorCode: 'INTERNAL_SERVER_ERROR',
    message: 'Ocorreu um erro interno no servidor.',
    timestamp,
    path,
  };
  res.status(500).json(body);
}

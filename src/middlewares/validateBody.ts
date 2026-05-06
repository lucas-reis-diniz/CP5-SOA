import { Request, Response, NextFunction } from 'express';
import { validate, ValidationError } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { ValidationException } from '../exceptions';

type Constructor<T> = new (...args: any[]) => T;

export function validateBody<T extends object>(DtoClass: Constructor<T>) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    const instance = plainToInstance(DtoClass, req.body);
    const errors: ValidationError[] = await validate(instance as object, {
      whitelist: true,
      forbidNonWhitelisted: true,
    });

    if (errors.length > 0) {
      const details: Record<string, string[]> = {};
      for (const err of errors) {
        const field = err.property;
        details[field] = Object.values(err.constraints || {});
      }
      return next(new ValidationException(details));
    }

    req.body = instance;
    next();
  };
}

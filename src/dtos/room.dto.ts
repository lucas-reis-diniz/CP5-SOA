import { IsString, IsInt, IsNumber, IsIn, IsOptional, Min, Max } from 'class-validator';

export class CreateRoomDto {
  @IsInt({ message: 'number deve ser um inteiro.' })
  @Min(1, { message: 'number deve ser no mínimo 1.' })
  number!: number;

  @IsString({ message: 'type deve ser uma string.' })
  @IsIn(['STANDARD', 'DELUXE', 'SUITE'], { message: 'type deve ser STANDARD, DELUXE ou SUITE.' })
  type!: string;

  @IsInt({ message: 'capacity deve ser um inteiro.' })
  @Min(1, { message: 'capacity deve ser no mínimo 1.' })
  @Max(20, { message: 'capacity deve ser no máximo 20.' })
  capacity!: number;

  @IsNumber({}, { message: 'price_per_night deve ser um número.' })
  @Min(0.01, { message: 'price_per_night deve ser maior que 0.' })
  price_per_night!: number;
}

export class UpdateRoomDto {
  @IsOptional()
  @IsInt({ message: 'number deve ser um inteiro.' })
  @Min(1, { message: 'number deve ser no mínimo 1.' })
  number?: number;

  @IsOptional()
  @IsString({ message: 'type deve ser uma string.' })
  @IsIn(['STANDARD', 'DELUXE', 'SUITE'], { message: 'type deve ser STANDARD, DELUXE ou SUITE.' })
  type?: string;

  @IsOptional()
  @IsInt({ message: 'capacity deve ser um inteiro.' })
  @Min(1, { message: 'capacity deve ser no mínimo 1.' })
  @Max(20, { message: 'capacity deve ser no máximo 20.' })
  capacity?: number;

  @IsOptional()
  @IsNumber({}, { message: 'price_per_night deve ser um número.' })
  @Min(0.01, { message: 'price_per_night deve ser maior que 0.' })
  price_per_night?: number;

  @IsOptional()
  @IsString({ message: 'status deve ser uma string.' })
  @IsIn(['ATIVO', 'INATIVO'], { message: 'status deve ser ATIVO ou INATIVO.' })
  status?: string;
}

export interface RoomResponseDto {
  id: string;
  number: number;
  type: string;
  capacity: number;
  price_per_night: number;
  status: string;
}

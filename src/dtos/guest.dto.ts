import { IsString, IsEmail, IsOptional, Length, MinLength } from 'class-validator';

export class CreateGuestDto {
  @IsString({ message: 'full_name deve ser uma string.' })
  @MinLength(3, { message: 'full_name deve ter pelo menos 3 caracteres.' })
  @Length(3, 120, { message: 'full_name deve ter entre 3 e 120 caracteres.' })
  full_name!: string;

  @IsString({ message: 'document deve ser uma string.' })
  @Length(5, 30, { message: 'document deve ter entre 5 e 30 caracteres.' })
  document!: string;

  @IsEmail({}, { message: 'email deve ser um endereço de e-mail válido.' })
  email!: string;

  @IsOptional()
  @IsString({ message: 'phone deve ser uma string.' })
  @Length(8, 30, { message: 'phone deve ter entre 8 e 30 caracteres.' })
  phone?: string;
}

export class UpdateGuestDto {
  @IsOptional()
  @IsString({ message: 'full_name deve ser uma string.' })
  @Length(3, 120, { message: 'full_name deve ter entre 3 e 120 caracteres.' })
  full_name?: string;

  @IsOptional()
  @IsString({ message: 'document deve ser uma string.' })
  @Length(5, 30, { message: 'document deve ter entre 5 e 30 caracteres.' })
  document?: string;

  @IsOptional()
  @IsEmail({}, { message: 'email deve ser um endereço de e-mail válido.' })
  email?: string;

  @IsOptional()
  @IsString({ message: 'phone deve ser uma string.' })
  @Length(8, 30, { message: 'phone deve ter entre 8 e 30 caracteres.' })
  phone?: string;
}

export interface GuestResponseDto {
  id: string;
  full_name: string;
  document: string;
  email: string;
  phone: string | null;
  created_at: string;
}

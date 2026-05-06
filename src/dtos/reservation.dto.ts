import { IsString, IsUUID, IsDateString, IsOptional, IsInt, Min } from 'class-validator';

export class CreateReservationDto {
  @IsString({ message: 'guest_id deve ser uma string.' })
  guest_id!: string;

  @IsString({ message: 'room_id deve ser uma string.' })
  room_id!: string;

  @IsDateString({}, { message: 'checkin_expected deve estar no formato YYYY-MM-DD.' })
  checkin_expected!: string;

  @IsDateString({}, { message: 'checkout_expected deve estar no formato YYYY-MM-DD.' })
  checkout_expected!: string;

  @IsOptional()
  @IsInt({ message: 'num_guests deve ser um inteiro.' })
  @Min(1, { message: 'num_guests deve ser pelo menos 1.' })
  num_guests?: number;
}

export interface ReservationResponseDto {
  id: string;
  guest_id: string;
  room_id: string;
  checkin_expected: string;
  checkout_expected: string;
  checkin_at: string | null;
  checkout_at: string | null;
  status: string;
  estimated_amount: number | null;
  final_amount: number | null;
  created_at: string;
  updated_at: string | null;
}

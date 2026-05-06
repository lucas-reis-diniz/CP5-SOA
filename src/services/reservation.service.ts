import { ReservationRepository, ReservationRow } from '../repositories/reservation.repository';
import { RoomRepository } from '../repositories/room.repository';
import { GuestRepository } from '../repositories/guest.repository';
import {
  InvalidDateRangeException,
  RoomUnavailableException,
  CapacityExceededException,
  InvalidReservationStateException,
  ResourceNotFoundException,
  CheckinWindowException,
} from '../exceptions';
import { CreateReservationDto, ReservationResponseDto } from '../dtos/reservation.dto';

export class ReservationService {
  private reservationRepo = new ReservationRepository();
  private roomRepo = new RoomRepository();
  private guestRepo = new GuestRepository();

  private toResponse(row: ReservationRow): ReservationResponseDto {
    return {
      id: row.id,
      guest_id: row.guest_id,
      room_id: row.room_id,
      checkin_expected: row.checkin_expected,
      checkout_expected: row.checkout_expected,
      checkin_at: row.checkin_at,
      checkout_at: row.checkout_at,
      status: row.status,
      estimated_amount: row.estimated_amount,
      final_amount: row.final_amount,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  /**
   * Calcula o número de dias entre duas datas (YYYY-MM-DD).
   */
  private daysBetween(dateA: string, dateB: string): number {
    const a = new Date(dateA + 'T00:00:00Z');
    const b = new Date(dateB + 'T00:00:00Z');
    const diffMs = b.getTime() - a.getTime();
    return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  }

  /**
   * Retorna a data de hoje no formato YYYY-MM-DD.
   */
  private today(): string {
    return new Date().toISOString().split('T')[0];
  }

  findAll(): ReservationResponseDto[] {
    return this.reservationRepo.findAll().map(this.toResponse);
  }

  findById(id: string): ReservationResponseDto {
    const reservation = this.reservationRepo.findById(id);
    if (!reservation) throw new ResourceNotFoundException('Reserva', id);
    return this.toResponse(reservation);
  }

  findByGuestId(guestId: string): ReservationResponseDto[] {
    // Verificar se hóspede existe
    const guest = this.guestRepo.findById(guestId);
    if (!guest) throw new ResourceNotFoundException('Hóspede', guestId);
    return this.reservationRepo.findByGuestId(guestId).map(this.toResponse);
  }

  create(dto: CreateReservationDto): ReservationResponseDto {
    // Validar que hóspede existe
    const guest = this.guestRepo.findById(dto.guest_id);
    if (!guest) throw new ResourceNotFoundException('Hóspede', dto.guest_id);

    // Validar que quarto existe e está ativo
    const room = this.roomRepo.findById(dto.room_id);
    if (!room) throw new ResourceNotFoundException('Quarto', dto.room_id);
    if (room.status === 'INATIVO') {
      throw new RoomUnavailableException('O quarto está inativo e não pode receber reservas.');
    }

    // Regra 1: datas válidas (checkout > checkin)
    const checkin = dto.checkin_expected;
    const checkout = dto.checkout_expected;
    if (checkout <= checkin) {
      throw new InvalidDateRangeException();
    }

    // Regra 3: capacidade
    const numGuests = dto.num_guests || 1;
    if (numGuests > room.capacity) {
      throw new CapacityExceededException(
        `O quarto comporta ${room.capacity} hóspede(s), mas foram solicitados ${numGuests}.`
      );
    }

    // Regra 2: disponibilidade (sobreposição)
    if (this.reservationRepo.hasOverlap(dto.room_id, checkin, checkout)) {
      throw new RoomUnavailableException();
    }

    // Cálculo do valor estimado
    const days = this.daysBetween(checkin, checkout);
    const estimatedAmount = Math.max(1, days) * room.price_per_night;

    const reservation = this.reservationRepo.create({
      guest_id: dto.guest_id,
      room_id: dto.room_id,
      checkin_expected: checkin,
      checkout_expected: checkout,
      estimated_amount: estimatedAmount,
    });

    return this.toResponse(reservation);
  }

  /**
   * Regra 4 (FSM): CREATED → CHECKED_IN
   * Regra 5: check-in apenas na data prevista de check-in.
   */
  checkin(id: string): ReservationResponseDto {
    const reservation = this.reservationRepo.findById(id);
    if (!reservation) throw new ResourceNotFoundException('Reserva', id);

    // FSM: só pode fazer check-in se status = CREATED
    if (reservation.status !== 'CREATED') {
      throw new InvalidReservationStateException(
        `Não é possível realizar check-in: status atual é '${reservation.status}'. Esperado: 'CREATED'.`
      );
    }

    // Regra 5: janela de check-in (apenas no dia previsto)
    const todayStr = this.today();
    if (todayStr !== reservation.checkin_expected) {
      throw new CheckinWindowException(
        `Check-in permitido apenas na data prevista (${reservation.checkin_expected}). Hoje é ${todayStr}.`
      );
    }

    const now = new Date().toISOString();
    const updated = this.reservationRepo.updateStatus(id, 'CHECKED_IN', { checkin_at: now });
    return this.toResponse(updated!);
  }

  /**
   * Regra 4 (FSM): CHECKED_IN → CHECKED_OUT
   * Regra 6: cálculo do valor final.
   */
  checkout(id: string): ReservationResponseDto {
    const reservation = this.reservationRepo.findById(id);
    if (!reservation) throw new ResourceNotFoundException('Reserva', id);

    // FSM: só pode fazer check-out se status = CHECKED_IN
    if (reservation.status !== 'CHECKED_IN') {
      throw new InvalidReservationStateException(
        `Não é possível realizar check-out: status atual é '${reservation.status}'. Esperado: 'CHECKED_IN'.`
      );
    }

    // Regra 6: calcular valor final
    const room = this.roomRepo.findById(reservation.room_id);
    const now = new Date().toISOString();
    const checkinDate = reservation.checkin_at ? reservation.checkin_at.split('T')[0] : reservation.checkin_expected;
    const checkoutDate = this.today();

    const days = this.daysBetween(checkinDate, checkoutDate);
    const diarias = Math.max(1, days);
    const finalAmount = diarias * (room?.price_per_night || 0);

    const updated = this.reservationRepo.updateStatus(id, 'CHECKED_OUT', {
      checkout_at: now,
      final_amount: finalAmount,
    });
    return this.toResponse(updated!);
  }

  /**
   * Regra 4 (FSM): CREATED → CANCELED
   */
  cancel(id: string): ReservationResponseDto {
    const reservation = this.reservationRepo.findById(id);
    if (!reservation) throw new ResourceNotFoundException('Reserva', id);

    // FSM: só pode cancelar se status = CREATED
    if (reservation.status !== 'CREATED') {
      throw new InvalidReservationStateException(
        `Não é possível cancelar: status atual é '${reservation.status}'. Cancelamento só é permitido para reservas com status 'CREATED'.`
      );
    }

    const updated = this.reservationRepo.updateStatus(id, 'CANCELED');
    return this.toResponse(updated!);
  }
}

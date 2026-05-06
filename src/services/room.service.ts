import { RoomRepository, RoomRow } from '../repositories/room.repository';
import { ResourceNotFoundException, DuplicateResourceException, RoomHasReservationsException } from '../exceptions';
import { CreateRoomDto, UpdateRoomDto, RoomResponseDto } from '../dtos/room.dto';

export class RoomService {
  private repo = new RoomRepository();

  private toResponse(row: RoomRow): RoomResponseDto {
    return {
      id: row.id,
      number: row.number,
      type: row.type,
      capacity: row.capacity,
      price_per_night: row.price_per_night,
      status: row.status,
    };
  }

  findAll(): RoomResponseDto[] {
    return this.repo.findAll().map(this.toResponse);
  }

  findById(id: string): RoomResponseDto {
    const room = this.repo.findById(id);
    if (!room) throw new ResourceNotFoundException('Quarto', id);
    return this.toResponse(room);
  }

  create(dto: CreateRoomDto): RoomResponseDto {
    const existing = this.repo.findByNumber(dto.number);
    if (existing) {
      throw new DuplicateResourceException(`Já existe um quarto com o número ${dto.number}.`);
    }

    const room = this.repo.create({
      number: dto.number,
      type: dto.type,
      capacity: dto.capacity,
      price_per_night: dto.price_per_night,
    });
    return this.toResponse(room);
  }

  update(id: string, dto: UpdateRoomDto): RoomResponseDto {
    const existing = this.repo.findById(id);
    if (!existing) throw new ResourceNotFoundException('Quarto', id);

    if (dto.number !== undefined && dto.number !== existing.number) {
      const dup = this.repo.findByNumber(dto.number);
      if (dup) throw new DuplicateResourceException(`Já existe um quarto com o número ${dto.number}.`);
    }

    const updated = this.repo.update(id, dto as any);
    return this.toResponse(updated!);
  }

  delete(id: string): void {
    const existing = this.repo.findById(id);
    if (!existing) throw new ResourceNotFoundException('Quarto', id);

    // Regra 7: não excluir quarto com reservas
    if (this.repo.hasReservations(id)) {
      throw new RoomHasReservationsException();
    }

    this.repo.delete(id);
  }
}

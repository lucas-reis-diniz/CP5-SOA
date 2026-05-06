import { GuestRepository, GuestRow } from '../repositories/guest.repository';
import { ResourceNotFoundException, DuplicateResourceException } from '../exceptions';
import { CreateGuestDto, UpdateGuestDto, GuestResponseDto } from '../dtos/guest.dto';

export class GuestService {
  private repo = new GuestRepository();

  private toResponse(row: GuestRow): GuestResponseDto {
    return {
      id: row.id,
      full_name: row.full_name,
      document: row.document,
      email: row.email,
      phone: row.phone,
      created_at: row.created_at,
    };
  }

  findAll(): GuestResponseDto[] {
    return this.repo.findAll().map(this.toResponse);
  }

  findById(id: string): GuestResponseDto {
    const guest = this.repo.findById(id);
    if (!guest) throw new ResourceNotFoundException('Hóspede', id);
    return this.toResponse(guest);
  }

  create(dto: CreateGuestDto): GuestResponseDto {
    // Verificar duplicidade de documento
    const existingDoc = this.repo.findByDocument(dto.document);
    if (existingDoc) {
      throw new DuplicateResourceException(`Já existe um hóspede com o documento '${dto.document}'.`);
    }

    // Verificar duplicidade de email
    const existingEmail = this.repo.findByEmail(dto.email);
    if (existingEmail) {
      throw new DuplicateResourceException(`Já existe um hóspede com o e-mail '${dto.email}'.`);
    }

    const guest = this.repo.create({
      full_name: dto.full_name,
      document: dto.document,
      email: dto.email,
      phone: dto.phone,
    });
    return this.toResponse(guest);
  }

  update(id: string, dto: UpdateGuestDto): GuestResponseDto {
    const existing = this.repo.findById(id);
    if (!existing) throw new ResourceNotFoundException('Hóspede', id);

    // Verificar duplicidade se documento ou email mudaram
    if (dto.document && dto.document !== existing.document) {
      const dup = this.repo.findByDocument(dto.document);
      if (dup) throw new DuplicateResourceException(`Já existe um hóspede com o documento '${dto.document}'.`);
    }
    if (dto.email && dto.email !== existing.email) {
      const dup = this.repo.findByEmail(dto.email);
      if (dup) throw new DuplicateResourceException(`Já existe um hóspede com o e-mail '${dto.email}'.`);
    }

    const updated = this.repo.update(id, dto as any);
    return this.toResponse(updated!);
  }

  delete(id: string): void {
    const existing = this.repo.findById(id);
    if (!existing) throw new ResourceNotFoundException('Hóspede', id);
    this.repo.delete(id);
  }
}

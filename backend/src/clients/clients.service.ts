
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Client } from './clients.entity';

@Injectable()
export class ClientsService {
  constructor(
    @InjectRepository(Client)
    private readonly clientRepository: Repository<Client>,
  ) {}

  findAll() {
    return this.clientRepository.find({
      order: { id: 'DESC' },
    });
  }

  create(data: Partial<Client>) {
    const cliente = this.clientRepository.create(data);
    return this.clientRepository.save(cliente);
  }

  async update(id: number, data: Partial<Client>) {
    const cliente = await this.clientRepository.findOne({
      where: { id },
    });

    if (!cliente) {
      throw new NotFoundException('Cliente no encontrado');
    }

    Object.assign(cliente, data);
    return this.clientRepository.save(cliente);
  }

  async remove(id: number) {
    const cliente = await this.clientRepository.findOne({
      where: { id },
    });

    if (!cliente) {
      throw new NotFoundException('Cliente no encontrado');
    }

    await this.clientRepository.remove(cliente);

    return { mensaje: 'Cliente eliminado correctamente' };
  }
}


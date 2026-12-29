import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Brand } from './brands.entity';

@Injectable()
export class BrandsService {
  constructor(
    @InjectRepository(Brand)
    private brandsRepository: Repository<Brand>,
  ) {}

  async findAll() {
    return this.brandsRepository.find({
      order: { id: 'ASC' },
    });
  }

  async create(data: Partial<Brand>) {
    if (!data.nombre?.trim()) {
      throw new BadRequestException('El nombre es obligatorio');
    }

    const nombre = data.nombre.trim();

    const existente = await this.brandsRepository.findOne({
      where: { nombre },
    });

    if (existente) {
      throw new BadRequestException('La marca ya existe');
    }

    const marca = this.brandsRepository.create({ nombre });

    return this.brandsRepository.save(marca);
  }

  async update(id: number, data: Partial<Brand>) {
    const marca = await this.brandsRepository.findOne({
      where: { id },
    });

    if (!marca) {
      throw new NotFoundException('Marca no encontrada');
    }

    if (!data.nombre?.trim()) {
      throw new BadRequestException('El nombre es obligatorio');
    }

    const nombre = data.nombre.trim();

    const existente = await this.brandsRepository.findOne({
      where: { nombre },
    });

    if (existente && existente.id !== id) {
      throw new BadRequestException('La marca ya existe');
    }

    marca.nombre = nombre;

    return this.brandsRepository.save(marca);
  }

  async remove(id: number) {
    const marca = await this.brandsRepository.findOne({
      where: { id },
    });

    if (!marca) {
      throw new NotFoundException('Marca no encontrada');
    }

    await this.brandsRepository.remove(marca);

    return { mensaje: 'Marca eliminada correctamente' };
  }
}
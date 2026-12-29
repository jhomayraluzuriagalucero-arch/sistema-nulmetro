
import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { User } from '../users/user.entity';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,

    private jwtService: JwtService
  ) {}

  // REGISTRAR USUARIO
  async register(dto: RegisterDto) {

    const correo = dto.correo.trim().toLowerCase();

    const existe = await this.userRepository.findOne({
      where: { correo }
    });

    if (existe) {
      throw new ConflictException('El correo ya está registrado');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const usuario = this.userRepository.create({
      nombres: dto.nombres,
      correo,
      password: passwordHash,
      rol: 'ADMIN',
      estado: true
    });

    const guardado = await this.userRepository.save(usuario);

    return {
      mensaje: 'Usuario registrado correctamente',
      usuario: {
        id: guardado.id,
        nombres: guardado.nombres,
        correo: guardado.correo,
        rol: guardado.rol
      }
    };
  }

  // INICIAR SESIÓN
  async login(dto: LoginDto) {

    const correo = dto.correo.trim().toLowerCase();

    const usuario = await this.userRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.correo = :correo', { correo })
      .getOne();

    if (!usuario) {
      throw new UnauthorizedException('Credenciales incorrectas');
    }

    if (!usuario.estado) {
      throw new UnauthorizedException('Usuario deshabilitado');
    }

    const passwordValida = await bcrypt.compare(
      dto.password,
      usuario.password
    );

    if (!passwordValida) {
      throw new UnauthorizedException('Credenciales incorrectas');
    }

    const payload = {
      sub: usuario.id,
      correo: usuario.correo,
      rol: usuario.rol
    };

    const token = await this.jwtService.signAsync(payload);

    return {
      mensaje: 'Inicio de sesión correcto',
      access_token: token,
      user: {
        id: usuario.id,
        nombres: usuario.nombres,
        correo: usuario.correo,
        rol: usuario.rol
      }
    };
  }

}

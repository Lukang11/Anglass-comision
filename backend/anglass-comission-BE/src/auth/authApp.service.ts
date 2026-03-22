import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomBytes, scryptSync, timingSafeEqual } from 'crypto';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import type {
  AuthenticatedUser,
  LoginUserPayload,
  RegisterUserPayload,
} from '../types/user/user.types';

@Injectable()
export class AuthAppService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async login(credentials: LoginUserPayload) {
    const user = await this.findUserByEmail(credentials.email);

    if (!user || !this.verifyPassword(credentials.password, user.password)) {
      throw new UnauthorizedException('Nieprawidlowy email lub haslo.');
    }

    return {
      message: 'Logowanie zakonczone sukcesem.',
      user: this.toAuthenticatedUser(user),
    };
  }

  async register(user: RegisterUserPayload) {
    const existingUser = await this.findUserByEmail(user.email);

    if (existingUser) {
      throw new ConflictException('Uzytkownik z tym adresem e-mail juz istnieje.');
    }

    const newUser = this.usersRepository.create({
      email: user.email,
      password: this.hashPassword(user.password),
      firstName: user.firstName,
      lastName: user.lastName ?? null,
      role: 'employee',
    });

    const savedUser = await this.usersRepository.save(newUser);

    return {
      message: 'Konto zostalo utworzone.',
      user: this.toAuthenticatedUser(savedUser),
    };
  }

  async findUserByEmail(email: string) {
    return this.usersRepository.findOne({
      where: { email },
    });
  }

  private toAuthenticatedUser(user: User): AuthenticatedUser {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      isActive: user.isActive,
      role: user.role,
    };
  }

  private hashPassword(password: string) {
    const salt = randomBytes(16).toString('hex');
    const hash = scryptSync(password, salt, 64).toString('hex');

    return `${salt}:${hash}`;
  }

  private verifyPassword(password: string, storedPassword: string) {
    const [salt, storedHash] = storedPassword.split(':');

    if (!salt || !storedHash) {
      return false;
    }

    const passwordHash = scryptSync(password, salt, 64);
    const storedHashBuffer = Buffer.from(storedHash, 'hex');

    if (passwordHash.length !== storedHashBuffer.length) {
      return false;
    }

    return timingSafeEqual(passwordHash, storedHashBuffer);
  }
}

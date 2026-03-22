import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async findEmployees() {
    const employees = await this.usersRepository.find({
      where: { role: 'employee', isActive: true },
      order: {
        firstName: 'ASC',
        lastName: 'ASC',
      },
    });

    return employees.map((employee) => ({
      ...this.toResponse(employee),
    }));
  }

  async findOne(id: string) {
    const user = await this.usersRepository.findOne({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('Nie znaleziono uzytkownika.');
    }

    return this.toResponse(user);
  }

  private toResponse(user: User) {
    return {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
    };
  }
}

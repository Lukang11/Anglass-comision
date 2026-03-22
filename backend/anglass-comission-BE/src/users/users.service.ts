import { Injectable } from '@nestjs/common';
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
      id: employee.id,
      firstName: employee.firstName,
      lastName: employee.lastName,
      email: employee.email,
      role: employee.role,
      isActive: employee.isActive,
    }));
  }
}

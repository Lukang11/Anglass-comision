import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { User } from '../users/entities/user.entity';
import { OrderUpload } from '../order-uploads/entities/order-upload.entity';

type OrderSpecificationItem = {
  id: string;
  label: string;
  description: string;
  required: boolean;
};

type CreateOrderInput = {
  title: string;
  registrationNumber: string;
  carBrand?: string | null;
  assignedEmployeeId?: string | null;
  status?: string;
  client?: string | null;
  location?: string | null;
  dueDate?: string | null;
  notes?: string | null;
  specification?: OrderSpecificationItem[];
};

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly ordersRepository: Repository<Order>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(OrderUpload)
    private readonly orderUploadsRepository: Repository<OrderUpload>,
  ) {}

  async create(input: CreateOrderInput) {
    const registrationNumber = input.registrationNumber.trim();
    const carBrand = input.carBrand?.trim() ?? null;
    const assignedEmployeeId = input.assignedEmployeeId?.trim() ?? null;
    const specification = input.specification ?? [];

    if (!registrationNumber && !carBrand) {
      throw new BadRequestException(
        'Podaj numer rejestracyjny lub marke samochodu.',
      );
    }

    if (!assignedEmployeeId) {
      throw new BadRequestException('Wybierz pracownika do przypisania.');
    }

    if (!input.client?.trim()) {
      throw new BadRequestException('Wybierz firme dla tego zlecenia.');
    }

    if (!specification.length) {
      throw new BadRequestException(
        'Dodaj przynajmniej jedno wymagane zdjecie do zlecenia.',
      );
    }

    const order = this.ordersRepository.create({
      title: input.title,
      registrationNumber,
      carBrand,
      assignedEmployeeId,
      status: input.status ?? 'assigned',
      client: input.client.trim(),
      location: input.location ?? null,
      dueDate: input.dueDate ?? null,
      notes: input.notes ?? null,
      specification,
    });

    const savedOrder = await this.ordersRepository.save(order);
    return this.toResponse(savedOrder);
  }

  async findByEmployeeId(employeeId: string) {
    const orders = await this.ordersRepository.find({
      where: { assignedEmployeeId: employeeId },
      order: { createdAt: 'DESC' },
    });

    return Promise.all(orders.map((order) => this.toResponse(order)));
  }

  async findOne(id: string) {
    const order = await this.ordersRepository.findOne({
      where: { id },
    });

    if (!order) {
      throw new NotFoundException('Nie znaleziono zlecenia.');
    }

    return this.toResponse(order);
  }

  async markAsDelivered(orderId: string) {
    const order = await this.ordersRepository.findOne({
      where: { id: orderId },
    });

    if (!order) {
      throw new NotFoundException('Nie znaleziono zlecenia.');
    }

    if (order.status !== 'completed' && order.status !== 'delivered') {
      order.status = 'delivered';
      await this.ordersRepository.save(order);
    }

    return this.toResponse(order);
  }

  private async toResponse(order: Order) {
    const uploadsCount = await this.orderUploadsRepository.count({
      where: { orderId: order.id },
    });
    const assignedEmployee = order.assignedEmployeeId
      ? await this.usersRepository.findOne({
          where: { id: order.assignedEmployeeId },
        })
      : null;
    const hasUploads = uploadsCount > 0;
    const effectiveStatus =
      order.status === 'completed'
        ? 'completed'
        : hasUploads
          ? 'delivered'
          : order.status;

    return {
      id: order.id,
      title: order.title,
      registrationNumber: order.registrationNumber,
      carBrand: order.carBrand,
      assignedEmployeeId: order.assignedEmployeeId,
      assignedEmployeeName: assignedEmployee
        ? `${assignedEmployee.firstName} ${assignedEmployee.lastName ?? ''}`.trim()
        : null,
      status: effectiveStatus,
      hasUploads,
      uploadsCount,
      client: order.client,
      location: order.location,
      dueDate: order.dueDate,
      notes: order.notes,
      specification: order.specification,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    };
  }
}

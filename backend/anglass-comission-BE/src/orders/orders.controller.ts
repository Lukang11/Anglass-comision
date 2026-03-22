import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { OrdersService } from './orders.service';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  async create(@Body() body: Record<string, unknown>) {
    return this.ordersService.create({
      title: String(body.title ?? ''),
      registrationNumber: String(body.registrationNumber ?? ''),
      carBrand: body.carBrand ? String(body.carBrand) : null,
      assignedEmployeeId: body.assignedEmployeeId
        ? String(body.assignedEmployeeId)
        : null,
      status: body.status ? String(body.status) : 'assigned',
      client: body.client ? String(body.client) : null,
      location: body.location ? String(body.location) : null,
      dueDate: body.dueDate ? String(body.dueDate) : null,
      notes: body.notes ? String(body.notes) : null,
      specification: Array.isArray(body.specification)
        ? (body.specification as {
            id: string;
            label: string;
            description: string;
            required: boolean;
          }[])
        : [],
    });
  }

  @Get('employee/:employeeId')
  async findByEmployeeId(@Param('employeeId') employeeId: string) {
    return this.ordersService.findByEmployeeId(employeeId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.ordersService.findOne(id);
  }

  @Post(':id/mark-delivered')
  async markDelivered(@Param('id') id: string) {
    return this.ordersService.markAsDelivered(id);
  }
}

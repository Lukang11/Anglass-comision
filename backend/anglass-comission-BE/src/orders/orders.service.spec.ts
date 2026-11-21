import { OrdersService } from './orders.service';

describe('OrdersService', () => {
  let service: OrdersService;
  let ordersRepository: {
    find: jest.Mock;
  };
  let usersRepository: {
    findOne: jest.Mock;
  };
  let orderUploadsRepository: {
    count: jest.Mock;
  };

  beforeEach(() => {
    ordersRepository = {
      find: jest.fn(),
    };

    usersRepository = {
      findOne: jest.fn(),
    };

    orderUploadsRepository = {
      count: jest.fn(),
    };

    service = new OrdersService(
      ordersRepository as any,
      usersRepository as any,
      orderUploadsRepository as any,
    );
  });

  it('should keep the real order status even when uploads already exist', async () => {
    const now = new Date();

    ordersRepository.find.mockResolvedValue([
      {
        id: 'order-1',
        title: 'Naprawa osprzętu',
        registrationNumber: 'ABC123',
        carBrand: null,
        assignedEmployeeId: 'employee-1',
        status: 'assigned',
        client: 'Firma X',
        location: null,
        dueDate: '2026-11-20',
        notes: null,
        specification: [],
        createdAt: now,
        updatedAt: now,
      },
    ]);

    orderUploadsRepository.count.mockResolvedValue(2);
    usersRepository.findOne.mockResolvedValue({
      id: 'employee-1',
      firstName: 'Jan',
      lastName: 'Kowalski',
    });

    const result = await service.findByEmployeeId('employee-1');

    expect(result).toHaveLength(1);
    expect(result[0].status).toBe('assigned');
    expect(result[0].hasUploads).toBe(true);
  });
});

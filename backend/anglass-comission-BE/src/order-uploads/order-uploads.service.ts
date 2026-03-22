import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrderUpload } from './entities/order-upload.entity';
import { OrdersService } from '../orders/orders.service';

type CreateOrderUploadInput = {
  orderId: string;
  specificationId: string;
  specificationLabel: string;
  uploadedByUserId: string;
  uploadedByName: string;
  originalName: string;
  storedName: string;
  mimeType: string;
  filePath: string;
  registrationNumber?: string;
  notes?: string;
};

@Injectable()
export class OrderUploadsService {
  constructor(
    @InjectRepository(OrderUpload)
    private readonly orderUploadsRepository: Repository<OrderUpload>,
    private readonly ordersService: OrdersService,
  ) {}

  async create(input: CreateOrderUploadInput) {
    const upload = this.orderUploadsRepository.create({
      ...input,
      registrationNumber: input.registrationNumber ?? null,
      notes: input.notes ?? null,
    });

    const savedUpload = await this.orderUploadsRepository.save(upload);
    await this.ordersService.markAsDelivered(input.orderId);
    return this.toResponse(savedUpload);
  }

  async findByOrderId(orderId: string) {
    const uploads = await this.orderUploadsRepository.find({
      where: { orderId },
      order: { createdAt: 'DESC' },
    });

    return uploads.map((upload) => this.toResponse(upload));
  }

  async findOne(id: string) {
    const upload = await this.orderUploadsRepository.findOne({
      where: { id },
    });

    if (!upload) {
      throw new NotFoundException('Nie znaleziono pliku do pobrania.');
    }

    return upload;
  }

  private toResponse(upload: OrderUpload) {
    return {
      id: upload.id,
      orderId: upload.orderId,
      specificationId: upload.specificationId,
      specificationLabel: upload.specificationLabel,
      uploadedByUserId: upload.uploadedByUserId,
      uploadedByName: upload.uploadedByName,
      originalName: upload.originalName,
      mimeType: upload.mimeType,
      registrationNumber: upload.registrationNumber,
      notes: upload.notes,
      createdAt: upload.createdAt,
      downloadUrl: `/order-uploads/${upload.id}/download`,
    };
  }
}

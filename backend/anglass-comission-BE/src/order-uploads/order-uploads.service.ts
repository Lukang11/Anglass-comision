import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { copyFile, mkdir, rm } from 'node:fs/promises';
import { basename, extname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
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
  private readonly execFileAsync = promisify(execFile);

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

  async createArchive(orderId: string) {
    const [order, uploads] = await Promise.all([
      this.ordersService.findOne(orderId),
      this.orderUploadsRepository.find({
        where: { orderId },
        order: { createdAt: 'ASC' },
      }),
    ]);

    if (!uploads.length) {
      throw new NotFoundException(
        'To zlecenie nie ma jeszcze zadnych przeslanych plikow.',
      );
    }

    const folderName = this.buildPackageName(
      order.registrationNumber,
      order.carBrand,
      order.client,
    );
    const workingDirectory = join(tmpdir(), `anglass-${orderId}`);
    const folderPath = join(workingDirectory, folderName);
    const archivePath = join(workingDirectory, `${folderName}.zip`);

    await rm(workingDirectory, { recursive: true, force: true });
    await mkdir(folderPath, { recursive: true });

    for (const upload of uploads) {
      const originalExtension =
        extname(upload.originalName) || extname(upload.filePath) || '.jpg';
      const sanitizedBaseName =
        this.sanitizeSegment(
          basename(upload.originalName, originalExtension),
        ) || 'plik';
      const fileName = `${sanitizedBaseName}${originalExtension}`;

      await copyFile(upload.filePath, join(folderPath, fileName));
    }

    await this.execFileAsync('powershell.exe', [
      '-NoProfile',
      '-Command',
      'Compress-Archive',
      '-Path',
      folderPath,
      '-DestinationPath',
      archivePath,
      '-Force',
    ]);

    return {
      archivePath,
      archiveName: `${folderName}.zip`,
    };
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

  private buildPackageName(
    registrationNumber: string | null,
    carBrand: string | null,
    client: string | null,
  ) {
    const brandPart = this.sanitizeSegment(carBrand || 'brak-marki');
    const registrationPart = this.sanitizeSegment(
      registrationNumber || 'bez-numeru',
    );
    const clientPart = this.sanitizeSegment(client || 'bez-firmy');

    return `${brandPart}_${registrationPart}_${clientPart}`;
  }

  private sanitizeSegment(value: string) {
    return value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
}

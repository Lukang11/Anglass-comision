import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { existsSync, mkdirSync } from 'node:fs';
import { extname, join } from 'node:path';
import type { Response } from 'express';
import { OrderUploadsService } from './order-uploads.service';

type UploadedOrderFile = {
  originalname: string;
  filename: string;
  mimetype: string;
  path: string;
};

function ensureUploadDirectory() {
  const uploadDirectory = join(process.cwd(), 'uploads', 'orders');

  if (!existsSync(uploadDirectory)) {
    mkdirSync(uploadDirectory, { recursive: true });
  }

  return uploadDirectory;
}

function buildUploadFileName(specificationLabel: string, originalFileName: string) {
  const extension = extname(originalFileName) || '.jpg';
  const normalizedLabel = specificationLabel
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');

  return `${normalizedLabel || 'zalacznik'}_img${extension}`;
}

@Controller('order-uploads')
export class OrderUploadsController {
  constructor(private readonly orderUploadsService: OrderUploadsService) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_request, _file, callback) => {
          callback(null, ensureUploadDirectory());
        },
        filename: (_request, file, callback) => {
          const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
          callback(null, `${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
    }),
  )
  async create(
    @UploadedFile() file: UploadedOrderFile,
    @Body() body: Record<string, string>,
  ) {
    return this.orderUploadsService.create({
      orderId: body.orderId,
      specificationId: body.specificationId,
      specificationLabel: body.specificationLabel,
      uploadedByUserId: body.uploadedByUserId,
      uploadedByName: body.uploadedByName,
      originalName: buildUploadFileName(
        body.specificationLabel,
        file.originalname,
      ),
      storedName: file.filename,
      mimeType: file.mimetype,
      filePath: file.path,
      registrationNumber: body.registrationNumber,
      notes: body.notes,
    });
  }

  @Get('order/:orderId')
  async findByOrderId(@Param('orderId') orderId: string) {
    return this.orderUploadsService.findByOrderId(orderId);
  }

  @Get('order/:orderId/archive')
  async downloadArchive(@Param('orderId') orderId: string, @Res() res: Response) {
    const archive = await this.orderUploadsService.createArchive(orderId);
    return res.download(archive.archivePath, archive.archiveName);
  }

  @Get(':id/download')
  async download(@Param('id') id: string, @Res() res: Response) {
    const upload = await this.orderUploadsService.findOne(id);
    return res.download(upload.filePath, upload.originalName);
  }
}

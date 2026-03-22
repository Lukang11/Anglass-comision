import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'order_uploads' })
export class OrderUpload {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', name: 'order_id', length: 100 })
  orderId: string;

  @Column({ type: 'varchar', name: 'specification_id', length: 100 })
  specificationId: string;

  @Column({ type: 'varchar', name: 'specification_label', length: 255 })
  specificationLabel: string;

  @Column({ type: 'uuid', name: 'uploaded_by_user_id' })
  uploadedByUserId: string;

  @Column({ type: 'varchar', name: 'uploaded_by_name', length: 255 })
  uploadedByName: string;

  @Column({ type: 'varchar', name: 'original_name', length: 255 })
  originalName: string;

  @Column({ type: 'varchar', name: 'stored_name', length: 255 })
  storedName: string;

  @Column({ type: 'varchar', name: 'mime_type', length: 150 })
  mimeType: string;

  @Column({ type: 'varchar', name: 'file_path', length: 500 })
  filePath: string;

  @Column({ type: 'varchar', name: 'registration_number', length: 100, nullable: true })
  registrationNumber: string | null;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}

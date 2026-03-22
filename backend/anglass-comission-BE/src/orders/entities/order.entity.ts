import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'orders' })
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', name: 'title', length: 255 })
  title: string;

  @Column({ type: 'varchar', name: 'registration_number', length: 100 })
  registrationNumber: string;

  @Column({ type: 'varchar', name: 'car_brand', length: 100, nullable: true })
  carBrand: string | null;

  @Column({ type: 'uuid', name: 'assigned_employee_id', nullable: true })
  assignedEmployeeId: string | null;

  @Column({ type: 'varchar', name: 'status', length: 50, default: 'assigned' })
  status: string;

  @Column({ type: 'varchar', name: 'client', length: 255, nullable: true })
  client: string | null;

  @Column({ type: 'varchar', name: 'location', length: 255, nullable: true })
  location: string | null;

  @Column({ type: 'date', name: 'due_date', nullable: true })
  dueDate: string | null;

  @Column({ type: 'text', name: 'notes', nullable: true })
  notes: string | null;

  @Column({ type: 'jsonb', name: 'specification', default: () => "'[]'" })
  specification: unknown[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}

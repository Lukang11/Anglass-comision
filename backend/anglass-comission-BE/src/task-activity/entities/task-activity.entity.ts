import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'task_activities' })
export class TaskActivity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'user_id' })
  userId: string;

  @Column({ type: 'varchar', name: 'user_name', length: 255 })
  userName: string;

  @Column({ type: 'varchar', name: 'order_id', length: 100 })
  orderId: string;

  @Column({ type: 'varchar', name: 'order_title', length: 255 })
  orderTitle: string;

  @Column({ type: 'varchar', name: 'activity_type', length: 100 })
  activityType: string;

  @Column({ type: 'text', nullable: true })
  details: string | null;

  @Column({ type: 'timestamp', name: 'performed_at' })
  performedAt: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}

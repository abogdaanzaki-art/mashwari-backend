import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  type Relation,
} from 'typeorm';

import { User } from '../../users/entities/user.entity.js';

export enum NotificationType {
  ORDER_CREATED = 'ORDER_CREATED',
  ORDER_UPDATED = 'ORDER_UPDATED',
  ASSIGNMENT_OFFERED = 'ASSIGNMENT_OFFERED',
  ASSIGNMENT_ACCEPTED = 'ASSIGNMENT_ACCEPTED',
  PAYMENT_CREATED = 'PAYMENT_CREATED',
  SYSTEM = 'SYSTEM',
}

@Entity('notifications')
export class Notification {

  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column({ type: 'text' })
  message: string;

  @Column({
    type: 'enum',
    enum: NotificationType,
  })
  type: NotificationType;

  @Column({ default: false })
  isRead: boolean;

  @CreateDateColumn()
  createdAt: Date;
 @ManyToOne(() => User, { nullable: false })
  user: Relation<User>;
}
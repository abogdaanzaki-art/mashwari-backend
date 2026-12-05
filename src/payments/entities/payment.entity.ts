import {
  Column,
  Entity,
  OneToOne,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
  type Relation,
} from 'typeorm';

import { Order } from '../../orders/entities/order.entity.js';

@Entity('payments')
export class Payment {

  @PrimaryGeneratedColumn()
  id: number;
  @Column({
  type: 'decimal',
  precision: 10,
  scale: 2})
  amount: string;
  @Column()
  method: string;
  @CreateDateColumn()
  createdAt: Date;
  @UpdateDateColumn()
  updatedAt: Date;
  @OneToOne(() => Order, order => order.payment)
  order: Relation<Order>;

}
import {
  Column,
  Entity,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';

import { Address } from '../../address/entities/address.entity.js';
import { Assintant } from '../../assintant/entities/assintant.entity.js';
import { UserRole } from '../../user-role/entities/user-role.entity.js';
import { Order } from '../../orders/entities/order.entity.js';

export enum UserVerificationStatus {
  NOT_VERIFIED = 'NOT_VERIFIED',
  PENDING = 'PENDING',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED',
}

@Entity('users')
export class User {

  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column()
  phone: string;

@Column({
  type: 'varchar',
  length: 255,
  nullable: true,
})
profileImage: string | null;

  @Column({ default: true })
  isactive: boolean;

  @Column()
  verificationStatus: UserVerificationStatus;
@Column({
  type: 'datetime',
  nullable: true,
  })
verificationReviewedAt: Date | null;
@Column()
completedTripsCount: number;

@Column()
freeServicesBalance: number;

  @OneToMany(() => Address, address => address.user)
  addresses: Relation<Address[]>;

  @OneToOne(() => Assintant, assistant => assistant.user)
  assistant: Relation<Assintant>;

  @OneToMany(() => UserRole, userRole => userRole.user)
  userRoles: Relation<UserRole[]>;

  @OneToMany(() => Order, order => order.customer)
  orders: Relation<Order[]>;
}
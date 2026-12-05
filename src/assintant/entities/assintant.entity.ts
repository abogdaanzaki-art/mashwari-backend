import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  JoinColumn,
  UpdateDateColumn,
  type Relation,
} from 'typeorm';

import { User } from '../../users/entities/user.entity.js';
import { AssistantService } from '../../assistant-service/entities/assistant-service.entity.js';
import { Assignment } from '../../assignment/entities/assignment.entity.js';

@Entity('Assintant')
export class Assintant {

  @PrimaryGeneratedColumn()
  id: number;

  @Column({ default: false })
  isavailable: boolean;

  // بيانات المركبة
  @Column({
    name: 'vehicle_type',
    type: 'varchar',
    length: 50,
    nullable: true,
  })
  vehicleType: string | null;

  @Column({
    name: 'vehicle_model',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  vehicleModel: string | null;

  @Column({
    name: 'vehicle_plate_number',
    type: 'varchar',
    length: 30,
    nullable: true,
  })
  vehiclePlateNumber: string | null;

  @Column({
    name: 'vehicle_color',
    type: 'varchar',
    length: 50,
    nullable: true,
  })
  vehicleColor: string | null;

  @Column({
  type: 'varchar',
  length: 255,
  nullable: true,
})
identityImage: string | null;

@Column({
  type: 'varchar',
  length: 255,
  nullable: true,
})
licenseImage: string | null;
  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToOne(() => User, user => user.assistant)
  @JoinColumn({ name: 'userId' })
  user: Relation<User>;

  @OneToMany(
    () => AssistantService,
    assistantService => assistantService.assistant,
  )
  assistantServices: Relation<AssistantService[]>;

  @OneToMany(
    () => Assignment,
    assignment => assignment.assistant,
  )
  assignments: Relation<Assignment[]>;
}
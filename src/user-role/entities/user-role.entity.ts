import {
  Entity,
  PrimaryColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';

import type { Relation } from 'typeorm';

import { User } from '../../users/entities/user.entity.js';
import { Role } from '../../roles/entities/role.entity.js';

@Entity('UserRoles')
export class UserRole {

  @PrimaryColumn({ name: 'userid', type: 'int' })
  userId: number;

  @PrimaryColumn({ name: 'roleid', type: 'int' })
  roleId: number;

  @CreateDateColumn()
  createdat: Date;

  @ManyToOne(() => User, user => user.userRoles)
  @JoinColumn({
    name: 'userid',
    referencedColumnName: 'id',
  })
  user: Relation<User>;

  @ManyToOne(() => Role, role => role.userRoles)
  @JoinColumn({
    name: 'roleid',
    referencedColumnName: 'id',
  })
  role: Relation<Role>;
}
import {
  Column,
  Entity,
  OneToOne,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  type Relation,
  OneToMany,
} from 'typeorm';

import { Assignment } from '../../assignment/entities/assignment.entity.js';
import { Message } from '../../message/entities/message.entity.js';

@Entity('conversations')
export class Conversation {

  @PrimaryGeneratedColumn()
  id: number;
  @CreateDateColumn()
  createdAt: Date;
  @UpdateDateColumn()
  updatedAt: Date;
  @OneToOne(() => Assignment,assignment => assignment.conversation)
  assignment: Relation<Assignment>;
  @OneToMany(() => Message,message => message.conversation)
  messages: Relation<Message[]>;

}
import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  type Relation,
} from 'typeorm';

import { Conversation } from '../../conversation/entities/conversation.entity.js';
import { User } from '../../users/entities/user.entity.js';

export enum MessageType {
  TEXT = 'TEXT',
  IMAGE = 'IMAGE',
  INVOICE = 'INVOICE',
  QUEUE_TICKET = 'QUEUE_TICKET',
}

@Entity('messages')
export class Message {

  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'enum',
    enum: MessageType,
  })
  type: MessageType;

  @Column({
    type: 'text',
    nullable: true,
  })
  content: string | null;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  attachmentUrl: string | null;

  @ManyToOne(() => Conversation, conversation => conversation.messages)
  conversation: Relation<Conversation>;

  @ManyToOne(() => User)
  sender: Relation<User>;

  @CreateDateColumn()
  createdAt: Date;
}
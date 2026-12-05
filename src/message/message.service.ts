import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateMessageDto } from './dto/create-message.dto.js';
import { UpdateMessageDto } from './dto/update-message.dto.js';
import { Repository } from 'typeorm/browser/repository/Repository.js';
import { Conversation } from '../conversation/entities/conversation.entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Message, MessageType } from './entities/message.entity.js';

@Injectable()
export class MessageService {
  constructor(
  @InjectRepository(Message)
  private readonly messageRepository: Repository<Message>,

  @InjectRepository(Conversation)
  private readonly conversationRepository: Repository<Conversation>,
) {}
async create(userId: number, createMessageDto: CreateMessageDto) {
  const conversation = await this.conversationRepository.findOne({
    where: [
      { id: createMessageDto.conversationId,
        assignment: {
          orderitem: {
            order: { customerId: userId },
          },
        },
      },
      {id: createMessageDto.conversationId,
        assignment: {
          assistant: {
            user: { id: userId },
          },
        },
      },
    ],
  });

  if (!conversation) {
    throw new NotFoundException('Conversation not found');
  }
  if ( createMessageDto.type === MessageType.TEXT &&!createMessageDto.content?.trim()
  ) {
    throw new NotFoundException('Message content is required');
  }
  if ( createMessageDto.type !== MessageType.TEXT &&!createMessageDto.attachmentUrl?.trim()
  ) {
    throw new NotFoundException('Attachment is required');
  }
  const message = this.messageRepository.create({
    conversation,
    sender: { id: userId },
    type: createMessageDto.type,
    content: createMessageDto.content?.trim() || null,
    attachmentUrl: createMessageDto.attachmentUrl?.trim() || null,
  });
  const savedMessage = await this.messageRepository.save(message);
  return await this.messageRepository.findOne({
    where: { id: savedMessage.id },
    relations: {
      sender: true,
    },
    select: {
      id: true,
      type: true,
      content: true,
      attachmentUrl: true,
      createdAt: true,
      sender: {
        id: true,
        name: true,
        profileImage: true,
      },
    },
  });
}

  async findAll(conversationId: number, userId: number) {
  const conversation = await this.conversationRepository.findOne({
    where: [{ id: conversationId,
        assignment: {
          orderitem: {
            order: { customerId: userId },
          },
        },
      },
      {
        id: conversationId,
        assignment: {
          assistant: {
            user: { id: userId },
          },
        },
      },
    ],
  });

  if (!conversation) {
    throw new NotFoundException('Conversation not found');
  }
  return await this.messageRepository.find({
    where: {
      conversation: { id: conversationId },
    },
    relations: {
      sender: true,
    },
    select: {
      id: true,
      type: true,
      content: true,
      attachmentUrl: true,
      createdAt: true,
      sender: {
        id: true,
        name: true,
        profileImage: true,
      },
    },
    order: {
      createdAt: 'ASC',
    },
  });
}

  findOne(id: number) {
    return `This action returns a #${id} message`;
  }

  update(id: number, updateMessageDto: UpdateMessageDto) {
    return `This action updates a #${id} message`;
  }

  remove(id: number) {
    return `This action removes a #${id} message`;
  }
}

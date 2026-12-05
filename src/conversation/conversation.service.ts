import { Injectable, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Conversation } from './entities/conversation.entity.js';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class ConversationService {
   constructor(
    @InjectRepository(Conversation)
    private readonly conversationRepository: Repository<Conversation>,
  ) {}

    async findAll(userId: number) {

    return await this.conversationRepository.find({
      where: [
        {
          assignment: {
            orderitem: {
              order: { customerId: userId },
            },
          },
        },
        {
          assignment: {
            assistant: {
              user: { id: userId },
            },
          },
        },
      ],
      relations: {
        assignment: {
          orderitem: {
            order: true,
            service: true,
            address: true,
          },
          assistant: {
            user: true,
          },
        },
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async findOne(id: number, userId: number) {

    const conversation = await this.conversationRepository.findOne({
      where: [
        {
          id,
          assignment: {
            orderitem: {
              order: { customerId: userId },
            },
          },
        },
        {
          id,
          assignment: {
            assistant: {
              user: { id: userId },
            },
          },
        },
      ],
      relations: {
        assignment: {
          orderitem: {
            order: true,
            service: true,
            address: true,
          },
          assistant: {
            user: true,
          },
        },
      },
    });

    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    return conversation;
  }
}

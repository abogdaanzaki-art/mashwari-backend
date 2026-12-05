import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateConversationDto } from './dto/create-conversation.dto.js';
import { UpdateConversationDto } from './dto/update-conversation.dto.js';
import { Repository } from 'typeorm/browser/repository/Repository.js';
import { Conversation } from './entities/conversation.entity.js';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class ConversationService {
   constructor(
    @InjectRepository(Conversation)
    private readonly conversationRepository: Repository<Conversation>,
  ) {}
  create(createConversationDto: CreateConversationDto) {
    return 'This action adds a new conversation';
  }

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

  update(id: number, updateConversationDto: UpdateConversationDto) {
    return `This action updates a #${id} conversation`;
  }

  remove(id: number) {
    return `This action removes a #${id} conversation`;
  }
}

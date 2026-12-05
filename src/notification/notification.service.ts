import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateNotificationDto } from './dto/create-notification.dto.js';
import { UpdateNotificationDto } from './dto/update-notification.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from './entities/notification.entity.js';


@Injectable()
export class NotificationService {
  constructor(
  @InjectRepository(Notification)
  private readonly notificationRepository: Repository<Notification>,
) {}
async create( userId: number,createNotificationDto: CreateNotificationDto) {
  const notification = this.notificationRepository.create({
    title: createNotificationDto.title,
    message: createNotificationDto.message,
    type: createNotificationDto.type,
    user: { id: userId },
  });
  return await this.notificationRepository.save(notification);
}

async findAll(userId: number) {

  return await this.notificationRepository
    .createQueryBuilder('notification')
    .leftJoin('notification.user', 'user')
    .where('user.id = :userId', { userId })
    .orderBy('notification.createdAt', 'DESC')
    .getMany();
}

  findOne(id: number) {
    return `This action returns a #${id} notification`;
  }  update(id: number, updateNotificationDto: UpdateNotificationDto) {
    return `This action updates a #${id} notification`;
  }

  remove(id: number) {
    return `This action removes a #${id} notification`;
  }
  async findOneOwned(id: number, userId: number) {
    const notification = await this.notificationRepository.findOne({
      where: {
        id,
        user: { id: userId },
      },
    });
    if (!notification) {
      throw new NotFoundException('Notification not found');
    }
    return notification;
  }

  async updateOwned(id: number, userId: number, updateNotificationDto: UpdateNotificationDto) {
    const notification = await this.findOneOwned(id, userId);
    if (updateNotificationDto.isRead !== undefined) {
      notification.isRead = updateNotificationDto.isRead;
    }
    return await this.notificationRepository.save(notification);
  }

  async removeOwned(id: number, userId: number) {
    const notification = await this.findOneOwned(id, userId);
    await this.notificationRepository.remove(notification);
    return { message: 'Notification deleted successfully', id };
  }

  async markAsRead(id: number, userId: number) {
  const notification = await this.notificationRepository.findOne({
    where: {
      id,
      user: { id: userId },
    },
  });
  if (!notification) {
    throw new NotFoundException('Notification not found');
  }
  notification.isRead = true;
  return await this.notificationRepository.save(notification);
}
}

import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateComplaintDto } from './dto/create-complaint.dto.js';
import { UpdateComplaintDto } from './dto/update-complaint.dto.js';
import { Repository } from 'typeorm';
import { Order } from '../orders/entities/order.entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Complaint, ComplaintStatus } from './entities/complaint.entity.js';

@Injectable()
export class ComplaintService {
  constructor(
    @InjectRepository(Complaint)
    private readonly complaintRepository: Repository<Complaint>,

    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
  ) {}

  async create(userId: number, createComplaintDto: CreateComplaintDto) {
    let order = null;

    if (createComplaintDto.orderId) {
      order = await this.orderRepository.findOne({
        where: {
          id: createComplaintDto.orderId,
          customerId: userId,
        },
      });

      if (!order) {
        throw new NotFoundException('Order not found');
      }
    }

    const complaint = this.complaintRepository.create({
      title: createComplaintDto.title.trim(),
      description: createComplaintDto.description.trim(),
      status: ComplaintStatus.OPEN,
      user: { id: userId },
      order,
    });

    return await this.complaintRepository.save(complaint);
  }

  async findAll(userId: number) {
    return await this.complaintRepository.find({
      where: {
        user: { id: userId },
      },
      relations: {
        order: true,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async findAllAdmin() {
    return await this.complaintRepository.find({
      relations: {
        order: true,
        user: true,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async findOneOwned(id: number, userId: number) {
    const complaint = await this.complaintRepository.findOne({
      where: {
        id,
        user: { id: userId },
      },
      relations: {
        order: true,
      },
    });
    if (!complaint) {
      throw new NotFoundException('Complaint not found');
    }
    return complaint;
  }

  async findOneAdmin(id: number) {
    const complaint = await this.complaintRepository.findOne({
      where: { id },
      relations: {
        order: true,
        user: true,
      },
    });
    if (!complaint) {
      throw new NotFoundException('Complaint not found');
    }
    return complaint;
  }

  async update(id: number, updateComplaintDto: UpdateComplaintDto) {
    const complaint = await this.complaintRepository.findOne({
      where: { id },
    });

    if (!complaint) {
      throw new NotFoundException('Complaint not found');
    }

    if (updateComplaintDto.status !== undefined) {
      complaint.status = updateComplaintDto.status;
    }

    if (updateComplaintDto.adminReply !== undefined) {
      complaint.adminReply = updateComplaintDto.adminReply.trim();
    }

    return await this.complaintRepository.save(complaint);
  }

  async remove(id: number) {
    const complaint = await this.complaintRepository.findOne({
      where: { id },
    });
    if (!complaint) {
      throw new NotFoundException('Complaint not found');
    }
    await this.complaintRepository.remove(complaint);
    return {
      message: 'Complaint deleted successfully',
      id,
    };
  }
}

import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateComplaintDto } from './dto/create-complaint.dto.js';
import { UpdateComplaintDto } from './dto/update-complaint.dto.js';
import { Repository } from 'typeorm/browser/repository/Repository.js';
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

  // 1. التحقق من الطلب إذا أُرسل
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

  // 2. إنشاء الشكوى
  const complaint = this.complaintRepository.create({
    title: createComplaintDto.title.trim(),
    description: createComplaintDto.description.trim(),
    status: ComplaintStatus.OPEN,
    user: { id: userId },
    order,
  });

  // 3. حفظ الشكوى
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
  });
}

 async findAllAdmin() {
  return await this.complaintRepository.find({
    relations: {
      order: true,
      user: true,
    },
  });
}

  findOne(id: number) {
    return `This action returns a #${id} complaint`;
  }

  async update(id: number, updateComplaintDto: UpdateComplaintDto) {

  // 1. البحث عن الشكوى
  const complaint = await this.complaintRepository.findOne({
    where: { id },
  });

  if (!complaint) {
    throw new NotFoundException('Complaint not found');
  }

  // 2. تعديل الحالة
  if (updateComplaintDto.status !== undefined) {
    complaint.status = updateComplaintDto.status;
  }

  // 3. إضافة رد الإدارة
  if (updateComplaintDto.adminReply !== undefined) {
    complaint.adminReply = updateComplaintDto.adminReply.trim();
  }

  // 4. حفظ التعديلات
  return await this.complaintRepository.save(complaint);
}

  remove(id: number) {
    return `This action removes a #${id} complaint`;
  }
}

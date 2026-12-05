import { Injectable, NotFoundException } from '@nestjs/common';
import { CreatePaymentDto } from './dto/create-payment.dto.js';
import { UpdatePaymentDto } from './dto/update-payment.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Payment } from './entities/payment.entity.js';
import { Repository } from 'typeorm';
import { Order } from '../orders/entities/order.entity.js';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment) private readonly paymentRepository : Repository<Payment>,
    @InjectRepository(Order) private readonly orderRepository : Repository<Order>
  ){}
  async create(userId: number, createPaymentDto: CreatePaymentDto) {
  const order = await this.orderRepository.findOne({
    where: {
      id: createPaymentDto.orderId,
      customerId: userId,
    },
  });
  if (!order) {
    throw new NotFoundException('Order not found');
  }
  const existingPayment = await this.paymentRepository.findOne({
    where: {
      order: { id: order.id },
    },
  });
  if (existingPayment) {
    throw new NotFoundException('Payment already exists');
  }
  const payment = this.paymentRepository.create({
    order,
    amount: order.totalAmount,
    method: createPaymentDto.method,
  });
  return await this.paymentRepository.save(payment);
}

  findAll(userId: number) {
    return this.paymentRepository.find({
      where: {
        order: { customerId: userId },
      },
      relations: {
        order: true,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async findOne(id: number, userId: number) {
    const payment = await this.paymentRepository.findOne({
      where: {
        id,
        order: { customerId: userId },
      },
      relations: {
        order: true,
      },
    });
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }
    return payment;
  }

  async update(id: number, userId: number,updatePaymentDto: UpdatePaymentDto) {
  const payment = await this.paymentRepository.findOne({
    where: {
      id,
      order: { customerId: userId },
    },
  });
  if (!payment) {
    throw new NotFoundException('Payment not found');
  }
  if (updatePaymentDto.method !== undefined) {
    payment.method = updatePaymentDto.method.trim();
  }
  return await this.paymentRepository.save(payment);
}
  async remove(id: number, userId: number) {
    const payment = await this.paymentRepository.findOne({
      where: {
        id,
        order: { customerId: userId },
      },
      relations: {
        order: true,
      },
    });
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }
    if (payment.order.status !== 'PENDING') {
      throw new NotFoundException(
        'Only payments for pending orders can be removed',
      );
    }
    await this.paymentRepository.remove(payment);
    return {
      message: 'Payment removed successfully',
      id,
    };
  }
}

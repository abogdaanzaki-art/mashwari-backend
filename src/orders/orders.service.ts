import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { UpdateOrderDto } from './dto/update-order.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Order } from './entities/order.entity.js';
import { In, Repository } from 'typeorm';
import { Address } from '../address/entities/address.entity.js';
import { executionType, OrderItem } from './entities/order-item.entity.js';
import { User } from '../users/entities/user.entity.js';
import { Service } from '../services/entities/service.entity.js';

@Injectable()
export class OrdersService {
constructor(
  @InjectRepository(Order)
  private readonly orderRepository: Repository<Order>,
  @InjectRepository(OrderItem)
  private readonly orderItemRepository: Repository<OrderItem>,
  @InjectRepository(User)
  private readonly userRepository: Repository<User>,
  @InjectRepository(Service)
  private readonly serviceRepository: Repository<Service>,
  @InjectRepository(Address)
  private readonly addressRepository: Repository<Address>,
) {}
 async create(userId: number, createOrderDto: CreateOrderDto) {
  const serviceIds = [
    ...new Set(createOrderDto.items.map(item => item.serviceId)),
  ];
  const services = await this.serviceRepository.find({
    where: { id: In(serviceIds) },
  });
  if (services.length !== serviceIds.length) {
    throw new NotFoundException('One or more services not found');
  }
  const addressIds = [
    ...new Set(createOrderDto.items.map(item => item.addressId)),
  ];
  const addresses = await this.addressRepository.find({
    where: {
      id: In(addressIds),
      user: { id: userId },
    }
  });
  if (addresses.length !== addressIds.length) {
    throw new NotFoundException('One or more addresses not found');
  }
  const items = createOrderDto.items.map(item => {
    const service = services.find(service => service.id === item.serviceId)!;
    const address = addresses.find( address => address.id === item.addressId);
    const unitPrice = Number(service.basePrice);
    const subtotal = Number(
      (unitPrice * item.durationHours).toFixed(2),
    );
    if (item.executionType === executionType.SCHEDULED && !item.scheduledStartAt) {
      throw new NotFoundException('Scheduled start time is required');
    }
    return {
      service,
      address,
      durationHours: item.durationHours,
      executionType: item.executionType,

      scheduledStartAt:
        item.executionType === executionType.SCHEDULED
          ? new Date(item.scheduledStartAt!)
          : null,
      unitPrice,
      subtotal,
    };
  });
  const totalAmount = (
    items.reduce(
      (total, item) => total + Math.round(item.subtotal * 100),0) / 100).toFixed(2);
  const order = this.orderRepository.create({
    customerId: userId,
    status: 'PENDING',
    subtotal: totalAmount,
    totalAmount,
  });
  const savedOrder = await this.orderRepository.save(order);
  const orderItems = items.map(item =>
  this.orderItemRepository.create({
    order: savedOrder,
    service: item.service,
    address: item.address,
    durationHours: item.durationHours,
    executionType: item.executionType,
    scheduledStartAt: item.scheduledStartAt,
    unitPrice: item.unitPrice,
    subtotal: item.subtotal,
    status: 'PENDING',
  }),
);

await this.orderItemRepository.save(orderItems);
  return await this.orderRepository.findOne({
    where: { id: savedOrder.id },
    relations: {
      items: {
        service: true,
        address: true,
      },
    },
  });
}

  findAll(userId: number) {
    return this.orderRepository.find({
      where: { customerId: userId },
      relations: {
        items: {
          service: true,
          address: true,
        },
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async findOne(id: number, userId: number) {
    const order = await this.orderRepository.findOne({
      where: { id, customerId: userId },
      relations: { items: true },
    });
    if (!order) {
      throw new NotFoundException('Order not found');
    }
    return order;
  }

  async update(id: number, userId: number, updateOrderDto: UpdateOrderDto) {
  const order = await this.orderRepository.findOne({
    where: { id, customerId: userId },
    relations: { items: true },
  });
  if (!order) {
    throw new NotFoundException('Order not found');
  }
  if (order.status !== 'PENDING') {
    throw new NotFoundException('Order cannot be updated');
  }
  if (!updateOrderDto.items) {
    throw new BadRequestException('At least one order item is required');
  }
  const newItems: OrderItem[] = [];
  for (const item of updateOrderDto.items) {
    const service = await this.serviceRepository.findOne({
      where: { id: item.serviceId },
    });
    if (!service) {
      throw new NotFoundException('Service not found');
    }
    const address = await this.addressRepository.findOne({
      where: {
        id: item.addressId,
        user: { id: userId },
      },
    });
    if (!address) {
      throw new NotFoundException('Address not found');
    }
    if (
      item.executionType === executionType.SCHEDULED &&
      !item.scheduledStartAt
    ) {
      throw new BadRequestException('Scheduled time is required');
    }
    const unitPrice = Number(service.basePrice);
    const subtotal = Number((unitPrice * item.durationHours).toFixed(2));
    newItems.push(
      this.orderItemRepository.create({
        order,
        service,
        address,
        durationHours: item.durationHours,
        executionType: item.executionType,
        scheduledStartAt:
          item.executionType === executionType.SCHEDULED
            ? new Date(item.scheduledStartAt!)
            : null,
        unitPrice,
        subtotal,
        status: 'PENDING',
      }),
    );
  }
  await this.orderItemRepository.remove(order.items);
  await this.orderItemRepository.save(newItems);
  const totalAmount = newItems
    .reduce((total, item) => total + item.subtotal, 0)
    .toFixed(2);

  order.subtotal = totalAmount;
  order.totalAmount = totalAmount;
  await this.orderRepository.save(order);
  return await this.orderRepository.findOne({
    where: { id },
    relations: {
      items: {
        service: true,
        address: true,
      },
    },
  });
}
 async remove(id: number, userId: number) {
  const order = await this.orderRepository.findOne({
    where: {
      id,
      customerId: userId,
    },
    relations: {
      items: true,
    },
  });
  if (!order) {
    throw new NotFoundException('Order not found');
  }
  if (order.status !== 'PENDING') {
    throw new NotFoundException('Only pending orders can be cancelled');
  }
  order.items.forEach(item => {
    item.status = 'CANCELLED';
  });
  await this.orderItemRepository.save(order.items);
  order.status = 'CANCELLED';
  await this.orderRepository.save(order);
  return {
    message: 'Order cancelled successfully',
    id: order.id,
    status: order.status,
  };
}
}

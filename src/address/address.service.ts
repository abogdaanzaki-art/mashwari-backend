import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateAddressDto } from './dto/create-address.dto.js';
import { UpdateAddressDto } from './dto/update-address.dto.js';
import { Address } from './entities/address.entity.js';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity.js';

@Injectable()
export class AddressService {
  constructor(
    @InjectRepository(Address)
    private readonly addressRepository: Repository<Address>,
    @InjectRepository(User)
  private readonly userRepository: Repository<User>,
  ) {}

 async create(userId: number, createAddressDto: CreateAddressDto) {

  // 1. التحقق من وجود المستخدم
  const user = await this.userRepository.findOne({
    where: { id: userId },
  });

  if (!user) {
    throw new NotFoundException('User not found');
  }

  if (!user.isactive) {
    throw new NotFoundException('User account is inactive');
  }
  const address = this.addressRepository.create({
    addressline: createAddressDto.addressline.trim(),
    city: createAddressDto.city.trim(),
    user,
  });
  const savedAddress = await this.addressRepository.save(address);
  return {
    id: savedAddress.id,
    addressline: savedAddress.addressline,
    city: savedAddress.city,
    userId: user.id,
  };
}

  findAll(userId: number) {
    return this.addressRepository.find({
      where: { user: { id: userId } },
    });
  }

  async findOne(id: number, userId: number) {
    const address = await this.addressRepository.findOne({
      where: { id, user: { id: userId } },
    });
    if (!address) {
      throw new NotFoundException('Address not found');
    }
    return address;
  }

  async update(id: number,userId: number,updateAddressDto: UpdateAddressDto,
) {
  const address = await this.addressRepository.findOne({
    where: {
      id,
      user: { id: userId },
    },
  });
  if (!address) {
    throw new NotFoundException('Address not found');
  }
  if (updateAddressDto.addressline !== undefined) {
    address.addressline = updateAddressDto.addressline.trim();
  }
  if (updateAddressDto.city !== undefined) {
    address.city = updateAddressDto.city.trim();
  }
  return await this.addressRepository.save(address);
}

async remove(id: number, userId: number) {
  const address = await this.addressRepository.findOne({
    where: {
      id,
      user: { id: userId },
    },
    relations: {
      orderitem: true,
    },
  });
  if (!address) {
    throw new NotFoundException('Address not found');
  }
  if (address.orderitem.length > 0) {
    throw new NotFoundException( 'Cannot delete address because it is used in existing orders');
  }
  await this.addressRepository.remove(address);
  return {
    message: 'Address deleted successfully',
    id: address.id,
  };
}
}

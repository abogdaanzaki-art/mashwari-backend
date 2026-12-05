import { ConflictException, ForbiddenException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity.js';
import { Repository } from 'typeorm';
import bcrypt from 'bcryptjs';
import { UserRole } from '../user-role/entities/user-role.entity.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userrepository: Repository<User>,
    @InjectRepository(UserRole)
    private readonly userrolerepository: Repository<UserRole>,
  ) {}

  async create(createUserDto: CreateUserDto) {
    const email = createUserDto.email.trim().toLowerCase();
    const hashedPassword = await bcrypt.hash(createUserDto.password, 12);
    const existingUser = await this.userrepository.findOne({ where: { email } });
    if (existingUser) {
      throw new ConflictException('Email already exists');
    }
    const user = this.userrepository.create({
      ...createUserDto,
      email,
      password: hashedPassword,
      completedTripsCount: 0,
      freeServicesBalance: 0,
      isactive: true,
    });
    const savedUser = await this.userrepository.save(user);
    const { password, ...safeUser } = savedUser;
    return safeUser;
  }

  async findAll() {
    const users = await this.userrepository.find();
    return users.map(({ password, ...safeUser }) => safeUser);
  }

  async findEntityById(id: number) {
    return this.userrepository.findOne({ where: { id } });
  }

  async findOne(id: number) {
    const user = await this.userrepository.findOne({
      where: { id },
      relations: { userRoles: { role: true } },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    const { password, userRoles, ...safeUser } = user;
    return {
      ...safeUser,
      roles: userRoles.map(userRole => userRole.role.name),
    };
  }

  async update(id: number, updateUserDto: UpdateUserDto) {
    const user = await this.userrepository.findOne({
      where: { id },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    const {
      currentPassword,
      newPassword,
      ...updateData
    } = updateUserDto;

    if (updateData.email !== undefined) {
      const email = updateData.email.trim().toLowerCase();
      const existingUser = await this.userrepository.findOne({
        where: { email },
      });
      if (existingUser && existingUser.id !== id) {
        throw new ConflictException('Email already exists');
      }
      user.email = email;
    }
    if (updateData.name !== undefined) {
      user.name = updateData.name.trim();
    }
    if (updateData.phone !== undefined) {
      user.phone = updateData.phone.trim();
    }
    if (newPassword !== undefined) {
      const isPasswordValid = await bcrypt.compare(
        currentPassword,
        user.password,
      );
      if (!isPasswordValid) {
        throw new UnauthorizedException('Current password is incorrect');
      }
      user.password = await bcrypt.hash(newPassword, 12);
    }
    const updatedUser = await this.userrepository.save(user);
    const { password, ...safeUser } = updatedUser;
    return safeUser;
  }

  async adminUpdate(id: number, updateUserDto: UpdateUserDto) {
    // Admins may edit profile fields but never passwords or activation flags
    // through this path; role changes belong to UserRole management.
    const { currentPassword, newPassword, ...profileData } = updateUserDto;
    if (newPassword !== undefined || currentPassword !== undefined) {
      throw new ForbiddenException('Admins cannot change passwords');
    }
    return this.update(id, { ...profileData } as UpdateUserDto);
  }

  async remove(id: number) {
    const user = await this.userrepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    user.isactive = false;
    const removeduser = await this.userrepository.save(user);
    const { password, ...safeUser } = removeduser;
    return safeUser;
  }
}

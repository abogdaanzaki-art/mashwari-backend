import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateUserRoleDto } from './dto/create-user-role.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { UserRole } from './entities/user-role.entity.js';
import { User } from '../users/entities/user.entity.js';
import { Role } from '../roles/entities/role.entity.js';
import { Repository, DataSource } from 'typeorm';

@Injectable()
export class UserRoleService {
  constructor(
    @InjectRepository(UserRole)
    private readonly userroleRepository: Repository<UserRole>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    private readonly dataSource: DataSource,
  ) {}

  async create(requesterId: number, createUserRoleDto: CreateUserRoleDto) {
    if (requesterId === createUserRoleDto.userId) {
      throw new ForbiddenException('You cannot grant roles to yourself');
    }
    const user = await this.userRepository.findOne({
      where: { id: createUserRoleDto.userId },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    const role = await this.roleRepository.findOne({
      where: { id: createUserRoleDto.roleId },
    });
    if (!role) {
      throw new NotFoundException('Role not found');
    }
    const existing = await this.userroleRepository.findOne({
      where: {
        userId: createUserRoleDto.userId,
        roleId: createUserRoleDto.roleId,
      },
    });
    if (existing) {
      throw new ConflictException('User already has this role');
    }
    const userRole = this.userroleRepository.create({
      userId: user.id,
      roleId: role.id,
    });
    return await this.userroleRepository.save(userRole);
  }

  async findAll() {
    return await this.userroleRepository.find({
      relations: {
        user: true,
        role: true,
      },
      order: { createdat: 'DESC' },
    });
  }

  async findOne(userId: number, roleId: number) {
    const userRole = await this.userroleRepository.findOne({
      where: { userId, roleId },
      relations: {
        user: true,
        role: true,
      },
    });
    if (!userRole) {
      throw new NotFoundException('User role not found');
    }
    return userRole;
  }

  async remove(requesterId: number, userId: number, roleId: number) {
    if (requesterId === userId) {
      throw new ForbiddenException('You cannot revoke your own roles');
    }
    const userRole = await this.userroleRepository.findOne({
      where: { userId, roleId },
    });
    if (!userRole) {
      throw new NotFoundException('User role not found');
    }
    const role = await this.roleRepository.findOne({
      where: { id: roleId },
    });
    if (!role) {
      throw new NotFoundException('Role not found');
    }
    if (role.name === 'ADMIN') {
      const activeAdmins = await this.countActiveUsersWithRole(roleId);
      if (activeAdmins <= 1) {
        throw new ConflictException(
          'Cannot remove the last ADMIN role from the last active administrator',
        );
      }
    }
    await this.userroleRepository.remove(userRole);
    return { message: 'Role revoked successfully', userId, roleId };
  }

  private async countActiveUsersWithRole(roleId: number): Promise<number> {
    const rows = await this.userroleRepository.find({
      where: { role: { id: roleId } },
      relations: { user: true },
    });
    return rows.filter(row => row.user.isactive).length;
  }
}

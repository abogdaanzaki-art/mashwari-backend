import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateRoleDto } from './dto/create-role.dto.js';
import { UpdateRoleDto } from './dto/update-role.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Role } from './entities/role.entity.js';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity.js';
import { UserRole } from '../user-role/entities/user-role.entity.js';
import { SYSTEM_ROLES } from '../auth/roles-initializer.js';

export const normalizeRoleName = (name: string): string =>
  name.trim().toUpperCase();

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role) private readonly roleRepository: Repository<Role>,
    @InjectRepository(User) private readonly userRepository: Repository<User>,
    @InjectRepository(UserRole) private readonly userroleRepository: Repository<UserRole>,
  ) {}

  async create(createRoleDto: CreateRoleDto) {
    const name = normalizeRoleName(createRoleDto.name);
    const existing = await this.roleRepository.findOne({ where: { name } });
    if (existing) {
      throw new ConflictException('Role already exists');
    }
    const role = this.roleRepository.create({
      name,
      description: createRoleDto.description?.trim() ?? name,
    });
    return await this.roleRepository.save(role);
  }

  findAll() {
    return this.roleRepository.find({ order: { id: 'ASC' } });
  }

  async findOne(id: number) {
    const role = await this.roleRepository.findOne({ where: { id } });
    if (!role) {
      throw new NotFoundException('Role not found');
    }
    return role;
  }

  async update(id: number, updateRoleDto: UpdateRoleDto) {
    const role = await this.findOne(id);
    if (updateRoleDto.name !== undefined) {
      const name = normalizeRoleName(updateRoleDto.name);
      if (SYSTEM_ROLES.includes(name as (typeof SYSTEM_ROLES)[number])) {
        throw new ConflictException('Cannot rename a system role');
      }
      const existing = await this.roleRepository.findOne({ where: { name } });
      if (existing && existing.id !== id) {
        throw new ConflictException('Role already exists');
      }
      role.name = name;
    }
    if (updateRoleDto.description !== undefined) {
      role.description = updateRoleDto.description.trim();
    }
    return await this.roleRepository.save(role);
  }

  async remove(id: number) {
    const role = await this.roleRepository.findOne({
      where: { id },
      relations: { userRoles: true },
    });
    if (!role) {
      throw new NotFoundException('Role not found');
    }
    if (SYSTEM_ROLES.includes(role.name as (typeof SYSTEM_ROLES)[number])) {
      throw new ConflictException('Cannot delete a system role');
    }
    if (role.userRoles.length > 0) {
      throw new ConflictException('Cannot delete a role that is assigned to users');
    }
    await this.roleRepository.remove(role);
    return { message: 'Role deleted successfully', id };
  }
}

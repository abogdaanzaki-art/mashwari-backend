import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { UserRoleService } from './user-role.service.js';
import { UserRole } from './entities/user-role.entity.js';
import { User } from '../users/entities/user.entity.js';
import { Role } from '../roles/entities/role.entity.js';
import { DataSource } from 'typeorm';

describe('UserRoleService', () => {
  let service: UserRoleService;
  let userRoleRepository: {
    create: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
    find: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
    remove: ReturnType<typeof vi.fn>;
  };
  let userRepository: { findOne: ReturnType<typeof vi.fn> };
  let roleRepository: { findOne: ReturnType<typeof vi.fn> };

  const makeModule = async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserRoleService,
        { provide: getRepositoryToken(UserRole), useValue: userRoleRepository },
        { provide: getRepositoryToken(User), useValue: userRepository },
        { provide: getRepositoryToken(Role), useValue: roleRepository },
        { provide: DataSource, useValue: {} },
      ],
    }).compile();
    service = module.get<UserRoleService>(UserRoleService);
  };

  beforeEach(() => {
    userRoleRepository = {
      create: vi.fn(data => data),
      save: vi.fn(async (ur: UserRole) => ({ createdat: new Date(), ...ur })),
      find: vi.fn(async () => []),
      findOne: vi.fn(async () => null),
      remove: vi.fn(async () => undefined),
    };
    userRepository = { findOne: vi.fn(async () => null) };
    roleRepository = { findOne: vi.fn(async () => null) };
  });

  it('assigns a role successfully', async () => {
    await makeModule();
    userRepository.findOne.mockResolvedValue({ id: 2, isactive: true });
    roleRepository.findOne.mockResolvedValue({ id: 3, name: 'MANAGER' });
    const result = await service.create(1, { userId: 2, roleId: 3 });
    expect(userRoleRepository.create).toHaveBeenCalledWith({
      userId: 2,
      roleId: 3,
    });
    expect(result.userId).toBe(2);
  });

  it('rejects an admin granting a role to themselves', async () => {
    await makeModule();
    await expect(service.create(1, { userId: 1, roleId: 3 })).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('rejects assignment for a nonexistent user', async () => {
    await makeModule();
    userRepository.findOne.mockResolvedValue(null);
    await expect(service.create(1, { userId: 99, roleId: 3 })).rejects.toThrow(
      NotFoundException,
    );
  });

  it('rejects assignment for a nonexistent role', async () => {
    await makeModule();
    userRepository.findOne.mockResolvedValue({ id: 2 });
    roleRepository.findOne.mockResolvedValue(null);
    await expect(service.create(1, { userId: 2, roleId: 99 })).rejects.toThrow(
      NotFoundException,
    );
  });

  it('rejects duplicate role assignment', async () => {
    await makeModule();
    userRepository.findOne.mockResolvedValue({ id: 2 });
    roleRepository.findOne.mockResolvedValue({ id: 3, name: 'MANAGER' });
    userRoleRepository.findOne.mockResolvedValue({ userId: 2, roleId: 3 });
    await expect(service.create(1, { userId: 2, roleId: 3 })).rejects.toThrow(
      ConflictException,
    );
  });

  it('revokes a role successfully', async () => {
    await makeModule();
    userRoleRepository.findOne.mockResolvedValue({ userId: 2, roleId: 3 });
    roleRepository.findOne.mockResolvedValue({ id: 3, name: 'MANAGER' });
    const result = await service.remove(1, 2, 3);
    expect(userRoleRepository.remove).toHaveBeenCalled();
    expect(result).toEqual({
      message: 'Role revoked successfully',
      userId: 2,
      roleId: 3,
    });
  });

  it('rejects revoking the last ADMIN from the last active admin', async () => {
    await makeModule();
    userRoleRepository.findOne.mockResolvedValue({ userId: 2, roleId: 1 });
    roleRepository.findOne.mockResolvedValue({ id: 1, name: 'ADMIN' });
    userRoleRepository.find.mockResolvedValue([
      { userId: 2, user: { id: 2, isactive: true } },
    ]);
    await expect(service.remove(1, 2, 1)).rejects.toThrow(ConflictException);
  });

  it('allows revoking an ADMIN when another active admin exists', async () => {
    await makeModule();
    userRoleRepository.findOne.mockResolvedValue({ userId: 2, roleId: 1 });
    roleRepository.findOne.mockResolvedValue({ id: 1, name: 'ADMIN' });
    userRoleRepository.find.mockResolvedValue([
      { userId: 2, user: { id: 2, isactive: true } },
      { userId: 3, user: { id: 3, isactive: true } },
    ]);
    const result = await service.remove(1, 2, 1);
    expect(userRoleRepository.remove).toHaveBeenCalled();
    expect(result.message).toBe('Role revoked successfully');
  });

  it('rejects revoking a nonexistent assignment', async () => {
    await makeModule();
    userRoleRepository.findOne.mockResolvedValue(null);
    await expect(service.remove(1, 2, 3)).rejects.toThrow(NotFoundException);
  });
});

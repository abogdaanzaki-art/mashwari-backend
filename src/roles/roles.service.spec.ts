import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { RolesService, normalizeRoleName } from './roles.service.js';
import { Role } from './entities/role.entity.js';
import { User } from '../users/entities/user.entity.js';
import { UserRole } from '../user-role/entities/user-role.entity.js';

describe('RolesService', () => {
  let service: RolesService;
  let roleRepository: {
    create: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
    find: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
    remove: ReturnType<typeof vi.fn>;
  };

  const makeModule = async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RolesService,
        { provide: getRepositoryToken(Role), useValue: roleRepository },
        { provide: getRepositoryToken(User), useValue: {} },
        { provide: getRepositoryToken(UserRole), useValue: {} },
      ],
    }).compile();
    service = module.get<RolesService>(RolesService);
  };

  beforeEach(() => {
    roleRepository = {
      create: vi.fn(data => data),
      save: vi.fn(async (r: Role) => ({ id: 9, ...r })),
      find: vi.fn(async () => []),
      findOne: vi.fn(async () => null),
      remove: vi.fn(async () => undefined),
    };
  });

  it('normalizes role names by trimming and uppercasing', () => {
    expect(normalizeRoleName('  manager ')).toBe('MANAGER');
  });

  it('creates a role with a normalized name', async () => {
    await makeModule();
    const result = await service.create({ name: '  manager ' });
    expect(roleRepository.create).toHaveBeenCalledWith({
      name: 'MANAGER',
      description: 'MANAGER',
    });
    expect(result.name).toBe('MANAGER');
  });

  it('rejects duplicate role names', async () => {
    await makeModule();
    roleRepository.findOne.mockResolvedValue({ id: 1, name: 'MANAGER' });
    await expect(service.create({ name: 'manager' })).rejects.toThrow(
      ConflictException,
    );
  });

  it('throws when role does not exist', async () => {
    await makeModule();
    await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
  });

  it('rejects renaming a role to an existing name', async () => {
    await makeModule();
    roleRepository.findOne
      .mockResolvedValueOnce({ id: 1, name: 'OLD', description: '' })
      .mockResolvedValueOnce({ id: 2, name: 'NEW', description: '' });
    await expect(service.update(1, { name: 'new' })).rejects.toThrow(
      ConflictException,
    );
  });

  it('refuses to delete a system role', async () => {
    await makeModule();
    roleRepository.findOne.mockResolvedValue({
      id: 1,
      name: 'ADMIN',
      userRoles: [],
    });
    await expect(service.remove(1)).rejects.toThrow(ConflictException);
  });

  it('refuses to delete a role assigned to users', async () => {
    await makeModule();
    roleRepository.findOne.mockResolvedValue({
      id: 5,
      name: 'MANAGER',
      userRoles: [{ userId: 1, roleId: 5 }],
    });
    await expect(service.remove(5)).rejects.toThrow(ConflictException);
  });

  it('deletes an unused non-system role', async () => {
    await makeModule();
    roleRepository.findOne.mockResolvedValue({
      id: 5,
      name: 'MANAGER',
      userRoles: [],
    });
    const result = await service.remove(5);
    expect(roleRepository.remove).toHaveBeenCalled();
    expect(result).toEqual({
      message: 'Role deleted successfully',
      id: 5,
    });
  });
});

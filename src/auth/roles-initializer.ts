import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Role } from '../roles/entities/role.entity.js';

export const SYSTEM_ROLES = ['CUSTOMER', 'ASSISTANT', 'ADMIN'] as const;

@Injectable()
export class RolesInitializer implements OnModuleInit {
  private readonly logger = new Logger(RolesInitializer.name);

  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
  ) {}

  async onModuleInit() {
    const existing = await this.roleRepository.find({
      where: { name: In([...SYSTEM_ROLES]) },
    });
    const existingNames = new Set(existing.map(role => role.name));
    const missing = SYSTEM_ROLES.filter(name => !existingNames.has(name));
    for (const name of missing) {
      await this.roleRepository.save(this.roleRepository.create({ name, description: name }));
      this.logger.log(`Created missing system role: ${name}`);
    }
  }
}

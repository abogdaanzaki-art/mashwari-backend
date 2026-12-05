import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateAssintantDto } from './dto/create-assintant.dto.js';
import { UpdateAssintantDto } from './dto/update-assintant.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Assintant } from './entities/assintant.entity.js';
import { In, Repository } from 'typeorm';
import { User, UserVerificationStatus } from '../users/entities/user.entity.js';
import { UserRole } from '../user-role/entities/user-role.entity.js';
import { Service } from '../services/entities/service.entity.js';
import { AssistantService } from '../assistant-service/entities/assistant-service.entity.js';
import { Role } from '../roles/entities/role.entity.js';

@Injectable()
export class AssintantService {
  constructor(
  @InjectRepository(User)
  private readonly userRepository: Repository<User>,

  @InjectRepository(Assintant)
  private readonly assistantRepository: Repository<Assintant>,

  @InjectRepository(Service)
  private readonly serviceRepository: Repository<Service>,

  @InjectRepository(AssistantService)
  private readonly assistantServiceRepository: Repository<AssistantService>,

  @InjectRepository(Role)
  private readonly roleRepository: Repository<Role>,

  @InjectRepository(UserRole)
  private readonly userRoleRepository: Repository<UserRole>,
) {}
async create(userid: number, createAssintantDto: CreateAssintantDto) {
  const user = await this.userRepository.findOne({
    where: { id: userid },
  });
  if (!user) {
    throw new NotFoundException('User not found');
  }
  if (!user.isactive) {
    throw new NotFoundException('User account is inactive');
  }
  const existingAssistant = await this.assistantRepository.findOne({
    where: { user: { id: userid } },
  });
  if (existingAssistant) {
    throw new NotFoundException('Assistant profile already exists');
  }
  const assistantRole = await this.roleRepository.findOne({
    where: { name: 'ASSISTANT' },
  });
  if (!assistantRole) {
    throw new NotFoundException('ASSISTANT role not found');
  }
  const services = await this.serviceRepository.findBy({
    id: In(createAssintantDto.serviceIds),
  });
  if (services.length !== createAssintantDto.serviceIds.length) {
    throw new NotFoundException('Invalid services');
  }
  user.verificationStatus = UserVerificationStatus.PENDING;
  user.verificationReviewedAt = null;
  await this.userRepository.save(user);
  const assistant = this.assistantRepository.create({
    user,
    isavailable: false,
    vehicleType: createAssintantDto.vehicleType?.trim() || null,
    vehicleModel: createAssintantDto.vehicleModel?.trim() || null,
    vehiclePlateNumber:
      createAssintantDto.vehiclePlateNumber?.trim() || null,
    vehicleColor: createAssintantDto.vehicleColor?.trim() || null,
  });
  const savedAssistant = await this.assistantRepository.save(assistant);
  const assistantServices = services.map(service =>
    this.assistantServiceRepository.create({
      assistant: savedAssistant,
      service,
    }),
  );
  await this.assistantServiceRepository.save(assistantServices);
  const existingUserRole = await this.userRoleRepository.findOne({
    where: {
      user: { id: userid },
      role: { id: assistantRole.id },
    },
  });
  if (!existingUserRole) {
    const userRole = this.userRoleRepository.create({
      userId: userid,
      roleId: assistantRole.id,
    });
    await this.userRoleRepository.save(userRole);
  }
  const result = await this.assistantRepository.findOne({
    where: { id: savedAssistant.id },
    relations: {
      assistantServices: {
        service: true,
      },
    },
  });

  if (!result) {
    throw new NotFoundException('Assistant not found');
  }

  return result;
}

  async findMeByUserId(userId: number) {
    const assistant = await this.assistantRepository.findOne({
      where: { user: { id: userId } },
      relations: {
        assistantServices: {
          service: true,
        },
      },
    });
    if (!assistant) {
      throw new NotFoundException('Assistant profile not found');
    }
    return assistant;
  }

  findAll() {
    return this.assistantRepository.find();
  }

  async findOne(id: number) {
    const assistant = await this.assistantRepository.findOne({
      where:{id}
    });
    if(!assistant){
      throw new NotFoundException('assistant not found ');
    }
    return assistant;
  }

async updateMe(userId: number, updateAssintantDto: UpdateAssintantDto) {
  const assistant = await this.assistantRepository.findOne({
    where: { user: { id: userId } },
  });
  if (!assistant) {
    throw new NotFoundException('Assistant profile not found');
  }
  return this.update(assistant.id, updateAssintantDto);
}

async update(id: number, updateAssintantDto: UpdateAssintantDto) {
  const assistant = await this.assistantRepository.findOne({
    where: { id },
    relations: {
      assistantServices: {
        service: true,
      },
    },
  });
  if (!assistant) {
    throw new NotFoundException('Assistant not found');
  }
  if (updateAssintantDto.vehicleType !== undefined) {
    assistant.vehicleType = updateAssintantDto.vehicleType.trim();
  }
  if (updateAssintantDto.vehicleModel !== undefined) {
    assistant.vehicleModel = updateAssintantDto.vehicleModel.trim();
  }
  if (updateAssintantDto.vehiclePlateNumber !== undefined) {
    assistant.vehiclePlateNumber =
      updateAssintantDto.vehiclePlateNumber.trim();
  }
  if (updateAssintantDto.vehicleColor !== undefined) {
    assistant.vehicleColor = updateAssintantDto.vehicleColor.trim();
  }
  if (updateAssintantDto.serviceIds !== undefined) {
    const services = await this.serviceRepository.findBy({
      id: In(updateAssintantDto.serviceIds),
    });
    if (services.length !== updateAssintantDto.serviceIds.length) {
      throw new NotFoundException('Invalid services');
    }
    const newServices = services.map(service =>
      this.assistantServiceRepository.create({
        assistant,
        service,
      }),
    );
    await this.assistantServiceRepository.save(newServices);
  }
  await this.assistantRepository.save(assistant);
  return await this.assistantRepository.findOne({
    where: { id },
    relations: {
      assistantServices: {
        service: true,
      },
    },
  });
}
async remove(id: number) {
  const assistant = await this.assistantRepository.findOne({
    where: { id },
  });
  if (!assistant) {
    throw new NotFoundException('Assistant not found');
  }
  assistant.isavailable = false;
  await this.assistantRepository.save(assistant);
  return {
    message: 'Assistant deactivated successfully',
    id: assistant.id,
    isActive: assistant.isavailable,
  };
}
async approve(id: number) {
    const assistant = await this.assistantRepository.findOne({
    where: { id },
    relations: {
      user: true,
    },
  });
  if (!assistant) {
    throw new NotFoundException('Assistant not found');
  }
  if (assistant.user.verificationStatus !== UserVerificationStatus.PENDING) {
    throw new NotFoundException('Application is not pending');
  }
  assistant.user.verificationStatus = UserVerificationStatus.VERIFIED;
  assistant.user.verificationReviewedAt = new Date();
  assistant.isavailable = false;
  await this.userRepository.save(assistant.user);
  await this.assistantRepository.save(assistant);
  return {
    message: 'Assistant approved successfully',
    id: assistant.id,
    verificationStatus: assistant.user.verificationStatus,
    isavailable: assistant.isavailable,
  };
}
async reject(id: number) {
  const assistant = await this.assistantRepository.findOne({
    where: { id },
    relations: {
      user: true,
    },
  });
  if (!assistant) {
    throw new NotFoundException('Assistant not found');
  }
  if (assistant.user.verificationStatus !== UserVerificationStatus.PENDING) {
    throw new NotFoundException('Application is not pending');
  }
  assistant.user.verificationStatus = UserVerificationStatus.REJECTED;
  assistant.user.verificationReviewedAt = new Date();
  assistant.isavailable = false;
  await this.userRepository.save(assistant.user);
  await this.assistantRepository.save(assistant);
  return {
    message: 'Assistant rejected successfully',
    id: assistant.id,
    verificationStatus: assistant.user.verificationStatus,
    isavailable: assistant.isavailable,
  };
}
}

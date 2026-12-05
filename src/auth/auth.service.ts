import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import bcrypt from 'bcryptjs';
import { User, UserVerificationStatus } from '../users/entities/user.entity.js';
import { UserRole } from '../user-role/entities/user-role.entity.js';
import { Role } from '../roles/entities/role.entity.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

export interface JwtPayload {
  sub: number;
  email: string;
  roles: string[];
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(UserRole)
    private readonly userRoleRepository: Repository<UserRole>,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    private readonly dataSource: DataSource,
    private readonly jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    const email = registerDto.email.trim().toLowerCase();
    const existingUser = await this.userRepository.findOne({
      where: { email },
    });
    if (existingUser) {
      throw new ConflictException('Email already exists');
    }
    const customerRole = await this.roleRepository.findOne({
      where: { name: 'CUSTOMER' },
    });
    if (!customerRole) {
      throw new Error('CUSTOMER role is not initialized');
    }
    const hashedPassword = await bcrypt.hash(registerDto.password, 12);

    const user = await this.dataSource.transaction(async entityManager => {
      const newUser = await entityManager.save(
        User,
        entityManager.create(User, {
          name: registerDto.name.trim(),
          email,
          password: hashedPassword,
          phone: registerDto.phone.trim(),
          isactive: true,
          verificationStatus: UserVerificationStatus.NOT_VERIFIED,
          completedTripsCount: 0,
          freeServicesBalance: 0,
        }),
      );
      await entityManager.save(
        UserRole,
        entityManager.create(UserRole, {
          userId: newUser.id,
          roleId: customerRole.id,
        }),
      );
      return newUser;
    });

    const { password, ...safeUser } = user;
    return safeUser;
  }

  async login(loginDto: LoginDto) {
    const email = loginDto.email.trim().toLowerCase();
    const user = await this.userRepository.findOne({
      where: { email },
    });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    if (!user.isactive) {
      throw new UnauthorizedException('Account is inactive');
    }
    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const roles = await this.loadUserRoles(user.id);
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      roles,
    };
    const accessToken = this.jwtService.sign(payload);
    const { password, ...safeUser } = user;
    return {
      accessToken,
      user: {
        ...safeUser,
        roles,
      },
    };
  }

  async loadUserRoles(userId: number): Promise<string[]> {
    const userRoles = await this.userRoleRepository.find({
      where: { user: { id: userId } },
      relations: { role: true },
    });
    return userRoles.map(userRole => userRole.role.name);
  }

  async verifyUser(id: number): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id },
    });
    if (!user || !user.isactive) {
      throw new UnauthorizedException();
    }
    return user;
  }
}

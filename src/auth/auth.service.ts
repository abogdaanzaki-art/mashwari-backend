import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import bcrypt from 'bcryptjs';
import { User } from '../users/entities/user.entity.js';
import { UserRole } from '../user-role/entities/user-role.entity.js';
import { LoginDto } from './dto/login.dto.js';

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
    private readonly jwtService: JwtService,
  ) {}

  async login(loginDto: LoginDto) {
    const email = loginDto.email.trim().toLowerCase();
    const user = await this.userRepository.findOne({
      where: { email },
      relations: {
        userRoles: {
          role: true,
        },
      },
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
    const roles = user.userRoles.map(userRole => userRole.role.name);
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      roles,
    };
    const accessToken = this.jwtService.sign(payload);
    const { password, userRoles, ...safeUser } = user;
    return {
      accessToken,
      user: safeUser,
    };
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

import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import type { StringValue } from 'ms';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { RolesGuard } from './roles.guard.js';
import { RolesInitializer } from './roles-initializer.js';
import { Role } from '../roles/entities/role.entity.js';
import { UserRole } from '../user-role/entities/user-role.entity.js';
import { User } from '../users/entities/user.entity.js';

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forFeature([User, UserRole, Role]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.getOrThrow<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: configService.get<StringValue>('JWT_EXPIRES_IN') ?? '7d',
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtAuthGuard, RolesGuard, RolesInitializer],
  exports: [JwtModule, AuthService],
})
export class AuthModule {}

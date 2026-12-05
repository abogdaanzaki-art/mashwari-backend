import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { UsersModule } from './users/users.module.js';
import { RolesModule } from './roles/roles.module.js';
import { AddressModule } from './address/address.module.js';
import { ServicesModule } from './services/services.module.js';
import { OrdersModule } from './orders/orders.module.js';
import { PaymentsModule } from './payments/payments.module.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserRoleModule } from './user-role/user-role.module.js';
import { AssintantModule } from './assintant/assintant.module.js';
import { AssistantServiceModule } from './assistant-service/assistant-service.module.js';
import { AssignmentModule } from './assignment/assignment.module.js';
import { MessageModule } from './message/message.module.js';
import { ConversationModule } from './conversation/conversation.module.js';
import { NotificationModule } from './notification/notification.module.js';
import { ComplaintModule } from './complaint/complaint.module.js';
import { SystemSettingModule } from './system-setting/system-setting.module.js';
import { AuthModule } from './auth/auth.module.js';
import { JwtAuthGuard } from './auth/jwt-auth.guard.js';
import { RolesGuard } from './auth/roles.guard.js';
import { ConfigModule, ConfigService } from '@nestjs/config';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [ConfigModule.forRoot({
    isGlobal: true,
  }), TypeOrmModule.forRootAsync({
    imports: [ConfigModule],
    inject: [ConfigService],
    useFactory: (configService: ConfigService) => ({
      type: 'mysql' as const,
      host: configService.getOrThrow<string>('DB_HOST'),
      port: configService.get<number>('DB_PORT') ?? 3306,
      username: configService.getOrThrow<string>('DB_USERNAME'),
      password: configService.getOrThrow<string>('DB_PASSWORD'),
      database: configService.getOrThrow<string>('DB_NAME'),
      autoLoadEntities: true,
      synchronize: true,
    }),
  }),
    AuthModule,
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com
    ObserveModule.forRoot({
      appKey: 'YOUR_APP_KEY',
      appSecret: 'YOUR_APP_SECRET',
      serviceId: 'mashwari',
    }),
    UsersModule,
    RolesModule,
    AddressModule,
    ServicesModule,
    OrdersModule,
    PaymentsModule,
    UserRoleModule,
    AssintantModule,
    AssistantServiceModule,
    AssignmentModule,
    MessageModule,
    ConversationModule,
    NotificationModule,
    ComplaintModule,
    SystemSettingModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}

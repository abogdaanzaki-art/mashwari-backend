import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateAssignmentDto } from './dto/create-assignment.dto.js';
import { UpdateAssignmentDto } from './dto/update-assignment.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Assignment, AssignmentType } from './entities/assignment.entity.js';
import { Repository } from 'typeorm/browser/repository/Repository.js';
import { Assintant } from '../assintant/entities/assintant.entity.js';
import { OrderItem } from '../orders/entities/order-item.entity.js';
import { UserVerificationStatus } from '../users/entities/user.entity.js';
import { Conversation } from '../conversation/entities/conversation.entity.js';
import { NotificationService } from '../notification/notification.service.js';
import { NotificationType } from '../notification/entities/notification.entity.js';

@Injectable()
export class AssignmentService {
  constructor(
  @InjectRepository(Assignment)
  private readonly assignmentRepository: Repository<Assignment>,

  @InjectRepository(OrderItem)
  private readonly orderItemRepository: Repository<OrderItem>,

  @InjectRepository(Assintant)
  private readonly assistantRepository: Repository<Assintant>,
  @InjectRepository(Conversation)
private readonly conversationRepository: Repository<Conversation>,
private readonly notificationService: NotificationService,
) {}
  async create(createAssignmentDto: CreateAssignmentDto) {

  // 1. البحث عن بند الطلب
  const orderItem = await this.orderItemRepository.findOne({
    where: { id: createAssignmentDto.orderItemId },
  });
  if (!orderItem) {
    throw new NotFoundException('Order item not found');
  }
  // التأكد أن بند الطلب ما زال قيد التنفيذ
  if (orderItem.status !== 'PENDING') {
    throw new NotFoundException('Order item is not available');
  }
  // 2. البحث عن المندوب
 const assistant = await this.assistantRepository.findOne({
  where: { id: createAssignmentDto.assistantId },
  relations: {
    user: true,
  },
});
  if (!assistant) {
    throw new NotFoundException('Assistant not found');
  }
  // التأكد من اعتماد المندوب وتوفره
  if (
  assistant.user.verificationStatus !== UserVerificationStatus.VERIFIED ||
  !assistant.isavailable
) {
    throw new NotFoundException('Assistant is not available');
  }
  // 3. التأكد من عدم وجود مندوب قبل المهمة
  const acceptedAssignment = await this.assignmentRepository.findOne({
    where: {
      orderitem: { id: orderItem.id },
      status: AssignmentType.ACCEPTED,
    },
  });
  if (acceptedAssignment) {
    throw new NotFoundException('Order item already assigned');
  }
  // 4. منع إرسال العرض نفسه للمندوب مرتين
  const existingAssignment = await this.assignmentRepository.findOne({
    where: {
      orderitem: { id: orderItem.id },
      assistant: { id: assistant.id },
    },
  });
  if (existingAssignment) {
    throw new NotFoundException( 'Assignment already exists');
  }
  // 5. إنشاء العرض
  const assignment = this.assignmentRepository.create({
    orderitem: orderItem,
    assistant,
    status: AssignmentType.OFFERED,
  });
  // 6. حفظ العرض
 const savedAssignment =
  await this.assignmentRepository.save(assignment);

// إنشاء إشعار للكابتن
await this.notificationService.create(assistant.user.id, {
  title: 'مهمة جديدة',
  message: 'لديك مهمة جديدة متاحة للتنفيذ',
  type: NotificationType.ASSIGNMENT_OFFERED,
});
  return await this.assignmentRepository.findOne({
    where: { id: savedAssignment.id },
    relations: {
      orderitem: true,
      assistant: true,
    },
  });
}

  findAll() {
    return this.assignmentRepository.find({});
  }

  async findMine(userId: number) {
    return this.assignmentRepository.find({
      where: {
        assistant: {
          user: { id: userId },
        },
      },
      relations: {
        orderitem: {
          order: true,
          service: true,
          address: true,
        },
        assistant: true,
      },
      order: {
        offeredAt: 'DESC',
      },
    });
  }

  async findOne(id: number) {
    const assignment = await this.assignmentRepository.findOne({ where: { id } });
    if (!assignment) {
      throw new NotFoundException('Assignment not found');
    }
    return assignment;
  }

  update(id: number, updateAssignmentDto: UpdateAssignmentDto) {
    return `This action updates a #${id} assignment`;
  }

  remove(id: number) {
    return `This action removes a #${id} assignment`;
  }
  async acceptForAuthenticatedUser(id: number, userId: number) {
    const assistant = await this.assistantRepository.findOne({
      where: { user: { id: userId } },
    });
    if (!assistant) {
      throw new NotFoundException('Assistant profile not found');
    }
    return this.accept(id, assistant.id);
  }

  async rejectForAuthenticatedUser(id: number, userId: number) {
    const assistant = await this.assistantRepository.findOne({
      where: { user: { id: userId } },
    });
    if (!assistant) {
      throw new NotFoundException('Assistant profile not found');
    }
    return this.reject(id, assistant.id);
  }

  async accept(id: number, assistantId: number) {
  const assignment = await this.assignmentRepository.findOne({
    where: {
      id,
      assistant: { id: assistantId },
    },
    relations: {
  orderitem: {
    order: true,
  }}
  });
  if (!assignment) {
    throw new NotFoundException('Assignment not found');
  }
  if (assignment.status !== AssignmentType.OFFERED) {
    throw new NotFoundException('Assignment is not available');
  }
  const assistant = await this.assistantRepository.findOne({
    where: { id: assignment.assistant.id },
    relations: { user: true },
  });
  if (
    !assistant ||
    !assistant.isavailable ||
    assistant.user.verificationStatus !== UserVerificationStatus.VERIFIED
  ) {
    throw new NotFoundException('Assistant is not available');
  }
  const acceptedAssignment = await this.assignmentRepository.findOne({
    where: {
      orderitem: { id: assignment.orderitem.id },
      status: AssignmentType.ACCEPTED,
    },
  });
  if (acceptedAssignment) {
    throw new NotFoundException('Order item already assigned');
  }
  assignment.status = AssignmentType.ACCEPTED;
  assignment.respondedAt = new Date();
  await this.assignmentRepository.save(assignment);
  const otherAssignments = await this.assignmentRepository.find({
    where: {
      orderitem: { id: assignment.orderitem.id },
      status: AssignmentType.OFFERED,
    },
  });
  for (const other of otherAssignments) {
    other.status = AssignmentType.WITHDRAWN;
    other.respondedAt = new Date();
  }
  if (otherAssignments.length > 0) {
    await this.assignmentRepository.save(otherAssignments);
  }
  // إنشاء المحادثة
const conversation = this.conversationRepository.create({
  assignment,
});
// إرسال إشعار للعميل
await this.notificationService.create(
  assignment.orderitem.order.customerId,
  {
    title: 'تم قبول مهمتك',
    message: 'أحد الكباتن قبل تنفيذ المهمة الخاصة بك',
    type: NotificationType.ASSIGNMENT_ACCEPTED,
  },
);

await this.conversationRepository.save(conversation);
   return await this.assignmentRepository.findOne({
  where: { id },
  relations: {
    orderitem: true,
    assistant: true,
    conversation: true,
  },
});
}
  async reject(id: number, assistantId: number) {
  const assignment = await this.assignmentRepository.findOne({
    where: {
      id,
      assistant: { id: assistantId },
    },
  });
  if (!assignment) {
    throw new NotFoundException('Assignment not found');
  }
  if (assignment.status !== AssignmentType.OFFERED) {
    throw new NotFoundException('Assignment is not available');
  }
  assignment.status = AssignmentType.REJECTED;
  assignment.respondedAt = new Date();
  await this.assignmentRepository.save(assignment);
  return assignment;
}
}

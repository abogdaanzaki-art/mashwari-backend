import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('system_settings')
export class SystemSetting {

  @PrimaryGeneratedColumn()
  id: number;

  // عمولة المنصة بالنسبة المئوية
  @Column({
    type: 'decimal',
    precision: 5,
    scale: 2,
  })
  platformCommission: string;

  // عدد المشاوير للحصول على خدمة مجانية
  @Column({
    type: 'int',
  })
  tripsForFreeService: number;

  // السعر الأساسي العام
  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
  })
  basePrice: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn, type Relation } from "typeorm";
import { User } from "../../users/entities/user.entity.js";
import { Payment } from "../../payments/entities/payment.entity.js";
import { OrderItem } from "./order-item.entity.js";

@Entity('Orders')
export class Order {
    @PrimaryGeneratedColumn()
    id:number;
    @Column()
    customerId:number;
    @Column()
    status:string;
    @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    })
    subtotal: string;
    @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    })
    totalAmount: string;
    @Column({
    type: 'varchar',
    length: 255,
    nullable: true})
    attachmentImage: string | null;
    @CreateDateColumn()
    createdAt: Date;
    @UpdateDateColumn()
    updatedAt: Date;
    @ManyToOne(()=>User,user=>user.orders)
    @JoinColumn({ name: 'customerId' })
    customer:Relation<User>;
    @OneToMany(()=>OrderItem,orderitem=>orderitem.order)
    items: Relation<OrderItem[]>;
    @OneToOne(()=>Payment,payment=>payment.order)
    payment: Relation<Payment | null>;
}

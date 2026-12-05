import { Column, CreateDateColumn, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn,UpdateDateColumn,type Relation } from "typeorm";
import { Address } from "../../address/entities/address.entity.js";
import { Order } from "./order.entity.js";
import { Service } from "../../services/entities/service.entity.js";
import { Assignment } from "../../assignment/entities/assignment.entity.js";

export enum executionType {
    ONDEMAND = 'ONDEMAND',
    SCHEDULED = 'SCHEDULED'
}
@Entity('OrderItems')
export class OrderItem {
   @PrimaryGeneratedColumn()
   id:number;
   @Column()
   durationHours:number;
   @Column()
   executionType:executionType;
@Column({
  type: 'datetime',
  nullable: true,
})
scheduledStartAt: Date | null;
   @Column()
   unitPrice:number;
   @Column()
   subtotal:number;
   @Column()
   status:string;
   @CreateDateColumn()
   createdAt: Date;
   @UpdateDateColumn()
   updatedAt: Date;
   @ManyToOne(()=>Address,address=>address.orderitem)
   address: Relation<Address>;
   @ManyToOne(()=>Order,order=>order.items)
   order: Relation<Order>;
   @ManyToOne(()=>Service,service=>service.orderItems)
   service: Relation<Service>;
   @OneToMany(()=>Assignment,assignment=>assignment.orderitem)
   assignments: Relation<Assignment[]>;
}

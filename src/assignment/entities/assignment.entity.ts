import { Column, CreateDateColumn, Entity, ManyToOne, OneToOne, PrimaryGeneratedColumn, type Relation } from "typeorm";
import { Assintant } from "../../assintant/entities/assintant.entity.js";
import { OrderItem } from "../../orders/entities/order-item.entity.js";
import { Conversation } from "../../conversation/entities/conversation.entity.js";

export enum AssignmentType {
    OFFERED = 'OFFERED',   //تم إرسال العرض.
    ACCEPTED = 'ACCEPTED',  // قبل المندوب العرض.
    REJECTED = 'REJECTED', // رفض العرض.
    WITHDRAWN = 'WITHDRAWN'//سُحب العرض
}
@Entity('assignment')
export class Assignment {
    @PrimaryGeneratedColumn()
    id:number;
    @Column({default: AssignmentType.OFFERED})
    status:AssignmentType;
    @CreateDateColumn()
    offeredAt:Date;
    @Column({type: 'datetime',nullable: true })
    respondedAt: Date | null;
    @ManyToOne(()=>OrderItem,orderitem=>orderitem.assignments)
    orderitem:Relation<OrderItem>;
    @ManyToOne(()=>Assintant,assistant=>assistant.assignments)
    assistant:Relation<Assintant>;
    @OneToOne(() => Conversation,conversation => conversation.assignment)
    conversation: Relation<Conversation | null>
}

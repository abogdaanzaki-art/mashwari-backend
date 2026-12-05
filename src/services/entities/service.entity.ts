import { Column, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { AssistantService } from "../../assistant-service/entities/assistant-service.entity.js";
import { OrderItem } from "../../orders/entities/order-item.entity.js";

@Entity('services')
export class Service {
    @PrimaryGeneratedColumn()
    id:number;
    @Column()
    name:string;
    @Column()
    description:string;
    @Column()
    basePrice: string;
    @OneToMany(()=>AssistantService,assistantService=>assistantService.service)
    assistantServices:AssistantService[];
    @OneToMany(()=>OrderItem,orderItem=>orderItem.service)
    orderItems:OrderItem[];
}

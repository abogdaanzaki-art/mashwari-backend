import { Column, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn,type Relation } from "typeorm";
import { User } from "../../users/entities/user.entity.js";
import { OrderItem } from "../../orders/entities/order-item.entity.js";


@Entity('address')
export class Address {
    @PrimaryGeneratedColumn()
    id:number;
    @Column()
    addressline : string;
    @Column()
    city:string;
    @ManyToOne(()=>User,user=>user.addresses)
    user: Relation<User>;
    @OneToMany(()=>OrderItem,orderItem=>orderItem.address)
    orderitem:Relation<OrderItem>[];
}


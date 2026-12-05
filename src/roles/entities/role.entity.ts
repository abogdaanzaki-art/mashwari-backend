import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { UserRole } from "../../user-role/entities/user-role.entity.js";

@Entity('roles')
export class Role {
    @PrimaryGeneratedColumn()
    id:number;
    @Column()
    name:string;
    @Column()
    description:string;
    @OneToMany(()=>UserRole, userRole => userRole.role)
    userRoles: UserRole[];
}

import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn,Unique,type Relation } from "typeorm";
import { Assintant } from "../../assintant/entities/assintant.entity.js";
import { Service } from "../../services/entities/service.entity.js";

@Entity('assistant_services')
@Unique(['assistant', 'service'])
export class AssistantService {
  @PrimaryGeneratedColumn()
  id: number;
   @CreateDateColumn()
   createdAt: Date;
   @ManyToOne(()=>Assintant,assintant=>assintant.assistantServices)
   assistant:Relation< Assintant>;
   @ManyToOne(()=>Service,service=>service.assistantServices)
   service:Relation< Service>;
}
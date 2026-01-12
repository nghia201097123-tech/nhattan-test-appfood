import { Column, Entity, PrimaryColumn} from 'typeorm';


@Entity('branch_order_sync_configs')
export class BranchOrderSyncConfigEntity {

  @PrimaryColumn()
  id : number;

  @Column()
  branch_id: number;

  @Column()
  is_use_kafka: number;

}
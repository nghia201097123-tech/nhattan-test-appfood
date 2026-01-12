import { Column} from 'typeorm';

export class FoodChannelValidatorEntity {

  @Column()
  restaurant_id: number;

  @Column()
  restaurant_brand_id: number;

  @Column()
  branch_id : number;

  @Column()
  is_connection_SHF : number;

  @Column()
  object_SHF : string;

  @Column()
  is_connection_GRF : number;

  @Column()
  object_GRF : string;

  @Column()
  is_connection_BEF : number;

  @Column()
  object_BEF : string;

}
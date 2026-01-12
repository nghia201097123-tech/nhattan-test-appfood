import { FoodChannelValidatorEntity } from '../entity/food-channel-validator.entity';
import { ChannelOrderFoodEntity } from '../entity/object-validator.entity';

export class FoodChannelValidatorResponse {

  restaurant_id: number;

  restaurant_brand_id: number;

  branch_id : number;

  is_connection_SHF : number;

  object_SHF : any;

  is_connection_GRF : number;

  object_GRF : any;

  is_connection_BEF : number;

  object_BEF : any;

  is_active : number;

  constructor(entity: FoodChannelValidatorEntity , is_active : number ) {
    this.restaurant_id = entity?.restaurant_id ?? 0;
    this.restaurant_brand_id = entity?.restaurant_brand_id ?? 0;
    this.branch_id = entity?.branch_id ?? 0;
    this.is_active = is_active;

    this.is_connection_SHF = entity?.is_connection_SHF ?? 0;
    this.is_connection_GRF = entity?.is_connection_GRF ?? 0;
    this.is_connection_BEF = entity?.is_connection_BEF ?? 0;


    this.object_SHF = is_active == 0 ? {} : new  ChannelOrderFoodEntity(JSON.parse(entity.object_SHF));
    this.object_GRF = is_active == 0 ? {} : new  ChannelOrderFoodEntity(JSON.parse(entity.object_GRF));
    this.object_BEF = is_active == 0 ? {} : new  ChannelOrderFoodEntity(JSON.parse(entity.object_BEF));

  }
}
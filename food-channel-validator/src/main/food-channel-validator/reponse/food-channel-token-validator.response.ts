import { FoodChannelTokenValidatorEntity } from "../entity/food-channel-token-validator.entity";

export class FoodChannelTokenValidatorResponse {
  restaurant_id: number;

  restaurant_brand_id: number;

  branch_id: number;

  tokens: any[];

  is_active: number;

  is_use_kafka: number;


  constructor(
    restaurantId: number,
    restaurantBrandId: number,
    branchId: number,
    tokens: FoodChannelTokenValidatorEntity[],
    isActive: number,
    isUseKafka : number 
  ) {
    this.restaurant_id = restaurantId;
    this.restaurant_brand_id = restaurantBrandId;
    this.branch_id = branchId;
    this.is_active = isActive;
    this.is_use_kafka = isUseKafka;
    this.tokens = tokens;
  }
}

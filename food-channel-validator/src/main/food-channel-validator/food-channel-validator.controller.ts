import { Controller, Get, HttpStatus, Res } from "@nestjs/common";
import { GrpcMethod } from "@nestjs/microservices";
import { ResponseData } from "src/utils.common/utils.response.common/utils.response.common";
import { RedisService } from "src/redis/redis.service";
import { ApiOperation, ApiResponse } from "@nestjs/swagger";
import { Response } from 'express';
import { FoodChannelValidatorService } from "./food-channel-validator.service";
import { FoodChannelTokenValidatorResponse } from "./reponse/food-channel-token-validator.response";

@Controller("food-channel-validator")
export class FoodChannelValidatorController {
  constructor(
    private readonly foodChannelValidatorService: FoodChannelValidatorService,
    private readonly redisService: RedisService,
    
  ) {}

  @GrpcMethod("FoodChannelValidatorService", "checkFoodChannelValidatorRedis")
  async checkFoodChannelValidatorRedis(data : {restaurant_id : number , restaurant_brand_id : number , branch_id : number}): Promise<any> {
    let response: ResponseData = new ResponseData();

    let key = `food_channel:validator-${data.restaurant_id}-${data.restaurant_brand_id}-${data.branch_id}`;

    let foodChannelCacheToCheck = await this.redisService.getKey(key);

    if(!foodChannelCacheToCheck){
        const foodChannelBranchSettingToCheck = await this.foodChannelValidatorService.findOneValidBranchSettingGrpc(data.restaurant_id,data.restaurant_brand_id,data.branch_id);
      
        let isValid = foodChannelBranchSettingToCheck && foodChannelBranchSettingToCheck.id > 0 ? 1 : 0;                

        if(isValid > 0 ){
          let dataValue  = await this.foodChannelValidatorService.spGCheckFoodChannelTokenValidator(data.restaurant_id , data.restaurant_brand_id , data.branch_id);          

          let dataOrderSyncConfig = await this.foodChannelValidatorService.checkOrderSyncConfig(data.branch_id);

          let dataResponse = new FoodChannelTokenValidatorResponse(
              data.restaurant_id,
              data.restaurant_brand_id,
              data.branch_id,
              dataValue,
              isValid,
              dataOrderSyncConfig?.is_use_kafka ?? 0 
            );  
        
          let valueRedisString = JSON.stringify(dataResponse);

          await this.redisService.setKey(key,valueRedisString);    
        
          foodChannelCacheToCheck = valueRedisString;
        }
    };      
    
    response.setStatus(HttpStatus.OK);    
    response.setData(JSON.parse(foodChannelCacheToCheck));
    
    return response;
  }

  @Get('')
  @ApiOperation({ summary: 'Lấy thông tin đối tác tích hợp' })
  @ApiResponse({ status: 200, description: 'Successful' })
  async findOne(
    @Res() res: Response): Promise<any> {
    
    let response: ResponseData = new ResponseData();
    
    
    return res.status(HttpStatus.OK).send(response);
  }
}

import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FoodChannelValidatorEntity } from "./entity/food-channel-validator.entity";
import { Repository } from "typeorm";
import { Client, ClientGrpc } from "@nestjs/microservices";
import { BranchFoodChannelSettingResponse, BranchFoodChannelSettingServiceClient } from "../grpc/interfaces/branch-food-channel-setting";
import { catchError, defaultIfEmpty, lastValueFrom, retry, throwError, timer } from "rxjs";
import { StoreProcedureResult } from "src/utils.common/utils.store-procedure-result.common/utils-store-procedure-result.common";
import { ExceptionStoreProcedure } from "src/utils.common/utils.exception.common/utils.store-procedure-exception.common";
import { grpcClientBranchFoodChannelSetting } from "../grpc/client/branch-food-channel-setting-client-option";
import { FoodChannelTokenValidatorEntity } from "./entity/food-channel-token-validator.entity";
import { BranchOrderSyncConfigEntity } from "./entity/branch-order-sync-config.entity";
@Injectable()
export class FoodChannelValidatorService {

    @Client(grpcClientBranchFoodChannelSetting)
    private readonly grpcClientBranchFoodChannelSetting: ClientGrpc;

    private branchFoodChannelSettingGrpcService: BranchFoodChannelSettingServiceClient;
  
    constructor(
        @InjectRepository(FoodChannelValidatorEntity)
        private foodChannelValidatorRepository: Repository<FoodChannelValidatorEntity>,
        @InjectRepository(BranchOrderSyncConfigEntity)
        private branchOrderSyncConfigEntity: Repository<BranchOrderSyncConfigEntity>
    ) {}

    onModuleInit() {
        this.branchFoodChannelSettingGrpcService = this.grpcClientBranchFoodChannelSetting.getService<BranchFoodChannelSettingServiceClient>('BranchFoodChannelSettingService');
    }

    async findOneValidBranchSettingGrpc( restaurantId: number , restaurantBrandId: number , branchId: number): Promise<BranchFoodChannelSettingResponse> {
        try {
    
          const data = await lastValueFrom(
            this.branchFoodChannelSettingGrpcService.findOneValid({
              restaurant_id: restaurantId,
              restaurant_brand_id: restaurantBrandId,
              branch_id: branchId,
            }).pipe(
              retry({
                count: 3,
                delay: (error, retryCount) => {
                  console.error(`Error encountered during gRPC call (attempt ${retryCount}):`, error);
                  return timer(retryCount * 1000);
                },
              }),
              defaultIfEmpty(null),
              catchError((err) => {
                console.error("Final error after retries during gRPC call:", err);
                return throwError(() => err);
              })
            )
          );
            
  
          return data.data;
        } catch (error) {      
          return null 
        }
      }

      async spGCheckFoodChannelValidator(
        restaurantId: number,
        restaurantBrandId: number,
        branchId: number
      ): Promise<FoodChannelValidatorEntity> {
    
        const result = await this.foodChannelValidatorRepository.query(`
          CALL sp_g_check_food_channel_validator(?, ?, ?, @status_code, @message_error);
          SELECT @status_code as status_code, @message_error as message_error;
        `, [restaurantId, restaurantBrandId, branchId]);
    
        ExceptionStoreProcedure.validate(result);
    
        return new StoreProcedureResult<FoodChannelValidatorEntity>().getResultDetail(result);
    
      }

      async spGCheckFoodChannelTokenValidator(
        restaurantId: number,
        restaurantBrandId: number,
        branchId: number
      ): Promise<FoodChannelTokenValidatorEntity[]> {
    
        const result = await this.foodChannelValidatorRepository.query(`
          CALL sp_g_check_food_channel_token_validator(?, ?, ?, @status_code, @message_error);
          SELECT @status_code as status_code, @message_error as message_error;
        `, [restaurantId, restaurantBrandId, branchId]);
    
        ExceptionStoreProcedure.validate(result);
    
        return new StoreProcedureResult<FoodChannelTokenValidatorEntity>().getResultList(result);
    
      }

      async checkOrderSyncConfig( branchId: number): Promise<BranchOrderSyncConfigEntity> {
        return await this.branchOrderSyncConfigEntity.findOne({
          where: {
            branch_id : branchId
          },
        });
      }
    
      
}

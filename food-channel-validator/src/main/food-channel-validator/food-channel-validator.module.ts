import { forwardRef, Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { RedisModule } from "src/redis/redis.module";
import { FoodChannelValidatorEntity } from "./entity/food-channel-validator.entity";
import { FoodChannelValidatorController } from "./food-channel-validator.controller";
import { FoodChannelValidatorService } from "./food-channel-validator.service";
import { BranchOrderSyncConfigEntity } from "./entity/branch-order-sync-config.entity";
@Module({
  imports: [
    TypeOrmModule.forFeature([FoodChannelValidatorEntity,BranchOrderSyncConfigEntity]),

    forwardRef(() => RedisModule),
  ],
  providers: [FoodChannelValidatorService],
  exports: [FoodChannelValidatorService],
  controllers: [FoodChannelValidatorController],
})
export class FoodChannelValidatorModule {}

// import { Injectable, OnModuleInit } from "@nestjs/common";
// import { ConsumerService } from "src/kafka/consumer.service";
// import { RedisService } from "src/redis/redis.service";

// @Injectable()
// export class Consumer implements OnModuleInit {
//   constructor(
//     private readonly consumerService: ConsumerService,
//     private readonly redisService: RedisService,
//   ) {}

//   async onModuleInit() {
//     await this.consumerService.consumerDeleteKeyFoodChannelValidator(
//       {
//         topic: "kafka.topic.delete-key",
//         partition: 0,
//         offset: "",
//       },
//       {
//         eachMessage: async ({ topic, partition, message }): Promise<void> => {
          
//           const data = JSON.parse(message.value.toString());          

//           if(data.branch_id){

//             await this.redisService.deleteKey(`food_channel:validator-${data.restaurant_id}-${data.restaurant_brand_id}-${data.branch_id}`);
//           }else{
//             await this.redisService.deleteKeysWithPrefix(`food_channel:validator-${data.restaurant_id}-${data.restaurant_brand_id}`);

//           }
//       }
//     }
//     );
//   }
// }

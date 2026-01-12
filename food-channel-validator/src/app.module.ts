import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";

import { HttpModule } from "@nestjs/axios";
import { HealthCheckModule } from "./health-check/health-check.module";
import { FoodChannelValidatorModule } from "./main/food-channel-validator/food-channel-validator.module";
import { UserModule } from "./main/user/user.module";
import { RedisModule } from "./redis/redis.module";
import { ScheduleAppModule } from "./schedule/schedule.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: ".env",
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: "mysql",
      host: process.env.CONFIG_MYSQL_HOST_TECHRES_CHANNEL_FOOD,
      port: parseInt(process.env.CONFIG_MYSQL_PORT_TECHRES_CHANNEL_FOOD),
      username: process.env.CONFIG_MYSQL_USERNAME_TECHRES_CHANNEL_FOOD,
      password: process.env.CONFIG_MYSQL_PASSWORD_TECHRES_CHANNEL_FOOD,
      database: process.env.CONFIG_MYSQL_DB_NAME_TECHRES_CHANNEL_FOOD,
      entities: ["dist/**/*.entity{.ts,.js}"],
      multipleStatements: true,
      dateStrings: true,
      extra: {
        isolationLevel: "READ COMMITTED",
      },
    }),
    HealthCheckModule,
    ScheduleAppModule,
    UserModule,
    HttpModule,
    RedisModule,
    FoodChannelValidatorModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply()
      .exclude({ path: "/public/health-check", method: RequestMethod.ALL })
      .forRoutes({ path: "*", method: RequestMethod.ALL });
  }
}

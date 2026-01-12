import { forwardRef, Module } from '@nestjs/common';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity/user.enity';
import { RedisModule } from 'src/redis/redis.module';

@Module({
  imports: [TypeOrmModule.forFeature([User]) , 
  forwardRef(() => RedisModule) ,
    
],
  controllers: [UserController],
  providers: [UserService],
})
export class UserModule { }

import { Controller, Get, HttpStatus, Res } from "@nestjs/common";
import { GrpcMethod } from "@nestjs/microservices";
import { ApiOperation, ApiResponse } from "@nestjs/swagger";
import { Response } from "express";
import { RedisService } from "src/redis/redis.service";
import { BaseListResponseData } from "src/utils.common/utils.response.common/utils.base-list.response.common";
import { BaseResponseData } from "src/utils.common/utils.response.common/utils.base.response.common";
import { ResponseData } from "src/utils.common/utils.response.common/utils.response.common";
import { StoreProcedureOutputResultInterface } from "src/utils.common/utils.store-procedure-result.common/utils.store-procedure-output-result.interface.common";
import { User } from "./user.entity/user.enity";
import { UserOutput } from "./user.output/user.output";
import { UserOutResponse } from "./user.response/user.output.response";
import { UserResponse } from "./user.response/user.response";
import { UserService } from "./user.service";

@Controller("user")
export class UserController {
  constructor(
    private userService: UserService,
    private readonly redisService: RedisService
  ) {}

  @GrpcMethod("UserService", "spGUser")
  async spGUser(): Promise<any> {
    let response: ResponseData = new ResponseData();
    response.setData(new UserResponse(await this.userService.spGUser(1)));
    return response;
  }

  @GrpcMethod("UserService", "spGUsers")
  async spGUsers(): Promise<any> {
    let response: ResponseData = new ResponseData();
    response.setData(
      new UserResponse().mapToList(await this.userService.spGUsers())
    );
    return response;
  }

  @GrpcMethod("UserService", "spGListUserPagination")
  async spGListUserPagination(): Promise<any> {
    let response: BaseResponseData = new BaseResponseData();
    let result: StoreProcedureOutputResultInterface<User, number> =
      await this.userService.spGListUserPagination();

    let data: BaseListResponseData<UserResponse> = new BaseListResponseData(
      new UserResponse().mapToList(result.list),
      100,
      result.total_record
    );
    response.setData(data);
    return response;
  }

  @GrpcMethod("UserService", "spGListUserOutput")
  async spGListUserOutput(): Promise<any> {
    let response: BaseResponseData = new BaseResponseData();
    let result: StoreProcedureOutputResultInterface<User, UserOutput> =
      await this.userService.spGListUserOutput();

    response.setData(
      new UserOutResponse(
        100,
        result.output,
        new UserResponse().mapToList(result.list)
      )
    );

    console.log(response);
    return response;
  }

  @Get("")
  @ApiOperation({ summary: "Lấy thông tin đối tác tích hợp" })
  @ApiResponse({ status: 200, description: "Successful" })
  async findOne(@Res() res: Response): Promise<any> {
    let response: ResponseData = new ResponseData();

    let data = await this.redisService.getKey(
      "refresh_to_access:60509b87-4f91-4ae5-a1de-ae18aafe50ff"
    );
    console.log(data);

    return res.status(HttpStatus.OK).send(response);
  }
}

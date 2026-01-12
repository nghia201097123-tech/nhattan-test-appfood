// channel-order-food-api.service.ts
import { HttpService } from '@nestjs/axios';
import { HttpStatus, Injectable } from '@nestjs/common';
import { lastValueFrom } from 'rxjs';
import { UtilsBaseFunction } from 'src/utils.common/utils.base-function.commom/utils.base-function.comom';
import { ChannelOrderFoodApiEnum } from 'src/utils.common/utils.enum.common/utils.channel-order-food-api.enum';
import { ResponseData } from 'src/utils.common/utils.response.common/utils.response.common';

const { exec } = require("child_process");
import { promisify } from 'util';
const execAsync = promisify(exec);

@Injectable()
export class ChannelOrderFoodApiSHFService {
  constructor(
    private readonly httpService: HttpService

  ) { }

  // -------------------------------- SHF --------------------------------
  /**
   * Tạo headers chung cho các request SHF
   * @param options - Các tùy chọn headers
   * @returns Object headers hoàn chỉnh
   */
  private async buildSHFHeaders(options?: {
    access_token?: string;
    x_foody_entity_id?: number;
    x_merchant_token?: string;
    contentType?: boolean;
  }): Promise<Record<string, string>> {
    const headers: Record<string, string> = {
      'x-sap-ri': UtilsBaseFunction.createXSapRi(),
      'user-agent': ChannelOrderFoodApiEnum.SHF_USER_AGENT,
      'x-foody-app-type':"1024",
    };

    if (options?.access_token) {
      headers['x-foody-access-token'] = options.access_token;
    }

    if (options?.x_foody_entity_id !== undefined) {
      headers['x-foody-entity-id'] = options.x_foody_entity_id.toString();
    }

    if (options?.x_merchant_token) {
      headers['x-merchant-token'] = options.x_merchant_token;
    }

    if (options?.contentType) {
      headers['Content-Type'] = 'application/json';
    }

    return headers;
  }

  async getSHFFoodList(url: string, access_token: string, x_foody_entity_id: number): Promise<any> {
    try {

      // const curlCommand = `curl -X GET --location "${url}" \
      // --header 'user-agent: language=vi app_type=2' \
      // --header 'x-foody-access-token: ${access_token}' \
      // --header 'x-foody-app-type: 1024' \
      // --header 'x-foody-entity-id: ${x_foody_entity_id}' \
      // --header 'Content-Type: application/json'`;

      const result = await execAsync(UtilsBaseFunction.buildCurlGetApiShopeeFood(url,access_token,x_foody_entity_id));
      // const info = JSON.parse(result.stdout).data.order;

      // const headers = await this.buildSHFHeaders({
      //   access_token,
      //   x_foody_entity_id,
      // });
  
      // const data = await lastValueFrom(this.httpService.get(url, { headers }));
      
      const catalogs = JSON.parse(result.stdout).data.catalogs;
      const allDishes = catalogs.reduce((accumulator, catalog) => {
        const dishes = catalog.dishes.map(dish => ({
          id: dish.id,
          name: dish.name,
          price: dish.price,
          picture_url: dish.picture_url,
          description: dish.description,
          is_pending: dish.is_pending ? 1 : 0
        }));
        return accumulator.concat(dishes);
      }, []);
      return new ResponseData(HttpStatus.OK, "SUCCESS", allDishes);

    } catch (error) {

      const statusCode = error.response?.status || HttpStatus.BAD_REQUEST;
      const message = error.response?.statusText || "Lỗi rồi getSHFFoodList";

      return new ResponseData(statusCode, message, []);    
    }
  }

  async getSHFFoodToppingList(url: string, access_token: string, x_foody_entity_id: number): Promise<any> {
    try {
      // const headers = await this.buildSHFHeaders({
      //   access_token,
      //   x_foody_entity_id,
      // });
  
      // const data = await lastValueFrom(this.httpService.get(url, { headers }));
      
      // const curlCommand = `curl -X GET --location "${url}" \
      // --header 'user-agent: language=vi app_type=2' \
      // --header 'x-foody-access-token: ${access_token}' \
      // --header 'x-foody-app-type: 1024' \
      // --header 'x-foody-entity-id: ${x_foody_entity_id}' \
      // --header 'Content-Type: application/json'`;

      const resultRaw = await execAsync(UtilsBaseFunction.buildCurlGetApiShopeeFood(url,access_token,x_foody_entity_id));

      // const info = JSON.parse(resultRaw.stdout).data.order;

      const result = JSON.parse(resultRaw.stdout).data.option_groups.map(group => ({
        id: group.id,
        name: group.name.trim(),
        list: group.options.map(option => ({
          id: option.id,
          name: option.name,
          price: option.price,
        }))
      }));

      return new ResponseData(HttpStatus.OK, "SUCCESS", result);

    } catch (error) {      

      const statusCode = error.response?.status || HttpStatus.BAD_REQUEST;
      const message = error.response?.statusText || "Lỗi rồi getSHFFoodList";

      return new ResponseData(statusCode, message, []);    
    }
  }

  async getSHFFoodDetail(dish_id: number, url: string, access_token: string, x_foody_entity_id: number): Promise<any> {
    try {
      const fullUrl = `${url}?dish_id=${dish_id}`;
      // const headers = await this.buildSHFHeaders({
      //   access_token,
      //   x_foody_entity_id,
      // });

      // const data = await lastValueFrom(this.httpService.get(fullUrl, { headers }));

      // const curlCommand = `curl -X GET --location "${fullUrl}" \
      // --header 'user-agent: language=vi app_type=2' \
      // --header 'x-foody-access-token: ${access_token}' \
      // --header 'x-foody-app-type: 1024' \
      // --header 'x-foody-entity-id: ${x_foody_entity_id}' \
      // --header 'Content-Type: application/json'`;

      const resultRaw = await execAsync(UtilsBaseFunction.buildCurlGetApiShopeeFood(fullUrl,access_token,x_foody_entity_id));

      const data = JSON.parse(resultRaw.stdout);

      if (data.data != null) {
        return {
          id: data.data.dish.id,
          name: data.data.dish.name,
          price: data.data.dish.price,
          picture_url: data.data.dish.picture_url,
          description: data.data.dish.description,
          is_pending: data.data.dish.is_pending
        };
      } {
        return {
          id: 0,
          name: '',
          price: 0,
          picture_url: '',
          description: '',
          is_pending: 0
        };
      }
    } catch (error) {
      return {
        id: 0,
        name: '',
        price: 0,
        picture_url: '',
        description: '',
        is_pending: 0
      };
    }
  }

  async updateSHFFoodPrices(foods: any[], url: string, access_token: string, x_foody_entity_id: number): Promise<any> {
    try {
      const headers = await this.buildSHFHeaders({
        access_token,
        x_foody_entity_id,
        contentType: true,
      });

      let countError = 0;

      for (const food of foods) {

        const body = {
          dish_id: +food.id,
          price: +food.price
        };

        let data = await lastValueFrom(this.httpService.post(url, JSON.stringify(body), { headers }));
        if (data.data.code != 0) {
          countError = countError + 1;
          break;
        }
      }
      if (countError > 0) {
        for (const food of foods) {

          const body = {
            dish_id: +food.id,
            price: +food.orinal_price
          };
          await lastValueFrom(this.httpService.post(url, JSON.stringify(body), { headers }));
        }
      }

      return countError;

    } catch (error) {
      return 1;
    }

  }

  async getSHFBranchList(url: string, x_merchant_token: string): Promise<any> {
    try {
      // const headers = await this.buildSHFHeaders({
      //   x_merchant_token,
      // });

      // const body = {
      //   page_size: 999999
      // };

      const resultRaw = await execAsync(UtilsBaseFunction.buildCurlPostBranchShopeeFood
        (url,x_merchant_token,JSON.stringify({
          "page_size": 999999
        })));

      const result = JSON.parse(resultRaw.stdout);     


      // const data = await lastValueFrom(this.httpService.post(url, body, { headers }));
      
      if(result.error_code == 10007){
        return new ResponseData(HttpStatus.UNAUTHORIZED, "Vui lòng cập nhập token cho app SHF", []);

      }else {
        const storeList = result.data.store_list;

          const allBranches = storeList.map(store => ({
          merchant_id : '0',
          branch_id: store.store_id,
          branch_name: store.store_name,
        }));
        return new ResponseData(HttpStatus.OK, "SUCCESS", allBranches);
      }

      
    } catch (error) {

      const statusCode = error.response?.status || HttpStatus.BAD_REQUEST;
      const message = error.response?.statusText || "Lỗi rồi getSHFBillNewList";

      return new ResponseData(statusCode, message, []);
    }

  }

  async getSHFBillDetailUpdateStatus(url: string, access_token: string, x_foody_entity_id: number , order_id : string , order_code : string): Promise<any> {
    try {
      const fullUrl = `${url}?order_id=${order_id}&order_code=${order_code}`;
      const headers = await this.buildSHFHeaders({
        access_token,
        x_foody_entity_id,
      });

      const data = await lastValueFrom(this.httpService.get(fullUrl, { headers }));

      const info  = data.data.data.order ; 
      
      return new ResponseData(HttpStatus.OK, "SUCCESS", {
                                                          order_id: info.id,
                                                          order_status: info.order_status
                                                        });
     
    } catch (error) {

      const statusCode = error.response?.status || HttpStatus.BAD_REQUEST;
      const message = error.response?.statusText || "Lỗi ! getSHFBillHistoryList";

      return new ResponseData(statusCode, message, {});
    }
  }

  async confirmSHFBill(url: string, access_token: string, x_foody_entity_id: number , order_id : string ): Promise<any> {
    try {
      // const headers = await this.buildSHFHeaders({
      //   access_token,
      //   x_foody_entity_id,
      // });

      // const body = {
      //   "": 
      // }

      // const curlCommand = `curl -X POST --location "${url}" \
      // --header 'user-agent: language=vi app_type=2' \
      // --header 'x-foody-access-token: ${access_token}' \
      // --header 'x-foody-app-type: 1024' \
      // --header 'x-foody-entity-id: ${x_foody_entity_id}' \
      // --header 'Content-Type: application/json \
      // --data '{
      //   "order_id": ${order_id}
      // }'`;

      // const resultRaw = await execAsync(curlCommand);

      const resultRaw = await execAsync(UtilsBaseFunction.buildCurlPostApiShopeeFood
        (url,access_token,x_foody_entity_id,JSON.stringify({
          "order_id": order_id
        })));

      const result = JSON.parse(resultRaw.stdout);     
            
      return new ResponseData( result.code == 0 ? HttpStatus.OK : HttpStatus.BAD_REQUEST, result.msg);
    } catch (error) {      
      const statusCode = error.response?.status || HttpStatus.BAD_REQUEST;
      const message = error.response?.statusText || "Lỗi ! getSHFBillNewList";

      return new ResponseData(statusCode, message, []);

    }

  }

  // -------------------------------- SHF --------------------------------

}

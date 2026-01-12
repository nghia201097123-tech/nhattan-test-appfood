import { HttpStatus } from "@nestjs/common";
import { ResponseData } from "src/utils.common/utils.response.common/utils.response.common";
import { ChannelBranch } from "../channel-order/entity/channel-branch";
import { ChannelOrderFoodTokenEntity } from "../channel-order/entity/channel-order-food-token.entity";
import { ChannelOrderFoodNumberEnum } from "src/utils.common/utils.enum.common/utils.channel-order-food-number";
import { UtilsBaseFunction } from "src/utils.common/utils.base-function.commom/utils.base-function.comom";
const { exec } = require("child_process");
import { promisify } from 'util';
import { RedisService } from "../redis/redis.service";
const execAsync = promisify(exec);

export default async function processTask(
  channelFoodToken: ChannelOrderFoodTokenEntity
): Promise<any> {
  let channelBranch: ChannelBranch[] = [];

  const redisService = new RedisService();


  if (channelFoodToken.channel_order_food_id == +ChannelOrderFoodNumberEnum.SHOPEE_FOOD_NUMBER) {
    let data = await getSHFBranchList(
      channelFoodToken.url_get_branches,
      channelFoodToken.url_get_branch_info,
      channelFoodToken.access_token,
      redisService.getClient()
    );
    if (data.status != HttpStatus.OK) {
      channelBranch = [];
    } else {
      channelBranch = new ChannelBranch().mapToList(
        data.data,
        channelFoodToken.id,
        channelFoodToken.name
      );
    }
  }

  if (channelFoodToken.channel_order_food_id == +ChannelOrderFoodNumberEnum.GRAB_FOOD_NUMBER) {
    let data = await getGRFBranchDetail(
      channelFoodToken.url_get_branches,
      channelFoodToken.access_token
    );
    
    if (data.status == HttpStatus.UNAUTHORIZED) {
      let access_token_new = await syncTokenGRF(
        channelFoodToken.url_login,
        channelFoodToken.username,
        channelFoodToken.password,
        channelFoodToken.device_id,
        channelFoodToken.device_brand
      );

      data = await getGRFBranchDetail(
        channelFoodToken.url_get_branches,
        access_token_new
      );
    }

    if (data.status != HttpStatus.OK) {
      channelBranch = [];
    } else {

      let result = [
        {
          branch_id: channelFoodToken.username,
          branch_name: data.data.name,
          branch_address: data.data.address,
          branch_phone: formatPhoneNumber(data.data.phone),
          merchant_id: "0",
        },
      ];

      channelBranch = new ChannelBranch().mapToList(
        result,
        channelFoodToken.id,
        channelFoodToken.name
      );
    }
  }

  if (channelFoodToken.channel_order_food_id == +ChannelOrderFoodNumberEnum.BE_FOOD_NUMBER) {
    let data = await getBEFBranchList(
      channelFoodToken.url_get_branches,
      channelFoodToken.url_get_branch_info,
      channelFoodToken.access_token,
      redisService.getClient()
    );
        
    if (data.status == HttpStatus.UNAUTHORIZED) {
      let access_token_new = await syncTokenBEF(
        channelFoodToken.url_login,
        channelFoodToken.username,
        channelFoodToken.password
      );

      data = await getBEFBranchList(
        channelFoodToken.url_get_branches,
        channelFoodToken.url_get_branch_info,
        access_token_new,
        redisService.getClient()

      );
    }
    if (data.status != HttpStatus.OK) {
      channelBranch = [];
    } else {
      channelBranch = new ChannelBranch().mapToList(
        data.data,
        channelFoodToken.id,
        channelFoodToken.name
      );
    }
  }

  return {
    branches: channelBranch,
  };
}

// ------------------ SHF --------------------

async function getSHFBranchList(
  url: string,
  url_get_branch_info: string,
  x_merchant_token: string,
  redisService : any
): Promise<any> {
  try {
    
    // let headers = {
    //   "x-merchant-token": x_merchant_token,
    // };

    // const body = {
    //   page_size: 999999,
    // };

    // const data = await axios.post(url, body, { headers });

    const resultRaw = await execAsync(UtilsBaseFunction.buildCurlPostBranchShopeeFood
      (url,x_merchant_token,JSON.stringify({
        "page_size": 999999
      })));

    const result = JSON.parse(resultRaw.stdout); 
    
    if (result.error_code == 10007) {
      return new ResponseData(
        HttpStatus.UNAUTHORIZED,
        "Vui lòng cập nhập token cho app SHF",
        []
      );
    } else {

      const allBranches = result.data.store_list.map((store) => ({
        merchant_id: "0",
        branch_id: store.store_id,
        branch_name: store.store_name,
        branch_address: '',
        branch_phone: ''
      }));
      
      // const headers_detail = {
      //   "x-foody-access-token": x_merchant_token,
      //   "x-foody-entity-id": 0,
      //   "x-sap-ri": createXSapRi(),
      //   'user-agent' : ChannelOrderFoodApiEnum.SHF_USER_AGENT,
      //   'x-foody-app-type':"1024",
      // };

      for (const branch of allBranches) {

        // headers_detail["x-foody-entity-id"] = +branch.branch_id;

        // const data = await axios.get(url_get_branch_info, { headers: headers_detail });

        try {
          
          const result = await execAsync(UtilsBaseFunction.buildCurlGetApiShopeeFood(url_get_branch_info,x_merchant_token,branch.branch_id));
          const info = JSON.parse(result.stdout);             

          branch.branch_address = info.data.address + ", " + info.data.district_name + ", " + info.data.city_name;
          branch.branch_phone = formatPhoneNumber(info.data?.primary_contact_number ?? "")

          await redisService.set(`channnel_branch_information-shopeefood:${branch.branch_id}`, JSON.stringify(branch), "EX", 5184000); // lưu trong 2 tháng

          } catch (error) {    
            const dataRedis = await redisService.get(`channnel_branch_information-shopeefood:${branch.branch_id}`) 
            if(dataRedis){
              const data = JSON.parse(dataRedis);              
              branch.branch_address = data.branch_address;
              branch.branch_phone = data.branch_phone;
            }
          }
      }

      return new ResponseData(HttpStatus.OK, "SUCCESS", allBranches);
    }
  } catch (error) {

    const statusCode = error.response?.status || HttpStatus.BAD_REQUEST;
    const message = error.response?.statusText || "Lỗi rồi getSHFBillNewList";

    return new ResponseData(statusCode, message, []);
  }
}

// ------------------ SHF --------------------

// ------------------ GRF --------------------

async function getGRFBranchDetail(
  url: string,
  access_token: string,
): Promise<any> {
  try {

    const result = await execAsync(UtilsBaseFunction.buildCurlGetBranchDetailApiGrabFood(url,access_token));

    if(result.stdout == ''){
      return new ResponseData(HttpStatus.UNAUTHORIZED, 'Unauthorized', []);
    }    

    const data = JSON.parse(result.stdout);
    // if (data.status == 200) {
    return new ResponseData(HttpStatus.OK, "SUCCESS", {
      name: data.data.grab_food_profile.merchant.name,
      address: data.data.grab_food_profile.merchant.address,
      phone: data.data.grab_food_profile.merchant.contractNumber
    });
 
  } catch (error) {
    const statusCode = error.response?.status || HttpStatus.BAD_REQUEST;
    const message = error.response?.statusText || "Lỗi rồi getSHFBillNewList";

    return new ResponseData(statusCode, message, { name: "" });
  }
}

async function loginGRF(
  url: string,
  usernamne: string,
  password: string,
  device_id: string,
  device_brand: string
): Promise<any> {
  try {

    const result = await execAsync(UtilsBaseFunction.buildCurlPostSigninApiGrabFood(url,JSON.stringify({
      login_source: "TROY_APP_MAIN_USERNAME_PASSWORD",
      session_data: {
        mobile_session_data: {
          device_model: "iPhone 13",
          device_id: device_id,
          device_brand: device_brand,
        },
      },
      without_force_logout: true,
      password: password,
      username: usernamne,
    })));

    const data = JSON.parse(result.stdout);
    
    if (data.data.code === HttpStatus.OK) {

      return new ResponseData(HttpStatus.OK, "SUCCESS", {
        device_id: !data.data.active_session
          ? device_id
          : !data.data.active_session.mobile_session_data
            ? device_id
            : data.data.active_session.mobile_session_data.device_id,
        device_brand: !data.data.active_session
          ? device_brand
          : !data.data.active_session.mobile_session_data
            ? device_brand
            : data.data.active_session.mobile_session_data.device_brand,
        jwt: !data.data.data ? "" : data.data.data.jwt,
      });
    } else {
      return new ResponseData(
        HttpStatus.BAD_REQUEST,
        "Vui lòng đăng nhập trên thiết bị di động . rồi hãy thử lại",
        {
          device_id: device_id,
          device_brand: device_brand,
          jwt: "",
        }
      );
    }
  } catch (error) {
    const statusCode = error.response?.status || HttpStatus.BAD_REQUEST;
    const message = error.response?.statusText || "Lỗi rồi getSHFBillNewList";

    return new ResponseData(statusCode, message, {
      device_id: device_id,
      device_brand: device_brand,
      jwt: "",
    });
  }
}

async function logoutGRF(
  url: string,
  usernamne: string,
  password: string
): Promise<any> {
  try {
    const result = await execAsync(UtilsBaseFunction.buildCurlPostSigninApiGrabFood(url,JSON.stringify({
      login_source: "TROY_APP_MAIN_USERNAME_PASSWORD",
      session_data: {
        mobile_session_data: {
          device_model: "iPhone 13",
          device_id: "",
          device_brand: "",
        },
      },
      without_force_logout: false,
      password: password,
      username: usernamne,
    })));

    const data = JSON.parse(result.stdout);      

    if (data.data.code === 200) {
      return new ResponseData(HttpStatus.OK, "SUCCESS", {
        device_id: "",
        device_brand: "",
        jwt: !data.data.data ? "" : data.data.data.jwt,
      });
    } else {
      return new ResponseData(
        HttpStatus.BAD_REQUEST,
        "Vui lòng đăng nhập trên thiết bị di động . rồi hãy thử lại",
        {
          device_id: "",
          device_brand: "",
          jwt: "",
        }
      );
    }
  } catch (error) {
    return new ResponseData(error.response.status, error.response.statusText, {
      device_id: "",
      device_brand: "",
      jwt: "",
    });
  }
}

async function syncTokenGRF(
  url_login: string,
  usernamne: string,
  password: string,
  device_id: string,
  device_brand: string
): Promise<any> {
  let data = await loginGRF(
    url_login,
    usernamne,
    password,
    device_id,
    device_brand
  );

  if (
    data.status == HttpStatus.BAD_REQUEST ||
    data.status == HttpStatus.TOO_MANY_REQUESTS
  ) {
    return "";
  }

  if (data.data.jwt == "" || data.data.jwt == null) {
    await delay(2000);
    data = await loginGRF(
      url_login,
      usernamne,
      password,
      data.data.device_id,
      data.data.device_brand
    );
  }

  if (
    data.status == HttpStatus.BAD_REQUEST ||
    data.status == HttpStatus.TOO_MANY_REQUESTS
  ) {
    return;
  }

  if (data.data.jwt == "" || data.data.jwt == null) {
    await delay(2000);
    data = await logoutGRF(url_login, usernamne, password);

    if (data.status != HttpStatus.OK) {
      return "";
    }
  }

  return data.data.jwt;

  async function delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
// ------------------ GRF --------------------
// ------------------ BEF --------------------

async function getBEFBranchList(
  url: string,
  url_get_branch_info: string,
  access_token: string,
  redisService : any
): Promise<any> {
  try {
    // const headers = {
    //   "Content-Type": "application/json",
    // };

    // const body = {
    //   access_token: access_token,
    // };

    // const data = await axios.post(url, JSON.stringify(body), { headers });

    const result = await execAsync(UtilsBaseFunction.buildCurlPostApiBeFood(url,JSON.stringify({
        access_token: access_token,
      })));            
    
    if(result.stdout.includes('Unauthorized')){
      return new ResponseData(HttpStatus.UNAUTHORIZED, 'Unauthorized', []);
    }

    const data = JSON.parse(result.stdout);  

    if (data.code == 143) {

      const allBranches = data.data.reduce((accumulator, merchant) => {
        const storeProfiles = merchant.store_profiles.map((store) => ({
          merchant_id: merchant.merchant_id,
          branch_id: store.store_id,
          branch_name: store.store_name,
          branch_address: store.address,
          branch_phone: ''
        }));
        return accumulator.concat(storeProfiles);
      }, []);

      for (const branch of allBranches) {
        try {

        const dataGetBranchResult  = await execAsync(UtilsBaseFunction.buildCurlPostApiBeFood(url_get_branch_info,JSON.stringify({
          
            access_token: access_token,
            store_id: branch.branch_id,
            merchant_id: branch.merchant_id
          
        })));      
    
        branch.branch_phone = formatPhoneNumber(JSON.parse(dataGetBranchResult.stdout).store?.phone_no ?? '');

        await redisService.set(`channnel_branch_information-befood:${branch.branch_id}-${branch.merchant_id}`, JSON.stringify(branch), "EX", 5184000); // lưu trong 2 tháng


        } catch (error) {   
          const dataRedis = await redisService.get(`channnel_branch_information-befood:${branch.branch_id}-${branch.merchant_id}`);
            if(dataRedis){
              const data = JSON.parse(dataRedis);              
              branch.branch_phone = data.branch_phone;
          }
        }
      }

      return new ResponseData(HttpStatus.OK, "SUCCESS", allBranches);
    } else {
      return new ResponseData(HttpStatus.BAD_REQUEST, data.message, []);
    }
  } catch (error) {    

    const statusCode = error.response?.status || HttpStatus.BAD_REQUEST;
    const message = error.response?.statusText || "Lỗi ! getSHFBillNewList";

    return new ResponseData(statusCode, message, []);
  }
}

async function loginBEF(
  url: string,
  usernamne: string,
  password: string
): Promise<any> {
  try {
    let body = {};

    if (!usernamne.includes("@")) {
      usernamne = usernamne.replace(/^0/, "+84");

      body = {
        password: password,
        phone_no: usernamne,
      };
    } else {
      body = {
        password: password,
        email: usernamne,
      };
    }

    const result = await execAsync(UtilsBaseFunction.buildCurlPostApiBeFood(url,JSON.stringify(body)));      
  
    const data = JSON.parse(result.stdout);  

    if (data.code == 143) {
      return new ResponseData(HttpStatus.OK, "SUCCESS", {
        jwt: !data.token ? "" : data.token,
      });
    } else {
      return new ResponseData(HttpStatus.BAD_REQUEST, data.message, {
        jwt: "",
      });
    }
  } catch (error) {    

    const statusCode = error.response?.status || HttpStatus.BAD_REQUEST;
    const message = error.response?.statusText || "Lỗi ! getSHFBillNewList";

    return new ResponseData(statusCode, message, {
      jwt: "",
    });
  }
}

async function syncTokenBEF(
  url_login: string,
  usernamne: string,
  password: string
): Promise<any> {
  let data = await loginBEF(url_login, usernamne, password);
  
  if (data.status != HttpStatus.OK) {
    return "";
  }


  return data.data.jwt;
}

// ------------------ BEF --------------------

function formatPhoneNumber(phone: string): string {
  // Bỏ tất cả khoảng trắng trước
  phone = phone.replace(/\s+/g, "");

  // Nếu số điện thoại bắt đầu bằng "+84", thay thế "+84" bằng "0"
  if (phone.startsWith("+84")) {
    return phone.replace("+84", "0");
  }

  // Nếu số điện thoại bắt đầu bằng "84" (không có dấu "+"), thay thế "84" bằng "0"
  if (phone.startsWith("84")) {
    return phone.replace("84", "0");
  }

  return phone; // Trả về số không thay đổi nếu không có "84" hoặc "+84"
}




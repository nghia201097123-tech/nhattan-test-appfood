import { Column } from "typeorm";

export class FoodChannelTokenValidatorEntity {
  
  @Column()
  branch_id: number;

  @Column()
  channel_order_food_id: number;

  @Column()
  channel_order_food_token_id: number;

  @Column()
  channel_order_food_token_name: string;

  @Column()
  access_token: string;

  @Column()
  username: string;

  @Column()
  password: string;

  @Column()
  x_merchant_token: string;

  @Column()
  device_id: string;

  @Column()
  device_brand: string;

  @Column()
  channel_branch_id: string;

  @Column()
  merchant_id: string;

  @Column()
  url_get_new_orders : string;

  @Column()
	url_get_history_orders : string;

  @Column()
	url_get_order_detail : string;

  @Column()
	url_login : string;

  @Column()
	url_update_device : string;

}


export class ChannelOrderFoodEntity {

    channel_branch_id: string;
    
    merchant_id: number;

    channel_order_food_token_id: number;

    access_token: string;
    
    username: string;
    
    password: string;

    x_merchant_token: string;

    device_id: string;

    device_brand: string;

    
    url_get_foods: string;

    
    url_get_food_detail: string;

    
    url_update_food: string;

    
    url_get_branches: string;

    
    url_get_new_orders: string;

    
    url_get_history_orders: string;

    
    url_get_order_detail: string;

    
    url_login: string;

    
    url_update_device: string;

    
    url_get_account_information_detail: string;

    constructor(entity?: any) {
        const setValue = (value: any, defaultValue: any) => value ?? defaultValue;
    
        this.channel_branch_id = setValue(entity?.channel_branch_id, '');
        this.merchant_id = setValue(entity?.merchant_id, 0);
        this.channel_order_food_token_id = setValue(entity?.channel_order_food_token_id, 0);
        this.access_token = setValue(entity?.access_token, '');
        this.username = setValue(entity?.username, '');
        this.password = setValue(entity?.password, '');
        this.x_merchant_token = setValue(entity?.x_merchant_token, '');
        this.device_id = setValue(entity?.device_id, '');
        this.device_brand = setValue(entity?.device_brand, '');
    
        this.url_get_foods = setValue(entity?.url_get_foods, '');
        this.url_get_food_detail = setValue(entity?.url_get_food_detail, '');
        this.url_update_food = setValue(entity?.url_update_food, '');
        this.url_get_branches = setValue(entity?.url_get_branches, '');
        this.url_get_new_orders = setValue(entity?.url_get_new_orders, '');
        this.url_get_history_orders = setValue(entity?.url_get_history_orders, '');
        this.url_get_order_detail = setValue(entity?.url_get_order_detail, '');
        this.url_login = setValue(entity?.url_login, '');
        this.url_update_device = setValue(entity?.url_update_device, '');
        this.url_get_account_information_detail = setValue(entity?.url_get_account_information_detail, '');
    }
    
}

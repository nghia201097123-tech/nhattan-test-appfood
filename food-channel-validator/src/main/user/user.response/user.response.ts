import { User } from "../user.entity/user.enity";

export class UserResponse {
  id: number;
  company_id: number;
  role_id: number;
  country_id: number;
  first_name: string;
  last_name: string;
  phone_country_code: string;
  phone_number: string;
  email: string;
  password: string;
  avatar: string;
  identification_number: string;
  gender: number;
  birthday: Date;
  position: string;
  introduction: string;
  account_type: number;
  is_show_on_e_namecard: number;
  is_active: number;
  created_at: Date;
  updated_at: Date;

  constructor(user?: User) {
    const defaults = {
      id: 0,
      company_id: 0,
      role_id: 0,
      country_id: 0,
      first_name: "",
      last_name: "",
      phone_country_code: "",
      phone_number: "",
      email: "",
      password: "",
      avatar: "",
      identification_number: "",
      gender: 0,
      birthday: new Date("0000-00-00"),
      position: "",
      introduction: "",
      account_type: 0,
      is_show_on_e_namecard: 0,
      is_active: 0,
      created_at: new Date(),
      updated_at: new Date(),
    };

    Object.assign(this, { ...defaults, ...user });
  }

  public mapToList(data: User[]) {
    return data.map((user) => new UserResponse(user));
  }
}

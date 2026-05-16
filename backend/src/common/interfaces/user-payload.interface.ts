import { Country } from '../enums/country.enum';
import { Role } from '../enums/role.enum';

export class UserPayload {
  sub!: string;
  email!: string;
  name!: string;
  role!: Role;
  country?: Country;
}

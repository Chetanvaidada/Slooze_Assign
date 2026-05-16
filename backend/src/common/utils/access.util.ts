import { Country } from '../enums/country.enum';
import { Role } from '../enums/role.enum';
import { UserPayload } from '../interfaces/user-payload.interface';

/** Re-BAC: admins are org-wide; managers/members are scoped to their country. */
export function canAccessCountry(
  user: UserPayload,
  country: Country,
): boolean {
  if (user.role === Role.ADMIN) {
    return true;
  }
  return user.country === country;
}

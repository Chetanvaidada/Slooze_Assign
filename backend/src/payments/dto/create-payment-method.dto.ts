import { IsString, Length, MinLength } from 'class-validator';

export class CreatePaymentMethodDto {
  @IsString()
  userId: string;

  @IsString()
  @MinLength(2)
  label: string;

  @IsString()
  @Length(4, 4)
  last4: string;

  @IsString()
  @MinLength(2)
  brand: string;
}

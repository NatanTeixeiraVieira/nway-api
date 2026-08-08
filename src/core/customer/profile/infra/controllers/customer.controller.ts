import { CustomerLoginUseCase } from '@/core/customer/profile/application/usecases/login/customer-login.usecase';
import { RegisterCustomerUseCase } from '@/core/customer/profile/application/usecases/register-customer/register-customer.usecase';
import { CustomerLoginDto } from '@/core/customer/profile/infra/dtos/login.dto';
import { RegisterCustomerDto } from '@/core/customer/profile/infra/dtos/register-customer.dto';
import { CreateCustomerPresenter } from '@/core/customer/profile/infra/presenters/customer.presenter';
import { Public } from '@/shared/infra/auth/decorators/authentication.decorator';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
import { Body, HttpCode, HttpStatus, Post } from '@nestjs/common';

@Controller('customer')
export class CustomerController {
  constructor(
    private readonly registerCustomerUseCase: RegisterCustomerUseCase,
    private readonly customerLoginUseCase: CustomerLoginUseCase,
  ) {}

  @Public()
  @Post()
  async registerCustomer(
    @Body() registerCustomerDto: RegisterCustomerDto,
  ): Promise<CreateCustomerPresenter> {
    const output =
      await this.registerCustomerUseCase.execute(registerCustomerDto);
    return new CreateCustomerPresenter(output);
  }

  @HttpCode(HttpStatus.OK)
  @Public()
  @Post('/login')
  async login(@Body() loginDto: CustomerLoginDto): Promise<void> {
    return await this.customerLoginUseCase.execute(loginDto);
  }
}

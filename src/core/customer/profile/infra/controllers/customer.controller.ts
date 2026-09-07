import { AuthContext } from '@/shared/infra/auth/decorators/auth-context.decorator';
import { ConfirmCustomerEmailUseCase } from '@/core/customer/profile/application/usecases/confirm-email/confirm-customer-email.usecase';
import { DeactivateCustomerAccountUseCase } from '@/core/customer/profile/application/usecases/deactivate-account/deactivate-account.usecase';
import { FindCustomerProfileUseCase } from '@/core/customer/profile/application/usecases/find-profile/find-customer-profile.usecase';
import { ForgotPasswordUseCase } from '@/core/customer/profile/application/usecases/forgot-password/forgot-password.usecase';
import { CustomerLoginUseCase } from '@/core/customer/profile/application/usecases/login/customer-login.usecase';
import { CustomerLogoutUseCase } from '@/core/customer/profile/application/usecases/logout/customer-logout.usecase';
import { CustomerRefreshTokenUseCase } from '@/core/customer/profile/application/usecases/refresh/customer-refresh-token.usecase';
import { RegisterCustomerUseCase } from '@/core/customer/profile/application/usecases/register-customer/register-customer.usecase';
import { ResendVerifyEmailUseCase } from '@/core/customer/profile/application/usecases/resend-verify-email/resend-verify-email.usecase';
import { ResetPasswordUseCase } from '@/core/customer/profile/application/usecases/reset-password/reset-password.usecase';
import { UpdateCustomerProfileUseCase } from '@/core/customer/profile/application/usecases/update-profile/update-customer-profile.usecase';
import { CustomerConfirmEmailDocResponse } from '@/core/customer/profile/infra/decorators/customer-confirm-email-doc-response.decorator';
import { CustomerDeactivateAccountDocResponse } from '@/core/customer/profile/infra/decorators/customer-deactivate-account-doc-response.decorator';
import { CustomerForgotPasswordDocResponse } from '@/core/customer/profile/infra/decorators/customer-forgot-password-doc-response.decorator';
import { CustomerLogoutDocResponse } from '@/core/customer/profile/infra/decorators/customer-logout-doc-response.decorator';
import { CustomerRefreshTokenDocResponse } from '@/core/customer/profile/infra/decorators/customer-refresh-token-doc-response.decorator';
import { CustomerResendVerifyEmailDocResponse } from '@/core/customer/profile/infra/decorators/customer-resend-verify-email-doc-response.decorator';
import { CustomerResetPasswordDocResponse } from '@/core/customer/profile/infra/decorators/customer-reset-password-doc-response.decorator';
import { FindCustomerProfileDocResponse } from '@/core/customer/profile/infra/decorators/find-customer-profile-doc-response.decorator';
import { UpdateCustomerProfileDocResponse } from '@/core/customer/profile/infra/decorators/update-customer-profile-doc-response.decorator';
import { CustomerConfirmEmailDto } from '@/core/customer/profile/infra/dtos/confirm-email.dto';
import { CustomerForgotPasswordDto } from '@/core/customer/profile/infra/dtos/forgot-password.dto';
import { CustomerLoginDto } from '@/core/customer/profile/infra/dtos/login.dto';
import { RegisterCustomerDto } from '@/core/customer/profile/infra/dtos/register-customer.dto';
import { CustomerResendVerifyEmailDto } from '@/core/customer/profile/infra/dtos/resend-verify-email.dto';
import { CustomerResetPasswordDto } from '@/core/customer/profile/infra/dtos/reset-password.dto';
import { UpdateCustomerProfileDto } from '@/core/customer/profile/infra/dtos/update-customer-profile.dto';
import { CustomerProfilePresenter } from '@/core/customer/profile/infra/presenters/customer-profile.presenter';
import { CreateCustomerPresenter } from '@/core/customer/profile/infra/presenters/customer.presenter';
import { CookiesConstants } from '@/shared/application/auth/constants/cookies';
import { Public } from '@/shared/infra/auth/decorators/authentication.decorator';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
import {
  Body,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Req,
} from '@nestjs/common';
// Side-effect import: brings @fastify/cookie's `FastifyRequest.cookies`
// type augmentation into scope for entry points that don't go through
// main.ts (where the plugin is normally registered).
import '@fastify/cookie';
import { FastifyRequest } from 'fastify';
import { Throttle } from '@nestjs/throttler';

@AuthContext('customer')
@Controller('customer')
export class CustomerController {
  constructor(
    private readonly registerCustomerUseCase: RegisterCustomerUseCase,
    private readonly customerLoginUseCase: CustomerLoginUseCase,
    private readonly customerLogoutUseCase: CustomerLogoutUseCase,
    private readonly customerRefreshTokenUseCase: CustomerRefreshTokenUseCase,
    private readonly findCustomerProfileUseCase: FindCustomerProfileUseCase,
    private readonly updateCustomerProfileUseCase: UpdateCustomerProfileUseCase,
    private readonly deactivateCustomerAccountUseCase: DeactivateCustomerAccountUseCase,
    private readonly forgotPasswordUseCase: ForgotPasswordUseCase,
    private readonly resetPasswordUseCase: ResetPasswordUseCase,
    private readonly confirmCustomerEmailUseCase: ConfirmCustomerEmailUseCase,
    private readonly resendVerifyEmailUseCase: ResendVerifyEmailUseCase,
  ) {}

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60000 } })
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
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Post('/login')
  async login(@Body() loginDto: CustomerLoginDto): Promise<void> {
    return await this.customerLoginUseCase.execute(loginDto);
  }

  @CustomerLogoutDocResponse()
  @HttpCode(HttpStatus.OK)
  @Post('/logout')
  async logout(@Req() req: FastifyRequest): Promise<void> {
    await this.customerLogoutUseCase.execute({
      refreshToken: req.cookies[CookiesConstants.CUSTOMER_REFRESH_TOKEN] ?? '',
    });
  }

  @CustomerRefreshTokenDocResponse()
  @HttpCode(HttpStatus.OK)
  @Public()
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @Post('/refresh')
  async refreshToken(@Req() req: FastifyRequest): Promise<void> {
    return await this.customerRefreshTokenUseCase.execute({
      refreshToken: req.cookies[CookiesConstants.CUSTOMER_REFRESH_TOKEN] ?? '',
    });
  }

  @FindCustomerProfileDocResponse()
  @Get('/me')
  async findMe(): Promise<CustomerProfilePresenter> {
    const output = await this.findCustomerProfileUseCase.execute();
    return new CustomerProfilePresenter(output);
  }

  @UpdateCustomerProfileDocResponse()
  @Put('/me')
  async updateMe(
    @Body() updateCustomerProfileDto: UpdateCustomerProfileDto,
  ): Promise<CustomerProfilePresenter> {
    const output = await this.updateCustomerProfileUseCase.execute(
      updateCustomerProfileDto,
    );
    return new CustomerProfilePresenter(output);
  }

  @CustomerDeactivateAccountDocResponse()
  @Put('/deactivate')
  async deactivateAccount(): Promise<void> {
    return await this.deactivateCustomerAccountUseCase.execute();
  }

  @CustomerForgotPasswordDocResponse()
  @HttpCode(HttpStatus.OK)
  @Public()
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Post('/forgot-password')
  async forgotPassword(
    @Body() forgotPasswordDto: CustomerForgotPasswordDto,
  ): Promise<void> {
    await this.forgotPasswordUseCase.execute(forgotPasswordDto);
  }

  @CustomerResetPasswordDocResponse()
  @HttpCode(HttpStatus.OK)
  @Public()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post('/:id/reset-password')
  async resetPassword(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() resetPasswordDto: CustomerResetPasswordDto,
  ): Promise<void> {
    await this.resetPasswordUseCase.execute({ ...resetPasswordDto, id });
  }

  @CustomerConfirmEmailDocResponse()
  @HttpCode(HttpStatus.OK)
  @Public()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post('/:id/confirm-email')
  async confirmEmail(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() confirmEmailDto: CustomerConfirmEmailDto,
  ): Promise<void> {
    await this.confirmCustomerEmailUseCase.execute({
      id,
      token: confirmEmailDto.token,
    });
  }

  @CustomerResendVerifyEmailDocResponse()
  @HttpCode(HttpStatus.OK)
  @Public()
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Post('/resend-verify-email')
  async resendVerifyEmail(
    @Body() resendVerifyEmailDto: CustomerResendVerifyEmailDto,
  ): Promise<void> {
    await this.resendVerifyEmailUseCase.execute(resendVerifyEmailDto);
  }
}

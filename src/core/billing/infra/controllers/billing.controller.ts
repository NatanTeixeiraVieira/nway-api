import { EstablishmentRegisterWebhookUseCase } from '@/core/billing/application/usecases/finish-establishment-register-checkout/establishment-register-webhook.usecase';
import { InitEstablishmentRegisterCheckoutUseCase } from '@/core/billing/application/usecases/init-establishment-register-checkout/init-establishment-register-checkout.usecase';
import { EstablishmentRegisterWebhookDocResponse } from '@/core/billing/infra/decorators/billing-establishment-register-webhook-doc-response.decorator';
import { InitEstablishmentRegisterCheckoutDocResponse } from '@/core/billing/infra/decorators/billing-init-establishment-register-checkout-doc-response.decorator copy';
import { InitEstablishmentRegisterCheckoutDto } from '@/core/billing/infra/dtos/init-establishment-register-checkout.dto';
import { InitEstablishmentRegisterCheckoutPresenter } from '@/core/billing/infra/presenters/init-establishment-register-checkout.presenter';
import { Public } from '@/shared/infra/auth/decorators/authentication.decorator';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
import {
  Body,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
  RawBodyRequest,
  Req,
} from '@nestjs/common';
import { FastifyRequest } from 'fastify';
import { SkipThrottle } from '@nestjs/throttler';

@Controller('billing')
export class BillingController {
  constructor(
    private readonly initEstablishmentRegisterCheckoutUseCase: InitEstablishmentRegisterCheckoutUseCase,
    private readonly establishmentRegisterWebhookUseCase: EstablishmentRegisterWebhookUseCase,
  ) {}

  @InitEstablishmentRegisterCheckoutDocResponse()
  @HttpCode(HttpStatus.OK)
  @Public()
  @Post('/init-establishment-checkout')
  async initEstablishmentCheckout(
    @Body() dto: InitEstablishmentRegisterCheckoutDto,
  ): Promise<InitEstablishmentRegisterCheckoutPresenter> {
    const output =
      await this.initEstablishmentRegisterCheckoutUseCase.execute(dto);

    return new InitEstablishmentRegisterCheckoutPresenter(output);
  }

  @EstablishmentRegisterWebhookDocResponse()
  @HttpCode(HttpStatus.OK)
  @Public()
  // Stripe's own retry machinery is the caller here, not a user; the
  // request is authenticated by its signature.
  @SkipThrottle()
  @Post('/webhooks/stripe')
  async establishmentRegisterWebhook(
    @Req() req: RawBodyRequest<FastifyRequest>,
    @Headers('stripe-signature') signature: string,
  ): Promise<void> {
    await this.establishmentRegisterWebhookUseCase.execute({
      body: req.rawBody,
      signature,
    });
  }
}

import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import {
  CancelSubscriptionParams,
  CompleteSubscriptionParams,
  CreateSubscriptionParams,
  CreateSubscriptionResponse,
  PaymentService,
} from '@/shared/application/services/payment.service';
import Stripe from 'stripe';

export class PaymentStripeService implements PaymentService {
  private readonly stripe: Stripe;

  constructor(private readonly envConfigService: EnvConfigService) {
    const stripeSecret = envConfigService.getPaymentGatewaySecret();

    this.stripe = new Stripe(stripeSecret, {
      apiVersion: '2026-01-28.clover',
    });
  }

  async createSubscription(
    params: CreateSubscriptionParams,
  ): Promise<CreateSubscriptionResponse> {
    const session = await this.stripe.checkout.sessions.create({
      line_items: [
        {
          price: params.planId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      payment_method_types: ['card'],
      success_url: params.successUrl,
      cancel_url: params.cancelUrl,
      metadata: {
        id: params.id,
      },
    });

    return {
      url: session.url,
    };
  }

  async cancelSubscription({
    subscriptionId,
  }: CancelSubscriptionParams): Promise<void> {
    await this.stripe.subscriptions.update(subscriptionId, {
      cancel_at_period_end: true,
    });
  }

  async event({
    body,
    signature,
    onSubscriptionSuccess: onSuccess,
    onCancelSignature: onCancel,
    onError,
  }: CompleteSubscriptionParams): Promise<void> {
    const secret = this.envConfigService.getPaymentGatewayWebhookSecret();
    const event = this.stripe.webhooks.constructEvent(
      body as string,
      signature,
      secret,
    );

    switch (event.type) {
      case 'checkout.session.completed':
        if (event.data.object.payment_status === 'paid') {
          const {
            metadata,
            customer_details,
            subscription: subscriptionId,
          } = event.data.object;

          const subscription = await this.stripe.subscriptions.retrieve(
            subscriptionId as string,
          );

          await onSuccess({
            metadata,
            payer: {
              email: customer_details?.email,
              name: customer_details?.name,
            },
            subscriptionId: subscriptionId as string,
            nextDueDate: new Date(
              subscription.items.data[0].current_period_end * 1000,
            ),
          });
        }

        break;

      case 'checkout.session.expired':
        if (event.data.object.payment_status === 'unpaid') {
          const id = event.data.object.metadata?.id;
          console.log('checkout expirado', id);
          await onError?.();
        }
        break;

      case 'customer.subscription.deleted':
        console.log('Assinatura cancelada');
        // the client has canceled the plan
        await onCancel?.();
        break;
    }
  }
}

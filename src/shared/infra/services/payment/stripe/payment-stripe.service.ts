import { Logger } from '@nestjs/common';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import {
  CancelSubscriptionParams,
  CompleteSubscriptionParams,
  CreatePaymentUpdateCheckoutSessionParams,
  CreateSubscriptionForCustomerParams,
  CreateSubscriptionForCustomerResult,
  CreateSubscriptionParams,
  CreateSubscriptionResponse,
  PaymentService,
} from '@/shared/application/services/payment.service';
import Stripe from 'stripe';

export class PaymentStripeService implements PaymentService {
  private readonly logger = new Logger(PaymentStripeService.name);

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
    immediately,
  }: CancelSubscriptionParams): Promise<void> {
    if (immediately) {
      await this.stripe.subscriptions.cancel(subscriptionId);
      return;
    }

    await this.stripe.subscriptions.update(subscriptionId, {
      cancel_at_period_end: true,
    });
  }

  async findCustomerIdFromSubscription(
    subscriptionId: string,
  ): Promise<string | null> {
    try {
      const subscription =
        await this.stripe.subscriptions.retrieve(subscriptionId);

      return typeof subscription.customer === 'string'
        ? subscription.customer
        : subscription.customer.id;
    } catch {
      return null;
    }
  }

  async createSubscriptionForCustomer({
    customerId,
    planId,
  }: CreateSubscriptionForCustomerParams): Promise<CreateSubscriptionForCustomerResult> {
    try {
      const subscription = await this.stripe.subscriptions.create({
        customer: customerId,
        items: [{ price: planId }],
        payment_behavior: 'error_if_incomplete',
        collection_method: 'charge_automatically',
        expand: ['latest_invoice.payment_intent'],
      });

      return {
        subscriptionId: subscription.id,
        nextDueDate: new Date(
          subscription.items.data[0].current_period_end * 1000,
        ),
      };
    } catch {
      return { requiresAction: true };
    }
  }

  async createPaymentUpdateCheckoutSession({
    customerId,
    planId,
    successUrl,
    cancelUrl,
    metadata,
  }: CreatePaymentUpdateCheckoutSessionParams): Promise<CreateSubscriptionResponse> {
    const session = await this.stripe.checkout.sessions.create({
      customer: customerId,
      line_items: [
        {
          price: planId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      payment_method_types: ['card'],
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata,
    });

    return {
      url: session.url,
    };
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
            customer: customerId,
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
            customerId: customerId as string,
            nextDueDate: new Date(
              subscription.items.data[0].current_period_end * 1000,
            ),
          });
        }

        break;

      case 'checkout.session.expired':
        if (event.data.object.payment_status === 'unpaid') {
          const id = event.data.object.metadata?.id;
          this.logger.warn(`Checkout session expired for ${id}`);
          await onError?.();
        }
        break;

      case 'customer.subscription.deleted':
        this.logger.warn('Subscription canceled by the customer');
        // the client has canceled the plan
        await onCancel?.();
        break;
    }
  }
}

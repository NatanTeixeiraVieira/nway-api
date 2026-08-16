export type CreateSubscriptionParams = {
  id: string;
  planId: string;
  successUrl?: string;
  cancelUrl?: string;
};

export type CreateSubscriptionResponse = {
  url: string | null;
};

type SuccessMetadataBase = Record<string, string> | null;

export type OnSubscriptionSuccessParams<SuccessMetadata> = {
  metadata: SuccessMetadata;
  subscriptionId: string;
  customerId: string;
  payer: {
    email?: string | null;
    name?: string | null;
  };
  nextDueDate: Date;
};

export type CompleteSubscriptionParams<
  SuccessMetadata extends SuccessMetadataBase = SuccessMetadataBase,
> = {
  onSubscriptionSuccess: (
    params: OnSubscriptionSuccessParams<SuccessMetadata>,
  ) => Promise<void> | void;
  onCancelSignature: () => Promise<void> | void;
  onError?: () => Promise<void> | void;
  body: unknown;
  signature: string;
};

export type CancelSubscriptionParams = {
  subscriptionId: string;
  /**
   * When true, cancels immediately (Stripe `subscriptions.cancel`) instead
   * of at the end of the current billing period. Used by permanent
   * deactivation (RF031); defaults to the existing period-end behavior used
   * by self-service deactivation.
   */
  immediately?: boolean;
};

export type CreateSubscriptionForCustomerParams = {
  customerId: string;
  planId: string;
};

export type CreateSubscriptionForCustomerResult =
  | { subscriptionId: string; nextDueDate: Date }
  | { requiresAction: true };

export type CreatePaymentUpdateCheckoutSessionParams = {
  customerId: string;
  planId: string;
  successUrl: string;
  cancelUrl: string;
  metadata: Record<string, string>;
};

export interface PaymentService {
  createSubscription(
    params: CreateSubscriptionParams,
  ): Promise<CreateSubscriptionResponse>;

  cancelSubscription(params: CancelSubscriptionParams): Promise<void>;

  /**
   * Fallback for establishments activated before stripeCustomerId started
   * being persisted: reads the Customer off an old (possibly canceled)
   * subscription, which remains retrievable in Stripe. Returns null if the
   * subscription can't be found.
   */
  findCustomerIdFromSubscription(
    subscriptionId: string,
  ): Promise<string | null>;

  /**
   * Recreates a subscription for a customer that already exists in Stripe
   * (Customer + saved payment method survive a cancelSubscription call),
   * used by the RF031 reactivation-confirmation flow. Returns
   * `requiresAction: true` instead of throwing when the initial invoice
   * can't be charged (expired/declined card) — the caller decides what to
   * do next (route to a payment-update Checkout Session).
   */
  createSubscriptionForCustomer(
    params: CreateSubscriptionForCustomerParams,
  ): Promise<CreateSubscriptionForCustomerResult>;

  /** New Checkout Session against an existing Stripe Customer, used to fix a failed payment method during RF031 reactivation. */
  createPaymentUpdateCheckoutSession(
    params: CreatePaymentUpdateCheckoutSessionParams,
  ): Promise<CreateSubscriptionResponse>;

  event<SuccessMetadata extends SuccessMetadataBase = SuccessMetadataBase>(
    params: CompleteSubscriptionParams<SuccessMetadata>,
  ): Promise<void>;
}

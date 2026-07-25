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
};

export interface PaymentService {
  createSubscription(
    params: CreateSubscriptionParams,
  ): Promise<CreateSubscriptionResponse>;

  cancelSubscription(params: CancelSubscriptionParams): Promise<void>;

  event<SuccessMetadata extends SuccessMetadataBase = SuccessMetadataBase>(
    params: CompleteSubscriptionParams<SuccessMetadata>,
  ): Promise<void>;
}

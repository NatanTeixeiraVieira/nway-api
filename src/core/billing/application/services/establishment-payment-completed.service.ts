export type ActivateParams = {
  establishmentId: string;
  payerEmail: string;
  payerName: string;
  nextDueDate: Date;
  subscriptionId: string;
  stripeCustomerId?: string;
};

export interface EstablishmentPaymentCompletedService {
  activate(params: ActivateParams): Promise<void>;
}

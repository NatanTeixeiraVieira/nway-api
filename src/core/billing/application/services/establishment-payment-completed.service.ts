export type ActivateParams = {
  establishmentId: string;
  payerEmail: string;
  payerName: string;
  nextDueDate: Date;
};

export interface EstablishmentPaymentCompletedService {
  activate(params: ActivateParams): Promise<void>;
}

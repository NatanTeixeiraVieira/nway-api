import {
  ActivateParams,
  EstablishmentPaymentCompletedService,
} from '@/core/billing/application/services/establishment-payment-completed.service';
import { EstablishmentProviders } from '@/core/establishment/company/application/constants/providers';
import { ActivateEstablishmentService } from '@/core/establishment/company/application/services/activate-establishment.service';
import { Inject } from '@nestjs/common';

export class EstablishmentPaymentCompletedEstablishmentBCService implements EstablishmentPaymentCompletedService {
  constructor(
    @Inject(EstablishmentProviders.ACTIVATE_ESTABLISHMENT_SERVICE)
    private readonly establishmentPaymentFinishedService: ActivateEstablishmentService,
  ) {}

  async activate(params: ActivateParams): Promise<void> {
    await this.establishmentPaymentFinishedService.finish(params);
  }
}

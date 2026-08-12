import { CollaboratorModule } from '@/core/establishment/collaborator/infra/collaborator.module';
import { EstablishmentModule } from '@/core/establishment/company/infra/establishment.module';
import { OrderProviders } from '@/core/order/order/application/constants/providers';
import { OrdersGateway } from '@/shared/infra/websockets/orders.gateway';
import { Module } from '@nestjs/common';

@Module({
  imports: [CollaboratorModule, EstablishmentModule],
  providers: [
    OrdersGateway,
    {
      provide: OrderProviders.ORDER_EVENTS_SERVICE,
      useExisting: OrdersGateway,
    },
  ],
  exports: [OrderProviders.ORDER_EVENTS_SERVICE],
})
export class WebsocketsModule {}

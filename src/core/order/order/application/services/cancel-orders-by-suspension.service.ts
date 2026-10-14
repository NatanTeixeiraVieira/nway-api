import { Logger } from '@nestjs/common';
import { CustomerRepository } from '@/core/customer/profile/domain/repositories/customer.repository';
import { OrderEventsService } from '@/core/order/order/application/services/order-events.service';
import { OrderRepository } from '@/core/order/order/domain/repositories/order.repository';
import { buildOrderCanceledBySuspensionEmail } from '@/core/order/order/infra/services/mail-templates/order-canceled-by-suspension.mail-template';
import { StatusRepository } from '@/core/order/status/domain/repositories/status.repository';
import { MailService } from '@/shared/application/services/mail.service';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

export const SUSPENSION_CANCELATION_REASON =
  'Estabelecimento suspenso pela plataforma.';
export const DEACTIVATION_CANCELATION_REASON =
  'Estabelecimento desativado pela plataforma.';

export class CancelOrdersBySuspensionService {
  private readonly logger = new Logger(CancelOrdersBySuspensionService.name);

  constructor(
    private readonly uow: UnitOfWork,
    private readonly orderRepository: OrderRepository,
    private readonly statusRepository: StatusRepository,
    private readonly orderEventsService: OrderEventsService,
    private readonly customerRepository: CustomerRepository,
    private readonly mailService: MailService,
  ) {}

  async execute(
    establishmentId: Id,
    reason: string = SUSPENSION_CANCELATION_REASON,
  ): Promise<void> {
    const finalStatus =
      await this.statusRepository.findFinalStatusByEstablishmentId(
        establishmentId,
      );

    const orders = await this.orderRepository.findActiveByEstablishmentId(
      establishmentId,
      finalStatus?.id ?? null,
    );

    for (const order of orders) {
      try {
        order.cancel(reason, 'system');

        if (order.hasErrors()) {
          this.logger.error(
            `invalid order cancelation`,
            order.id.value,
            order.notification.toJSON(),
          );
          continue;
        }

        const status = await this.statusRepository.findById(
          order.statusId,
          establishmentId,
        );

        const canceled = await this.uow.do(() =>
          this.orderRepository.tryCancelBySystem(order),
        );

        // Finished or canceled by someone else since the listing: nothing
        // left to cancel, and the customer must not get a cancellation mail.
        if (!canceled) continue;

        this.orderEventsService.emitOrderCanceled(establishmentId.value, {
          id: order.id.value,
          orderNumber: order.orderNumber!,
          canceledAt: order.canceledAt!,
          cancelationReason: order.cancelationReason!,
          statusId: order.statusId.value,
          statusName: status?.name ?? '',
          statusColor: status?.color.value ?? '',
        });

        await this.notifyCustomer(order.customerId, order.orderNumber!);
      } catch (error) {
        this.logger.error(`error canceling order`, order.id.value, error);
      }
    }
  }

  private async notifyCustomer(
    customerId: Id,
    orderNumber: number,
  ): Promise<void> {
    try {
      const customer = await this.customerRepository.findById(customerId);

      if (!customer) return;

      await this.mailService.sendMail({
        to: customer.email.value,
        subject: `Pedido #${orderNumber} cancelado`,
        content: buildOrderCanceledBySuspensionEmail({
          customerName: customer.name,
          orderNumber,
        }),
      });
    } catch (error) {
      this.logger.error(`error notifying customer`, customerId.value, error);
    }
  }
}

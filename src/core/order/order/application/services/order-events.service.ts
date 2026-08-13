export type OrderCreatedEvent = {
  id: string;
  orderNumber: number;
  finalValue: number;
  statusId: string;
  createdAt: Date;
};

export type OrderStatusChangedEvent = {
  id: string;
  orderNumber: number;
  statusId: string;
  statusName: string;
  statusColor: string;
};

export type OrderFinishedEvent = {
  id: string;
  orderNumber: number;
  statusId: string;
  statusName: string;
  statusColor: string;
  finishedAt: Date;
};

export interface OrderEventsService {
  emitOrderCreated(establishmentId: string, payload: OrderCreatedEvent): void;
  emitOrderStatusChanged(
    establishmentId: string,
    payload: OrderStatusChangedEvent,
  ): void;
  emitOrderFinished(establishmentId: string, payload: OrderFinishedEvent): void;
}

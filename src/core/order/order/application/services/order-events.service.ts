export type OrderCreatedEvent = {
  id: string;
  orderNumber: number;
  finalValue: number;
  statusId: string;
  createdAt: Date;
};

export interface OrderEventsService {
  emitOrderCreated(establishmentId: string, payload: OrderCreatedEvent): void;
}

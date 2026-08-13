import { CollaboratorProviders } from '@/core/establishment/collaborator/application/constants/providers';
import { CollaboratorRepository } from '@/core/establishment/collaborator/domain/repositories/collaborator.repository';
import { EstablishmentProviders } from '@/core/establishment/company/application/constants/providers';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import {
  OrderCanceledEvent,
  OrderCreatedEvent,
  OrderEventsService,
  OrderFinishedEvent,
  OrderStatusChangedEvent,
} from '@/core/order/order/application/services/order-events.service';
import { CookiesConstants } from '@/shared/application/auth/constants/cookies';
import { Providers } from '@/shared/application/constants/providers';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { TokenPayload } from '@/shared/infra/auth/types/token-payload';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  OnGatewayConnection,
  OnGatewayInit,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

/**
 * Must stay a plain singleton: it holds the bound Socket.IO `server`
 * instance for the app's whole lifetime. Injecting anything with a
 * request-scoped dependency here (e.g. LoggedUserService, or services
 * that pull it in transitively like FindCollaboratorUserByIdService)
 * would force Nest to make this gateway request-scoped too, so the
 * instance bound to the real server and the instance later resolved for
 * emitOrderCreated would silently be two different objects.
 */
@Injectable()
@WebSocketGateway()
export class OrdersGateway
  implements OnGatewayConnection, OnGatewayInit<Server>, OrderEventsService
{
  @WebSocketServer()
  private server: Server;

  private readonly logger = new Logger(OrdersGateway.name);

  afterInit(server: Server): void {
    this.server = server;
  }

  constructor(
    @Inject(CollaboratorProviders.COLLABORATOR_REPOSITORY)
    private readonly collaboratorRepository: CollaboratorRepository,
    @Inject(EstablishmentProviders.ESTABLISHMENT_REPOSITORY)
    private readonly establishmentRepository: EstablishmentRepository,
    @Inject(Providers.ENV_CONFIG_SERVICE)
    private readonly envConfigService: EnvConfigService,
    private readonly jwtService: JwtService,
  ) {}

  async handleConnection(client: Socket): Promise<void> {
    try {
      const token = this.extractToken(client);

      if (!token) {
        client.disconnect();
        return;
      }

      const payload = this.jwtService.verify<TokenPayload>(token, {
        publicKey: this.envConfigService.getEstablishmentJwtPublicKey(),
      });

      const collaborator = await this.collaboratorRepository.findByEmail(
        payload.email,
      );

      if (!collaborator) {
        client.disconnect();
        return;
      }

      const establishment = await this.establishmentRepository.findById(
        collaborator.establishmentId,
      );

      if (
        !establishment ||
        !collaborator.isEnabled() ||
        !establishment.isEnabled()
      ) {
        client.disconnect();
        return;
      }

      await client.join(this.roomFor(collaborator.establishmentId.value));
    } catch {
      client.disconnect();
    }
  }

  emitOrderCreated(establishmentId: string, payload: OrderCreatedEvent): void {
    if (!this.server) {
      this.logger.warn(
        'WebSocket server not initialized yet, skipping order.created emission',
      );
      return;
    }

    this.server
      .to(this.roomFor(establishmentId))
      .emit('order.created', payload);
  }

  emitOrderStatusChanged(
    establishmentId: string,
    payload: OrderStatusChangedEvent,
  ): void {
    if (!this.server) {
      this.logger.warn(
        'WebSocket server not initialized yet, skipping order.status-changed emission',
      );
      return;
    }

    this.server
      .to(this.roomFor(establishmentId))
      .emit('order.status-changed', payload);
  }

  emitOrderFinished(
    establishmentId: string,
    payload: OrderFinishedEvent,
  ): void {
    if (!this.server) {
      this.logger.warn(
        'WebSocket server not initialized yet, skipping order.finished emission',
      );
      return;
    }

    this.server
      .to(this.roomFor(establishmentId))
      .emit('order.finished', payload);
  }

  emitOrderCanceled(
    establishmentId: string,
    payload: OrderCanceledEvent,
  ): void {
    if (!this.server) {
      this.logger.warn(
        'WebSocket server not initialized yet, skipping order.canceled emission',
      );
      return;
    }

    this.server
      .to(this.roomFor(establishmentId))
      .emit('order.canceled', payload);
  }

  private roomFor(establishmentId: string): string {
    return `establishment:${establishmentId}`;
  }

  private extractToken(client: Socket): string | null {
    const cookieHeader = client.handshake.headers.cookie;

    if (!cookieHeader) return null;

    const cookies = new Map(
      cookieHeader.split(';').map((pair) => {
        const [key, ...rest] = pair.trim().split('=');
        return [key, decodeURIComponent(rest.join('='))] as const;
      }),
    );

    return cookies.get(CookiesConstants.ESTABLISHMENT_ACCESS_TOKEN) ?? null;
  }
}

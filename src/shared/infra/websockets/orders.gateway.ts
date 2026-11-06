import { CollaboratorProviders } from '@/core/establishment/collaborator/application/constants/providers';
import { CollaboratorQuery } from '@/core/establishment/collaborator/application/queries/collaborator.query';
import { RoleProviders } from '@/core/establishment/role/application/constants/providers';
import { RoleQuery } from '@/core/establishment/role/application/queries/role.query';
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
import {
  extractPermission,
  Permissions,
} from '@/shared/domain/auth/permissions/permissions';
import { Id } from '@/shared/domain/vos/id.vo';
import {
  AuthRealms,
  verifyRealmToken,
} from '@/shared/infra/auth/utils/verify-realm-token';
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
    @Inject(CollaboratorProviders.COLLABORATOR_QUERY)
    private readonly collaboratorQuery: CollaboratorQuery,
    @Inject(RoleProviders.ROLE_QUERY)
    private readonly roleQuery: RoleQuery,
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

      const payload = verifyRealmToken(
        this.jwtService,
        token,
        this.envConfigService.getEstablishmentJwtPublicKey(),
        AuthRealms.ESTABLISHMENT,
      );

      // Same projection AuthGuard uses, so the socket and the REST API agree
      // on who this is and whether they are still enabled.
      const authContext = await this.collaboratorQuery.findAuthContextByEmail(
        payload.email,
      );

      if (!authContext?.isEnabled) {
        client.disconnect();
        return;
      }

      if (!(await this.mayWatchOrders(authContext))) {
        // Lets the panel stop reconnecting: a new token would not grant access.
        client.emit('orders.access-denied');
        client.disconnect();
        return;
      }

      await client.join(this.roomFor(authContext.establishmentId));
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

  // The handshake authenticates; this authorises. Without it, every
  // collaborator of the establishment received order.created - customer name
  // and phone included - regardless of whether their role grants any access
  // to orders at all.
  //
  // CaslAbilityService is request-scoped and cannot be injected here (see the
  // class comment), but permissions are plain `resource:action` codes, so
  // membership is all the check needs.
  private async mayWatchOrders(authContext: {
    roleId: string;
    establishmentId: string;
    isGlobalAdminRole: boolean;
  }): Promise<boolean> {
    const [permissions] = await this.roleQuery.findPermissions(
      Id.ensure(authContext.roleId),
      Id.ensure(authContext.establishmentId),
      authContext.isGlobalAdminRole,
    );

    const required = extractPermission(Permissions.ORDER_FIND_ALL_PAGINATED);

    return permissions.some(({ code }) => code === required);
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

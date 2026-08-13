import { ChangeOrderStatusUseCase } from '@/core/order/order/application/usecases/change-order-status/change-order-status.usecase';
import { FinalizeOrderUseCase } from '@/core/order/order/application/usecases/finalize-order/finalize-order.usecase';
import { FindOrderByIdUseCase } from '@/core/order/order/application/usecases/find-order-by-id/find-order-by-id.usecase';
import { FindOrdersPaginatedUseCase } from '@/core/order/order/application/usecases/find-orders-paginated/find-orders-paginated.usecase';
import { ChangeOrderStatusDto } from '@/core/order/order/infra/dtos/change-order-status.dto';
import { FindOrdersQueryDto } from '@/core/order/order/infra/dtos/find-orders.dto';
import { FindOrdersPaginatedPresenter } from '@/core/order/order/infra/presenters/find-orders-paginated.presenter';
import { OrderDetailPresenter } from '@/core/order/order/infra/presenters/order-detail.presenter';
import { Permissions } from '@/shared/domain/auth/permissions/permissions';
import { Permission } from '@/shared/infra/auth/decorators/permission.decorator';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
import {
  Body,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Put,
  Query,
} from '@nestjs/common';

@Controller('order')
export class EstablishmentOrderController {
  constructor(
    private readonly findOrdersPaginatedUseCase: FindOrdersPaginatedUseCase,
    private readonly findOrderByIdUseCase: FindOrderByIdUseCase,
    private readonly changeOrderStatusUseCase: ChangeOrderStatusUseCase,
    private readonly finalizeOrderUseCase: FinalizeOrderUseCase,
  ) {}

  @Permission(Permissions.ORDER_FIND_ALL_PAGINATED)
  @Get()
  async findOrdersPaginated(
    @Query() query: FindOrdersQueryDto,
  ): Promise<FindOrdersPaginatedPresenter> {
    const {
      page,
      limit,
      orderBy,
      orderDirection,
      search,
      statusId,
      isFinal,
      canceled,
    } = query;

    const output = await this.findOrdersPaginatedUseCase.execute({
      pagination: { page, limit, orderBy, orderDirection },
      search,
      statusId,
      isFinal,
      canceled,
    });

    return new FindOrdersPaginatedPresenter(output);
  }

  @Permission(Permissions.ORDER_FIND_BY_ID)
  @Get('/:id')
  async findOrderById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<OrderDetailPresenter> {
    const output = await this.findOrderByIdUseCase.execute({ id });

    return new OrderDetailPresenter(output);
  }

  @Permission(Permissions.ORDER_UPDATE_STATUS)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Put('/:id/status')
  async changeOrderStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ChangeOrderStatusDto,
  ): Promise<void> {
    await this.changeOrderStatusUseCase.execute({
      orderId: id,
      statusId: dto.statusId,
    });
  }

  @Permission(Permissions.ORDER_FINALIZE)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Put('/:id/finish')
  async finalizeOrder(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.finalizeOrderUseCase.execute({ orderId: id });
  }
}

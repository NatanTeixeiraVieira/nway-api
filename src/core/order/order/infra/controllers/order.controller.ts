import { AuthContext } from '@/shared/infra/auth/decorators/auth-context.decorator';
import { CancelOrderUseCase } from '@/core/order/order/application/usecases/cancel-order/cancel-order.usecase';
import { CreateOrderUseCase } from '@/core/order/order/application/usecases/create-order/create-order.usecase';
import { FindMyOrdersPaginatedUseCase } from '@/core/order/order/application/usecases/find-my-orders-paginated/find-my-orders-paginated.usecase';
import { CancelOrderDocResponse } from '@/core/order/order/infra/decorators/cancel-order-doc-response.decorator';
import { CreateOrderDocResponse } from '@/core/order/order/infra/decorators/create-order-doc-response.decorator';
import { CancelOrderDto } from '@/core/order/order/infra/dtos/cancel-order.dto';
import { CreateOrderDto } from '@/core/order/order/infra/dtos/create-order.dto';
import { FindMyOrdersQueryDto } from '@/core/order/order/infra/dtos/find-my-orders.dto';
import { CreateOrderPresenter } from '@/core/order/order/infra/presenters/create-order.presenter';
import { FindMyOrdersPaginatedPresenter } from '@/core/order/order/infra/presenters/find-my-orders-paginated.presenter';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
import {
  Body,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';

@AuthContext('customer')
@Controller('customer/orders')
export class OrderController {
  constructor(
    private readonly createOrderUseCase: CreateOrderUseCase,
    private readonly findMyOrdersPaginatedUseCase: FindMyOrdersPaginatedUseCase,
    private readonly cancelOrderUseCase: CancelOrderUseCase,
  ) {}

  @CreateOrderDocResponse()
  @HttpCode(HttpStatus.CREATED)
  @Post()
  async create(
    @Body() createOrderDto: CreateOrderDto,
  ): Promise<CreateOrderPresenter> {
    const output = await this.createOrderUseCase.execute(createOrderDto);

    return new CreateOrderPresenter(output);
  }

  @Get()
  async findMyOrdersPaginated(
    @Query() query: FindMyOrdersQueryDto,
  ): Promise<FindMyOrdersPaginatedPresenter> {
    const { page, limit, isFinal } = query;

    const output = await this.findMyOrdersPaginatedUseCase.execute({
      pagination: { page, limit },
      isFinal,
    });

    return new FindMyOrdersPaginatedPresenter(output);
  }

  @CancelOrderDocResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Put('/:id/cancel')
  async cancel(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CancelOrderDto,
  ): Promise<void> {
    await this.cancelOrderUseCase.execute({ orderId: id, reason: dto.reason });
  }
}

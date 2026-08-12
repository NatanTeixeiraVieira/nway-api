import { CreateOrderUseCase } from '@/core/order/order/application/usecases/create-order/create-order.usecase';
import { CreateOrderDocResponse } from '@/core/order/order/infra/decorators/create-order-doc-response.decorator';
import { CreateOrderDto } from '@/core/order/order/infra/dtos/create-order.dto';
import { CreateOrderPresenter } from '@/core/order/order/infra/presenters/create-order.presenter';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
import { Body, HttpCode, HttpStatus, Post } from '@nestjs/common';

@Controller('customer/orders')
export class OrderController {
  constructor(private readonly createOrderUseCase: CreateOrderUseCase) {}

  @CreateOrderDocResponse()
  @HttpCode(HttpStatus.CREATED)
  @Post()
  async create(
    @Body() createOrderDto: CreateOrderDto,
  ): Promise<CreateOrderPresenter> {
    const output = await this.createOrderUseCase.execute(createOrderDto);

    return new CreateOrderPresenter(output);
  }
}

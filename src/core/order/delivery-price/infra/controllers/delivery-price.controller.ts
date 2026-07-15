import { CreateDeliveryPriceUseCase } from '@/core/order/delivery-price/application/usecases/create-delivery-price/create-delivery-price.usecase';
import { DeleteDeliveryPriceUseCase } from '@/core/order/delivery-price/application/usecases/delete-delivery-price/delete-delivery-price.usecase';
import { FindDeliveryPriceesPaginatedUseCase } from '@/core/order/delivery-price/application/usecases/find-paginated/find-delivery-price-paginated.usecase';
import { UpdateDeliveryPriceUseCase } from '@/core/order/delivery-price/application/usecases/update-delivery-price/update-delivery-price.usecase';
import { CreateDeliveryPriceDto } from '@/core/order/delivery-price/infra/dto/create-delivery-price.dto';
import { UpdateDeliveryPriceDto } from '@/core/order/delivery-price/infra/dto/update-delivery-price.dto';
import { CreateDeliveryPricePresenter } from '@/core/order/delivery-price/infra/presenters/create-delivery-price.presenter';
import { FindDeliveryPricePaginatedPresenter } from '@/core/order/delivery-price/infra/presenters/find-delivery-price-paginated.presenter';
import { Permissions } from '@/shared/domain/auth/permissions/permissions';
import { Permission } from '@/shared/infra/auth/decorators/permission.decorator';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
import { PaginationQueryDto } from '@/shared/infra/dtos/pagination';
import {
  Body,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';

@Controller('delivery-price')
export class DeliveryPriceController {
  constructor(
    private readonly findDeliveryPriceesPaginatedUseCase: FindDeliveryPriceesPaginatedUseCase,
    private readonly createDeliveryPriceUseCase: CreateDeliveryPriceUseCase,
    private readonly updateDeliveryPriceUseCase: UpdateDeliveryPriceUseCase,
    private readonly deleteDeliveryPriceUseCase: DeleteDeliveryPriceUseCase,
  ) {}

  @Permission(Permissions.DELIVERY_PRICE_FIND_ALL_PAGINATED)
  @Get()
  async findDeliveryPriceesPaginated(
    @Query() paginationQuery: PaginationQueryDto,
  ): Promise<FindDeliveryPricePaginatedPresenter> {
    const output = await this.findDeliveryPriceesPaginatedUseCase.execute({
      pagination: paginationQuery,
    });
    return new FindDeliveryPricePaginatedPresenter(output);
  }

  // @DeliveryPriceCreateDocResponse()
  @Permission(Permissions.DELIVERY_PRICE_CREATE)
  @Post()
  async createDeliveryPrice(
    @Body() createDeliveryPriceDto: CreateDeliveryPriceDto,
  ): Promise<CreateDeliveryPricePresenter> {
    const output = await this.createDeliveryPriceUseCase.execute(
      createDeliveryPriceDto,
    );
    return new CreateDeliveryPricePresenter(output);
  }

  // @DeliveryPriceUpdateDocResponse()
  @Permission(Permissions.DELIVERY_PRICE_UPDATE)
  @Put('/:id')
  async updateDeliveryPrice(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDeliveryPriceDto: UpdateDeliveryPriceDto,
  ): Promise<void> {
    await this.updateDeliveryPriceUseCase.execute({
      ...updateDeliveryPriceDto,
      id,
    });
  }

  // @DeliveryPriceDeleteDocResponse()
  @Permission(Permissions.DELIVERY_PRICE_DELETE)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete('/:id')
  async deleteDeliveryPrice(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    await this.deleteDeliveryPriceUseCase.execute({ id });
  }
}

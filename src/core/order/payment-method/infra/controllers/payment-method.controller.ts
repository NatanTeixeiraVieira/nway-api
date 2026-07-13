import { ChangePaymentMethodActivationUseCase } from '@/core/order/payment-method/application/usecases/change-activation/change-payment-method-activation.usecase';
import { CreatePaymentMethodUseCase } from '@/core/order/payment-method/application/usecases/create-payment-method/create-payment-method.usecase';
import { DeletePaymentMethodUseCase } from '@/core/order/payment-method/application/usecases/delete-status/delete-payment-method.usecase';
import { FindPaymentMethodsPaginatedUseCase } from '@/core/order/payment-method/application/usecases/find-paginated/find-payment-method-paginated.usecase';
import { FindPaymentMethodsDefaultUseCase } from '@/core/order/payment-method/application/usecases/find-payment-methods-default/find-payment-methods-default.usecase';
import { UpdatePaymentMethodUseCase } from '@/core/order/payment-method/application/usecases/update-payment-method/update-payment-method.usecase';
import { ChangePaymentMethodActivationDto } from '@/core/order/payment-method/infra/dto/change-payment-method-activation.dto';
import { CreatePaymentMethodDto } from '@/core/order/payment-method/infra/dto/create-payment-method.dto';
import { UpdatePaymentMethodDto } from '@/core/order/payment-method/infra/dto/update-payment-method.dto';
import { CreatePaymentMethodPresenter } from '@/core/order/payment-method/infra/presenters/create-payment-method.presenter';
import { FindAllPaymentMethodsDefaultPresenter } from '@/core/order/payment-method/infra/presenters/find-payment-methods-default.presenter';
import { FindPaymentMethodsPaginatedPresenter } from '@/core/order/payment-method/infra/presenters/find-payment-methods-paginated.presenter';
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

@Controller('payment-method')
export class PaymentMethodController {
  constructor(
    private readonly findPaymentMethodsPaginatedUseCase: FindPaymentMethodsPaginatedUseCase,
    private readonly findPaymentMethodsDefaultUseCase: FindPaymentMethodsDefaultUseCase,
    private readonly createPaymentMethodUseCase: CreatePaymentMethodUseCase,
    private readonly updatePaymentMethodUseCase: UpdatePaymentMethodUseCase,
    private readonly deletePaymentMethodUseCase: DeletePaymentMethodUseCase,
    private readonly changePaymentMethodActivationUseCase: ChangePaymentMethodActivationUseCase,
  ) {}

  @Permission(Permissions.PAYMENT_METHOD_FIND_ALL_PAGINATED)
  @Get()
  async findPaymentMethodsPaginated(
    @Query() paginationQuery: PaginationQueryDto,
  ): Promise<FindPaymentMethodsPaginatedPresenter> {
    const output = await this.findPaymentMethodsPaginatedUseCase.execute({
      pagination: paginationQuery,
    });
    return new FindPaymentMethodsPaginatedPresenter(output);
  }

  @Permission(Permissions.PAYMENT_METHOD_FIND_ALL_PAGINATED)
  @Get('/default')
  async findPaymentMethodsDefault(): Promise<FindAllPaymentMethodsDefaultPresenter> {
    const output = await this.findPaymentMethodsDefaultUseCase.execute();
    return new FindAllPaymentMethodsDefaultPresenter(output);
  }

  // @PaymentMethodCreateDocResponse()
  @Permission(Permissions.PAYMENT_METHOD_CREATE)
  @Post()
  async createPaymentMethod(
    @Body() createPaymentMethodDto: CreatePaymentMethodDto,
  ): Promise<CreatePaymentMethodPresenter> {
    const output = await this.createPaymentMethodUseCase.execute(
      createPaymentMethodDto,
    );
    return new CreatePaymentMethodPresenter(output);
  }

  // @PaymentMethodUpdateDocResponse()
  @Permission(Permissions.PAYMENT_METHOD_UPDATE)
  @Put('/:id')
  async updatePaymentMethod(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updatePaymentMethodDto: UpdatePaymentMethodDto,
  ): Promise<void> {
    await this.updatePaymentMethodUseCase.execute({
      ...updatePaymentMethodDto,
      id,
    });
  }

  // @PaymentMethodDeleteDocResponse()
  @Permission(Permissions.PAYMENT_METHOD_DELETE)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete('/:id')
  async deletePaymentMethod(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    await this.deletePaymentMethodUseCase.execute({ id });
  }

  // @PaymentMethodDeleteDocResponse()
  @Permission(Permissions.PAYMENT_METHOD_CHANGE_ACTIVATION)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Put('/change-activation')
  async changePaymentMethodActivation(
    @Body() changePaymentMethodActivationDto: ChangePaymentMethodActivationDto,
  ): Promise<void> {
    await this.changePaymentMethodActivationUseCase.execute(
      changePaymentMethodActivationDto,
    );
  }
}

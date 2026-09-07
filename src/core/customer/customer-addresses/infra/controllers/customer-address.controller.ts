import { AuthContext } from '@/shared/infra/auth/decorators/auth-context.decorator';
import { CreateCustomerAddressUseCase } from '@/core/customer/customer-addresses/application/usecases/create/create-customer-address.usecase';
import { DeleteCustomerAddressUseCase } from '@/core/customer/customer-addresses/application/usecases/delete/delete-customer-address.usecase';
import { FindCustomerAddressesUseCase } from '@/core/customer/customer-addresses/application/usecases/find-by-customer/find-customer-addresses.usecase';
import { SetDefaultCustomerAddressUseCase } from '@/core/customer/customer-addresses/application/usecases/set-default/set-default-customer-address.usecase';
import { UpdateCustomerAddressUseCase } from '@/core/customer/customer-addresses/application/usecases/update/update-customer-address.usecase';
import { CreateCustomerAddressDocResponse } from '@/core/customer/customer-addresses/infra/decorators/create-customer-address-doc-response.decorator';
import { DeleteCustomerAddressDocResponse } from '@/core/customer/customer-addresses/infra/decorators/delete-customer-address-doc-response.decorator';
import { FindCustomerAddressesDocResponse } from '@/core/customer/customer-addresses/infra/decorators/find-customer-addresses-doc-response.decorator';
import { SetDefaultCustomerAddressDocResponse } from '@/core/customer/customer-addresses/infra/decorators/set-default-customer-address-doc-response.decorator';
import { UpdateCustomerAddressDocResponse } from '@/core/customer/customer-addresses/infra/decorators/update-customer-address-doc-response.decorator';
import { CreateCustomerAddressDto } from '@/core/customer/customer-addresses/infra/dtos/create-customer-address.dto';
import { UpdateCustomerAddressDto } from '@/core/customer/customer-addresses/infra/dtos/update-customer-address.dto';
import { CustomerAddressPresenter } from '@/core/customer/customer-addresses/infra/presenters/customer-address.presenter';
import { FindCustomerAddressesPresenter } from '@/core/customer/customer-addresses/infra/presenters/find-customer-addresses.presenter';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
import {
  Body,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
} from '@nestjs/common';

@AuthContext('customer')
@Controller('customer/addresses')
export class CustomerAddressController {
  constructor(
    private readonly findCustomerAddressesUseCase: FindCustomerAddressesUseCase,
    private readonly createCustomerAddressUseCase: CreateCustomerAddressUseCase,
    private readonly updateCustomerAddressUseCase: UpdateCustomerAddressUseCase,
    private readonly deleteCustomerAddressUseCase: DeleteCustomerAddressUseCase,
    private readonly setDefaultCustomerAddressUseCase: SetDefaultCustomerAddressUseCase,
  ) {}

  @FindCustomerAddressesDocResponse()
  @Get()
  async findAll(): Promise<FindCustomerAddressesPresenter> {
    const output = await this.findCustomerAddressesUseCase.execute();
    return new FindCustomerAddressesPresenter(output);
  }

  @CreateCustomerAddressDocResponse()
  @HttpCode(HttpStatus.CREATED)
  @Post()
  async create(
    @Body() createCustomerAddressDto: CreateCustomerAddressDto,
  ): Promise<CustomerAddressPresenter> {
    const output = await this.createCustomerAddressUseCase.execute(
      createCustomerAddressDto,
    );
    return new CustomerAddressPresenter(output);
  }

  @UpdateCustomerAddressDocResponse()
  @Put('/:id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateCustomerAddressDto: UpdateCustomerAddressDto,
  ): Promise<CustomerAddressPresenter> {
    const output = await this.updateCustomerAddressUseCase.execute({
      ...updateCustomerAddressDto,
      id,
    });
    return new CustomerAddressPresenter(output);
  }

  @DeleteCustomerAddressDocResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete('/:id')
  async delete(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.deleteCustomerAddressUseCase.execute({ id });
  }

  @SetDefaultCustomerAddressDocResponse()
  @HttpCode(HttpStatus.OK)
  @Patch('/:id/default')
  async setDefault(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.setDefaultCustomerAddressUseCase.execute({ id });
  }
}

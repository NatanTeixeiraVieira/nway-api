import { CreateStatusUseCase } from '@/core/order/status/application/usecases/create-status/create-status.usecase';
import { DeleteStatusUseCase } from '@/core/order/status/application/usecases/delete-status/delete-status.usecase';
import { FindStatusesPaginatedUseCase } from '@/core/order/status/application/usecases/find-paginated/find-status-paginated.usecase';
import { UpdateStatusUseCase } from '@/core/order/status/application/usecases/update-status/update-status.usecase';
import { CreateStatusDto } from '@/core/order/status/infra/dto/create-status.dto';
import { UpdateStatusDto } from '@/core/order/status/infra/dto/update-status.dto';
import { CreateStatusPresenter } from '@/core/order/status/infra/presenters/create-status.presenter';
import { FindStatusesPaginatedPresenter } from '@/core/order/status/infra/presenters/find-statuses-paginated.presenter';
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

@Controller('status')
export class StatusController {
  constructor(
    private readonly findStatusesPaginatedUseCase: FindStatusesPaginatedUseCase,
    private readonly createStatusUseCase: CreateStatusUseCase,
    private readonly updateStatusUseCase: UpdateStatusUseCase,
    private readonly deleteStatusUseCase: DeleteStatusUseCase,
  ) {}

  @Permission(Permissions.STATUS_FIND_ALL_PAGINATED)
  @Get()
  async findStatusesPaginated(
    @Query() paginationQuery: PaginationQueryDto,
  ): Promise<FindStatusesPaginatedPresenter> {
    const output = await this.findStatusesPaginatedUseCase.execute({
      pagination: paginationQuery,
    });
    return new FindStatusesPaginatedPresenter(output);
  }

  // @StatusCreateDocResponse()
  @Permission(Permissions.STATUS_CREATE)
  @Post()
  async createStatus(
    @Body() createStatusDto: CreateStatusDto,
  ): Promise<CreateStatusPresenter> {
    const output = await this.createStatusUseCase.execute(createStatusDto);
    return new CreateStatusPresenter(output);
  }

  // @StatusUpdateDocResponse()
  @Permission(Permissions.STATUS_UPDATE)
  @Put('/:id')
  async updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateStatusDto: UpdateStatusDto,
  ): Promise<void> {
    await this.updateStatusUseCase.execute({ ...updateStatusDto, id });
  }

  // @StatusDeleteDocResponse()
  @Permission(Permissions.STATUS_DELETE)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete('/:id')
  async deleteStatus(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.deleteStatusUseCase.execute({ id });
  }
}

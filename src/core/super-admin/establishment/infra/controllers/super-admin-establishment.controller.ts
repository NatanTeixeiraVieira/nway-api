import { DeactivateEstablishmentUseCase } from '@/core/super-admin/establishment/application/usecases/deactivate-establishment/deactivate-establishment.usecase';
import { FindEstablishmentDetailUseCase } from '@/core/super-admin/establishment/application/usecases/find-establishment-detail/find-establishment-detail.usecase';
import { ListEstablishmentsUseCase } from '@/core/super-admin/establishment/application/usecases/list-establishments/list-establishments.usecase';
import { RemoveEstablishmentDeactivationUseCase } from '@/core/super-admin/establishment/application/usecases/remove-establishment-deactivation/remove-establishment-deactivation.usecase';
import { RemoveEstablishmentSuspensionUseCase } from '@/core/super-admin/establishment/application/usecases/remove-establishment-suspension/remove-establishment-suspension.usecase';
import { SuspendEstablishmentUseCase } from '@/core/super-admin/establishment/application/usecases/suspend-establishment/suspend-establishment.usecase';
import { DeactivateEstablishmentDto } from '@/core/super-admin/establishment/infra/dtos/deactivate-establishment.dto';
import { ListEstablishmentsQueryDto } from '@/core/super-admin/establishment/infra/dtos/list-establishments-query.dto';
import { RemoveEstablishmentDeactivationDto } from '@/core/super-admin/establishment/infra/dtos/remove-establishment-deactivation.dto';
import { RemoveEstablishmentSuspensionDto } from '@/core/super-admin/establishment/infra/dtos/remove-establishment-suspension.dto';
import { SuspendEstablishmentDto } from '@/core/super-admin/establishment/infra/dtos/suspend-establishment.dto';
import { EstablishmentDetailPresenter } from '@/core/super-admin/establishment/infra/presenters/establishment-detail.presenter';
import { ListEstablishmentsPresenter } from '@/core/super-admin/establishment/infra/presenters/list-establishments.presenter';
import { Public } from '@/shared/infra/auth/decorators/authentication.decorator';
import { SuperAdminGuard } from '@/shared/infra/auth/guards/super-admin.guard';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
import {
  Body,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';

// @Public() on every route here only exempts it from the GLOBAL
// establishment/customer AuthGuard, which has no notion of the super-admin
// cookie and would 401 before this controller ever runs. Real
// authorization for this controller is SuperAdminGuard below.
@UseGuards(SuperAdminGuard)
@Public()
@Controller('super-admin/establishments')
export class SuperAdminEstablishmentController {
  constructor(
    private readonly listEstablishmentsUseCase: ListEstablishmentsUseCase,
    private readonly findEstablishmentDetailUseCase: FindEstablishmentDetailUseCase,
    private readonly suspendEstablishmentUseCase: SuspendEstablishmentUseCase,
    private readonly removeEstablishmentSuspensionUseCase: RemoveEstablishmentSuspensionUseCase,
    private readonly deactivateEstablishmentUseCase: DeactivateEstablishmentUseCase,
    private readonly removeEstablishmentDeactivationUseCase: RemoveEstablishmentDeactivationUseCase,
  ) {}

  @ApiOperation({ summary: 'List establishments (paginated, searchable)' })
  @Get()
  async list(
    @Query() query: ListEstablishmentsQueryDto,
  ): Promise<ListEstablishmentsPresenter> {
    const output = await this.listEstablishmentsUseCase.execute({
      search: query.search,
      pagination: { page: query.page, limit: query.limit },
    });

    return new ListEstablishmentsPresenter(output);
  }

  @ApiOperation({
    summary: 'Establishment detail, including products and orders counts',
  })
  @Get('/:id')
  async findDetail(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<EstablishmentDetailPresenter> {
    const output = await this.findEstablishmentDetailUseCase.execute({
      establishmentId: id,
    });

    return new EstablishmentDetailPresenter(output);
  }

  @ApiOperation({ summary: 'Temporarily suspend an establishment' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('/:id/suspend')
  async suspend(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SuspendEstablishmentDto,
  ): Promise<void> {
    await this.suspendEstablishmentUseCase.execute({
      establishmentId: id,
      durationInDays: dto.durationInDays,
      reason: dto.reason,
    });
  }

  @ApiOperation({ summary: 'Manually remove an establishment suspension' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('/:id/remove-suspension')
  async removeSuspension(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RemoveEstablishmentSuspensionDto,
  ): Promise<void> {
    await this.removeEstablishmentSuspensionUseCase.execute({
      establishmentId: id,
      reason: dto.reason,
    });
  }

  @ApiOperation({ summary: 'Permanently deactivate an establishment' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('/:id/deactivate')
  async deactivate(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: DeactivateEstablishmentDto,
  ): Promise<void> {
    await this.deactivateEstablishmentUseCase.execute({
      establishmentId: id,
      reason: dto.reason,
    });
  }

  @ApiOperation({
    summary:
      'Start the reactivation process for a deactivated establishment (does not reactivate immediately — sends a confirmation link)',
  })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('/:id/remove-deactivation')
  async removeDeactivation(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RemoveEstablishmentDeactivationDto,
  ): Promise<void> {
    await this.removeEstablishmentDeactivationUseCase.execute({
      establishmentId: id,
      reason: dto.reason,
    });
  }
}

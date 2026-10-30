import { RequiresEditLockDoc } from '@/core/establishment/edit-lock/infra/decorators/edit-lock-doc-response.decorator';
import { EditSessionId } from '@/core/establishment/edit-lock/infra/decorators/edit-session-id.decorator';
import { CreateRoleUseCase } from '@/core/establishment/role/application/usecases/create-role/create-role.usecase';
import { DeleteRoleUseCase } from '@/core/establishment/role/application/usecases/delete-role/delete-role.usecase';
import { FindRolesPaginatedUseCase } from '@/core/establishment/role/application/usecases/find-paginated/find-roles-paginated.usecase';
import { UpdateRoleUseCase } from '@/core/establishment/role/application/usecases/update-role/update-role.usecase';
import { RoleCreateDocResponse } from '@/core/establishment/role/infra/decorators/role-create-doc-response.decorator';
import { RoleDeleteDocResponse } from '@/core/establishment/role/infra/decorators/role-delete-doc-response.decorator';
import { RoleUpdateDocResponse } from '@/core/establishment/role/infra/decorators/role-update-doc-response.decorator';
import { CreateRoleDto } from '@/core/establishment/role/infra/dtos/create-role.dto';
import { UpdateRoleDto } from '@/core/establishment/role/infra/dtos/update-role.dto';
import { CreateRolePresenter } from '@/core/establishment/role/infra/presenters/create-role.presenter';
import { FindRolesPaginatedPresenter } from '@/core/establishment/role/infra/presenters/find-roles-paginated.presenter';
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

@Controller('role')
export class RoleController {
  constructor(
    private readonly findRolesPaginatedUseCase: FindRolesPaginatedUseCase,
    private readonly createRoleUseCase: CreateRoleUseCase,
    private readonly updateRoleUseCase: UpdateRoleUseCase,
    private readonly deleteRoleUseCase: DeleteRoleUseCase,
  ) {}

  @Permission(Permissions.ROLE_FIND_ALL_PAGINATED)
  @Get()
  async findRolesPaginated(
    @Query() paginationQuery: PaginationQueryDto,
  ): Promise<FindRolesPaginatedPresenter> {
    const output = await this.findRolesPaginatedUseCase.execute({
      pagination: paginationQuery,
    });
    return new FindRolesPaginatedPresenter(output);
  }

  @RoleCreateDocResponse()
  @Permission(Permissions.ROLE_CREATE)
  @Post()
  async createRole(
    @Body() createRoleDto: CreateRoleDto,
  ): Promise<CreateRolePresenter> {
    const output = await this.createRoleUseCase.execute(createRoleDto);
    return new CreateRolePresenter(output);
  }

  @RoleUpdateDocResponse()
  @RequiresEditLockDoc()
  @Permission(Permissions.ROLE_UPDATE)
  @Put('/:id')
  async updateRole(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateRoleDto: UpdateRoleDto,
    @EditSessionId() editSessionId?: string,
  ): Promise<void> {
    await this.updateRoleUseCase.execute({
      ...updateRoleDto,
      id,
      editSessionId,
    });
  }

  @RoleDeleteDocResponse()
  @Permission(Permissions.ROLE_DELETE)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete('/:id')
  async deleteRole(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.deleteRoleUseCase.execute({ id });
  }
}

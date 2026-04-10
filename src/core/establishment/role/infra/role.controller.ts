import { CreateRoleUseCase } from '@/core/establishment/role/application/usecases/create-role/create-role.usecase';
import { RoleCreateDocResponse } from '@/core/establishment/role/infra/decorators/role-create-doc-response.decorator';
import { CreateRoleDto } from '@/core/establishment/role/infra/dtos/create-role.dto';
import { CreateRolePresenter } from '@/core/establishment/role/infra/presenters/create-role.presenter';
import { Permissions } from '@/shared/domain/auth/permissions/permissions';
import { Permission } from '@/shared/infra/auth/decorators/permission.decorator';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
import { Body, Post } from '@nestjs/common';

@Controller('role')
export class RoleController {
  constructor(private readonly createRoleUseCase: CreateRoleUseCase) {}

  @RoleCreateDocResponse()
  @Permission(Permissions.ROLE_CREATE)
  @Post()
  async createRole(
    @Body() createRoleDto: CreateRoleDto,
  ): Promise<CreateRolePresenter> {
    const output = await this.createRoleUseCase.execute(createRoleDto);
    return new CreateRolePresenter(output);
  }
}

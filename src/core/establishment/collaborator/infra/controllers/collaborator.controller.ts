import { CheckEmailUseCase } from '@/core/establishment/collaborator/application/usecases/check-email/check-email.usecase';
import { CollaboratorLoginUseCase } from '@/core/establishment/collaborator/application/usecases/login/collaborator-login.usecase';
import { CollaboratorCheckEmailDocResponse } from '@/core/establishment/collaborator/infra/decorators/collaborator-check-email-doc-response.decorator';
import { CollaboratorLoginDocResponse } from '@/core/establishment/collaborator/infra/decorators/collaborator-login-doc-response.decorator';
import { CheckEmailDto } from '@/core/establishment/collaborator/infra/dtos/check-email.dto';
import { LoginDto } from '@/core/establishment/collaborator/infra/dtos/login.dto';
import { Public } from '@/shared/infra/auth/decorators/authentication.decorator';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
import { Body, HttpCode, HttpStatus, Post } from '@nestjs/common';

@Controller('collaborator')
export class CollaboratorController {
  constructor(
    private readonly checkEmailUseCase: CheckEmailUseCase,
    private readonly collaboratorLoginUseCase: CollaboratorLoginUseCase,
  ) {}

  @CollaboratorCheckEmailDocResponse()
  @HttpCode(HttpStatus.OK)
  @Public()
  @Post('/check-email')
  async checkEmail(@Body() checkEmailDto: CheckEmailDto): Promise<void> {
    await this.checkEmailUseCase.execute(checkEmailDto);
  }

  @CollaboratorLoginDocResponse()
  @HttpCode(HttpStatus.OK)
  @Public()
  @Post('/login')
  async login(@Body() loginDto: LoginDto): Promise<void> {
    return await this.collaboratorLoginUseCase.execute(loginDto);
  }
}

import { CheckEmailUseCase } from '@/core/establishment/collaborator/application/usecases/check-email/check-email.usecase';
import { CollaboratorCheckEmailDocResponse } from '@/core/establishment/collaborator/infra/decorators/collaborator-check-email-doc-response.decorator';
import { CheckEmailDto } from '@/core/establishment/collaborator/infra/dtos/check-email.dto';
import { Controller } from '@/shared/infra/decorators/http/controller.decorator';
import { Body, HttpCode, HttpStatus, Post } from '@nestjs/common';

@Controller('collaborator')
export class CollaboratorController {
  constructor(private readonly checkEmailUseCase: CheckEmailUseCase) {}

  @CollaboratorCheckEmailDocResponse()
  @HttpCode(HttpStatus.OK)
  @Post('/check-email')
  async checkEmail(@Body() checkEmailDto: CheckEmailDto): Promise<void> {
    await this.checkEmailUseCase.execute(checkEmailDto);
  }
}

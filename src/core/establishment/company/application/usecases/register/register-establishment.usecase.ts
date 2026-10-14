import { RegisterCollaboratorService } from '@/core/establishment/collaborator/application/services/register-collaborator.service';
import { EstablishmentErrorCodeApp } from '@/core/establishment/company/application/errors/code/establishment-error-code-app';
import {
  EstablishmentOutput,
  EstablishmentOutputMapper,
} from '@/core/establishment/company/application/outputs/establishment.output';
import { EstablishmentQuery } from '@/core/establishment/company/application/queries/establishment.query';
import { Establishment } from '@/core/establishment/company/domain/entities/establishment.aggregate';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import { Status } from '@/core/order/status/domain/entities/status.aggregate';
import { StatusRepository } from '@/core/order/status/domain/repositories/status.repository';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { CityQuery } from '@/shared/application/queries/city.query';
import { PlanQuery } from '@/shared/application/queries/plan.query';
import { CnpjService } from '@/shared/application/services/cnpj.service';
import { PostalCodeService } from '@/shared/application/services/postal-code.service';
import { UseCase } from '@/shared/application/usecases/use-case';
import { City } from '@/shared/domain/entities/city.entity';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';

type Input = {
  postalCode: string;
  neighborhood: string;
  street: string;
  streetNumber: string;
  complement?: string | null;

  responsibleName: string;
  responsibleCpf: string;
  responsiblePhoneNumber: string;

  cnpj: string;

  establishmentName: string;
  establishmentPhoneNumber: string;
  slug: string;

  email: string;
  password: string;
};

export class RegisterEstablishmentUseCase implements UseCase<
  Input,
  EstablishmentOutput
> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly establishmentQuery: EstablishmentQuery,
    private readonly planQuery: PlanQuery,
    private readonly cityQuery: CityQuery,
    private readonly establishmentRepository: EstablishmentRepository,
    private readonly postalCodeService: PostalCodeService,
    private readonly establishmentOutputMapper: EstablishmentOutputMapper,
    private readonly cnpjService: CnpjService,
    private readonly registerCollaboratorService: RegisterCollaboratorService,
    private readonly statusRepository: StatusRepository,
  ) {}

  async execute(input: Input): Promise<EstablishmentOutput> {
    await this.validateRepeatedData(input.cnpj, input.slug);

    const establishment = await this.registerEstablishment(input);

    if (establishment.hasErrors()) {
      throw new EntityValidationError(establishment.notification.toJSON());
    }

    await this.uow.do(async () => {
      await this.establishmentRepository.create(establishment);

      const collaboratorId = await this.registerCollaboratorService.register({
        email: input.email,
        establishmentId: establishment.id,
        name: input.responsibleName,
        password: input.password,
      });

      const systemStatus = Status.createSystemStatus({
        establishmentId: establishment.id,
        createdBy: collaboratorId,
        name: 'Pedido Confirmado',
        description: 'Seu pedido foi confirmado',
        color: '#0EA5E9',
        allowCancellation: true,
      });

      if (systemStatus.hasErrors()) {
        throw new EntityValidationError(systemStatus.notification.toJSON());
      }

      await this.statusRepository.create(systemStatus);

      const finalStatus = Status.createFinalStatus({
        establishmentId: establishment.id,
        createdBy: collaboratorId,
        name: 'Entregue',
        description: 'Seu pedido foi entregue',
        color: '#22c55e',
        allowCancellation: false,
      });

      if (finalStatus.hasErrors()) {
        throw new EntityValidationError(finalStatus.notification.toJSON());
      }

      await this.statusRepository.create(finalStatus);
    });

    return this.establishmentOutputMapper.toOutput(establishment);
  }

  private async validateRepeatedData(cnpj: string, slug: string) {
    const [cnpjExists, slugExists] = await Promise.all([
      this.establishmentQuery.cnpjExists(cnpj),
      this.establishmentQuery.slugExists(slug),
    ]);

    if (cnpjExists) {
      throw new ConflictError(EstablishmentErrorCodeApp.CNPJ_ALREADY_EXISTS);
    }

    if (slugExists) {
      throw new ConflictError(EstablishmentErrorCodeApp.SLUG_ALREADY_EXISTS);
    }
  }

  private async registerEstablishment(input: Input): Promise<Establishment> {
    const cnpjInfos = await this.cnpjService.findInfosByCnpj(input.cnpj);

    if (!cnpjInfos) {
      throw new NotFoundError(EstablishmentErrorCodeApp.CNPJ_NOT_FOUND);
    }

    const postalCodeInfos = await this.postalCodeService.findInfosByPostalCode(
      input.postalCode,
    );

    if (!postalCodeInfos) {
      throw new NotFoundError(EstablishmentErrorCodeApp.POSTAL_CODE_NOT_FOUND);
    }

    const plan = await this.planQuery.findFirst();

    const city = await this.findCityByNameAndUf(
      postalCodeInfos.city,
      postalCodeInfos.uf,
    );

    return Establishment.register({
      postalCode: input.postalCode,
      cityId: city.id,
      neighborhood: input.neighborhood,
      street: input.street,
      streetNumber: input.streetNumber,
      complement: input.complement,
      cnpj: input.cnpj,
      longitude: +postalCodeInfos.location.coordinates.longitude,
      latitude: +postalCodeInfos.location.coordinates.latitude,
      legalName: cnpjInfos.legalName,
      establishmentPhoneNumber: input.establishmentPhoneNumber,
      establishmentName: input.establishmentName,
      planId: plan.id,
      responsibleCpf: input.responsibleCpf,
      responsibleName: input.responsibleName,
      responsiblePhoneNumber: input.responsiblePhoneNumber,
      slug: input.slug,
    });
  }

  private async findCityByNameAndUf(
    cityName: string,
    uf: string,
  ): Promise<City> {
    const city = await this.cityQuery.findByNameAndUf(cityName, uf);

    if (!city) {
      throw new NotFoundError(ErrorCodeApp.CITY_NOT_FOUND);
    }

    return city;
  }
}

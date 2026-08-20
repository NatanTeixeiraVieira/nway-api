import { Establishment } from '@/core/establishment/company/domain/entities/establishment.aggregate';
import { OpeningHour } from '@/core/establishment/company/domain/entities/opening-hour.entity';
import { EstablishmentFactory } from '@/core/establishment/company/domain/factories/establishment.factory';
import { Color } from '@/core/establishment/company/domain/vos/color.vo';
import { Payer } from '@/core/establishment/company/domain/vos/payer.vo';
import { Theme } from '@/core/establishment/company/domain/vos/theme.vo';
import {
  Weekday,
  WeekdaysMapper,
} from '@/core/establishment/company/domain/vos/weekday.vo';
import { EstablishmentThemeSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment-theme.schema';
import { EstablishmentSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment.schema';
import { FontSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/font.schema';
import { OpeningHourSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/opening-hour.schema';
import { WeekdaySchema } from '@/core/establishment/company/infra/database/typeorm/schemas/weekday.schema';
import { Email } from '@/shared/domain/vos/email.vo';
import { Id } from '@/shared/domain/vos/id.vo';
import { CitySchema } from '@/shared/infra/database/typeorm/schemas/city.schema';
import { CollaboratorRefSchema } from '@/shared/infra/database/typeorm/schemas/collaborator-ref.schema';
import { PlanSchema } from '@/shared/infra/database/typeorm/schemas/plan.schema';

export class EstablishmentTypeOrmRepositoryMapper {
  static toEntity(schema: EstablishmentSchema): Establishment {
    const postalCode = EstablishmentFactory.createPostalCode(schema.postalCode);

    const address = EstablishmentFactory.createAddress({
      cityId: Id.ensure(schema.city.id),
      neighborhood: schema.neighborhood,
      postalCode,
      street: schema.street,
      streetNumber: schema.streetNumber,
    });

    const cnpj = EstablishmentFactory.createCnpj(schema.cnpj);

    const coordinates = EstablishmentFactory.createCoordinates({
      latitude: schema.latitude,
      longitude: schema.longitude,
    });

    const phoneNumber = EstablishmentFactory.createPhoneNumber(
      schema.establishmentPhoneNumber,
    );

    const responsible = EstablishmentFactory.createResponsible({
      cpf: schema.responsibleCpf,
      name: schema.responsibleName,
      phoneNumber: schema.responsiblePhoneNumber,
    });

    const slug = EstablishmentFactory.createSlug(schema.slug);

    const payer =
      EstablishmentTypeOrmRepositoryMapper.createPayerFromSchema(schema);

    const theme = EstablishmentTypeOrmRepositoryMapper.createThemeFromSchema(
      schema.theme,
    );

    const establishment = EstablishmentFactory.createFromProps({
      id: schema.id,
      active: schema.active ?? false,
      address,
      complement: schema.complement,
      subscriptionId: schema.subscriptionId,
      cnpj,
      coordinates,
      openingHours: schema.openingHours.map(
        (openingHour) =>
          new OpeningHour({
            ...openingHour,
            audit: {
              createdAt: openingHour.createdAt,
              updatedAt: openingHour.updatedAt,
              deletedAt: openingHour.deletedAt,
              createdBy: Id.ensure(openingHour.createdBy.id),
              updatedBy: Id.ensure(openingHour.updatedBy.id),
              deletedBy: openingHour.deletedBy
                ? Id.ensure(openingHour.deletedBy.id)
                : null,
            },
            endDate: openingHour.endTime,
            startDate: openingHour.startTime,
            weekday: new Weekday(WeekdaysMapper[openingHour.weekday.id]),
          }),
      ),
      legalName: schema.legalName,
      description: schema.description,
      phoneNumber,
      name: schema.name,
      nextDueDate: schema.nextDueDate,
      payer,
      planId: Id.ensure(schema.plan.id),
      responsible,
      showRelatedProducts: schema.showRelatedProducts ?? false,
      slug,
      theme,
      logoImagePath: schema.logoImagePath,
      faviconImagePath: schema.faviconImagePath,
      suspendedAt: schema.suspendedAt,
      suspensionExpiresAt: schema.suspensionExpiresAt,
      deactivatedAt: schema.deactivatedAt,
      reactivationRequestedAt: schema.reactivationRequestedAt,
      reactivationToken: schema.reactivationToken,
      reactivationTokenCreatedAt: schema.reactivationTokenCreatedAt,
      stripeCustomerId: schema.stripeCustomerId,
      audit: {
        createdAt: schema.createdAt!,
        updatedAt: schema.updatedAt!,
      },
    });

    return establishment;
  }

  static toSchema(
    aggregate: Establishment,
    fontId: string,
    themeId?: string,
  ): EstablishmentSchema {
    const themeSchema = EstablishmentTypeOrmRepositoryMapper.createThemeSchema(
      aggregate.theme,
      fontId,
      themeId,
    );

    const schema = new EstablishmentSchema({
      id: aggregate.id.value,
      name: aggregate.name,
      responsibleName: aggregate.responsible.name,
      responsibleCpf: aggregate.responsible.cpf.value,
      responsiblePhoneNumber: aggregate.responsible.phoneNumber.value,
      postalCode: aggregate.address.postalCode.value,
      neighborhood: aggregate.address.neighborhood,
      street: aggregate.address.street,
      subscriptionId: aggregate.subscriptionId,
      streetNumber: aggregate.address.streetNumber,
      city: CitySchema.from({ id: aggregate.address.cityId.value }),
      complement: aggregate.complement,
      longitude: aggregate.coordinates.longitude,
      latitude: aggregate.coordinates.latitude,
      cnpj: aggregate.cnpj.value,
      legalName: aggregate.legalName,
      establishmentPhoneNumber: aggregate.phoneNumber.value,
      slug: aggregate.slug.value,
      description: aggregate.description,
      showRelatedProducts: aggregate.showRelatedProducts,
      active: aggregate.active,
      nextDueDate: aggregate.nextDueDate,
      createdAt: aggregate.audit!.createdAt,
      updatedAt: aggregate.audit!.updatedAt,
      payerName: aggregate.payer?.name ?? null,
      payerEmail: aggregate.payer?.email.value ?? null,
      theme: themeSchema,
      logoImagePath: aggregate.logoImagePath,
      faviconImagePath: aggregate.faviconImagePath,
      suspendedAt: aggregate.suspendedAt,
      suspensionExpiresAt: aggregate.suspensionExpiresAt,
      deactivatedAt: aggregate.deactivatedAt,
      reactivationRequestedAt: aggregate.reactivationRequestedAt,
      reactivationToken: aggregate.reactivationToken,
      reactivationTokenCreatedAt: aggregate.reactivationTokenCreatedAt,
      stripeCustomerId: aggregate.stripeCustomerId,
      plan: PlanSchema.from({ id: aggregate.planId.value }),
      openingHours: aggregate.openingHours.map(
        (openingHour) =>
          new OpeningHourSchema({
            ...openingHour,
            id: openingHour.id?.value,
            establishment: EstablishmentSchema.from({ id: aggregate.id.value }),
            startTime: openingHour.startDate,
            endTime: openingHour.endDate,
            weekday: WeekdaySchema.from({ id: openingHour.weekday.id.value }),
            createdAt: openingHour.audit!.createdAt,
            updatedAt: openingHour.audit!.updatedAt,
            deletedAt: openingHour.audit!.deletedAt,
            createdBy: CollaboratorRefSchema.from({
              id: openingHour.audit!.createdBy.value,
            }),
            updatedBy: CollaboratorRefSchema.from({
              id: openingHour.audit!.updatedBy.value,
            }),
            deletedBy: openingHour.audit!.deletedBy?.value
              ? CollaboratorRefSchema.from({
                  id: openingHour.audit!.deletedBy.value,
                })
              : null,
          }),
      ),
    });

    return schema;
  }

  private static createThemeFromSchema(
    themeSchema: EstablishmentThemeSchema,
  ): Theme {
    if (!themeSchema) return EstablishmentFactory.createTheme();

    return EstablishmentFactory.createTheme({
      primaryColor: Color.ensure(themeSchema.primaryColor),
      secondaryColor: Color.ensure(themeSchema.secondaryColor),
      accentColor: Color.ensure(themeSchema.accentColor),
      backgroundColor: Color.ensure(themeSchema.backgroundColor),
      surfaceColor: Color.ensure(themeSchema.surfaceColor),
      textPrimaryColor: Color.ensure(themeSchema.textPrimaryColor),
      textSecondaryColor: Color.ensure(themeSchema.textSecondaryColor),
      font: {
        size: themeSchema.baseFontSize,
        name: themeSchema.font.name,
      },
    });
  }

  private static createThemeSchema(
    theme: Theme,
    fontId: string,
    themeId?: string,
  ): EstablishmentThemeSchema {
    return EstablishmentThemeSchema.from({
      id: themeId,
      primaryColor: theme.primaryColor.value,
      secondaryColor: theme.secondaryColor.value,
      accentColor: theme.accentColor.value,
      backgroundColor: theme.backgroundColor.value,
      surfaceColor: theme.surfaceColor.value,
      textPrimaryColor: theme.textPrimaryColor.value,
      textSecondaryColor: theme.textSecondaryColor.value,
      baseFontSize: theme.font.size,
      font: new FontSchema({
        id: fontId,
        name: theme.font.name,
      }),
    });
  }

  private static createPayerFromSchema(
    schema: EstablishmentSchema,
  ): Payer | null {
    if (!schema.payerName || !schema.payerEmail) {
      return null;
    }

    return Payer.ensure({
      name: schema.payerName,
      email: Email.ensure(schema.payerEmail),
    });
  }
}

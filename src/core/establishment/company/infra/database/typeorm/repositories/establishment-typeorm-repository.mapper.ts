import { Establishment } from '@/core/establishment/company/domain/entities/establishment.aggregate';
import { EstablishmentFactory } from '@/core/establishment/company/domain/factories/establishment.factory';
import { Color } from '@/core/establishment/company/domain/vos/color.vo';
import { Payer } from '@/core/establishment/company/domain/vos/payer.vo';
import { Theme } from '@/core/establishment/company/domain/vos/theme.vo';
import { EstablishmentThemeSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment-theme.schema';
import { EstablishmentSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment.schema';
import { FontSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/font.schema';
import { Cnpj } from '@/shared/domain/vos/cnpj.vo';
import { Cpf } from '@/shared/domain/vos/cpf.vo';
import { Email } from '@/shared/domain/vos/email.vo';
import { Id } from '@/shared/domain/vos/id.vo';
import { CitySchema } from '@/shared/infra/database/typeorm/schemas/city.schema';
import { PlanSchema } from '@/shared/infra/database/typeorm/schemas/plan.schema';

export class EstablishmentTypeOrmRepositoryMapper {
  static toEntity(schema: EstablishmentSchema): Establishment {
    const postalCode = EstablishmentFactory.createPostalCode(schema.postalCode);

    const address = EstablishmentFactory.createAddress({
      cityId: new Id(schema.city.id),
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
      cnpj,
      coordinates,
      corporateReason: schema.corporateReason,
      description: schema.description,
      phoneNumber,
      name: schema.name,
      nextDueDate: schema.nextDueDate,
      payer,
      planId: new Id(schema.plan.id),
      responsible,
      showRelatedProducts: schema.showRelatedProducts ?? false,
      slug,
      theme,
      logoImagePath: schema.logoImagePath,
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
  ): EstablishmentSchema {
    const themeSchema = EstablishmentTypeOrmRepositoryMapper.createThemeSchema(
      aggregate.theme,
      fontId,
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
      streetNumber: aggregate.address.streetNumber,
      city: CitySchema.from({ id: aggregate.address.cityId.value }),
      complement: aggregate.complement,
      longitude: aggregate.coordinates.longitude,
      latitude: aggregate.coordinates.latitude,
      cnpj: aggregate.cnpj.value,
      corporateReason: aggregate.corporateReason,
      establishmentPhoneNumber: aggregate.phoneNumber.value,
      slug: aggregate.slug.value,
      description: aggregate.description,
      showRelatedProducts: aggregate.showRelatedProducts,
      active: aggregate.active,
      nextDueDate: aggregate.nextDueDate,
      createdAt: aggregate.audit!.createdAt,
      updatedAt: aggregate.audit!.updatedAt,
      payerName: aggregate.payer?.name ?? null,
      payerDocument: aggregate.payer?.document.value ?? null,
      payerDocumentType:
        aggregate.payer?.document instanceof Cpf ? 'CPF' : 'CNPJ',
      payerEmail: aggregate.payer?.email.value ?? null,
      theme: themeSchema,
      logoImagePath: aggregate.logoImagePath,
      plan: PlanSchema.from({ id: aggregate.planId.value }),
    });

    return schema;
  }

  private static createThemeFromSchema(
    themeSchema: EstablishmentThemeSchema,
  ): Theme {
    if (!themeSchema) return EstablishmentFactory.createTheme();

    return EstablishmentFactory.createTheme({
      primaryColor: new Color(themeSchema.primaryColor),
      secondaryColor: new Color(themeSchema.secondaryColor),
      accentColor: new Color(themeSchema.accentColor),
      backgroundColor: new Color(themeSchema.backgroundColor),
      surfaceColor: new Color(themeSchema.surfaceColor),
      textPrimaryColor: new Color(themeSchema.textPrimaryColor),
      textSecondaryColor: new Color(themeSchema.textSecondaryColor),
      font: {
        size: themeSchema.baseFontSize,
        name: themeSchema.font.name,
      },
    });
  }

  private static createThemeSchema(
    theme: Theme,
    fontId: string,
  ): EstablishmentThemeSchema {
    return EstablishmentThemeSchema.from({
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
    if (
      !schema.payerName ||
      !schema.payerDocument ||
      !schema.payerDocumentType ||
      !schema.payerEmail
    ) {
      return null;
    }

    const document = this.createPayerDocument(
      schema.payerDocument,
      schema.payerDocumentType,
    );

    return new Payer({
      name: schema.payerName,
      document,
      email: new Email(schema.payerEmail),
    });
  }

  private static createPayerDocument(value: string, type: string): Cpf | Cnpj {
    return type === 'CPF' ? new Cpf(value) : new Cnpj(value);
  }
}

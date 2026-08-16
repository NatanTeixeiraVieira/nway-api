import { OpeningHour } from '@/core/establishment/company/domain/entities/opening-hour.entity';
import { EstablishmentErrorCode } from '@/core/establishment/company/domain/errors/code/establishment-error-code';
import {
  EstablishmentFactory,
  EstablishmentRegisterCommand,
} from '@/core/establishment/company/domain/factories/establishment.factory';
import { EstablishmentValidatorFactory } from '@/core/establishment/company/domain/validators/establishment.validator';
import { Color } from '@/core/establishment/company/domain/vos/color.vo';
import { Payer } from '@/core/establishment/company/domain/vos/payer.vo';
import { Responsible } from '@/core/establishment/company/domain/vos/responsible.vo';
import { Slug } from '@/core/establishment/company/domain/vos/slug.vo';
import { Theme } from '@/core/establishment/company/domain/vos/theme.vo';
import {
  Weekday,
  WeekdaysMapper,
} from '@/core/establishment/company/domain/vos/weekday.vo';
import { AggregateRoot } from '@/shared/domain/entities/aggregate-root';
import { NotifiableKeys } from '@/shared/domain/validators/notification';
import { Address } from '@/shared/domain/vos/address.vo';
import { Cnpj } from '@/shared/domain/vos/cnpj.vo';
import { Coordinates } from '@/shared/domain/vos/coordinates.vo';
import { Email } from '@/shared/domain/vos/email.vo';
import { Id } from '@/shared/domain/vos/id.vo';
import { PhoneNumber } from '@/shared/domain/vos/phone-number.vo';

export type EstablishmentAudit = {
  createdAt: Date;
  updatedAt: Date;
};

export type EstablishmentProps = {
  name: string;
  responsible: Responsible;
  address: Address;
  complement: string | null;
  coordinates: Coordinates;
  cnpj: Cnpj;
  legalName: string;
  phoneNumber: PhoneNumber;
  slug: Slug;
  payer: Payer | null;
  nextDueDate: Date | null;
  description: string | null;
  showRelatedProducts: boolean;
  active: boolean;
  planId: Id;
  theme: Theme;
  logoImagePath: string | null;
  faviconImagePath: string | null;
  subscriptionId: string | null;
  openingHours: OpeningHour[];
  suspendedAt: Date | null;
  suspensionExpiresAt: Date | null;
};

type ActivateCommand = {
  payerName: string;
  payerEmail: string;
  nextDueDate: Date;
  subscriptionId: string;
};

type ConfigurePersonalizationCommand = {
  name: string;
  logoImagePath: string | null;
  faviconImagePath: string | null;
  description: string | null;
  showRelatedProducts: boolean;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  surfaceColor: string;
  textPrimaryColor: string;
  textSecondaryColor: string;
  font: {
    name: string;
    size: number;
  };
};

type UpdateSettings = {
  updatedBy: Id;
  name: string;
  description: string | null;
  slug: string;
};

type AddOpeningHourCommand = {
  addedBy: Id;
  startDate: string;
  endDate: string;
  weekdayId: string;
};

export type UpdateOpeningHourCommand = {
  openingHourId: Id;
  updatedBy: Id;
  startDate: string;
  endDate: string;
  weekdayId: string;
};

export type RemoveOpeningHourCommand = {
  openingHourId: Id;
  removedBy: Id;
};

export interface Establishment extends EstablishmentProps {}

export class Establishment extends AggregateRoot<
  EstablishmentProps,
  EstablishmentAudit
> {
  // constructor(props: EstablishmentProps) {
  //   super(props);
  //   this.registerHandler(
  //     EstablishmentRegisteredEvent.name,
  //     this.onEstablishmentRegistered.bind(this),
  //   );
  // }

  static register(props: EstablishmentRegisterCommand): Establishment {
    return EstablishmentFactory.registerFromCommand(props);
  }

  activate(command: ActivateCommand): void {
    this.props.active = true;
    this.props.payer = new Payer({
      name: command.payerName,
      email: new Email(command.payerEmail),
    });
    this.props.nextDueDate = command.nextDueDate;
    this.props.subscriptionId = command.subscriptionId;
    this.validate();
  }

  deactivate(): void {
    this.props.active = false;
    this.props.payer = null;
    this.props.nextDueDate = null;
    this.props.subscriptionId = null;
    this.validate();
  }

  isEnabled(): boolean {
    return !!this.active && !this.isCurrentlySuspended();
  }

  suspend(props: { expiresAt: Date }): void {
    if (this.isCurrentlySuspended()) {
      this.notification.addError(EstablishmentErrorCode.ALREADY_SUSPENDED);
      return;
    }

    if (!this.active) {
      this.notification.addError(EstablishmentErrorCode.ESTABLISHMENT_INACTIVE);
      return;
    }

    this.props.suspendedAt = new Date();
    this.props.suspensionExpiresAt = props.expiresAt;
    this.validate();
  }

  removeSuspension(): void {
    if (!this.isCurrentlySuspended()) {
      this.notification.addError(EstablishmentErrorCode.NOT_SUSPENDED);
      return;
    }

    this.props.suspendedAt = null;
    this.props.suspensionExpiresAt = null;
    this.validate();
  }

  isCurrentlySuspended(): boolean {
    if (!this.props.suspendedAt) return false;

    if (
      this.props.suspensionExpiresAt &&
      this.props.suspensionExpiresAt <= new Date()
    ) {
      return false;
    }

    return true;
  }

  configurePersonalization(command: ConfigurePersonalizationCommand): void {
    this.props.name = command.name;
    this.props.description = command.description;
    this.props.logoImagePath = command.logoImagePath;
    this.props.faviconImagePath = command.faviconImagePath;
    this.props.showRelatedProducts = command.showRelatedProducts;
    this.props.theme = EstablishmentFactory.createTheme({
      primaryColor: new Color(command.primaryColor),
      secondaryColor: new Color(command.secondaryColor),
      accentColor: new Color(command.accentColor),
      backgroundColor: new Color(command.backgroundColor),
      surfaceColor: new Color(command.surfaceColor),
      textPrimaryColor: new Color(command.textPrimaryColor),
      textSecondaryColor: new Color(command.textSecondaryColor),
      font: command.font,
    });
    this.validate();
  }

  updateSettings(props: UpdateSettings) {
    this.props.name = props.name;
    this.props.description = props.description;
    this.props.slug = new Slug(props.slug);
  }

  addOpeningHour(props: AddOpeningHourCommand): OpeningHour {
    const openingHours = new OpeningHour({
      endDate: props.endDate,
      startDate: props.startDate,
      weekday: new Weekday(WeekdaysMapper[props.weekdayId]),
      audit: {
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: props.addedBy,
        updatedBy: props.addedBy,
        deletedAt: null,
        deletedBy: null,
      },
    });
    this.openingHours.push(openingHours);
    this.validate();
    return openingHours;
  }

  updateOpeningHour(props: UpdateOpeningHourCommand): void {
    const openingHour = this.props.openingHours.find((openingHour) =>
      openingHour.id.equals(props.openingHourId),
    );

    if (!openingHour) {
      this.notification.addError(EstablishmentErrorCode.OPENING_HOUR_NOT_FOUND);
      return;
    }

    openingHour.update(props);
    this.validate();
  }

  removeOpeningHour(props: RemoveOpeningHourCommand): void {
    const openingHour = this.props.openingHours.find((openingHour) =>
      openingHour.id.equals(props.openingHourId),
    );

    if (!openingHour) {
      this.notification.addError(EstablishmentErrorCode.OPENING_HOUR_NOT_FOUND);
      return;
    }

    openingHour.delete(props);
    this.validate();
  }

  // private onEstablishmentRegistered() {}

  protected validate(fields?: string[]) {
    const validator = EstablishmentValidatorFactory.create();
    validator.validate(this.notification, this, fields);

    this.copyErrors('address');
    this.copyErrors('cnpj');
    this.copyErrors('coordinates');
    this.copyErrors('payer');
    this.copyErrors('phoneNumber');
    this.copyErrors('planId');
    this.copyErrors('responsible');
    this.copyErrors('slug');
    this.copyErrors('theme');
  }

  private copyErrors(key: NotifiableKeys<EstablishmentProps>) {
    if (this[key]) {
      this.notification.copyErrors(this[key].notification);
    }
  }
}

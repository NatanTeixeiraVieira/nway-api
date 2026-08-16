import { AggregateRoot } from '@/shared/domain/entities/aggregate-root';
import { Id } from '@/shared/domain/vos/id.vo';

export type EstablishmentSuspensionAudit = {
  createdAt: Date;
};

export type EstablishmentSuspensionEventType = 'suspension' | 'deactivation';

// This aggregate/table is shared between RF030 (suspension) and RF031
// (deactivation) history entries — same shape of data (who applied, when,
// reason, when/who reverted), differentiated by eventType. `expiresAt` is
// only meaningful for suspension rows; deactivation has no time limit.
export type EstablishmentSuspensionProps = {
  establishmentId: Id;
  eventType: EstablishmentSuspensionEventType;
  suspendedAt: Date;
  expiresAt: Date | null;
  suspensionReason: string;
  reactivatedAt: Date | null;
  reactivationReason: string | null;
  autoExpired: boolean;
};

type CreateCommand = {
  establishmentId: Id;
  expiresAt: Date;
  suspensionReason: string;
};

type CreateDeactivationCommand = {
  establishmentId: Id;
  reason: string;
};

export interface EstablishmentSuspension extends EstablishmentSuspensionProps {}

export class EstablishmentSuspension extends AggregateRoot<
  EstablishmentSuspensionProps,
  EstablishmentSuspensionAudit
> {
  static create(props: CreateCommand): EstablishmentSuspension {
    return new EstablishmentSuspension({
      establishmentId: props.establishmentId,
      eventType: 'suspension',
      suspendedAt: new Date(),
      expiresAt: props.expiresAt,
      suspensionReason: props.suspensionReason,
      reactivatedAt: null,
      reactivationReason: null,
      autoExpired: false,
      audit: {
        createdAt: new Date(),
      },
    });
  }

  static createDeactivation(
    props: CreateDeactivationCommand,
  ): EstablishmentSuspension {
    return new EstablishmentSuspension({
      establishmentId: props.establishmentId,
      eventType: 'deactivation',
      suspendedAt: new Date(),
      expiresAt: null,
      suspensionReason: props.reason,
      reactivatedAt: null,
      reactivationReason: null,
      autoExpired: false,
      audit: {
        createdAt: new Date(),
      },
    });
  }

  reactivateManually(reactivationReason: string): void {
    this.props.reactivatedAt = new Date();
    this.props.reactivationReason = reactivationReason;
    this.props.autoExpired = false;
    this.validate();
  }

  reactivateAutomatically(): void {
    this.props.reactivatedAt = new Date();
    this.props.reactivationReason = null;
    this.props.autoExpired = true;
    this.validate();
  }

  protected validate(): void {
    // No cross-field invariants beyond required-field validation, which is
    // already enforced at the DTO layer (reason/duration) before this
    // aggregate is constructed.
  }
}

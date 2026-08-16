import { AggregateRoot } from '@/shared/domain/entities/aggregate-root';
import { Id } from '@/shared/domain/vos/id.vo';

export type EstablishmentSuspensionAudit = {
  createdAt: Date;
};

export type EstablishmentSuspensionProps = {
  establishmentId: Id;
  suspendedAt: Date;
  expiresAt: Date;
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

export interface EstablishmentSuspension extends EstablishmentSuspensionProps {}

export class EstablishmentSuspension extends AggregateRoot<
  EstablishmentSuspensionProps,
  EstablishmentSuspensionAudit
> {
  static create(props: CreateCommand): EstablishmentSuspension {
    return new EstablishmentSuspension({
      establishmentId: props.establishmentId,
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

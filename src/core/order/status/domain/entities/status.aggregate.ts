import { Color } from '@/core/establishment/company/domain/vos/color.vo';
import { StatusErrorCode } from '@/core/order/status/domain/errors/code/status-error-code';
import { StatusValidatorFactory } from '@/core/order/status/domain/validators/status.validator';
import { AggregateRoot } from '@/shared/domain/entities/aggregate-root';
import { NotifiableKeys } from '@/shared/domain/validators/notification';
import { Id } from '@/shared/domain/vos/id.vo';

export type StatusAudit = {
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
  createdBy: Id;
  updatedBy: Id;
  deletedBy: Id | null;
};

export type StatusProps = {
  establishmentId: Id;
  name: string;
  description: string;
  color: Color;
  allowCancellation: boolean;
  isSystem: boolean;
};

type StatusCreateCommand = {
  establishmentId: Id;
  name: string;
  description: string;
  color: string;
  allowCancellation: boolean;
  createdBy: Id;
};

type StatusUpdateCommand = {
  name: string;
  description: string;
  color: string;
  allowCancellation: boolean;
  updatedBy: Id;
};

type StatusDeleteCommand = {
  deletedBy: Id;
};

export interface Status extends StatusProps {}

export class Status extends AggregateRoot<StatusProps, StatusAudit> {
  private static build(
    props: StatusCreateCommand & { isSystem: boolean },
  ): Status {
    return new Status({
      establishmentId: props.establishmentId,
      name: props.name,
      description: props.description,
      color: new Color(props.color),
      allowCancellation: props.allowCancellation,
      isSystem: props.isSystem,
      audit: {
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        createdBy: props.createdBy,
        updatedBy: props.createdBy,
        deletedBy: null,
      },
    });
  }

  static create(props: StatusCreateCommand): Status {
    return this.build({ ...props, isSystem: false });
  }

  static createSystemStatus(props: StatusCreateCommand): Status {
    return this.build({ ...props, isSystem: true });
  }

  update(props: StatusUpdateCommand): void {
    if (this.props.isSystem && props.name !== this.props.name) {
      this.notification.addError(
        StatusErrorCode.SYSTEM_STATUS_NAME_CANNOT_BE_CHANGED,
        'name',
      );
    } else {
      this.props.name = props.name;
    }
    this.props.description = props.description;
    this.props.color = new Color(props.color);
    this.props.allowCancellation = props.allowCancellation;
    this.props.audit!.updatedAt = new Date();
    this.props.audit!.updatedBy = props.updatedBy;
    this.validate();
  }

  delete(props: StatusDeleteCommand): void {
    this.props.audit!.deletedAt = new Date();
    this.props.audit!.deletedBy = props.deletedBy;
    this.validate();
  }

  protected validate(fields?: string[]): void {
    const validator = StatusValidatorFactory.create();
    validator.validate(this.notification, this, fields);

    this.copyErrors('establishmentId');
    this.copyErrors('color');
  }

  private copyErrors(key: NotifiableKeys<StatusProps>) {
    if (this[key]) {
      this.notification.copyErrors(this[key].notification);
    }
  }
}

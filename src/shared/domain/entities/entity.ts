import { Getter } from '@/shared/domain/decorators/getter.decorator';
import {
  Notifiable,
  Notification,
} from '@/shared/domain/validators/notification';
import { Id } from '@/shared/domain/vos/id.vo';

export type Audit = {
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
  createdBy?: Id | null;
  updatedBy?: Id | null;
  deletedBy?: Id | null;
} | null;

export type EntityProps<A> = {
  id: Id;
  audit?: A;
};

type ConstructorEntityProps<A> = {
  id?: string;
  audit?: A;
};

export type ConstructorProps<Props, A> = Props & ConstructorEntityProps<A>;

export type BaseProps = Record<string, unknown>;

@Getter()
export abstract class Entity<
  Props extends BaseProps,
  A extends Audit,
> implements Notifiable {
  private readonly _notification: Notification = new Notification();
  protected readonly props: Props & EntityProps<A>;

  constructor(props: ConstructorProps<Props, A>) {
    this.props = {
      ...props,
      id: new Id(props.id),
    };

    const audit = this.normalizeAudit(props.audit);

    if (audit) {
      this.props.audit = audit;
    }
  }

  get id() {
    return this.props.id;
  }

  get audit() {
    return this.props.audit;
  }

  toJSON(): Props & EntityProps<A> {
    return {
      ...this.props,
    };
  }

  private normalizeAudit(audit?: A): A | undefined {
    if (audit === undefined || audit === null) return undefined;

    return Object.fromEntries(
      Object.entries(audit).filter(([, value]) => value !== undefined),
    ) as A;
  }

  get notification() {
    return this._notification;
  }
}

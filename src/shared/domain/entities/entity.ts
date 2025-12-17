import { Getter } from '@/shared/domain/decorators/getter.decorator';
import { Id } from '@/shared/domain/vos/id.vo';

type Audit = {
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
  createdBy?: Id;
  updatedBy?: Id;
  deletedBy?: Id | null;
};

type EntityProps = {
  id: Id;
  audit?: Audit;
};

type ConstructorEntityProps = {
  id?: string;
  audit?: Audit;
};

type BaseProps = Record<string, unknown>;

@Getter()
export abstract class Entity<Props extends BaseProps> {
  private readonly props: Props & EntityProps;

  constructor(props: Props & ConstructorEntityProps) {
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
    return this.props.id.value;
  }

  get audit() {
    return this.props.audit;
  }

  toJSON(): Props & EntityProps {
    return {
      ...this.props,
    };
  }

  private normalizeAudit(audit?: Audit): Audit | undefined {
    if (!audit) return undefined;

    return Object.fromEntries(
      Object.entries(audit).filter(([, value]) => value !== undefined),
    ) as Audit;
  }
}

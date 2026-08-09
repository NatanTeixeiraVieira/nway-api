import { PageValidatorFactory } from '@/core/personalization/page/domain/validators/page.validator';
import { AggregateRoot } from '@/shared/domain/entities/aggregate-root';
import { NotifiableKeys } from '@/shared/domain/validators/notification';
import { Id } from '@/shared/domain/vos/id.vo';

export type PageAudit = {
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
  createdBy: Id;
  updatedBy: Id;
  deletedBy: Id | null;
};

export type PageProps = {
  establishmentId: Id;
  title: string;
  menuLabel: string;
  menuPosition: number | null;
  templateCode: string | null;
  isActive: boolean;
  contentId: Id;
};

type PageCreateCommand = {
  establishmentId: Id;
  title: string;
  menuLabel: string;
  lastPosition: number | null;
  // templateCode: string | null;
  contentId: Id;
  createdBy: Id;
};

type PageUpdateCommand = {
  title: string;
  menuLabel: string;
  updatedBy: Id;
};

type PageDeleteCommand = {
  deletedBy: Id;
};

type PageActivationCommand = {
  isActive: boolean;
  updatedBy: Id;
};

export interface Page extends PageProps {}

export class Page extends AggregateRoot<PageProps, PageAudit> {
  static create(props: PageCreateCommand): Page {
    return new Page({
      establishmentId: props.establishmentId,
      title: props.title,
      menuLabel: props.menuLabel,
      menuPosition: (props.lastPosition ?? 0) + 1,
      templateCode: null,
      // templateCode: props.templateCode,
      contentId: props.contentId,
      isActive: false,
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

  update(props: PageUpdateCommand): void {
    this.props.title = props.title;
    this.props.menuLabel = props.menuLabel;
    this.props.audit!.updatedBy = props.updatedBy;
    this.props.audit!.updatedAt = new Date();
    this.validate();
  }

  delete(props: PageDeleteCommand): void {
    this.props.audit!.deletedAt = new Date();
    this.props.audit!.deletedBy = props.deletedBy;
    this.props.menuPosition = null;
    this.validate();
  }

  setActive(props: PageActivationCommand): void {
    this.props.isActive = props.isActive;
    this.props.audit!.updatedBy = props.updatedBy;
    this.props.audit!.updatedAt = new Date();
    this.validate();
  }

  protected validate(fields?: string[]): void {
    const validator = PageValidatorFactory.create();
    validator.validate(this.notification, this, fields);

    this.copyErrors('contentId');
    this.copyErrors('establishmentId');
  }

  private copyErrors(key: NotifiableKeys<PageProps>) {
    if (this[key]) {
      this.notification.copyErrors(this[key].notification);
    }
  }
}

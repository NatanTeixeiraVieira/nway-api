import { Notification } from './notification';

export type FieldsErrors =
  | {
      [field: string]: string[];
    }
  | string;

export interface ValidatorFields {
  validate(
    notification: Notification,
    data: object,
    fields?: string[],
  ): boolean;
}

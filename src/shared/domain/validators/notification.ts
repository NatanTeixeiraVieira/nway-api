export interface Notifiable {
  notification: Notification;
}

export type NotifiableKeys<T> = {
  [K in keyof T]: T[K] extends Notifiable | null ? K : never;
}[keyof T];

export class Notification {
  private readonly _errors = new Map<string, string[] | string>();

  addError(error: string, field?: string) {
    if (field) {
      const errors = (this._errors.get(field) ?? []) as string[];
      errors.indexOf(error) === -1 && errors.push(error);
      this._errors.set(field, errors);
    } else {
      this._errors.set(error, error);
    }
  }

  setError(error: string | string[], field?: string) {
    if (field) {
      this._errors.set(field, Array.isArray(error) ? error : [error]);
    } else {
      if (Array.isArray(error)) {
        error.forEach((value) => {
          this._errors.set(value, value);
        });
        return;
      }
      this._errors.set(error, error);
    }
  }

  hasErrors(): boolean {
    return this._errors.size > 0;
  }

  copyErrors(notification: Notification) {
    notification._errors.forEach((value, field) => {
      if (Array.isArray(value)) {
        value.forEach((error) => {
          this.addError(error, field);
        });
      } else if (typeof value === 'string') {
        if (field === value) {
          this.addError(value);
        } else {
          this.addError(value, field);
        }
      }
    });
  }

  replaceErrors(notification: Notification) {
    notification._errors.forEach((value, field) => {
      this.setError(value, field);
    });
  }

  toJSON() {
    const errors: Array<string | { [key: string]: string[] }> = [];
    this._errors.forEach((value, key) => {
      if (typeof value === 'string') {
        errors.push(value);
      } else {
        errors.push({ [key]: value });
      }
    });
    return errors;
  }

  get errors() {
    return this._errors;
  }
}

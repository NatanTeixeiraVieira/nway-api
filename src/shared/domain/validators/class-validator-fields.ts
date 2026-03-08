import { ValidatorFields } from '@/shared/domain/validators/validator-fields';
import { validateSync } from 'class-validator';
import { Notification } from './notification';

export * from 'class-validator';

export abstract class ClassValidatorFields implements ValidatorFields {
  validate(notification: Notification, data: any, fields?: string[]): boolean {
    const errors = validateSync(data, {
      groups: fields,
    });
    if (errors.length) {
      for (const error of errors) {
        const field = error.property;
        Object.values(error.constraints!).forEach((message) => {
          notification.addError(message, field);
        });
      }
    }
    return !errors.length && !notification.hasErrors();
  }
}

export function validateCpf(cpf: string): boolean {
  if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;

  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += Number.parseInt(cpf[i]) * (10 - i);
  }
  let firstCheckDigit = 11 - (sum % 11);
  if (firstCheckDigit >= 10) firstCheckDigit = 0;

  if (Number.parseInt(cpf[9]) !== firstCheckDigit) return false;

  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += Number.parseInt(cpf[i]) * (11 - i);
  }
  let secondCheckDigit = 11 - (sum % 11);
  if (secondCheckDigit >= 10) secondCheckDigit = 0;

  if (Number.parseInt(cpf[10]) !== secondCheckDigit) return false;

  return true;
}

export function validateCnpj(cnpj: string): boolean {
  if (cnpj.length !== 14 || /^(\d)\1{13}$/.test(cnpj)) {
    return false;
  }

  const calcCheckDigit = (size: number) => {
    const weights =
      size === 12
        ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
        : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    let sum = 0;

    for (let i = 0; i < size; i++) {
      sum += Number(cnpj[i]) * weights[i];
    }

    const remainder = sum % 11;
    return remainder < 2 ? 0 : 11 - remainder;
  };

  const firstDigit = calcCheckDigit(12);
  const secondDigit = calcCheckDigit(13);

  return firstDigit === Number(cnpj[12]) && secondDigit === Number(cnpj[13]);
}

import { EstablishmentErrorCode } from '@/core/establishment/company/domain/errors/code/establishment-error-code';
import { ValueObject } from '@/shared/domain/vos/value-object';

export type FontProps = {
  name: string;
  size: number;
};

export const ALLOWED_FONTS = [
  'Inter',
  'Roboto',
  'Open Sans',
  'Lato',
  'Montserrat',
  'Poppins',
  'Nunito',
  'Segoe UI',
  'Arial',
] as const;

export type AllowedFontName = (typeof ALLOWED_FONTS)[number];

export class Font extends ValueObject {
  readonly name: string;
  readonly size: number;

  constructor(props: FontProps) {
    super();
    Object.assign(this, props);
    this.validate();
  }

  private validate() {
    if (!ALLOWED_FONTS.includes(this.name as AllowedFontName)) {
      this.notification.addError(EstablishmentErrorCode.INVALID_FONT, 'font');
    }

    if (this.size < 12) {
      this.notification.addError(
        EstablishmentErrorCode.FONT_SIZE_TOO_SMALL,
        'font',
      );
    }

    if (this.size > 72) {
      this.notification.addError(
        EstablishmentErrorCode.FONT_SIZE_TOO_LARGE,
        'font',
      );
    }
  }
}

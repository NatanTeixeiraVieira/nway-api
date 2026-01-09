import { Color } from '@/core/establishment/company/domain/vos/color.vo';
import { Font } from '@/core/establishment/company/domain/vos/font.vo';
import { ValueObject } from '@/shared/domain/vos/value-object';

export type ThemeProps = {
  primaryColor: Color;
  secondaryColor: Color;
  accentColor: Color;
  backgroundColor: Color;
  surfaceColor: Color;
  textPrimaryColor: Color;
  textSecondaryColor: Color;
  font: Font;
};

export class Theme extends ValueObject {
  readonly primaryColor: Color;
  readonly secondaryColor: Color;
  readonly accentColor: Color;
  readonly backgroundColor: Color;
  readonly surfaceColor: Color;
  readonly textPrimaryColor: Color;
  readonly textSecondaryColor: Color;
  readonly font: Font;

  constructor(props: ThemeProps) {
    super();
    Object.assign(this, props);
  }
}

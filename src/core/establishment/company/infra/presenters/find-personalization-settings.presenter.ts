import { FindPersonalizationSettingsOutput } from '@/core/establishment/company/application/usecases/find-personalization-settings/find-personalization-settings.usecase';
import { ApiProperty } from '@nestjs/swagger';

class FontPresenter {
  @ApiProperty({ description: 'Font ID' })
  id: string;

  @ApiProperty({ description: 'Font name' })
  name: string;
}

class ThemePresenter {
  @ApiProperty({ description: 'Establishment primary color' })
  primaryColor: string;

  @ApiProperty({ description: 'Establishment secondary color' })
  secondaryColor: string;

  @ApiProperty({ description: 'Establishment accent color' })
  accentColor: string;

  @ApiProperty({ description: 'Establishment background color' })
  backgroundColor: string;

  @ApiProperty({ description: 'Establishment surface color' })
  surfaceColor: string;

  @ApiProperty({ description: 'Establishment text primary color' })
  textPrimaryColor: string;

  @ApiProperty({ description: 'Establishment text secondary color' })
  textSecondaryColor: string;

  @ApiProperty({ description: 'Establishment font infos' })
  font: FontPresenter;

  @ApiProperty({ description: 'Establishment font size' })
  baseFontSize: number;
}

export class FindPersonalizationSettingsPresenter {
  @ApiProperty({ description: 'Establishment ID' })
  id: string;

  @ApiProperty({ description: 'Establishment name' })
  name: string;

  @ApiProperty({ description: 'Establishment description' })
  description: string | null;

  @ApiProperty({ description: 'Establishment logo image URL' })
  logoImagePath: string | null;

  @ApiProperty({ description: 'Establishment favicon image URL' })
  faviconImagePath: string | null;

  @ApiProperty({ description: 'products must be shown in product details' })
  showRelatedProducts: boolean | null;

  @ApiProperty({ description: 'Establishment theme infos' })
  theme: ThemePresenter;

  constructor(output: FindPersonalizationSettingsOutput) {
    this.id = output.id;
    this.name = output.name;
    this.description = output.description;
    this.logoImagePath = output.logoImagePath;
    this.faviconImagePath = output.faviconImagePath;
    this.showRelatedProducts = output.showRelatedProducts;
    this.theme = {
      primaryColor: output.theme.primaryColor,
      secondaryColor: output.theme.secondaryColor,
      accentColor: output.theme.accentColor,
      backgroundColor: output.theme.backgroundColor,
      surfaceColor: output.theme.surfaceColor,
      textPrimaryColor: output.theme.textPrimaryColor,
      textSecondaryColor: output.theme.textSecondaryColor,
      font: {
        id: output.theme.font.id,
        name: output.theme.font.name,
      },
      baseFontSize: output.theme.baseFontSize,
    };
  }
}

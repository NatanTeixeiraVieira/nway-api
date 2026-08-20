import { EstablishmentThemeView } from '@/core/establishment/company/application/queries/establishment.query';
import { FindEstablishmentBySlugOutput } from '@/core/establishment/company/application/usecases/find-by-slug/find-establishment-by-slug.usecase';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class EstablishmentThemePresenter {
  @ApiProperty({ description: 'Buttons, links and navigation' })
  primaryColor: string;

  @ApiProperty({ description: 'Secondary buttons, badges and icons' })
  secondaryColor: string;

  @ApiProperty({ description: 'CTAs, promotions and highlights' })
  accentColor: string;

  @ApiProperty({ description: 'Global application background' })
  backgroundColor: string;

  @ApiProperty({ description: 'Cards, tables and modals' })
  surfaceColor: string;

  @ApiProperty({ description: 'Headings, paragraphs and labels' })
  textPrimaryColor: string;

  @ApiProperty({ description: 'Descriptions, captions and placeholders' })
  textSecondaryColor: string;

  @ApiProperty({ description: 'Font family name' })
  fontName: string;

  @ApiProperty({ description: 'Base font size in px' })
  baseFontSize: number;

  constructor(theme: EstablishmentThemeView) {
    this.primaryColor = theme.primaryColor;
    this.secondaryColor = theme.secondaryColor;
    this.accentColor = theme.accentColor;
    this.backgroundColor = theme.backgroundColor;
    this.surfaceColor = theme.surfaceColor;
    this.textPrimaryColor = theme.textPrimaryColor;
    this.textSecondaryColor = theme.textSecondaryColor;
    this.fontName = theme.fontName;
    this.baseFontSize = theme.baseFontSize;
  }
}

export class FindEstablishmentBySlugPresenter {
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

  @ApiPropertyOptional({
    description:
      'Whether the product detail page should list related products, null when never configured',
    nullable: true,
  })
  showRelatedProducts: boolean | null;

  @ApiPropertyOptional({
    type: EstablishmentThemePresenter,
    nullable: true,
    description: 'Storefront theme, null when the merchant never configured it',
  })
  theme: EstablishmentThemePresenter | null;

  @ApiProperty({ description: 'Whether the establishment is open right now' })
  isOpenNow: boolean;

  @ApiProperty({
    description:
      'Whether the next boundary is an opening or a closing time, null when there are no opening hours configured',
    examples: ['opens', 'closes', null],
  })
  nextBoundaryType: 'opens' | 'closes' | null;

  @ApiProperty({
    description: "Next opening/closing time in 'HH:mm' format",
  })
  nextBoundaryTime: string | null;

  @ApiProperty({
    description:
      'Weekday name (pt-BR) of the next opening, null when the next boundary is not an opening or there are no opening hours configured',
  })
  nextBoundaryWeekdayName: string | null;

  constructor(output: FindEstablishmentBySlugOutput) {
    this.id = output.id;
    this.name = output.name;
    this.description = output.description;
    this.logoImagePath = output.logoImagePath;
    this.faviconImagePath = output.faviconImagePath;
    this.showRelatedProducts = output.showRelatedProducts;
    this.theme = output.theme
      ? new EstablishmentThemePresenter(output.theme)
      : null;
    this.isOpenNow = output.isOpenNow;
    this.nextBoundaryType = output.nextBoundaryType;
    this.nextBoundaryTime = output.nextBoundaryTime;
    this.nextBoundaryWeekdayName = output.nextBoundaryWeekdayName;
  }
}

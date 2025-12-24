import { ErrorCode } from '@/shared/domain/errors/code/error-code';
import { ValueObject } from '@/shared/domain/vos/value-object';

type CoordinatesProps = {
  longitude: number;
  latitude: number;
};

export class Coordinates extends ValueObject {
  readonly longitude: number;
  readonly latitude: number;

  constructor(props: CoordinatesProps) {
    super();
    Object.assign(this, props);
    this.validate();
  }

  private validate() {
    const isValidLatitude = this.latitude >= -90 && this.latitude <= 90;
    const isValidLongitude = this.longitude >= -180 && this.longitude <= 180;

    if (!isValidLatitude || !isValidLongitude) {
      this._notification.addError(ErrorCode.INVALID_COORDINATES, 'coordinates');
    }
  }
}

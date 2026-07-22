import { Transform } from 'class-transformer';

export function DateToTime() {
  return Transform(({ value }) => {
    if (!value) {
      return value;
    }

    const date = value instanceof Date ? value : new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return `${date.getHours().toString().padStart(2, '0')}:${date
      .getMinutes()
      .toString()
      .padStart(2, '0')}`;
  });
}

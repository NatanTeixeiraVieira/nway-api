import { Injectable, PipeTransform } from '@nestjs/common';

@Injectable()
export class PaginationLimitPipe implements PipeTransform {
  transform(value: string) {
    if (!value) return 20;
    if (+value > 100) return 100;
    return +value;
  }
}

@Injectable()
export class PaginationPagePipe implements PipeTransform {
  transform(value: string) {
    if (!value) return 1;
    return +value;
  }
}

@Injectable()
export class PaginationOrderByPipe implements PipeTransform {
  transform(value: string) {
    if (typeof value !== 'string' || value.trim() === '') return null;
    return value;
  }
}

@Injectable()
export class PaginationDirectionPipe implements PipeTransform {
  transform(value: string) {
    if (!value) return null;
    if (value?.toLowerCase() === 'desc') return 'DESC';
    return 'ASC';
  }
}

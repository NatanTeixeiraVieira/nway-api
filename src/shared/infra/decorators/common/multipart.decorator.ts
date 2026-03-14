import { ParseMultipartInterceptor } from '@/shared/infra/interceptors/parse-multipart.interceptor';
import { UseInterceptors } from '@nestjs/common';

export function Multipart() {
  return UseInterceptors(ParseMultipartInterceptor);
}

export interface FieldError {
  field: string;
  codes: string[];
  source: 'domain' | 'validation';
}

export interface ErrorResponseBody {
  statusCode: number;
  error: string;
  message: string | string[];
  fields?: FieldError[];
}

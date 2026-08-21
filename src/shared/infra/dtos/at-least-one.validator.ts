import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from 'class-validator';

/**
 * Requires at least one of the named properties to be present.
 *
 * `@IsOptional()` on each of two mutually-substitutable fields says "both may
 * be absent", which is never what these DTOs meant - the rule lived only in a
 * domain validator or a database CHECK, so the request got through and failed
 * further in.
 */
export function AtLeastOneOf(
  properties: string[],
  validationOptions?: ValidationOptions,
) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'atLeastOneOf',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [properties],
      validator: {
        validate(_value: unknown, args: ValidationArguments) {
          const [names] = args.constraints as [string[]];
          const target = args.object as Record<string, unknown>;

          return names.some((name) => {
            const candidate = target[name];
            return (
              candidate !== undefined && candidate !== null && candidate !== ''
            );
          });
        },
        defaultMessage(args: ValidationArguments) {
          const [names] = args.constraints as [string[]];
          return `At least one of these must be provided: ${names.join(', ')}`;
        },
      },
    });
  };
}

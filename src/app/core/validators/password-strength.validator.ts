import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

const BACKEND_PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_])[^\s]{8,64}$/;

export function backendPasswordValidator(): ValidatorFn {
  return (control: AbstractControl<string | null>): ValidationErrors | null => {
    const value = control.value;

    // Let `required` handle empty values.
    if (!value) {
      return null;
    }

    return BACKEND_PASSWORD_REGEX.test(value)
      ? null
      : { backendPassword: true };
  };
}

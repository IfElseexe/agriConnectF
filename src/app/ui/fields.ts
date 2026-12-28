import { Component, input } from '@angular/core';
import { AbstractControl } from '@angular/forms';

/** Explains what is wrong with a form field once the user has been there. */
@Component({
  selector: 'app-field-error',
  template: '@if (show()) { <small class="error">{{ text() }}</small> }',
})
export class FieldError {
  control = input.required<AbstractControl | null>();
  text = input.required<string>();
  protected show = () => !!this.control()?.invalid && !!this.control()?.touched;
}

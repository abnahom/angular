import { Directive, HostListener } from '@angular/core';

@Directive({ selector: '[appNumericOnly]', standalone: true })
export class NumericOnlyDirective {
  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    const allowedKeys = ['Backspace', 'Delete', 'Tab', 'Home', 'End', 'ArrowLeft', 'ArrowRight', 'Digit0', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9'];
    const isDigit = /^Digit\d$/.test(event.code);
    if (!allowedKeys.includes(event.code) && !isDigit) {
      event.preventDefault();
    }
  }
}
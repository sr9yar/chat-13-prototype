import { trigger, transition, style, animate } from '@angular/animations';
export const messageAppearAnimation = trigger('msgAnim', [
  transition(':enter', [
    style({ opacity: 0, transform: 'translateY(8px) scale(0.98)' }),
    animate('160ms cubic-bezier(0.4, 0, 0.2, 1)', style({ opacity: 1, transform: 'translateY(0) scale(1)' }))
  ]),
  transition(':leave', [
    animate('140ms cubic-bezier(0.4, 0, 0.2, 1)', style({ opacity: 0, transform: 'translateY(6px) scale(0.98)' }))
  ])
]);

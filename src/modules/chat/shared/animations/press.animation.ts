import { trigger, state, style, transition, animate } from '@angular/animations';

// Reusable press animation: scale down on press/touch, spring back on release
export const pressAnimation = trigger('press', [
  state('up', style({ transform: 'scale(1)' })),
  state('down', style({ transform: 'scale(0.98)' })),
  transition('up <=> down', animate('120ms ease')),
]);

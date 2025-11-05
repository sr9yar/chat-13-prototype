import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-date-separator',
  templateUrl: './date-separator.component.html',
  styleUrls: ['./date-separator.component.scss']
})
export class DateSeparatorComponent {
  @Input() date: Date = new Date();

  get displayDate(): string {
    const inputDate = this.date;
    const today = new Date();
    const isToday = inputDate.getFullYear() === today.getFullYear() && inputDate.getMonth() === today.getMonth() && inputDate.getDate() === today.getDate();
    if (isToday) return 'Сегодня';
    const year = inputDate.getFullYear();
    const month = String(inputDate.getMonth() + 1).padStart(2, '0');
    const day = String(inputDate.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}

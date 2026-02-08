import { Component, signal } from '@angular/core';
import { SnCalendarView } from 'sn-calendar-view';
import { Appointment, AppointmentService } from './appointment.service';

@Component({
  selector: 'app-root',
  imports: [SnCalendarView],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected title = 'dashboard-doctor-app';
  appointments = signal<Appointment[]>([]);

  constructor(private appointmentService: AppointmentService) { }

  ngOnInit() {
    this.loadAppointments();
  }

  loadAppointments() {
    this.appointmentService.getAppointments().subscribe(data => {
      this.appointments.set(data);
    });
  }

  handleSaveEvent(formData: any) {
    let currentId = Math.max(...this.appointments().map(a => a.id), 0) + 1;

    const colors: any = {
      'Bryntum team': { bg: 'bg-blue-50', border: 'border-blue-400', text: 'text-blue-700' },
      'Hospital': { bg: 'bg-blue-50', border: 'border-blue-400', text: 'text-blue-700' },
      'Clinic': { bg: 'bg-green-50', border: 'border-green-400', text: 'text-green-700' },
      'Admin': { bg: 'bg-orange-50', border: 'border-orange-400', text: 'text-orange-700' },
      'Surgery': { bg: 'bg-red-50', border: 'border-red-400', text: 'text-red-700' },
      'Event': { bg: 'bg-purple-100', border: 'border-purple-500', text: 'text-purple-700' }
    };

    const style = colors[formData.category] || colors['Admin'];
    const baseDate = new Date(formData.startDate);

    // Calculate duration in hours
    const [startH, startM] = formData.startTime.split(':').map(Number);
    const [endH, endM] = formData.endTime.split(':').map(Number);
    const sDate = new Date(formData.startDate);
    const eDate = new Date(formData.endDate);

    let calculatedDuration: number;
    let startTime: string;

    if (formData.allDay) {
      calculatedDuration = 24;
      startTime = '00:00';
    } else {
      sDate.setHours(startH, startM, 0, 0);
      eDate.setHours(endH, endM, 0, 0);
      calculatedDuration = Math.max(0.25, (eDate.getTime() - sDate.getTime()) / (1000 * 60 * 60));
      startTime = formData.startTime;
    }

    let instances = 1;
    if (formData.repeat !== 'None') {
      if (formData.repeat === 'Daily') instances = 30;
      else if (formData.repeat.includes('Weekly')) instances = 12;
      else if (formData.repeat.includes('Monthly')) instances = 12;
      else if (formData.repeat.includes('Yearly')) instances = 5;
    }

    for (let i = 0; i < instances; i++) {
      const eventDate = new Date(baseDate);
      if (i > 0) {
        if (formData.repeat === 'Daily') eventDate.setDate(baseDate.getDate() + i);
        else if (formData.repeat.startsWith('Weekly')) eventDate.setDate(baseDate.getDate() + (i * 7));
        else if (formData.repeat.startsWith('Monthly on ') && !formData.repeat.includes('the')) eventDate.setMonth(baseDate.getMonth() + i);
        else if (formData.repeat.startsWith('Yearly on ') && !formData.repeat.includes('the')) eventDate.setFullYear(baseDate.getFullYear() + i);
        else if (formData.repeat.startsWith('Monthly on the')) {
          eventDate.setMonth(baseDate.getMonth() + i);
          this.setNthWeekday(eventDate, baseDate);
        } else if (formData.repeat.startsWith('Yearly on the')) {
          eventDate.setFullYear(baseDate.getFullYear() + i);
          this.setNthWeekday(eventDate, baseDate);
        }
      }

      const newAppt: Appointment = {
        id: currentId++,
        title: formData.title || 'New Event',
        startTime: startTime,
        duration: calculatedDuration,
        color: style.bg,
        borderColor: style.border,
        textColor: style.text,
        date: this.formatDate(eventDate),
        category: formData.category,
        type: formData.allDay ? 'bar' : 'dot',
        repeat: formData.repeat !== 'None' ? formData.repeat : undefined
      };

      this.appointmentService.addAppointment(newAppt).subscribe(() => {
        if (i === instances - 1) this.loadAppointments();
      });
    }
  }

  private setNthWeekday(date: Date, ref: Date) {
    const weekday = ref.getDay();
    const occurrenceIndex = Math.floor((ref.getDate() - 1) / 7);
    date.setDate(1);
    let firstOccurrence = (weekday - date.getDay() + 7) % 7 + 1;
    let targetDate = firstOccurrence + (occurrenceIndex * 7);
    const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    if (targetDate > lastDay) targetDate -= 7;
    date.setDate(targetDate);
  }

  private formatDate(d: Date) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
}

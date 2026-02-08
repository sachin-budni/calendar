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
    console.log('Event saved:', formData);
  }


}

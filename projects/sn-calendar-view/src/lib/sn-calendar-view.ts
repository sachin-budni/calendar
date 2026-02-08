import { Component, computed, effect, ElementRef, EventEmitter, HostListener, Input, Output, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AgendaViewComponent } from './components/agenda-view.component';
import { DayViewComponent } from './components/day-view.component';
import { HeaderComponent } from './components/header.component';
import { MonthViewComponent } from './components/month-view.component';
import { SidebarComponent } from './components/sidebar.component';
import { WeekViewComponent } from './components/week-view.component';
import { FormsModule } from '@angular/forms';
import { Appointment } from './modals/appointment';

@Component({
  selector: 'lib-sn-calendar-view',
  imports: [
    CommonModule,
    FormsModule,
    SidebarComponent,
    HeaderComponent,
    DayViewComponent,
    WeekViewComponent,
    MonthViewComponent,
    AgendaViewComponent
  ],
  template: `
   <div class="h-screen flex bg-[#f8fafc] text-[#475569]">

      <!-- SIDEBAR -->
      <app-sidebar [displayMonth]="displayMonth()" [monthDays]="monthDays()" [miniCalendarHeaders]="miniCalendarHeaders()"
          [showWeekends]="showWeekends()" (onPrevMonth)="prevMonth()" (onNextMonth)="nextMonth()"
          (onPrevYear)="prevYear()" (onNextYear)="nextYear()" (onSelectDate)="selectDate($event)"
          (onToggleWeekends)="showWeekends.set(!showWeekends())">
      </app-sidebar>

      <!-- MAIN CONTENT -->
      <main class="flex-1 flex flex-col min-w-0 bg-white overflow-hidden">
          <!-- TOP NAVBAR -->
          <app-header [view]="view()" [weekNumber]="weekNumber()" [displayMonth]="displayMonth()"
              (onGoToToday)="goToToday()" (onCreateEvent)="onRightClick($event)" (onPrev)="prev()" (onNext)="next()"
              (onSetView)="setView($event)">
          </app-header>

          <!-- CALENDAR GRID -->
          @if (view() === 'day') {
          <app-day-view [viewDate]="viewDate()" [currentTime]="currentTime()" [appointments]="appointments()"
              [todayStr]="todayStr" [times]="times"
              (onRightClick)="onRightClick($event.event, $event.dateStr, $event.timeSlot)">
          </app-day-view>
          } @else if (view() === 'week') {
          <app-week-view [viewDate]="viewDate()" [currentTime]="currentTime()" [appointments]="appointments()"
              [todayStr]="todayStr" [showWeekends]="showWeekends()" [weekDates]="weekDates()" [times]="times"
              (onRightClick)="onRightClick($event.event, $event.dateStr, $event.timeSlot)">
          </app-week-view>
          } @else if (view() === 'month') {
          <app-month-view [viewDate]="viewDate()" [appointments]="appointments()" [todayStr]="todayStr"
              [showWeekends]="showWeekends()" [monthDays]="monthDays()" [mainCalendarHeaders]="mainCalendarHeaders()"
              (onRightClick)="onRightClick($event.event, $event.dateStr)" (onMoreClick)="handleMoreClick($event)">
          </app-month-view>
          } @else if (view() === 'agenda') {
          <app-agenda-view [agendaDays]="agendaDays()">
          </app-agenda-view>
          }
      </main>

      <!-- EVENT DETAILS POPUP -->
      @if(selectedPopupDate()) {
      <div class="fixed inset-0 bg-black/10 backdrop-blur-[1px] z-[100] flex items-center justify-center"
          (click)="closePopup()">
          <div class="bg-white rounded-2xl shadow-2xl w-[400px] overflow-hidden p-6 relative animate-in fade-in zoom-in duration-200"
              (click)="$event.stopPropagation()">
              <div class="flex justify-between items-center mb-6">
                  <h3 class="text-lg font-semibold text-slate-800">{{ selectedPopupDate()?.date | date:'EEEE, MMM d' }}
                  </h3>
                  <button (click)="closePopup()" class="p-1 hover:bg-slate-100 rounded-full transition-colors">
                      <!-- <i-lucide [img]="closeIcon" class="w-5 h-5 text-slate-400"></i-lucide> -->
                      <img src="sn-calendar-view/assets/X.svg" alt="">
                  </button>
              </div>
              <div class="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                  @for(event of selectedPopupDate()?.events; track $index) {
                  <div
                      class="flex items-center gap-3 group cursor-pointer hover:bg-slate-50 p-1.5 rounded-lg transition-colors">
                      <div class="w-2.5 h-2.5 rounded-full shrink-0" [ngClass]="event.color"></div>
                      <span class="text-sm font-medium text-slate-700 flex-1">{{ event.title }}</span>
                      @if (event.repeat && event.repeat !== 'None') {
                      <!-- <i-lucide [img]="repeatIcon" class="w-3.5 h-3.5 text-slate-400"></i-lucide> -->
                       <img src="sn-calendar-view/assets/Repeat.svg" alt="Repeat" class="w-3.5 h-3.5 text-slate-400">
                      }
                  </div>
                  }
              </div>
          </div>
      </div>
      }

      <!-- CREATE/EDIT EVENT POPUP -->
      @if(showEditPopup()) {
      <div class="fixed inset-0 bg-black/20 backdrop-blur-[2px] z-[150] flex items-center justify-center"
          (click)="closeEditPopup()">
          <div class="bg-white rounded-[24px] shadow-2xl w-[480px] p-8 relative animate-in fade-in zoom-in duration-200"
              (click)="$event.stopPropagation()">
              <!-- Popup Header -->
              <div class="flex justify-between items-center mb-8">
                  <h2 class="text-2xl font-semibold text-slate-800">Edit</h2>
                  <button (click)="closeEditPopup()" class="p-2 hover:bg-slate-100 rounded-full transition-colors">
                      <!-- <i-lucide [img]="closeIcon" class="w-6 h-6 text-slate-400"></i-lucide> -->
                       <img src="sn-calendar-view/assets/X.svg" alt="Close" class="w-6 h-6 text-slate-400">
                  </button>
              </div>

              <!-- Form Content -->
              <div class="space-y-6">
                  <!-- Name field -->
                  <div class="relative">
                      <div class="absolute -top-2.5 left-4 bg-white px-1 text-xs font-medium text-blue-500 z-10">Name
                      </div>
                      <input [(ngModel)]="editForm().title"
                          class="w-full border-2 border-blue-500 rounded-xl px-4 py-3.5 focus:outline-none text-slate-700 font-medium text-lg tracking-tight"
                          placeholder=" " />
                  </div>

                  <!-- Calendar Select -->
                  <div class="relative">
                      <div class="absolute -top-2.5 left-4 bg-white px-1 text-[11px] font-medium text-slate-400 z-10">
                          Calendar</div>
                      <div (click)="toggleDropdown('calendar', $event)"
                          class="dropdown-trigger w-full border border-slate-200 rounded-xl px-4 py-3.5 flex items-center justify-between cursor-pointer hover:border-slate-300 transition-colors">
                          <div class="flex items-center gap-3">
                              <div class="w-3.5 h-3.5 rounded-sm" [ngClass]="getCategoryColor(editForm().category)"></div>
                              <span class="font-medium text-slate-700">{{ editForm().category }}</span>
                          </div>
                          <svg xmlns="http://www.w3.org/2000/svg" [class.rotate-180]="activeDropdown() === 'calendar'" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-down-icon lucide-chevron-down text-slate-400 transition-transform duration-200"><path d="m6 9 6 6 6-6"/></svg>
                      </div>

                      @if (activeDropdown() === 'calendar') {
                      <div [ngClass]="dropdownDirection() === 'top' ? 'bottom-full mb-2' : 'top-full mt-2'"
                          class="active-dropdown-menu absolute left-0 right-0 bg-white border border-slate-200 rounded-xl shadow-xl z-[200] py-2 overflow-hidden animate-in duration-200">
                          @for (cat of categories; track cat) {
                          <div (click)="selectCategory(cat)"
                              class="px-4 py-3 hover:bg-slate-50 flex items-center gap-3 cursor-pointer transition-colors">
                              <div class="w-3 h-3 rounded-full" [ngClass]="getCategoryColor(cat)"></div>
                              <span class="text-sm font-medium text-slate-700">{{cat}}</span>
                          </div>
                          }
                      </div>
                      }
                  </div>

                  <!-- All Day Toggle -->
                  <div class="flex items-center gap-4 py-2">
                      <button (click)="toggleAllDay()"
                          class="w-12 h-6 rounded-full relative transition-colors duration-200 p-0 shadow-inner"
                          [class.bg-slate-300]="!editForm().allDay" [class.bg-blue-500]="editForm().allDay">
                          <div class="absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform duration-200 shadow-md"
                              [class.translate-x-6]="editForm().allDay"></div>
                      </button>
                      <span class="text-[17px] font-medium text-slate-700">All day</span>
                  </div>

                  <div class="grid gap-4" [class.grid-cols-2]="!editForm().allDay">
                      <div class="relative" [class.col-span-2]="editForm().allDay">
                          <div class="absolute -top-2 font-medium text-[11px] text-slate-400 left-3 bg-white px-1">Start
                          </div>
                          <div
                              class="border border-slate-200 rounded-xl px-4 py-3 flex items-center justify-between relative overflow-hidden">
                              <input type="date" [(ngModel)]="editForm().startDate" (ngModelChange)="onStartDateChange()"
                                  [min]="todayStr" class="absolute inset-0 opacity-0 cursor-pointer z-20 w-full h-full">
                              <span class="text-sm font-medium text-slate-700">{{ editForm().startDate | date:'MM/dd/yyyy'
                                  }}</span>
                              <img src="sn-calendar-view/assets/Calendar.svg" alt="Calendar" class="w-4 h-4 text-slate-500">
                          </div>
                      </div>
                      @if (!editForm().allDay) {
                      <div class="border border-slate-200 rounded-xl px-4 py-3 flex items-center justify-between">
                          <button (click)="adjustTime('startTime', -15)"
                              class="p-1 hover:bg-slate-100 rounded transition-colors group">
                                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-left-icon lucide-chevron-left text-slate-400 group-hover:text-blue-500"><path d="m15 18-6-6 6-6"/></svg>
                          </button>
                          <div class="relative flex-1 text-center group">
                              <input type="time" [(ngModel)]="editForm().startTime"
                                  class="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-20">
                              <span class="text-sm font-medium text-slate-700">{{ formatTime12h(editForm().startTime)
                                  }}</span>
                          </div>
                          <div class="flex items-center gap-1">
                              <img src="sn-calendar-view/assets/Clock.svg" alt="Clock" class="w-4 h-4 text-slate-500">
                              <button (click)="adjustTime('startTime', 15)"
                                  class="p-1 hover:bg-slate-100 rounded transition-colors group">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right-icon lucide-chevron-right text-slate-400 group-hover:text-blue-500"><path d="m9 18 6-6-6-6"/></svg>
                              </button>
                          </div>
                      </div>
                      }
                  </div>

                  <div class="grid gap-4" [class.grid-cols-2]="!editForm().allDay">
                      <div class="relative" [class.col-span-2]="editForm().allDay">
                          <div class="absolute -top-2 font-medium text-[11px] text-slate-400 left-3 bg-white px-1">End
                          </div>
                          <div
                              class="border border-slate-200 rounded-xl px-4 py-3 flex items-center justify-between relative overflow-hidden">
                              <input type="date" [(ngModel)]="editForm().endDate" [min]="editForm().startDate"
                                  class="absolute inset-0 opacity-0 cursor-pointer z-20 w-full h-full">
                              <span class="text-sm font-medium text-slate-700">{{ editForm().endDate | date:'MM/dd/yyyy'
                                  }}</span>
                              <img src="sn-calendar-view/assets/Calendar.svg" alt="Calendar" class="w-4 h-4 text-slate-500">
                          </div>
                      </div>
                      @if (!editForm().allDay) {
                      <div class="border border-slate-200 rounded-xl px-4 py-3 flex items-center justify-between">
                          <button (click)="adjustTime('endTime', -15)"
                              class="p-1 hover:bg-slate-100 rounded transition-colors group">
                              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-left-icon lucide-chevron-left text-slate-400 group-hover:text-blue-500"><path d="m15 18-6-6 6-6"/></svg>
                          </button>
                          <div class="relative flex-1 text-center group">
                              <input type="time" [(ngModel)]="editForm().endTime"
                                  class="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-20">
                              <span class="text-sm font-medium text-slate-700">{{ formatTime12h(editForm().endTime)
                                  }}</span>
                          </div>
                          <div class="flex items-center gap-1">
                              <!-- <i-lucide [img]="clockIcon" class="w-4 h-4 text-slate-500"></i-lucide> -->
                               <img src="sn-calendar-view/assets/Clock.svg" alt="Clock" class="w-4 h-4 text-slate-500">
                              <button (click)="adjustTime('endTime', 15)"
                                  class="p-1 hover:bg-slate-100 rounded transition-colors group">
                                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right-icon lucide-chevron-right text-slate-400 group-hover:text-blue-500"><path d="m9 18 6-6-6-6"/></svg>
                              </button>
                          </div>
                      </div>
                      }
                  </div>

                  <!-- Repeat Select -->
                  <div class="relative">
                      <div class="absolute -top-2 font-medium text-[11px] text-slate-400 left-3 bg-white px-1">Repeat
                      </div>
                      <div (click)="toggleDropdown('repeat', $event)"
                          class="dropdown-trigger w-full border border-slate-200 rounded-xl px-4 py-3.5 flex items-center justify-between cursor-pointer hover:border-slate-300 transition-colors">
                          <span class="font-medium text-slate-700">{{ editForm().repeat }}</span>
                          <!-- <i-lucide [img]="chevronDown" class="w-4 h-4 text-slate-400 transition-transform duration-200"
                              [class.rotate-180]="activeDropdown() === 'repeat'"></i-lucide> -->
                            <img src="sn-calendar-view/assets/ChevronDown.svg" alt="Chevron Down" class="w-4 h-4 text-slate-400 transition-transform duration-200" [class.rotate-180]="activeDropdown() === 'repeat'">
                      </div>

                      @if (activeDropdown() === 'repeat') {
                      <div [ngClass]="dropdownDirection() === 'top' ? 'bottom-full mb-2' : 'top-full mt-2'"
                          class="active-dropdown-menu absolute left-0 right-0 bg-white border border-slate-200 rounded-xl shadow-xl z-[200] py-2 overflow-hidden animate-in duration-200">
                          @for (rep of repeatOptions(); track rep) {
                          <div (click)="selectRepeat(rep)"
                              class="px-4 py-3 hover:bg-slate-50 cursor-pointer transition-colors">
                              <span class="text-sm font-medium text-slate-700">{{rep}}</span>
                          </div>
                          }
                      </div>
                      }
                  </div>
              </div>

              <!-- Footer Buttons -->
              <div class="flex gap-4 mt-10">
                  <button (click)="saveEvent()"
                      class="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-[18px] shadow-lg shadow-blue-200 transition-all text-lg">
                      Save
                  </button>
                  <button (click)="closeEditPopup()"
                      class="flex-1 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold py-4 rounded-[18px] transition-all text-lg">
                      Cancel
                  </button>
              </div>
          </div>
      </div>
      }

      <!-- NOTIFICATION TOASTS -->
      <div class="fixed bottom-6 right-6 z-[300] flex flex-col gap-3 pointer-events-none">
          @for (note of activeNotifications(); track note.id) {
          <div
              class="pointer-events-auto bg-white border-l-4 border-blue-600 rounded-xl shadow-2xl p-4 w-80 flex gap-4 animate-in slide-in-from-right duration-300">
              <div class="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                  <!-- <i-lucide [img]="bellIcon" class="w-5 h-5 text-blue-600 animate-bounce"></i-lucide> -->
                    <img src="sn-calendar-view/assets/Bell.svg" alt="Bell" class="w-5 h-5 text-blue-600 animate-bounce">
              </div>
              <div class="flex-1">
                  <div class="flex justify-between items-start mb-1">
                      <h4 class="text-xs font-bold text-slate-400 uppercase tracking-wider">Reminder</h4>
                      <button (click)="dismissNotification(note.id)"
                          class="text-slate-300 hover:text-slate-500 transition-colors">
                          <!-- <i-lucide [img]="closeIcon" class="w-4 h-4"></i-lucide> -->
                          <img src="sn-calendar-view/assets/X.svg" alt="Close" class="w-4 h-4">
                      </button>
                  </div>
                  <p class="text-[15px] font-bold text-slate-800 leading-tight">{{ note.title }}</p>
                  <div class="flex items-center gap-1.5 mt-2">
                      <!-- <i-lucide [img]="clockIcon" class="w-3.5 h-3.5 text-blue-500"></i-lucide> -->
                        <img src="sn-calendar-view/assets/Clock.svg" alt="Clock" class="w-3.5 h-3.5 text-blue-500">
                      <span class="text-[11px] font-bold text-blue-600">Starts at {{ formatTime12h(note.startTime)
                          }}</span>
                  </div>
              </div>
          </div>
          }
      </div>
  </div>
  `,
  styles: ``,
})
export class SnCalendarView {
  @Input() set initialAppointments(value: Appointment[]) {
    if (value) this.appointments.set(value);
  }
  @Input() categories = ['Bryntum team', 'Hospital', 'Clinic', 'Admin', 'Surgery', 'Event'];
  @Input() defaultView: 'day' | 'week' | 'month' | 'agenda' = 'week';

  @Output() onSaveEvent = new EventEmitter<any>();
  @Output() viewChanged = new EventEmitter<string>();

  appointments = signal<Appointment[]>([]);
  view = signal<'day' | 'week' | 'month' | 'agenda'>('week');
  viewDate = signal(new Date());
  currentTime = signal(new Date());
  activeDropdown = signal<'calendar' | 'repeat' | null>(null);
  dropdownDirection = signal<'top' | 'bottom'>('bottom');
  showWeekends = signal(true);
  todayStr = this.formatDate(new Date());
  selectedPopupDate = signal<{ date: Date, events: any[] } | null>(null);
  showEditPopup = signal(false);

  editForm = signal({
    title: '',
    category: 'Bryntum team',
    allDay: false,
    startDate: '',
    startTime: '09:00',
    endDate: '',
    endTime: '10:00',
    repeat: 'None'
  });

  // Icons
  // chevronDown = ChevronDown;
  // chevronLeft = ChevronLeft;
  // chevronRight = ChevronRight;
  // calendarIcon = Calendar;
  // clockIcon = Clock;
  // searchIcon = Search;
  // filterIcon = Filter;
  // closeIcon = X;
  // repeatIcon = Repeat;
  // bellIcon = Bell;

  activeNotifications = signal<any[]>([]);
  notifiedEventIds = new Set<number>();

  constructor(private el: ElementRef) {
    effect(() => {
      this.viewChanged.emit(this.view());
    });
  }
  // constructor() {

  // }
  ngOnInit() {
    this.view.set(this.defaultView);
    setInterval(() => {
      this.currentTime.set(new Date());
      this.checkUpcomingEvents();
    }, 60000);
    setTimeout(() => this.checkUpcomingEvents(), 2000);
  }

  checkUpcomingEvents() {
    const now = new Date();
    const todayStr = this.formatDate(now);
    const currentTotalMins = now.getHours() * 60 + now.getMinutes();

    const upcoming = this.appointments().filter(appt => {
      if (appt.date !== todayStr || this.notifiedEventIds.has(appt.id)) return false;
      const [h, m] = appt.startTime.split(':').map(Number);
      const apptTotalMins = h * 60 + m;
      const diff = apptTotalMins - currentTotalMins;
      return diff <= 15 && diff > 0;
    });

    if (upcoming.length > 0) {
      upcoming.forEach(event => {
        this.notifiedEventIds.add(event.id);
        this.activeNotifications.update(n => [...n, event]);
        setTimeout(() => this.dismissNotification(event.id), 10000);
      });
    }
  }

  dismissNotification(id: number) {
    this.activeNotifications.update(n => n.filter(e => e.id !== id));
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    if (!this.activeDropdown()) return;
    const target = event.target as HTMLElement;
    if (!target.closest('.active-dropdown-menu') && !target.closest('.dropdown-trigger')) {
      this.activeDropdown.set(null);
    }
  }

  miniCalendarHeaders = computed(() => this.showWeekends() ? ['S', 'M', 'T', 'W', 'T', 'F', 'S'] : ['M', 'T', 'W', 'T', 'F']);
  mainCalendarHeaders = computed(() => this.showWeekends() ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);

  repeatOptions = computed(() => {
    const d = new Date(this.editForm().startDate || this.todayStr);
    const weekday = d.toLocaleString('default', { weekday: 'long' });
    const month = d.toLocaleString('default', { month: 'long' });
    const day = d.getDate();
    const getOrdinal = (n: number) => {
      const s = ["th", "st", "nd", "rd"];
      const v = n % 100;
      return n + (s[(v - 20) % 10] || s[v] || s[0]);
    };
    const occurrenceNames = ["first", "second", "third", "fourth", "last"];
    const occurrenceIndex = Math.floor((day - 1) / 7);
    return ['None', 'Daily', `Weekly on ${weekday}`, `Monthly on ${getOrdinal(day)}`, `Yearly on ${getOrdinal(day)} of ${month}`, `Monthly on the ${occurrenceNames[occurrenceIndex]} ${weekday}`, `Yearly on the ${occurrenceNames[occurrenceIndex]} ${weekday} of ${month}`];
  });

  daysShort = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  displayMonth = computed(() => this.viewDate().toLocaleString('default', { month: 'long', year: 'numeric' }));
  weekNumber = computed(() => this.getWeekNumber(this.viewDate()));
  times = Array.from({ length: 24 }, (_, i) => {
    const hour = i === 0 ? 12 : i > 12 ? i - 12 : i;
    return `${hour} ${i < 12 ? 'AM' : 'PM'}`;
  });

  weekDates = computed(() => {
    const start = new Date(this.viewDate());
    start.setDate(start.getDate() - start.getDay());
    const dates = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return { date: d, label: this.daysShort[d.getDay()], day: d.getDate(), active: d.toDateString() === this.viewDate().toDateString() };
    });
    return this.showWeekends() ? dates : dates.filter(d => d.date.getDay() !== 0 && d.date.getDay() !== 6);
  });

  monthDays = computed(() => {
    const year = this.viewDate().getFullYear();
    const month = this.viewDate().getMonth();
    const startDate = new Date(year, month, 1);
    startDate.setDate(startDate.getDate() - startDate.getDay());
    const days = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + i);
      if (!this.showWeekends() && (d.getDay() === 0 || d.getDay() === 6)) continue;
      const isFirstOfMonth = d.getDate() === 1;
      days.push({
        date: new Date(d), day: d.getDate(), dateStr: this.formatDate(d),
        label: isFirstOfMonth ? d.toLocaleString('default', { month: 'short' }) + ' ' + d.getDate() : String(d.getDate()),
        current: d.getMonth() === month, active: d.toDateString() === new Date().toDateString(),
        weekNum: d.getDay() === (this.showWeekends() ? 0 : 1) ? this.getWeekNumber(d) : null, isFirstOfMonth
      });
    }
    return days;
  });

  agendaDays = computed(() => {
    const days = [];
    const baseDate = new Date(this.viewDate());
    for (let i = 0; i < 30; i++) {
      const d = new Date(baseDate);
      d.setDate(baseDate.getDate() + i);
      if (!this.showWeekends() && (d.getDay() === 0 || d.getDay() === 6)) continue;
      const events = this.getAppointmentsForDate(d);
      if (events.length > 0) {
        days.push({
          date: d, dayNum: d.getDate(), weekday: d.toLocaleString('default', { weekday: 'long' }),
          monthYear: d.toLocaleString('default', { month: 'short', year: 'numeric' }),
          events: events.map(e => ({ ...e, endTime: this.addHour(e.startTime) }))
        });
      }
    }
    return days;
  });

  formatDate(d: Date) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
  getWeekNumber(d: Date): number {
    const tempDate = new Date(d.getTime());
    tempDate.setHours(0, 0, 0, 0);
    tempDate.setDate(tempDate.getDate() + 4 - (tempDate.getDay() || 7));
    const yearStart = new Date(tempDate.getFullYear(), 0, 1);
    return Math.ceil((((tempDate.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  }

  setView(v: 'day' | 'week' | 'month' | 'agenda') { this.view.set(v); }
  prev() {
    const d = new Date(this.viewDate());
    if (this.view() === 'month') d.setMonth(d.getMonth() - 1);
    else if (this.view() === 'week') d.setDate(d.getDate() - 7);
    else { d.setDate(d.getDate() - 1); if (!this.showWeekends()) while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() - 1); }
    this.viewDate.set(d);
  }
  next() {
    const d = new Date(this.viewDate());
    if (this.view() === 'month') d.setMonth(d.getMonth() + 1);
    else if (this.view() === 'week') d.setDate(d.getDate() + 7);
    else { d.setDate(d.getDate() + 1); if (!this.showWeekends()) while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1); }
    this.viewDate.set(d);
  }
  prevMonth() { const d = new Date(this.viewDate()); d.setMonth(d.getMonth() - 1); this.viewDate.set(d); }
  nextMonth() { const d = new Date(this.viewDate()); d.setMonth(d.getMonth() + 1); this.viewDate.set(d); }
  prevYear() { const d = new Date(this.viewDate()); d.setFullYear(d.getFullYear() - 1); this.viewDate.set(d); }
  nextYear() { const d = new Date(this.viewDate()); d.setFullYear(d.getFullYear() + 1); this.viewDate.set(d); }

  getAppointmentsForDate(date: Date) { return this.appointments().filter(a => a.date === this.formatDate(date)); }
  addMinutes(time: string, mins: number) {
    const [h, m] = time.split(':').map(Number);
    let total = (h * 60 + m + mins) % (24 * 60);
    if (total < 0) total += 24 * 60;
    return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  }
  addHour(time: string) { return this.addMinutes(time, 60); }

  adjustTime(field: 'startTime' | 'endTime', amount: number) {
    this.editForm.update(f => {
      const newTime = this.addMinutes(f[field], amount);
      return { ...f, [field]: newTime };
    });
    this.validateTimeOrder();
  }

  private validateTimeOrder() {
    const form = this.editForm();
    if (form.startDate !== form.endDate) return;
    const [sH, sM] = form.startTime.split(':').map(Number);
    const [eH, eM] = form.endTime.split(':').map(Number);
    if ((eH * 60 + eM) < (sH * 60 + sM + 15)) {
      this.editForm.update(f => ({ ...f, endTime: this.addMinutes(f.startTime, 15) }));
    }
  }

  formatTime12h(time: string) {
    if (!time) return '';
    const [h, m] = time.split(':').map(Number);
    return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
  }

  toggleDropdown(type: 'calendar' | 'repeat', event: MouseEvent) {
    if (this.activeDropdown() === type) { this.activeDropdown.set(null); return; }
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    this.dropdownDirection.set((window.innerHeight - rect.bottom) < 240 ? 'top' : 'bottom');
    this.activeDropdown.set(type);
  }

  selectCategory(cat: string) { this.editForm.update(f => ({ ...f, category: cat })); this.activeDropdown.set(null); }
  selectRepeat(rep: string) { this.editForm.update(f => ({ ...f, repeat: rep })); this.activeDropdown.set(null); }
  getCategoryColor(cat: string): string {
    const colors: Record<string, string> = { 'Bryntum team': 'bg-blue-500', 'Hospital': 'bg-blue-500', 'Clinic': 'bg-green-500', 'Admin': 'bg-orange-500', 'Surgery': 'bg-red-500', 'Event': 'bg-purple-500' };
    return colors[cat] || 'bg-slate-400';
  }

  saveEvent() {
    this.onSaveEvent.emit(this.editForm());
    this.showEditPopup.set(false);
  }

  closeEditPopup() { this.showEditPopup.set(false); }
  goToToday() { this.viewDate.set(new Date()); }
  onStartDateChange() {
    if (this.editForm().endDate < this.editForm().startDate) {
      this.editForm.update(f => ({ ...f, endDate: f.startDate }));
    }
  }
  selectDate(d: Date) { this.viewDate.set(new Date(d)); }
  toggleAllDay() {
    this.editForm.update(f => ({
      ...f, allDay: !f.allDay,
      startTime: !f.allDay ? '00:00' : '09:00',
      endTime: !f.allDay ? '00:00' : '09:30'
    }));
  }

  onRightClick(event: MouseEvent, dateStr?: string, timeSlot?: string) {
    event.preventDefault();
    const targetDate = dateStr || this.formatDate(new Date());
    if (targetDate < this.todayStr) return;
    let finalStartTime = timeSlot || '09:00';
    if (timeSlot) {
      const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
      const minutesToAdd = Math.min(45, Math.floor((event.clientY - rect.top) / 20) * 15);
      if (minutesToAdd > 0) finalStartTime = this.addMinutes(timeSlot, minutesToAdd);
    }
    this.editForm.set({ title: '', category: 'Bryntum team', allDay: false, startDate: targetDate, startTime: finalStartTime, endDate: targetDate, endTime: this.addMinutes(finalStartTime, 30), repeat: 'None' });
    this.showEditPopup.set(true);
  }

  handleMoreClick(day: any) {
    this.selectedPopupDate.set({
      date: day.date,
      events: this.getAppointmentsForDate(day.date).map(e => ({
        title: e.title,
        type: e.type || (e.duration >= 24 ? 'bar' : 'dot'),
        color: e.type === 'bar' ? `${e.color} ${e.textColor} ${e.borderColor}` : (e.color.indexOf('orange') !== -1 ? 'bg-orange-500' : e.color.indexOf('green') !== -1 ? 'bg-green-500' : e.color.indexOf('red') !== -1 ? 'bg-red-500' : 'bg-blue-500'),
        repeat: e.repeat
      }))
    });
  }
  closePopup() { this.selectedPopupDate.set(null); }
}

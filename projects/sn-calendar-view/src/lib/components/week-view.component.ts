import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-week-view',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="flex-1 flex flex-col overflow-hidden">
        <!-- Week View Header -->
        <div class="grid grid-cols-[80px_1fr] border-b border-slate-200 shrink-0">
            <div class="border-r border-slate-200"></div>
            <div class="grid" [class.grid-cols-7]="showWeekends" [class.grid-cols-5]="!showWeekends">
                @for (day of weekDates; track day.date.getTime()) {
                <div class="text-center py-4 border-r border-slate-100 last:border-r-0">
                    <div class="text-[11px] font-bold uppercase tracking-wider mb-1"
                        [class.text-red-500]="day.label === 'Sun' || day.label === 'Sat'"
                        [class.text-slate-400]="day.label !== 'Sun' && day.label !== 'Sat'">
                        {{day.label}}
                    </div>
                    <div class="text-2xl font-light text-slate-700 flex items-center justify-center">
                        <span [class.bg-blue-600]="day.active" [class.text-white]="day.active"
                            [class.w-10]="day.active" [class.h-10]="day.active" [class.rounded-full]="day.active"
                            class="flex items-center justify-center transition-all">
                            {{day.day}}
                        </span>
                    </div>
                </div>
                }
            </div>
        </div>

        <div class="flex-1 overflow-y-auto relative scroll-smooth bg-slate-50 pt-6">
            <div class="grid grid-cols-[80px_1fr] min-h-full">
                <div class="bg-white">
                    @for (time of times; track time) {
                    <div class="h-20 border-b border-slate-100 relative">
                        <span
                            class="absolute top-0 -translate-y-1/2 right-3 text-[11px] font-bold text-slate-400 bg-white px-1 z-10">{{time}}</span>
                    </div>
                    }
                </div>

                <div class="grid relative bg-white" 
                    [class.grid-cols-7]="showWeekends"
                    [class.grid-cols-5]="!showWeekends">
                    <div class="absolute left-0 right-0 z-20 pointer-events-none" [style.top.px]="getNowPosition()">
                        <div class="border-t-2 border-red-500 w-full relative">
                            <div class="absolute -left-1.5 -top-1.5 w-3 h-3 bg-red-500 rounded-full shadow-sm">
                            </div>
                        </div>
                    </div>

                    @for (day of weekDates; track day.date.getTime()) {
                    <div class="border-r border-slate-100 relative group"
                        [class.bg-slate-50/30]="formatDate(day.date) < todayStr"
                        [class.cursor-not-allowed]="formatDate(day.date) < todayStr"
                        [class.opacity-70]="formatDate(day.date) < todayStr">
                        @for (time of times; track time) {
                        <div (contextmenu)="handleRightClick($event, formatDate(day.date), time.split(' ')[0] + ':00')"
                            class="h-20 border-b border-slate-100 transition-colors"
                            [class.hover:bg-slate-50/50]="formatDate(day.date) >= todayStr"></div>
                        }
                        @for (appt of getAppointmentsForDate(day.date); track appt.id) {
                        <div class="absolute left-1 right-1 rounded-md border-l-4 shadow-sm transition-all hover:z-10 hover:shadow-md cursor-pointer overflow-hidden"
                            [class.p-3]="appt.duration > 0.25" [class.p-1]="appt.duration <= 0.25"
                            [class.bg-blue-50]="true" [ngClass]="[appt.color, appt.borderColor, appt.textColor]"
                            [style.top.px]="getAppTop(appt.startTime)"
                            [style.height.px]="getAppHeight(appt.duration)">
                            <div class="flex flex-col" [class.gap-0.5]="appt.duration > 0.25"
                                [class.justify-center]="appt.duration <= 0.25" [style.height.%]="100">
                                @if (appt.duration > 0.25) {
                                <span
                                    class="text-[10px] font-bold opacity-70 uppercase tracking-widest">{{appt.startTime}}</span>
                                }
                                <div class="flex items-center justify-between gap-1">
                                    <p class="text-[13px] font-semibold leading-tight truncate">{{appt.title}}</p>
                                    @if (appt.repeat && appt.repeat !== 'None') {
                                    <!-- <i-lucide [img]="repeatIcon" class="w-3 h-3 text-slate-400 shrink-0"></i-lucide> -->
                                    <img src="sn-calendar-view/assets/Repeat.svg" alt="Repeat" class="w-3 h-3 text-slate-400 shrink-0">
                                    }
                                </div>
                                @if (appt.duration > 0.4) {
                                <p class="text-[11px] opacity-60 font-medium truncate">{{appt.category}}</p>
                                }
                            </div>
                        </div>
                        }
                    </div>
                    }
                </div>
            </div>
        </div>
    </div>
  `,
    styles: [`
        :host {
            display: flex;
            flex: 1;
            min-height: 0;
            flex-direction: column;
        }
    `]
})
export class WeekViewComponent {
    @Input() viewDate: Date = new Date();
    @Input() currentTime: Date = new Date();
    @Input() appointments: any[] = [];
    @Input() todayStr: string = '';
    @Input() showWeekends: boolean = true;
    @Input() weekDates: any[] = [];
    @Input() times: string[] = [];

    @Output() onRightClick = new EventEmitter<any>();

    // repeatIcon = Repeat;

    formatDate(d: Date) {
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    getAppointmentsForDate(date: Date) {
        const dStr = this.formatDate(date);
        return this.appointments.filter(a => a.date === dStr);
    }

    getAppTop(startTime: string) {
        const [hours, minutes] = startTime.split(':').map(Number);
        return (hours * 80) + (minutes / 60 * 80);
    }

    getAppHeight(duration: number) {
        return Math.max(duration * 80, 24);
    }

    getNowPosition() {
        return (this.currentTime.getHours() * 80) + (this.currentTime.getMinutes() / 60 * 80);
    }

    handleRightClick(event: MouseEvent, dateStr: string, timeSlot: string) {
        this.onRightClick.emit({ event, dateStr, timeSlot });
    }
}

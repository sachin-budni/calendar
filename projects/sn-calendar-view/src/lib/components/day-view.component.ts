import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
// import { LucideAngularModule, Clock, Repeat } from 'lucide-angular';

@Component({
    selector: 'app-day-view',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="flex-1 flex flex-col overflow-hidden">
        <!-- DAY VIEW HEADER -->
        <div class="grid grid-cols-[80px_1fr] border-b border-slate-200 shrink-0">
            <div class="border-r border-slate-200"></div>
            <div class="p-4 bg-white">
                <div class="text-[11px] font-bold uppercase tracking-wider text-blue-600 mb-1">
                    {{ viewDate | date:'EEEE' }}
                </div>
                <div class="text-3xl font-light text-slate-700">
                    {{ viewDate | date:'MMMM d, y' }}
                </div>
            </div>
        </div>

        <!-- SCROLLABLE GRID BODY -->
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

                <div class="grid relative bg-white grid-cols-1">
                    <div class="absolute left-0 right-0 z-20 pointer-events-none" [style.top.px]="getNowPosition()">
                        <div class="border-t-2 border-red-500 w-full relative">
                            <div class="absolute -left-1.5 -top-1.5 w-3 h-3 bg-red-500 rounded-full shadow-sm">
                            </div>
                        </div>
                    </div>

                    <div class="border-r border-slate-100 relative group"
                        [class.bg-slate-50/30]="formatDate(viewDate) < todayStr"
                        [class.cursor-not-allowed]="formatDate(viewDate) < todayStr"
                        [class.opacity-70]="formatDate(viewDate) < todayStr">
                        @for (time of times; track time) {
                        <div (contextmenu)="handleRightClick($event, formatDate(viewDate), time.split(' ')[0] + ':00')"
                            class="h-20 border-b border-slate-100 transition-colors"
                            [class.hover:bg-slate-50/50]="formatDate(viewDate) >= todayStr"></div>
                        }
                        @for (appt of getFilteredAppointments(); track appt.id) {
                        <div class="absolute left-4 right-4 rounded-xl border-l-8 shadow-md transition-all hover:z-10 hover:shadow-xl cursor-pointer overflow-hidden"
                            [class.p-6]="appt.duration > 0.25" [class.p-2]="appt.duration <= 0.25"
                            [ngClass]="[appt.color, appt.borderColor, appt.textColor]"
                            [style.top.px]="getAppTop(appt.startTime)"
                            [style.height.px]="getAppHeight(appt.duration)">
                            <div class="flex flex-col" [class.gap-2]="appt.duration > 0.25"
                                [class.justify-center]="appt.duration <= 0.25" [style.height.%]="100">
                                @if(appt.duration > 0.25) {
                                <span
                                    class="text-xs font-bold opacity-70 uppercase tracking-widest">{{appt.startTime}}</span>
                                }
                                <div class="flex items-center justify-between">
                                    <p class="font-bold leading-tight" [class.text-lg]="appt.duration > 0.25"
                                        [class.text-sm]="appt.duration <= 0.25">{{appt.title}}</p>
                                    @if (appt.repeat && appt.repeat !== 'None') {
                                    <!-- <i-lucide [img]="repeatIcon" [class.w-5]="appt.duration > 0.25"
                                        [class.h-5]="appt.duration > 0.25" [class.w-3]="appt.duration <= 0.25"
                                        [class.h-3]="appt.duration <= 0.25" class="opacity-40"></i-lucide> -->
                                    <img src="sn-calendar-view/assets/Repeat.svg" alt="Repeat" [class.w-5]="appt.duration > 0.25" [class.h-5]="appt.duration > 0.25" [class.w-3]="appt.duration <= 0.25" [class.h-3]="appt.duration <= 0.25" class="opacity-40">
                                    }
                                </div>
                                @if(appt.duration > 0.5) {
                                <div class="flex items-center gap-2">
                                    <!-- <i-lucide [img]="clockIcon" class="w-4 h-4 opacity-40"></i-lucide> -->
                                    <img src="sn-calendar-view/assets/Clock.svg" alt="Clock" class="w-4 h-4 opacity-40">
                                    <span class="text-sm opacity-60 font-medium">{{appt.duration}} hours</span>
                                </div>
                                <p class="text-sm opacity-60 font-medium truncate">{{appt.category}}</p>
                                }
                            </div>
                        </div>
                        }
                    </div>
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
export class DayViewComponent {
    @Input() viewDate: Date = new Date();
    @Input() currentTime: Date = new Date();
    @Input() appointments: any[] = [];
    @Input() todayStr: string = '';
    @Input() times: string[] = [];

    @Output() onRightClick = new EventEmitter<any>();

    // clockIcon = Clock;
    // repeatIcon = Repeat;

    getFilteredAppointments() {
        const dStr = this.formatDate(this.viewDate);
        return this.appointments.filter(a => a.date === dStr);
    }

    formatDate(d: Date) {
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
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

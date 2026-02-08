import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
// import { LucideAngularModule, Repeat } from 'lucide-angular';

@Component({
    selector: 'app-month-view',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="flex-1 flex flex-col min-h-0 bg-white overflow-hidden">
        <div class="grid border-b border-slate-200 shrink-0"
            [class.grid-cols-7]="showWeekends" [class.grid-cols-5]="!showWeekends">
            @for (d of mainCalendarHeaders; track $index) {
            <div class="py-3 text-[11px] font-bold uppercase tracking-wider text-center"
                [class.text-red-500]="(d === 'Sun' || d === 'Sat') && showWeekends"
                [class.text-slate-400]="d !== 'Sun' && d !== 'Sat'">
                {{d}}
            </div>
            }
        </div>

        <div class="flex-1 grid min-h-0 overflow-hidden border-b border-slate-100"
            [class.grid-cols-7]="showWeekends" [class.grid-cols-5]="!showWeekends"
            [class.grid-rows-6]="showWeekends" [style.grid-template-rows]="!showWeekends ? 'repeat(auto-fill, minmax(0, 1fr))' : ''">
            @for (d of monthDays; track d.date.getTime(); let i = $index) {
            <div (contextmenu)="handleRightClick($event, d.dateStr)"
                class="border-r border-b border-slate-100 relative group p-1 min-h-[100px] transition-colors"
                [class.hover:bg-slate-50/50]="d.dateStr >= todayStr"
                [class.bg-slate-50/30]="d.dateStr < todayStr" [class.cursor-not-allowed]="d.dateStr < todayStr"
                [class.opacity-50]="d.dateStr < todayStr">
                @if (d.weekNum) {
                <div class="absolute left-1 top-2 text-[10px] font-bold text-slate-300">
                    {{d.weekNum}}
                </div>
                }
                <div class="text-right p-1">
                    <span class="text-[12px] font-medium" [class.text-slate-300]="!d.current"
                        [class.text-slate-800]="d.current && !d.isFirstOfMonth"
                        [class.font-bold]="d.isFirstOfMonth">
                        {{d.label}}
                    </span>
                </div>
                @for (appt of getFilteredAppointments(d.date); track appt.id) {
                @if (appt.type === 'bar') {
                <div class="absolute left-0 right-0 z-10 transition-all" [style.top.px]="34">
                    <div class="border-l-4 text-[11px] font-medium px-2 py-1 mx-1 rounded shadow-sm opacity-90 hover:opacity-100 cursor-pointer flex items-center justify-between"
                        [ngClass]="[appt.color, appt.borderColor, appt.textColor]">
                        <span class="truncate">{{ appt.title }}</span>
                        @if (appt.repeat && appt.repeat !== 'None') {
                        <!-- <i-lucide [img]="repeatIcon" class="w-2.5 h-2.5 opacity-60 shrink-0 ml-1"></i-lucide> -->
                        <img src="sn-calendar-view/assets/Repeat.svg" alt="Repeat" class="w-2.5 h-2.5 opacity-60 shrink-0 ml-1">
                        }
                    </div>
                </div>
                }
                }
                @if (getFilteredAppointments(d.date).length > 0) {
                <div class="mt-10 text-center">
                    <span (click)="onMoreClick.emit(d)"
                        class="text-[10px] text-slate-400 font-bold cursor-pointer hover:text-blue-500 hover:bg-slate-50 px-2 py-0.5 rounded transition-colors">
                        +{{ getFilteredAppointments(d.date).length }} more
                    </span>
                </div>
                }
            </div>
            }
        </div>
    </div>
  `
})
export class MonthViewComponent {
    @Input() viewDate: Date = new Date();
    @Input() appointments: any[] = [];
    @Input() todayStr: string = '';
    @Input() showWeekends: boolean = true;
    @Input() monthDays: any[] = [];
    @Input() mainCalendarHeaders: string[] = [];

    @Output() onRightClick = new EventEmitter<any>();
    @Output() onMoreClick = new EventEmitter<any>();

    // repeatIcon = Repeat;

    formatDate(d: Date) {
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    getFilteredAppointments(date: Date) {
        const dStr = this.formatDate(date);
        return this.appointments.filter(a => a.date === dStr);
    }

    handleRightClick(event: MouseEvent, dateStr: string) {
        this.onRightClick.emit({ event, dateStr });
    }
}

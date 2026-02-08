import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-sidebar',
    standalone: true,
    imports: [CommonModule],
    template: `
    <aside class="w-72 bg-white flex flex-col border-r border-slate-200">
        <div class="p-6">
            <div class="flex items-center justify-between mb-6">
                <div class="flex items-center gap-2 font-semibold text-slate-800">
                    <button (click)="onPrevMonth.emit()" class="p-1 hover:bg-slate-100 rounded" title="Previous Month">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-left-icon lucide-chevron-left"><path d="m15 18-6-6 6-6"/></svg>
                    </button>
                    <span>{{ displayMonth }}</span>
                    <button (click)="onNextMonth.emit()" class="p-1 hover:bg-slate-100 rounded" title="Next Month">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right-icon lucide-chevron-right"><path d="m9 18 6-6-6-6"/></svg>
                    </button>
                </div>
                <div class="flex gap-1">
                    <button (click)="onPrevYear.emit()" class="p-1 hover:bg-slate-100 rounded" title="Previous Year">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-left-icon lucide-chevron-left"><path d="m15 18-6-6 6-6"/></svg>
                    </button>
                    <button (click)="onNextYear.emit()" class="p-1 hover:bg-slate-100 rounded" title="Next Year">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right-icon lucide-chevron-right"><path d="m9 18 6-6-6-6"/></svg>
                    </button>
                </div>
            </div>

            <!-- MINI CALENDAR -->
            <div class="grid text-center text-[11px] mb-2 font-medium text-slate-400"
                [class.grid-cols-7]="showWeekends" [class.grid-cols-5]="!showWeekends">
                @for (d of miniCalendarHeaders; track $index) {
                <div>{{d}}</div>
                }
            </div>
            <div class="grid text-center text-xs gap-y-1"
                [class.grid-cols-7]="showWeekends" [class.grid-cols-5]="!showWeekends">
                @for (d of monthDays; track d.date.getTime()) {
                <div (click)="onSelectDate.emit(d.date)"
                    class="p-1.5 flex items-center justify-center cursor-pointer hover:bg-slate-100 rounded-full transition-colors"
                    [class.text-slate-300]="!d.current" [class.bg-blue-600]="d.active" [class.text-white]="d.active">
                    {{d.day}}
                </div>
                }
            </div>

            <!-- FILTER -->
            <div class="mt-8">
                <div class="relative mb-6">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-search-icon lucide-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/></svg>
                    <!-- <i-lucide [img]="searchIcon"
                        class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i-lucide> -->
                    <input placeholder="Filter events"
                        class="w-full bg-slate-50 border border-slate-200 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>

                <div class="space-y-4">
                    <label class="flex items-center gap-3 cursor-pointer group">
                        <div
                            class="w-5 h-5 border-2 border-blue-500 rounded bg-blue-500 flex items-center justify-center">
                            <div class="w-2.5 h-2.5 bg-white rounded-sm"></div>
                        </div>
                        <span class="text-sm font-medium group-hover:text-blue-600 transition-colors">Bryntum
                            team</span>
                    </label>
                    <label class="flex items-center gap-3 cursor-pointer group">
                        <div
                            class="w-5 h-5 border-2 border-orange-500 rounded bg-orange-500 flex items-center justify-center">
                            <div class="w-2.5 h-2.5 bg-white rounded-sm"></div>
                        </div>
                        <span class="text-sm font-medium group-hover:text-orange-600 transition-colors">Hospital</span>
                    </label>
                    <label class="flex items-center gap-3 cursor-pointer group">
                        <div
                            class="w-5 h-5 border-2 border-red-500 rounded bg-red-500 flex items-center justify-center">
                            <div class="w-2.5 h-2.5 bg-white rounded-sm"></div>
                        </div>
                        <span class="text-sm font-medium group-hover:text-red-600 transition-colors">Surgery</span>
                    </label>
                </div>

                <!-- WEEKEND TOGGLE -->
                <div class="mt-10 pt-6 border-t border-slate-100">
                    <div class="flex items-center justify-between">
                        <span class="text-sm font-semibold text-slate-700">Show Weekends</span>
                        <button (click)="onToggleWeekends.emit()"
                            class="w-10 h-5 rounded-full relative transition-colors duration-200"
                            [class.bg-slate-200]="!showWeekends" [class.bg-blue-500]="showWeekends">
                            <div class="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform duration-200 shadow-sm"
                                [class.translate-x-5]="showWeekends"></div>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </aside>
  `
})
export class SidebarComponent {
    @Input() displayMonth: string = '';
    @Input() monthDays: any[] = [];
    @Input() miniCalendarHeaders: string[] = [];
    @Input() showWeekends: boolean = true;

    @Output() onPrevMonth = new EventEmitter<void>();
    @Output() onNextMonth = new EventEmitter<void>();
    @Output() onPrevYear = new EventEmitter<void>();
    @Output() onNextYear = new EventEmitter<void>();
    @Output() onSelectDate = new EventEmitter<Date>();
    @Output() onToggleWeekends = new EventEmitter<void>();

}

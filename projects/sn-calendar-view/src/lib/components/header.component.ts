import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-header',
    standalone: true,
    imports: [CommonModule],
    template: `
    <header class="h-16 border-b border-slate-200 flex items-center justify-between px-6 shrink-0">
        <div class="flex items-center gap-6">
            <button (click)="onGoToToday.emit()"
                class="flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-2 rounded-lg font-medium hover:bg-blue-100 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-calendar-icon lucide-calendar"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>
                Today
            </button>
            <button (click)="onCreateEvent.emit($event)"
                class="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-shadow shadow-md">
                <span class="text-xl leading-none">+</span>
                Create
            </button>
            <div class="flex items-center gap-2">
                <button (click)="onPrev.emit()" class="p-2 hover:bg-slate-50 rounded-full text-slate-400">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-left-icon lucide-chevron-left"><path d="m15 18-6-6 6-6"/></svg>
                </button>
                <button (click)="onNext.emit()" class="p-2 hover:bg-slate-50 rounded-full text-slate-400">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right-icon lucide-chevron-right"><path d="m9 18 6-6-6-6"/></svg>
                </button>
            </div>
            <h1 class="text-xl font-semibold text-slate-800 tracking-tight">
                {{ view === 'week' ? 'Week ' + weekNumber + ', ' : '' }}{{ displayMonth }}
            </h1>
        </div>

        <div class="flex bg-slate-100 p-1 rounded-xl">
            <button (click)="onSetView.emit('day')" [class.bg-white]="view==='day'" [class.shadow-sm]="view==='day'"
                class="px-4 py-1.5 rounded-lg text-sm font-medium transition-all cursor-pointer">Day</button>
            <button (click)="onSetView.emit('week')" [class.bg-white]="view==='week'" [class.shadow-sm]="view==='week'"
                class="px-4 py-1.5 rounded-lg text-sm font-medium transition-all cursor-pointer">Week</button>
            <button (click)="onSetView.emit('month')" [class.bg-white]="view==='month'"
                [class.shadow-sm]="view==='month'"
                class="px-4 py-1.5 rounded-lg text-sm font-medium transition-all cursor-pointer">Month</button>
            <button (click)="onSetView.emit('agenda')" [class.bg-white]="view==='agenda'"
                [class.shadow-sm]="view==='agenda'"
                class="px-4 py-1.5 rounded-lg text-sm font-medium transition-all cursor-pointer">Agenda</button>
        </div>
    </header>
  `
})
export class HeaderComponent {
    @Input() view: string = 'week';
    @Input() weekNumber: number = 0;
    @Input() displayMonth: string = '';

    @Output() onGoToToday = new EventEmitter<void>();
    @Output() onCreateEvent = new EventEmitter<MouseEvent>();
    @Output() onPrev = new EventEmitter<void>();
    @Output() onNext = new EventEmitter<void>();
    @Output() onSetView = new EventEmitter<'day' | 'week' | 'month' | 'agenda'>();

}

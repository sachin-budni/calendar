import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
// import { LucideAngularModule, Repeat, Filter } from 'lucide-angular';

@Component({
    selector: 'app-agenda-view',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="flex-1 overflow-y-auto bg-white py-4 px-20">
        @for (item of agendaDays; track item.date.getTime()) {
        <div
            class="flex py-10 border-b border-slate-100 last:border-0 hover:bg-slate-50/30 transition-colors group px-6 rounded-2xl">
            <!-- Left: Day Number Circle -->
            <div class="w-48 shrink-0 flex items-start gap-6">
                <div
                    class="w-20 h-20 rounded-full bg-slate-50 flex items-center justify-center text-4xl font-light text-slate-700 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors shadow-sm">
                    {{ item.dayNum }}
                </div>
                <div class="flex flex-col pt-2">
                    <span class="text-lg font-semibold text-slate-800">{{ item.weekday }}</span>
                    <span class="text-sm text-slate-400 font-medium">{{ item.monthYear }}</span>
                </div>
            </div>

            <!-- Middle: Time Information -->
            <div class="w-64 shrink-0 flex flex-col pt-3 gap-1">
                <span class="text-sm font-bold text-slate-400 uppercase tracking-widest">Global Schedule</span>
                @for (e of item.events; track e.id) {
                <div class="flex flex-col mb-4 last:mb-0">
                    @if (e.type === 'bar') {
                    <span class="text-sm font-medium text-slate-600">All day</span>
                    } @else {
                    <span class="text-sm font-bold text-slate-700 tracking-tight">{{ e.startTime }} - {{
                        e.endTime }}</span>
                    }
                </div>
                }
            </div>

            <!-- Right: Event List with Tag -->
            <div class="flex-1 pt-2">
                <div class="flex flex-col gap-8">
                    <!-- Category Tag -->
                    <div class="flex items-center gap-3">
                        <span
                            class="px-4 py-1.5 bg-green-50 text-green-700 rounded-full text-[11px] font-bold uppercase tracking-wider border border-green-100">
                            {{ item.events[0].category }} Schedule
                        </span>
                    </div>

                    <!-- Events List -->
                    <div class="space-y-6">
                        @for (e of item.events; track e.id) {
                        <div class="flex items-center gap-4 group/item">
                            <div class="w-2.5 h-2.5 rounded-full"
                                [class.bg-blue-500]="e.category === 'Bryntum team' || e.category === 'Hospital'"
                                [class.bg-green-500]="e.category === 'Clinic'"
                                [class.bg-orange-500]="e.category === 'Admin'"
                                [class.bg-red-500]="e.category === 'Surgery'"
                                [class.bg-purple-500]="e.category === 'Event'"></div>
                            <span
                                class="text-[17px] font-medium text-slate-700 group-hover/item:text-blue-600 transition-colors flex items-center gap-2">
                                {{ e.title }}
                                @if (e.repeat && e.repeat !== 'None') {
                                <!-- <i-lucide [img]="repeatIcon" class="w-3.5 h-3.5 text-slate-400"></i-lucide> -->
                                <img src="sn-calendar-view/assets/Repeat.svg" alt="Repeat" class="w-3.5 h-3.5 text-slate-400">
                                }
                            </span>
                        </div>
                        }
                    </div>
                </div>
            </div>

            <div class="w-10 shrink-0 flex justify-end items-start pt-2">
                <!-- <i-lucide [img]="filterIcon"
                    class="w-5 h-5 text-slate-200 group-hover:text-slate-400 transition-colors cursor-pointer"></i-lucide> -->
                <img src="sn-calendar-view/assets/Filter.svg" alt="Filter" class="w-5 h-5 text-slate-200 group-hover:text-slate-400 transition-colors cursor-pointer">
            </div>
        </div>
        }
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
export class AgendaViewComponent {
    @Input() agendaDays: any[] = [];

    // repeatIcon = Repeat;
    // filterIcon = Filter;
}

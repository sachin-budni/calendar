import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SnCalendarView } from './sn-calendar-view';

describe('SnCalendarView', () => {
  let component: SnCalendarView;
  let fixture: ComponentFixture<SnCalendarView>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SnCalendarView]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SnCalendarView);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

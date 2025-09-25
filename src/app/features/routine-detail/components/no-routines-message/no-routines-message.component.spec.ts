import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NoRoutinesMessageComponent } from './no-routines-message.component';

describe('NoRoutinesMessageComponent', () => {
  let component: NoRoutinesMessageComponent;
  let fixture: ComponentFixture<NoRoutinesMessageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NoRoutinesMessageComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(NoRoutinesMessageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

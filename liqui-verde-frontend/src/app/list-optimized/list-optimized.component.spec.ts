import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListOptimizedComponent } from './list-optimized.component';

describe('ListOptimizedComponent', () => {
  let component: ListOptimizedComponent;
  let fixture: ComponentFixture<ListOptimizedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListOptimizedComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListOptimizedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

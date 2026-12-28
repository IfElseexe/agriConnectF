import { ComponentFixture, TestBed } from '@angular/core/testing';
import { testProviders } from '../../testing/test-providers';

import { Logistics } from './logistics';

describe('Logistics', () => {
  let component: Logistics;
  let fixture: ComponentFixture<Logistics>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Logistics],
      providers: testProviders
    })
    .compileComponents();

    fixture = TestBed.createComponent(Logistics);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

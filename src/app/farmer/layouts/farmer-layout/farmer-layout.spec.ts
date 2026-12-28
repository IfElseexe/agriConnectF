import { ComponentFixture, TestBed } from '@angular/core/testing';
import { testProviders } from '../../../testing/test-providers';

import { FarmerLayout } from './farmer-layout';

describe('FarmerLayout', () => {
  let component: FarmerLayout;
  let fixture: ComponentFixture<FarmerLayout>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FarmerLayout],
      providers: testProviders
    })
    .compileComponents();

    fixture = TestBed.createComponent(FarmerLayout);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

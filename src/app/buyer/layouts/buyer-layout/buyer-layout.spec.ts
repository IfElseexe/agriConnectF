import { ComponentFixture, TestBed } from '@angular/core/testing';
import { testProviders } from '../../../testing/test-providers';

import { BuyerLayout } from './buyer-layout';

describe('BuyerLayout', () => {
  let component: BuyerLayout;
  let fixture: ComponentFixture<BuyerLayout>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BuyerLayout],
      providers: testProviders
    })
    .compileComponents();

    fixture = TestBed.createComponent(BuyerLayout);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { testProviders } from '../../testing/test-providers';

import { BuyerSidebar } from './sidebar';

describe('BuyerSidebar', () => {
  let component: BuyerSidebar;
  let fixture: ComponentFixture<BuyerSidebar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BuyerSidebar],
      providers: testProviders
    })
    .compileComponents();

    fixture = TestBed.createComponent(BuyerSidebar);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { testProviders } from '../../testing/test-providers';

import { QualityControl } from './quality-control';

describe('QualityControl', () => {
  let component: QualityControl;
  let fixture: ComponentFixture<QualityControl>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QualityControl],
      providers: testProviders
    })
    .compileComponents();

    fixture = TestBed.createComponent(QualityControl);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

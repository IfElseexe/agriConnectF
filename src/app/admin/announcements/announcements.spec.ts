import { ComponentFixture, TestBed } from '@angular/core/testing';
import { testProviders } from '../../testing/test-providers';

import { Announcements } from './announcements';

describe('Announcements', () => {
  let component: Announcements;
  let fixture: ComponentFixture<Announcements>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Announcements],
      providers: testProviders
    })
    .compileComponents();

    fixture = TestBed.createComponent(Announcements);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

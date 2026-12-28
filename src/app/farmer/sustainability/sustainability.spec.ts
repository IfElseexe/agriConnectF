import { ComponentFixture, TestBed } from '@angular/core/testing';
import { testProviders } from '../../testing/test-providers';

import { Sustainability } from './sustainability';

describe('Sustainability', () => {
  let component: Sustainability;
  let fixture: ComponentFixture<Sustainability>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Sustainability],
      providers: testProviders
    })
    .compileComponents();

    fixture = TestBed.createComponent(Sustainability);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

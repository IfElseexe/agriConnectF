import { TestBed } from '@angular/core/testing';
import { testProviders } from '../../testing/test-providers';

import { DashboardDataService } from './dashboard-data';

describe('DashboardDataService', () => {
  let service: DashboardDataService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    service = TestBed.inject(DashboardDataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

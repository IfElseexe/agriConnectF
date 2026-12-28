import { TestBed } from '@angular/core/testing';
import { testProviders } from '../../testing/test-providers';

import { AnalyticsDataService } from './analytics-data';

describe('AnalyticsDataService', () => {
  let service: AnalyticsDataService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    service = TestBed.inject(AnalyticsDataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

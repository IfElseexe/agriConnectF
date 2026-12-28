import { TestBed } from '@angular/core/testing';
import { testProviders } from '../../testing/test-providers';

import { OrderDataService } from './orders-data';

describe('OrderDataService', () => {
  let service: OrderDataService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    service = TestBed.inject(OrderDataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

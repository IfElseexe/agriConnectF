import { TestBed } from '@angular/core/testing';
import { testProviders } from '../../testing/test-providers';

import { TransactionDataService } from './transactions-data';

describe('TransactionDataService', () => {
  let service: TransactionDataService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    service = TestBed.inject(TransactionDataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

import { TestBed } from '@angular/core/testing';
import { testProviders } from '../../testing/test-providers';

import { ProductDataService } from './product-data';

describe('ProductDataService', () => {
  let service: ProductDataService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    service = TestBed.inject(ProductDataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

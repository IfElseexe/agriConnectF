import { TestBed } from '@angular/core/testing';
import { testProviders } from '../../testing/test-providers';

import { UserDataService } from './user-data';

describe('UserDataService', () => {
  let service: UserDataService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    service = TestBed.inject(UserDataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

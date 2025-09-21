import { TestBed } from '@angular/core/testing';

import { Vegetable } from './vegetable';

describe('Vegetable', () => {
  let service: Vegetable;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Vegetable);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { describe, beforeEach, it, expect } from 'vitest';

import { BreadcrumbService } from './breadcrumb.service';

describe('BreadcrumbService', () => {
  let service: BreadcrumbService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule
      ]
    });
    service = TestBed.inject(BreadcrumbService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('updates the root language label without changing its route on add secondary language', () => {
    service.addBreadcrumbLevel('en-US', '/language');

    service.updateBreadcrumbLabel('/language', 'en-US / fr-FR');

    expect(service.getBreadcrumbs()[0].label).toBe('en-US / fr-FR');
    expect(service.getBreadcrumbs()[0].href).toBe('/language');
  });
});

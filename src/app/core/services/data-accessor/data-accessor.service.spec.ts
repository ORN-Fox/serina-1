import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { describe, beforeEach, it, expect } from 'vitest';

import { environment } from '@environment/environment';

import { Translation } from '@core/models/translation/translation.model';

import { DataAccessorService } from './data-accessor.service';

describe('DataAccessorService', () => {
  let httpClient: HttpClient;
  let httpTestingController: HttpTestingController;

  let service: DataAccessorService;

  beforeEach(() => {
    TestBed.configureTestingModule({
    imports: [],
    providers: [provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting()]
});

    // Inject the http service and test controller for each test
    httpClient = TestBed.inject(HttpClient);
    httpTestingController = TestBed.inject(HttpTestingController);

    service = TestBed.inject(DataAccessorService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('sends the original key when updating a renamed translation', () => {
    const translation = new Translation('old-key', ['Hello', 'Bonjour'], true);
    translation.handleKeyUpdate('new-key');

    service.updateTranslation(['en-US', 'fr-FR'], 'account', translation).subscribe();

    const request = httpTestingController.expectOne(`${environment.endPointApi}/translation/update`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body.translation).toMatchObject({
      key: 'new-key',
      originalKey: 'old-key',
      values: ['Hello', 'Bonjour']
    });
    request.flush({});
  });
});

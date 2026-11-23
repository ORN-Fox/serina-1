import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { TranslateModule } from '@ngx-translate/core';
import { describe, beforeEach, it, expect } from 'vitest';

import { LanguagesService } from '../../services/languages/languages.service';

import { TranslationsGroupsComponent } from './translations-groups.component';

describe('TranslationsGroupsComponent', () => {
  let httpClient: HttpClient;
  let httpTestingController: HttpTestingController;

  let component: TranslationsGroupsComponent;
  let fixture: ComponentFixture<TranslationsGroupsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
    declarations: [TranslationsGroupsComponent],
    imports: [MatDialogModule,
        MatSnackBarModule,
        TranslateModule.forRoot()],
    providers: [
        { provide: MatDialogRef, useValue: {} },
        { provide: MAT_DIALOG_DATA, useValue: [] },
        MatSnackBar,
        LanguagesService,
        provideHttpClient(withXhr(), withInterceptorsFromDi()),
        provideHttpClientTesting()
    ]
});

    // Inject the http service and test controller for each test
    httpClient = TestBed.inject(HttpClient);
    httpTestingController = TestBed.inject(HttpTestingController);

    fixture = TestBed.createComponent(TranslationsGroupsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

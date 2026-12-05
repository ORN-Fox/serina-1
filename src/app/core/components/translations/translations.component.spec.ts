import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { provideTranslateService, TranslatePipe } from '@ngx-translate/core';
import { of } from 'rxjs';
import { describe, beforeEach, it, expect, vi } from 'vitest';

import { DataAccessorService } from '@core/services/data-accessor/data-accessor.service';
import { LanguagesService } from '@core/services/languages/languages.service';
import { Translation } from '@core/models/translation/translation.model';

import { TranslationsComponent } from './translations.component';

@Component({
  selector: 'app-translation',
  template: '',
  standalone: false
})
class TranslationStubComponent {
  @Input() languages: string[];
  @Input() translation: Translation;

  @Output() TranslationComponentDidDeleteTranslationEvent = new EventEmitter<{ translation: Translation }>();
  @Output() TranslationComponentDidDuplicateTranslationEvent = new EventEmitter<{ translation: Translation }>();
  @Output() TranslationComponentDidGeneratePluralTranslationEvent = new EventEmitter<{ translation: Translation }>();
  @Output() TranslationComponentDidMoveTranslationEvent = new EventEmitter<{ translation: Translation }>();
  @Output() TranslationComponentDidSaveTranslationEvent = new EventEmitter<{ translation: Translation }>();
}

describe('TranslationsComponent', () => {
  let component: TranslationsComponent;
  let fixture: ComponentFixture<TranslationsComponent>;
  let createTranslation: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    createTranslation = vi.fn().mockReturnValue(of(undefined));

    await TestBed.configureTestingModule({
      declarations: [TranslationsComponent, TranslationStubComponent],
      imports: [
        MatButtonModule,
        MatCardModule,
        MatIconModule,
        MatTooltipModule,
        TranslatePipe
      ],
      providers: [
        { provide: MatDialog, useValue: {} },
        { provide: MatSnackBar, useValue: { open: () => undefined } },
        {
          provide: DataAccessorService,
          useValue: {
            createTranslation,
            updateTranslation: () => of(undefined),
            deleteTranslation: () => of(undefined)
          }
        },
        { provide: LanguagesService, useValue: { getLevelsConcatened: () => null } },
        provideTranslateService()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TranslationsComponent);
    component = fixture.componentInstance;
    component.languages = ['en-US', 'fr-FR'];
    component.translations = [];
    fixture.detectChanges();
  });

  it('keeps a newly saved translation visible after its key and saved state change', () => {
    component.addTranslation();
    const translation = component.translations[0];
    fixture.detectChanges();

    translation.key = 'greeting';
    translation.values = ['Hello'];

    component.saveTranslation(translation);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('app-translation').length).toBe(1);
    expect(createTranslation).toHaveBeenCalledWith(
      ['en-US', 'fr-FR'],
      null,
      expect.objectContaining({ key: 'greeting', values: ['Hello', ''] })
    );
    expect(translation.save).toBe(true);
  });
});

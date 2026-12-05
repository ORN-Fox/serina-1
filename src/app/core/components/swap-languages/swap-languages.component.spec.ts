import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { provideTranslateService, TranslatePipe } from '@ngx-translate/core';
import { describe, beforeEach, it, expect } from 'vitest';
import { of } from 'rxjs';

import { DataAccessorService } from '@core/services/data-accessor/data-accessor.service';

import { SwapLanguagesComponent } from './swap-languages.component';

describe('SwapLanguagesComponent', () => {
  let component: SwapLanguagesComponent;
  let fixture: ComponentFixture<SwapLanguagesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SwapLanguagesComponent],
      imports: [
        MatButtonModule,
        MatFormFieldModule,
        MatIconModule,
        MatInputModule,
        MatSelectModule,
        MatSnackBarModule,
        MatTooltipModule,
        TranslatePipe
      ],
      providers: [{
        provide: DataAccessorService,
        useValue: {
          getLanguages: () => of([
            { code: 'en-US' },
            { code: 'fr-FR' },
            { code: 'es-ES' }
          ])
        }
      }, provideTranslateService()]
    })
      .compileComponents();

    fixture = TestBed.createComponent(SwapLanguagesComponent);
    fixture.componentRef.setInput('languageCode', 'en-US');
    fixture.detectChanges();
    component = fixture.componentInstance;
  });

  it('only offers languages other than the primary language', () => {
    expect(component.languagesForSwap.map(language => language.code)).toEqual(['fr-FR', 'es-ES']);
  });

  it('allows confirming a selected language and swapping only an active pair', () => {
    component.selectedSecondLanguageCode = 'fr-FR';

    expect(component.canConfirmSecondLanguage()).toBe(true);
    expect(component.canSwapLanguages()).toBe(false);

    fixture.componentRef.setInput('secondLanguageCode', 'fr-FR');
    fixture.detectChanges();
    expect(component.canSwapLanguages()).toBe(true);
  });

  it('allows clearing an existing secondary language', () => {
    fixture.componentRef.setInput('secondLanguageCode', 'fr-FR');
    fixture.detectChanges();
    component.selectedSecondLanguageCode = '';

    expect(component.canConfirmSecondLanguage()).toBe(true);
  });
});

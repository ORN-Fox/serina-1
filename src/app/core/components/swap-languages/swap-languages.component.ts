import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy, OnChanges, OnInit, SimpleChanges, inject } from '@angular/core';
import { MatSelectChange } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';

import { DataAccessorService } from '@core/services/data-accessor/data-accessor.service';

@Component({
  selector: 'app-swap-languages',
  templateUrl: './swap-languages.component.html',
  styleUrls: ['./swap-languages.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class SwapLanguagesComponent implements OnInit, OnChanges {

  readonly dataAccessorService = inject(DataAccessorService);
  readonly snackBarService = inject(MatSnackBar);
  readonly translateService = inject(TranslateService);

  @Input() languageCode: string = '';
  @Input() secondLanguageCode: string = '';
  @Input() disabledSwap: boolean = false;
  
  @Output() swapLanguagesEvent: EventEmitter<void> = new EventEmitter();
  @Output() confirmSecondLanguageEvent: EventEmitter<{ languageCode: string }> = new EventEmitter();
  
  selectedSecondLanguageCode: string = '';
  languagesForSwap: { code: string }[] = [];
  private availableLanguages: { code: string }[] = [];
  
  ngOnInit() {
    this.getLanguages();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['secondLanguageCode']) {
      this.selectedSecondLanguageCode = this.secondLanguageCode;
    }
    if (changes['languageCode']) {
      this.updateLanguagesForSwap();
    }
  }

  getLanguages() {
    this.dataAccessorService.getLanguages().subscribe({
      next: (languagesJson) => {
        this.availableLanguages = languagesJson.map(language => ({ code: language.code }));
        this.updateLanguagesForSwap();
      },
      error: (response) => {
        this.languagesForSwap = [];
        this.snackBarService.open(this.translateService.instant('commons.toast.loadLanguages.fail'), undefined, { panelClass: 'app-notification-error' });
        console.error('Unable to retrieve languages for swap', response);
      }
    });
  }

  onSecondLanguageCodeChange(event: MatSelectChange<string>) {
    this.selectedSecondLanguageCode = event.value;
  }

  canConfirmSecondLanguage(): boolean {
    return !this.disabledSwap
      && (this.selectedSecondLanguageCode !== '' || this.secondLanguageCode !== '');
  }

  canSwapLanguages(): boolean {
    return !this.disabledSwap && this.secondLanguageCode !== '';
  }

  swapLanguages() {
    this.swapLanguagesEvent.emit();
  }

  confirmSecondLanguage() {
    this.confirmSecondLanguageEvent.emit({ languageCode: this.selectedSecondLanguageCode });
  }

  private updateLanguagesForSwap() {
    this.languagesForSwap = this.availableLanguages.filter(language => language.code !== this.languageCode);
  }
}

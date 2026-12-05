import { clone, cloneDeep } from "lodash";

export class Translation {

    key: string;
    values: string[];
    save: boolean;
    modified: boolean;

    // local data
    savedKey: string;
    savedValues: string[];

    constructor(
        key: string,
        values: string[] = [],
        save: boolean = false,
        modified: boolean = false
    ) {
        this.key = key;
        this.values = values;
        this.save = save;
        this.modified = modified;

        this.setSavedValues();
    }

    duplicate(): Translation {
        let duplicateTranslation = new Translation(`${this.key}_copy`, cloneDeep(this.values));
        return duplicateTranslation;
    }

    generatePlural(): Translation {
        let pluralTranslation = new Translation(`${this.key}_plural`, cloneDeep(this.values));
        return pluralTranslation;
    }

    handleKeyUpdate(key: string) {
        this.key = key;
        this.modified = this.hasChanges();
    }

    handleValueUpdate(valueIndex: number, value: string) {
        this.values[valueIndex] = value;
        this.modified = this.hasChanges();
    }

    applySave() {
        this.save = true;
        this.modified = false;
        this.setSavedValues();
    }

    resetSavedValues() {
        this.modified = false;
        this.setSavedValues();
    }

    isValid(): boolean {
        return this.key !== '' && this.values[0] !== '';
    }

    shouldDisplaySaveAction(): boolean {
        return !this.save || this.modified;
    }

    shouldDisableSaveAction(): boolean {
        return !this.isValid();
    }

    shouldDisabledDuplicateGeneralPluralMoveActions(): boolean {
        return !this.save || this.modified;
    }

    private hasChanges(): boolean {
        return this.key !== this.savedKey
            || this.values.length !== this.savedValues.length
            || this.values.some((value, index) => value !== this.savedValues[index]);
    }

    private setSavedValues() {
        this.savedKey = clone(this.key);
        this.savedValues = cloneDeep(this.values);
    }

}
import { LightningElement, api } from 'lwc';
import findCasesBySubject from '@salesforce/apex/AccountCasesController.findCasesBySubject';

const COLUMNS = [
    { label: 'Sujet', fieldName: 'Subject', type: 'text' },
    { label: 'Statut', fieldName: 'Status', type: 'text' },
    { label: 'Priorité', fieldName: 'Priority', type: 'text' },
];

export default class AccountCaseSearchComponent extends LightningElement {
    @api recordId;
    cases;
    error;
    searchTerm = '';
    isLoading = false;
    columns = COLUMNS;

    get hasCases() {
        return this.cases?.length > 0;
    }

    get showNoResults() {
        return Array.isArray(this.cases) && this.cases.length === 0;
    }

    updateSearchTerm(event) {
        this.searchTerm = event.target.value;
    }

    handleSearch() {
        if (!this.recordId || this.isLoading) {
            return;
        }

        if (!this.searchTerm.trim()) {
            this.cases = undefined;
            this.error = 'Veuillez saisir un sujet à rechercher.';
            return;
        }

        this.isLoading = true;
        this.cases = undefined;
        this.error = undefined;

        return findCasesBySubject({ accountId: this.recordId, subjectSearchTerm: this.searchTerm })
            .then(result => {
                this.cases = result;
            })
            .catch(error => {
                this.error = error?.body?.message || 'Une erreur est survenue lors de la recherche des cas.';
            })
            .finally(() => {
                this.isLoading = false;
            });
    }
}

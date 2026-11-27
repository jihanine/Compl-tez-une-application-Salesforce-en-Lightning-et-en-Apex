import { LightningElement, api, wire } from 'lwc';
import { refreshApex } from '@salesforce/apex';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import getOpportunities from '@salesforce/apex/AccountOpportunitiesController.getOpportunities';

export default class AccountOpportunitiesViewer extends LightningElement {
    @api recordId;
    opportunities;
    error; // Reste undefined sans erreur afin que le template n'affiche pas l'alerte.
    wiredOpportunitiesResult; 
    isLoading = false;

    get isRefreshDisabled() {
        return !this.wiredOpportunitiesResult || this.isLoading;
    }
    columns = [
        { label: 'Nom Opportunité', fieldName: 'Name', type: 'text' },
        { label: 'Montant', fieldName: 'Amount', type: 'currency' },
        { label: 'Date de Clôture', fieldName: 'CloseDate', type: 'date' },
        { label: 'Phase', fieldName: 'StageName', type: 'text' }
    ];

   
    // Le contrôleur Apex attend accountId ; la page fournit l'identifiant sous recordId.
    @wire(getOpportunities, { accountId: '$recordId' })
    wiredOpportunities(result) {
        this.wiredOpportunitiesResult = result; // On conserve le résultat complet pour refreshApex
        const { error, data } = result;
        if (data) {
            this.opportunities = data;
            this.error = undefined;
        } else if (error) {
            this.error = error;
            this.opportunities = [];
        }
    }

    handleRafraichir() {
        if (this.isRefreshDisabled) {
            return;
        }

       
        this.isLoading = true;
        return refreshApex(this.wiredOpportunitiesResult)
            .then(() => {
                this.dispatchEvent(new ShowToastEvent({
                    title: 'Actualisation terminée',
                    message: 'Les opportunités du compte ont été actualisées.',
                    variant: 'success'
                }));
            })
            .catch(() => {
                this.dispatchEvent(new ShowToastEvent({
                    title: 'Échec de l’actualisation',
                    message: 'Impossible d’actualiser les opportunités. Réessayez.',
                    variant: 'error'
                }));
            })
            .finally(() => {
                this.isLoading = false;
            });
    }
}

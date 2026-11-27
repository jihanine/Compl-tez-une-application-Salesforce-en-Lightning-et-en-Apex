public with sharing class AccountCasesController {
    @AuraEnabled
    public static List<Case> findCasesBySubject(Id accountId, String subjectSearchTerm) {
        if (accountId == null) {
            return new List<Case>();
        }

        String searchTerm = subjectSearchTerm == null ? '' : subjectSearchTerm.trim();
        if (searchTerm == '') {
            return new List<Case>();
        }

        searchTerm = searchTerm.replace('\\', '\\\\').replace('%', '\\%').replace('_', '\\_');
        String subjectPattern = '%' + searchTerm + '%';

        return [
            SELECT Id, CaseNumber, Subject, Status, Priority
            FROM Case
            WHERE AccountId = :accountId AND Subject LIKE :subjectPattern
            ORDER BY CreatedDate DESC
        ];
    }
}

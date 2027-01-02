# Requirements checklist: special-link-registry

- [x] Every requirement has a numbered FR id and an AC that a check verifies.
- [x] Plan names the test layer and the files or areas touched.
- [x] Tasks cover every FR (and AC) and are checked before Status: Implemented.
- [x] Mockups, research notes and evaluation reports are tracked under this spec folder.
- [x] Spec review recorded in `spec-review.md` (advisory; `flow-spec-reviewer` dispatched before implementation).
- [x] Linked checks/tests pass and `npm run gate` is green.
- [x] Linked-content registry rows and generated projection cover exactly the 10 diagram rows plus spreadsheet/office/pdf/html without duplicating diagram engine fields.
- [x] Non-diagram custom-editor contributions and graph view types derive from the registry; renderer id/extension registration parity and stale standalone-link guidance are checked by tests.

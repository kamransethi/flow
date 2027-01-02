# Requirements checklist: special-link-registry

- [ ] Every requirement has a numbered FR id and an AC that a check verifies.
- [ ] Plan names the test layer and the files or areas touched.
- [ ] Tasks cover every FR (and AC) and are checked before Status: Implemented.
- [ ] Mockups, research notes and evaluation reports are tracked under this spec folder.
- [x] Spec review recorded in `spec-review.md` (advisory; `flow-spec-reviewer` dispatched before implementation).
- [ ] Linked checks/tests pass and `npm run gate` is green.
- [ ] Linked-content registry rows and generated projection cover exactly the 10 diagram rows plus spreadsheet/office/pdf/html without duplicating diagram engine fields.
- [ ] Non-diagram custom-editor contributions and graph view types derive from the registry; renderer id/extension registration parity and stale standalone-link guidance are checked by tests.

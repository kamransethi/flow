# Requirements checklist: intel-ctrl-harness

- [x] Every requirement has a numbered FR id and an AC that a check verifies.
- [x] Plan names the test layer and the files or areas touched.
- [x] Tasks cover every FR (and AC) and are checked before Status: Implemented.
- [x] Mockups, research notes and evaluation reports are tracked under this spec folder.
- [x] Spec review recorded in `spec-review.md` (advisory; `flow-spec-reviewer` dispatched before implementation).
- [x] Linked checks/tests pass and `npm run gate` is green.
- [x] Flow Intel freshness is advisory only and never blocks `session:start`, `gate` or `feature:finish`.
- [x] `lane:brief` exits 0 with preamble + brief when Flow Intel is unreachable.
- [x] Rule, lane contract and section index resolve under `npm run lint:docs`.
- [x] The change itself has a valid `review.md` and a green gate on the committed HEAD.

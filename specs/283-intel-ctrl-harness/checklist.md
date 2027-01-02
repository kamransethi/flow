# Requirements checklist: intel-ctrl-harness

- [ ] Every requirement has a numbered FR id and an AC that a check verifies.
- [ ] Plan names the test layer and the files or areas touched.
- [ ] Tasks cover every FR (and AC) and are checked before Status: Implemented.
- [ ] Mockups, research notes and evaluation reports are tracked under this spec folder.
- [ ] Spec review recorded in `spec-review.md` (advisory; `flow-spec-reviewer` dispatched before implementation).
- [ ] Linked checks/tests pass and `npm run gate` is green.
- [ ] FlowIntel freshness is advisory only and never blocks `session:start`, `gate` or `feature:finish`.
- [ ] `lane:brief` exits 0 with preamble + brief when FlowIntel is unreachable.
- [ ] Rule, lane contract and section index resolve under `npm run lint:docs`.
- [ ] The change itself has a valid `review.md` and a green gate on the committed HEAD.

# Tapped's data against a web-browsing model

Frozen before either arm ran. `key.json` holds 26 student questions and, for each, what a correct answer must say (`must`) and the mistakes it must not make (`must_not`).

Each key item comes from an official page and was checked two ways:
- A quote from that page in Tapped's data matches the cached page word for word, per `pipeline/recheck --cached`.
- Five agents that had not seen Tapped's data re-read the official pages live on 2026-12-05.

The re-read confirmed every item except three: the SGA vendor rule (Q08), the SGA yearly cap (Q11, from a PDF the re-read could not open) and SBIR eligibility (Q26). Those three rest on the rechecked quote alone.

Results are added below this line after the runs.

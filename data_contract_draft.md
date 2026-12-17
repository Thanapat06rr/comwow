# Data Contract — DRAFT

Status: DRAFT — Not final dashboard data
Source file: 4_smoking_driking_dataset.csv
Version: draft-cell6-v1
Technical verification: PASS
Quality checks failed: 0
Rows: 202159
Columns: 25
Grain: One health observation record
Primary record key: record_id
Person-level uniqueness: NOT_VERIFIED
Missing representation: Empty CSV field
Source date coverage: Not available

## Schema

| Field | Logical type |
| --- | --- |
| record_id | string |
| sex | category |
| age | Int64 |
| height | Int64 |
| weight | Int64 |
| waistline | Float64 |
| sight_left | Float64 |
| sight_right | Float64 |
| hear_left | category |
| hear_right | category |
| SBP | Float64 |
| DBP | Float64 |
| BLDS | Float64 |
| tot_chole | Float64 |
| HDL_chole | Float64 |
| LDL_chole | Float64 |
| triglyceride | Float64 |
| hemoglobin | Float64 |
| urine_protein | category |
| serum_creatinine | Float64 |
| SGOT_AST | Float64 |
| SGOT_ALT | Float64 |
| gamma_GTP | Float64 |
| SMK_stat_type_cd | category |
| DRK_YN | category |

## Observed category codes

Code meanings are not yet confirmed.

- sex: ['Female', 'Male']
- DRK_YN: ['N', 'Y']
- hear_left: [1, 2]
- hear_right: [1, 2]
- urine_protein: [1, 2, 3, 4, 5, 6]
- SMK_stat_type_cd: [1, 2, 3]

## Cleaning policy

- Exact duplicate source rows removed.
- Non-positive height converted to missing.
- Unverified zero age quarantined as missing.
- Original missing values retained.
- Statistical outliers retained.
- Special values retained for review.
- Source units are not yet verified.
- Record ID is not a person identifier.

## Handoff restrictions

- Use this CSV for local dashboard development.
- Do not treat draft numbers as final KPIs.
- Do not publish individual health records without authorization.
- Keep field names unchanged.
- Await the final validated data package.
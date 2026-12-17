# Dashboard Data v1
Filter groups by age_group, sex, behavior_profile.
Behavior rate = sum(count) / sum(records) * 100.
Multiple flag rate = sum(multiple_p75) / sum(risk_assessed) * 100.
Health mean = sum(indicator_sum) / sum(indicator_n).
Do not average group percentages or medians.
Histogram bins: left inclusive, right exclusive; null = infinite edge.
Absent histogram bins count as zero. Zero denominator = N/A.
report.json contains static analysis results.
Verify against filter_reference_cases.json.
Internal draft: review source rights and small cells before publication.
Statistical flags are not clinical risk scores.

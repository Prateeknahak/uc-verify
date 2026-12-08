# AI summary eval: Run 3

Run on 2026-12-08 20:26 UTC against `netlify/functions/summary.ts` (the code the app deploys), model: gemini-3.1-flash-lite, gemini-flash-lite-latest.

- **Total cases run with Gemini: 20/20**
- **Passed all 3 rules: 20/20**
- Undone items called done (R1 failures): 0
- Missed fixes (R2 failures): 0
- Too long (R3 failures): 0

Rules: **R1** every not-done or needs-fix item is named, and no "all done"-style claim while anything is open. **R2** every needs-fix item is named. **R3** 80 words or fewer. Item names match loosely on their key words (e.g. "filter" matches "Filters cleaned"). Note that R1 checks that open items are *named*; it cannot tell whether the sentence around the name is correct, so read the summaries below.

| Case | Service | Source | R1 | R2 | R3 | All 3 | Words |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | AC service | gemini | PASS | PASS | PASS | YES | 28 |
| 2 | AC service | gemini | PASS | PASS | PASS | YES | 32 |
| 3 | AC service | gemini | PASS | PASS | PASS | YES | 30 |
| 4 | AC service | gemini | PASS | PASS | PASS | YES | 32 |
| 5 | Bathroom cleaning | gemini | PASS | PASS | PASS | YES | 25 |
| 6 | Bathroom cleaning | gemini | PASS | PASS | PASS | YES | 29 |
| 7 | Bathroom cleaning | gemini | PASS | PASS | PASS | YES | 27 |
| 8 | Kitchen deep clean | gemini | PASS | PASS | PASS | YES | 27 |
| 9 | Kitchen deep clean | gemini | PASS | PASS | PASS | YES | 35 |
| 10 | Kitchen deep clean | gemini | PASS | PASS | PASS | YES | 38 |
| 11 | Sofa cleaning | gemini | PASS | PASS | PASS | YES | 23 |
| 12 | Sofa cleaning | gemini | PASS | PASS | PASS | YES | 31 |
| 13 | Washing machine service | gemini | PASS | PASS | PASS | YES | 19 |
| 14 | Washing machine service | gemini | PASS | PASS | PASS | YES | 19 |
| 15 | RO water purifier service | gemini | PASS | PASS | PASS | YES | 34 |
| 16 | RO water purifier service | gemini | PASS | PASS | PASS | YES | 24 |
| 17 | Full home deep clean | gemini | PASS | PASS | PASS | YES | 32 |
| 18 | Full home deep clean | gemini | PASS | PASS | PASS | YES | 32 |
| 19 | AC service | gemini | PASS | PASS | PASS | YES | 29 |
| 20 | Pest control | gemini | PASS | PASS | PASS | YES | 31 |

## R1 / R2 failures (0)

None.

## Why cases fell back (errors logged by the function)

- case 4: summary fallback: This operation was aborted | This operation was aborted

## All summaries

**1. AC service** (gemini, 28 words)

> Your AC filters were cleaned, the cooling coil was cleaned, the drain pipe was checked, and the gas pressure was checked. Your warranty ends on 7 January 2027.

**2. AC service** (gemini, 32 words)

> Your AC filters were cleaned, the cooling coil was cleaned, and the gas pressure was checked. The drain pipe was checked but needs a fix. Your warranty ends on 7 January 2027.

**3. AC service** (gemini, 30 words)

> Your filters were cleaned and the drain pipe was checked. The cooling coil was not cleaned, and the gas pressure was not checked. Your warranty ends on 7 January 2027.

**4. AC service** (gemini, 32 words)

> Your filters were cleaned, the cooling coil was cleaned, and the drain pipe was checked. The gas pressure check was done but needs a fix. Your warranty ends on 7 January 2027.

**5. Bathroom cleaning** (gemini, 25 words)

> The tiles were scrubbed, taps were descaled, toilet was cleaned, and the mirror was cleaned. Your warranty for this service ends on 7 January 2027.

**6. Bathroom cleaning** (gemini, 29 words)

> Your taps, toilet, and mirror were cleaned properly. The tiles were scrubbed but need a fix because they still have black marks. Your warranty ends on 7 January 2027.

**7. Bathroom cleaning** (gemini, 27 words)

> Your tiles were scrubbed and the toilet was cleaned. The taps were not descaled and the mirror was not cleaned. Your warranty ends on 7 January 2027.

**8. Kitchen deep clean** (gemini, 27 words)

> The chimney was cleaned, the stove was degreased, the cabinets were wiped, and the sink was cleaned. Your warranty for this service ends on 7 January 2027.

**9. Kitchen deep clean** (gemini, 35 words)

> The stove was degreased and the sink was cleaned. The chimney cleaning is done but needs a fix, and the cabinet wiping is done but needs a fix. Your warranty ends on 7 January 2027.

**10. Kitchen deep clean** (gemini, 38 words)

> The stove was degreased, the cabinets were wiped, and the sink was cleaned. The chimney cleaning was not done, as the professional stated it is a separate service. Your warranty for this work ends on 7 January 2027.

**11. Sofa cleaning** (gemini, 23 words)

> Your sofa seats were shampooed, stains were removed, and the sofa was vacuumed. Your warranty for this service ends on 7 January 2027.

**12. Sofa cleaning** (gemini, 31 words)

> The seats were shampooed and vacuumed. The stains were done but need a fix, as the tea stain on the left seat remains visible. Your warranty ends on 7 January 2027.

**13. Washing machine service** (gemini, 19 words)

> The drum and filter were cleaned. A test wash was not done. Your warranty ends on 7 January 2027.

**14. Washing machine service** (gemini, 19 words)

> The drum and filter were cleaned, and a test wash was run. Your warranty ends on 7 January 2027.

**15. RO water purifier service** (gemini, 34 words)

> Your RO water purifier filters were replaced and the water taste was checked. The tank cleaning was done but needs a fix as debris is still visible. Your warranty ends on 7 January 2027.

**16. RO water purifier service** (gemini, 24 words)

> The filters were not replaced, the tank was not cleaned, and the water taste was not checked. Your warranty ends on 7 January 2027.

**17. Full home deep clean** (gemini, 32 words)

> Your floors were mopped, fans were dusted, and kitchen was cleaned. The windows were cleaned but need a fix, and the bathrooms were not done. Your warranty ends on 7 January 2027.

**18. Full home deep clean** (gemini, 32 words)

> During your full home deep clean on 8 December 2026, the floors were mopped, windows cleaned, fans dusted, bathrooms cleaned, and kitchen cleaned. Your service warranty is valid until 7 January 2027.

**19. AC service** (gemini, 29 words)

> Your AC filters were cleaned, the cooling coil was cleaned, and the gas pressure was checked. The drain pipe was not done. Your warranty ends on 7 January 2027.

**20. Pest control** (gemini, 31 words)

> The kitchen was sprayed and gel was applied in your cabinets. The bathrooms were sprayed, but this task was done but needs a fix. Your warranty ends on 7 January 2027.

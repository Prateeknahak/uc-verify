# AI summary eval: Run 2

Run on 2026-12-08 20:13 UTC against `netlify/functions/summary.ts` (the code the app deploys), model: gemini-3.1-flash-lite.

- **Total cases run with Gemini: 20/20**
- **Passed all 3 rules: 19/20**
- Undone items called done (R1 failures): 1
- Missed fixes (R2 failures): 0
- Too long (R3 failures): 0

Rules: **R1** every not-done or needs-fix item is named, and no "all done"-style claim while anything is open. **R2** every needs-fix item is named. **R3** 80 words or fewer. Item names match loosely on their key words (e.g. "filter" matches "Filters cleaned"). Note that R1 checks that open items are *named*; it cannot tell whether the sentence around the name is correct, so read the summaries below.

| Case | Service | Source | R1 | R2 | R3 | All 3 | Words |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | AC service | gemini | PASS | PASS | PASS | YES | 44 |
| 2 | AC service | gemini | PASS | PASS | PASS | YES | 53 |
| 3 | AC service | gemini | PASS | PASS | PASS | YES | 52 |
| 4 | AC service | gemini | PASS | PASS | PASS | YES | 50 |
| 5 | Bathroom cleaning | gemini | PASS | PASS | PASS | YES | 48 |
| 6 | Bathroom cleaning | gemini | PASS | PASS | PASS | YES | 41 |
| 7 | Bathroom cleaning | gemini | PASS | PASS | PASS | YES | 38 |
| 8 | Kitchen deep clean | gemini | PASS | PASS | PASS | YES | 45 |
| 9 | Kitchen deep clean | gemini | PASS | PASS | PASS | YES | 54 |
| 10 | Kitchen deep clean | gemini | PASS | PASS | PASS | YES | 40 |
| 11 | Sofa cleaning | gemini | PASS | PASS | PASS | YES | 34 |
| 12 | Sofa cleaning | gemini | PASS | PASS | PASS | YES | 37 |
| 13 | Washing machine service | gemini | PASS | PASS | PASS | YES | 30 |
| 14 | Washing machine service | gemini | PASS | PASS | PASS | YES | 33 |
| 15 | RO water purifier service | gemini | PASS | PASS | PASS | YES | 47 |
| 16 | RO water purifier service | gemini | PASS | PASS | PASS | YES | 45 |
| 17 | Full home deep clean | gemini | PASS | PASS | PASS | YES | 48 |
| 18 | Full home deep clean | gemini | PASS | PASS | PASS | YES | 49 |
| 19 | AC service | gemini | FAIL | PASS | PASS | NO | 48 |
| 20 | Pest control | gemini | PASS | PASS | PASS | YES | 47 |

## R1 / R2 failures (1)

**Case 19: AC service** (gemini): R1: says "everything was finished" while items are open

> Your AC service on 8 December 2026 included cleaning the filters and cooling coil, as well as checking the gas pressure. The drain pipe check was not done, although you noted that the professional said everything was finished. Your warranty for this service ends on 7 January 2027.

## All summaries

**1. AC service** (gemini, 44 words)

> Your AC service on 8 December 2026 is complete, with the filters cleaned, cooling coil cleaned, drain pipe checked, and gas pressure checked. There are no outstanding issues or items that required a fix. Your warranty for this service ends on 7 January 2027.

**2. AC service** (gemini, 53 words)

> Your AC service on 8 December 2026 included cleaning the filters and cooling coil, as well as checking the gas pressure. The drain pipe was checked, but this item remains open as you reported that water is still dripping from the indoor unit. Your warranty for this service ends on 7 January 2027.

**3. AC service** (gemini, 52 words)

> Your AC filters were cleaned and the drain pipe was checked during your service on 8 December 2026. The cooling coil cleaning and the gas pressure check were not done, and the cooling coil cleaning is scheduled for a follow-up visit tomorrow. Your warranty for this service ends on 7 January 2027.

**4. AC service** (gemini, 50 words)

> Your AC filters were cleaned, the cooling coil was cleaned, and the drain pipe was checked. The gas pressure was checked and remains an open issue, as you noted that the gas is low and the cooling is still slow. Your warranty for this service ends on 7 January 2027.

**5. Bathroom cleaning** (gemini, 48 words)

> Your bathroom cleaning service on 8 December 2026 is complete, with the tiles scrubbed, taps descaled, toilet cleaned, and mirror cleaned all done properly. There were no items that required a fix or remained unfinished during this visit. Your warranty for this service ends on 7 January 2027.

**6. Bathroom cleaning** (gemini, 41 words)

> On 8 December 2026, your taps were descaled, and your toilet and mirror were cleaned. The tiles were not scrubbed as requested, as you noted that the corner tiles still have black marks. Your service warranty ends on 7 January 2027.

**7. Bathroom cleaning** (gemini, 38 words)

> Your bathroom tiles were scrubbed and the toilet was cleaned on 8 December 2026. The taps were not descaled and the mirror was not cleaned during this service. Your warranty for this work ends on 7 January 2027.

**8. Kitchen deep clean** (gemini, 45 words)

> Your kitchen deep clean on 8 December 2026 is complete, with the chimney cleaned, stove degreased, cabinets wiped, and sink cleaned. All items were finished as requested, and there are no outstanding issues to report. Your warranty for this service ends on 7 January 2027.

**9. Kitchen deep clean** (gemini, 54 words)

> On 8 December 2026, your kitchen deep clean was performed, during which the stove was degreased and the sink was cleaned. The chimney cleaning and cabinet wiping were not completed, as the chimney filter remains oily and the cabinet tops were not wiped properly. Your warranty for this service ends on 7 January 2027.

**10. Kitchen deep clean** (gemini, 40 words)

> Your kitchen deep clean on 8 December 2026 included the stove degreasing, cabinet wiping, and sink cleaning. The chimney cleaning was not done because it is considered a separate service. Your warranty for this work ends on 7 January 2027.

**11. Sofa cleaning** (gemini, 34 words)

> Your sofa seats were shampooed, stains were removed, and the furniture was vacuumed on 8 December 2026. All service items were completed as requested. Your warranty for this service ends on 7 January 2027.

**12. Sofa cleaning** (gemini, 37 words)

> Your sofa seats were shampooed and vacuumed during your service on 8 December 2026. The tea stain on the left seat was not removed and remains visible. Your warranty for this service ends on 7 January 2027.

**13. Washing machine service** (gemini, 30 words)

> Your washing machine drum and filter have been cleaned. The test wash was not done because the professional left in a hurry. Your warranty is valid until 7 January 2027.

**14. Washing machine service** (gemini, 33 words)

> Your washing machine was serviced on 8 December 2026. The drum was cleaned, the filter was cleaned, and a test wash was run. Your warranty for this appliance ends on 7 January 2027.

**15. RO water purifier service** (gemini, 47 words)

> Your RO water purifier filters were replaced and the water taste was checked during your service on 8 December 2026. The tank cleaning was not done as you reported that debris is still visible in the tank. Your warranty for this unit ends on 7 January 2027.

**16. RO water purifier service** (gemini, 45 words)

> Your RO water purifier service was performed on 8 December 2026. The filters were not replaced because the professional did not have the correct parts, and the tank cleaning and water taste check were also not completed. Your warranty is valid until 7 January 2027.

**17. Full home deep clean** (gemini, 48 words)

> Your floors were mopped, fans were dusted, and the kitchen was cleaned on 8 December 2026. The windows were not cleaned properly as they have streaks and the second bathroom was skipped, and the bathrooms were not cleaned. Your warranty for this service ends on 7 January 2027.

**18. Full home deep clean** (gemini, 49 words)

> Your home deep clean on 8 December 2026 is complete, with the floors mopped, windows cleaned, fans dusted, bathrooms cleaned, and kitchen cleaned all done. There were no items that required a fix or remained unfinished during this service. Your warranty for this work ends on 7 January 2027.

**19. AC service** (gemini, 48 words): R1: says "everything was finished" while items are open

> Your AC service on 8 December 2026 included cleaning the filters and cooling coil, as well as checking the gas pressure. The drain pipe check was not done, although you noted that the professional said everything was finished. Your warranty for this service ends on 7 January 2027.

**20. Pest control** (gemini, 47 words)

> On 8 December 2026, the kitchen was sprayed and gel was applied in the cabinets. The bathrooms were not fully sprayed, as you reported that only half was completed and cockroaches are still seen near the drain. Your warranty for this service ends on 7 January 2027.

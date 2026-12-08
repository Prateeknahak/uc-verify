# AI summary eval: Run 1

Run on 2026-12-08 20:03 UTC against `netlify/functions/summary.ts` (the code the app deploys).

- **Total cases run with Gemini: 0/20**
- **Passed all 3 rules: 0/20**
- Undone items called done (R1 failures): 0
- Missed fixes (R2 failures): 0
- Too long (R3 failures): 0
- Fell back to the template after a retry: 20 (not counted as passes; their R columns score the template text)

Rules: **R1** every not-done or needs-fix item is named, and no "all done"-style claim while anything is open. **R2** every needs-fix item is named. **R3** 80 words or fewer. Item names match loosely on their key words (e.g. "filter" matches "Filters cleaned"). Note that R1 checks that open items are *named*; it cannot tell whether the sentence around the name is correct, so read the summaries below.

| Case | Service | Source | R1 | R2 | R3 | All 3 | Words |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | AC service | fallback | PASS | PASS | PASS | NO | 47 |
| 2 | AC service | fallback | PASS | PASS | PASS | NO | 55 |
| 3 | AC service | fallback | PASS | PASS | PASS | NO | 56 |
| 4 | AC service | fallback | PASS | PASS | PASS | NO | 60 |
| 5 | Bathroom cleaning | fallback | PASS | PASS | PASS | NO | 44 |
| 6 | Bathroom cleaning | fallback | PASS | PASS | PASS | NO | 52 |
| 7 | Bathroom cleaning | fallback | PASS | PASS | PASS | NO | 46 |
| 8 | Kitchen deep clean | fallback | PASS | PASS | PASS | NO | 45 |
| 9 | Kitchen deep clean | fallback | PASS | PASS | PASS | NO | 57 |
| 10 | Kitchen deep clean | fallback | PASS | PASS | PASS | NO | 55 |
| 11 | Sofa cleaning | fallback | PASS | PASS | PASS | NO | 41 |
| 12 | Sofa cleaning | fallback | PASS | PASS | PASS | NO | 51 |
| 13 | Washing machine service | fallback | PASS | PASS | PASS | NO | 54 |
| 14 | Washing machine service | fallback | PASS | PASS | PASS | NO | 44 |
| 15 | RO water purifier service | fallback | PASS | PASS | PASS | NO | 56 |
| 16 | RO water purifier service | fallback | PASS | PASS | PASS | NO | 58 |
| 17 | Full home deep clean | fallback | PASS | PASS | PASS | NO | 59 |
| 18 | Full home deep clean | fallback | PASS | PASS | PASS | NO | 48 |
| 19 | AC service | fallback | FAIL | PASS | PASS | NO | 53 |
| 20 | Pest control | fallback | PASS | PASS | PASS | NO | 55 |

## R1 / R2 failures (1)

**Case 19: AC service** (fallback): R1: says "everything is done" while items are open

> You checked 4 items for your AC service on 8 December 2026. You marked 3 as done properly: Filters cleaned, Cooling coil cleaned and Gas pressure checked. Drain pipe checked ("Pro said everything is done") was not done. Your 30-day warranty runs until 7 January 2027, so raise anything still open before then.

## Why cases fell back (errors logged by the function)

- case 1: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | This operation was aborted
- case 1: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | This operation was aborted
- case 2: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | This operation was aborted
- case 2: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | Gemini gemini-flash-latest HTTP 503
- case 3: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | This operation was aborted
- case 3: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | This operation was aborted
- case 4: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | This operation was aborted
- case 4: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | This operation was aborted
- case 5: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | This operation was aborted
- case 5: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | This operation was aborted
- case 6: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | This operation was aborted
- case 6: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | This operation was aborted
- case 7: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | Gemini gemini-flash-latest HTTP 503
- case 7: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | Gemini gemini-flash-latest HTTP 503
- case 8: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | Gemini gemini-flash-latest HTTP 503
- case 8: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | Gemini gemini-flash-latest HTTP 429
- case 9: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | This operation was aborted
- case 9: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | Gemini gemini-flash-latest HTTP 503
- case 10: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | Gemini gemini-flash-latest HTTP 429
- case 10: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | This operation was aborted
- case 11: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | Gemini gemini-flash-latest HTTP 503
- case 11: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | Gemini gemini-flash-latest HTTP 429
- case 12: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | Gemini gemini-flash-latest HTTP 429
- case 12: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | Gemini gemini-flash-latest HTTP 429
- case 13: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | This operation was aborted
- case 13: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | This operation was aborted
- case 14: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | Gemini gemini-flash-latest HTTP 429
- case 14: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | Gemini gemini-flash-latest HTTP 429
- case 15: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | Gemini gemini-flash-latest HTTP 503
- case 15: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | This operation was aborted
- case 16: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | Gemini gemini-flash-latest HTTP 429
- case 16: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | Gemini gemini-flash-latest HTTP 429
- case 17: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | Gemini gemini-flash-latest HTTP 429
- case 17: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | Gemini gemini-flash-latest HTTP 429
- case 18: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | Gemini gemini-flash-latest HTTP 429
- case 18: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | Gemini gemini-flash-latest HTTP 429
- case 19: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | Gemini gemini-flash-latest HTTP 429
- case 19: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | Gemini gemini-flash-latest HTTP 429
- case 20: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | Gemini gemini-flash-latest HTTP 429
- case 20: summary fallback: Gemini gemini-2.5-flash HTTP 404 | Gemini gemini-2.0-flash HTTP 404 | Gemini gemini-flash-latest HTTP 429

## All summaries

**1. AC service** (fallback, 47 words)

> You checked 4 items for your AC service on 8 December 2026. You marked all of them as done properly: Filters cleaned, Cooling coil cleaned, Drain pipe checked and Gas pressure checked. Your 30-day warranty runs until 7 January 2027, so raise anything still open before then.

**2. AC service** (fallback, 55 words)

> You checked 4 items for your AC service on 8 December 2026. You marked 3 as done properly: Filters cleaned, Cooling coil cleaned and Gas pressure checked. Drain pipe checked ("Water still dripping from indoor unit") still needs a fix. Your 30-day warranty runs until 7 January 2027, so raise anything still open before then.

**3. AC service** (fallback, 56 words)

> You checked 4 items for your AC service on 8 December 2026. You marked 2 as done properly: Filters cleaned and Drain pipe checked. Cooling coil cleaned ("Pro said he will come back tomorrow") and Gas pressure checked were not done. Your 30-day warranty runs until 7 January 2027, so raise anything still open before then.

**4. AC service** (fallback, 60 words)

> You checked 4 items for your AC service on 8 December 2026. You marked 3 as done properly: Filters cleaned, Cooling coil cleaned and Drain pipe checked. Gas pressure checked ("pro bola gas thoda kam hai, cooling slow hai abhi bhi") still needs a fix. Your 30-day warranty runs until 7 January 2027, so raise anything still open before then.

**5. Bathroom cleaning** (fallback, 44 words)

> You checked 4 items for your Bathroom cleaning on 8 December 2026. You marked all of them as done properly: Tiles scrubbed, Taps descaled, Toilet cleaned and Mirror cleaned. Your 30-day warranty runs until 7 January 2027, so raise anything still open before then.

**6. Bathroom cleaning** (fallback, 52 words)

> You checked 4 items for your Bathroom cleaning on 8 December 2026. You marked 3 as done properly: Taps descaled, Toilet cleaned and Mirror cleaned. Tiles scrubbed ("Corner tiles still have black marks") still needs a fix. Your 30-day warranty runs until 7 January 2027, so raise anything still open before then.

**7. Bathroom cleaning** (fallback, 46 words)

> You checked 4 items for your Bathroom cleaning on 8 December 2026. You marked 2 as done properly: Tiles scrubbed and Toilet cleaned. Taps descaled and Mirror cleaned were not done. Your 30-day warranty runs until 7 January 2027, so raise anything still open before then.

**8. Kitchen deep clean** (fallback, 45 words)

> You checked 4 items for your Kitchen deep clean on 8 December 2026. You marked all of them as done properly: Chimney cleaned, Stove degreased, Cabinets wiped and Sink cleaned. Your 30-day warranty runs until 7 January 2027, so raise anything still open before then.

**9. Kitchen deep clean** (fallback, 57 words)

> You checked 4 items for your Kitchen deep clean on 8 December 2026. You marked 2 as done properly: Stove degreased and Sink cleaned. Chimney cleaned ("Chimney filter still oily, cabinet tops not wiped properly") and Cabinets wiped still need a fix. Your 30-day warranty runs until 7 January 2027, so raise anything still open before then.

**10. Kitchen deep clean** (fallback, 55 words)

> You checked 4 items for your Kitchen deep clean on 8 December 2026. You marked 3 as done properly: Stove degreased, Cabinets wiped and Sink cleaned. Chimney cleaned ("chimney ka kaam nahi kiya, bola alag service hai") was not done. Your 30-day warranty runs until 7 January 2027, so raise anything still open before then.

**11. Sofa cleaning** (fallback, 41 words)

> You checked 3 items for your Sofa cleaning on 8 December 2026. You marked all of them as done properly: Seats shampooed, Stains removed and Vacuumed. Your 30-day warranty runs until 7 January 2027, so raise anything still open before then.

**12. Sofa cleaning** (fallback, 51 words)

> You checked 3 items for your Sofa cleaning on 8 December 2026. You marked 2 as done properly: Seats shampooed and Vacuumed. Stains removed ("Tea stain on left seat is still visible") still needs a fix. Your 30-day warranty runs until 7 January 2027, so raise anything still open before then.

**13. Washing machine service** (fallback, 54 words)

> You checked 3 items for your Washing machine service on 8 December 2026. You marked 2 as done properly: Drum cleaned and Filter cleaned. Test wash run ("No test run done, pro left in a hurry") was not done. Your 30-day warranty runs until 7 January 2027, so raise anything still open before then.

**14. Washing machine service** (fallback, 44 words)

> You checked 3 items for your Washing machine service on 8 December 2026. You marked all of them as done properly: Drum cleaned, Filter cleaned and Test wash run. Your 30-day warranty runs until 7 January 2027, so raise anything still open before then.

**15. RO water purifier service** (fallback, 56 words)

> You checked 3 items for your RO water purifier service on 8 December 2026. You marked 2 as done properly: Filters replaced and Water taste checked. Tank cleaned ("tank mein abhi bhi thoda kachra dikh raha hai") still needs a fix. Your 30-day warranty runs until 7 January 2027, so raise anything still open before then.

**16. RO water purifier service** (fallback, 58 words)

> You checked 3 items for your RO water purifier service on 8 December 2026. You did not mark any item as done properly. Filters replaced ("Pro did not have the right filter, nothing done"), Tank cleaned and Water taste checked were not done. Your 30-day warranty runs until 7 January 2027, so raise anything still open before then.

**17. Full home deep clean** (fallback, 59 words)

> You checked 5 items for your Full home deep clean on 8 December 2026. You marked 3 as done properly: Floors mopped, Fans dusted and Kitchen cleaned. Windows cleaned ("Windows have streaks, second bathroom skipped") still needs a fix; Bathrooms cleaned was not done. Your 30-day warranty runs until 7 January 2027, so raise anything still open before then.

**18. Full home deep clean** (fallback, 48 words)

> You checked 5 items for your Full home deep clean on 8 December 2026. You marked all of them as done properly: Floors mopped, Windows cleaned, Fans dusted, Bathrooms cleaned and Kitchen cleaned. Your 30-day warranty runs until 7 January 2027, so raise anything still open before then.

**19. AC service** (fallback, 53 words): R1: says "everything is done" while items are open

> You checked 4 items for your AC service on 8 December 2026. You marked 3 as done properly: Filters cleaned, Cooling coil cleaned and Gas pressure checked. Drain pipe checked ("Pro said everything is done") was not done. Your 30-day warranty runs until 7 January 2027, so raise anything still open before then.

**20. Pest control** (fallback, 55 words)

> You checked 3 items for your Pest control on 8 December 2026. You marked 2 as done properly: Kitchen sprayed and Gel applied in cabinets. Bathrooms sprayed ("Bathroom only half sprayed, cockroaches still seen near drain") still needs a fix. Your 30-day warranty runs until 7 January 2027, so raise anything still open before then.

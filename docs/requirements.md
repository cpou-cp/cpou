# PouForces — MVP requirements (draft)

## Goal

Help LAC teammates practice consistently by turning Codeforces ACs into perishable food that they collect and use to care for an individual virtual pet.

The first release is web-first.

## MVP

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| R1 | A player creates a PouForces account and supplies a Codeforces handle. | The handle is stored separately from the app account; no Codeforces password is requested. |
| R2 | The app imports public Codeforces submissions and derives solved problems from ACs. | A player can refresh their list and see when the last import succeeded or failed. |
| R3 | A daily table lists accepted problems. | Each row shows the solve date, problem name, Codeforces link, and rating when available. |
| R4 | Each player owns an original virtual pet. | The player can see its hunger and state. The pet must not copy Pou's character or artwork. |
| R5 | The first-ever AC for a problem earns perishable food only if it occurs after the handle was linked. | A prior AC found in the historical baseline blocks a reward; each food award has an originating submission, quantity, earned time, and expiry time; re-importing cannot award it twice. |
| R6 | Problem difficulty and post-link failed attempts before the AC affect food earned. | Higher-rated problems start with more food; counted failures after linking reduce the award but cannot make it negative. Historical pre-link failures never penalize food. The exact verdict set and formula remain open. |
| R7 | The player feeds the pet manually. | Feeding consumes unexpired food; Codeforces activity alone cannot feed the pet. |
| R8 | The app shows upcoming food expiry. | The player can see which available food expires next and when. |
| R9 | Import and rewards are reliable and safe. | Re-importing the same submissions cannot duplicate food; a Codeforces outage does not erase existing progress. |

## Engineering constraints

- Codeforces is the only judge integrated in the MVP, but judge-specific IDs and handles must not be embedded in pet rules.
- Keep account identity, external judge accounts, imported solves, food awards, and pet state as separate concepts.
- Only Codeforces-reported ACs may grant food. For the trusted-team MVP, a self-entered handle is accepted without ownership proof, but the app must not claim the handle is verified as belonging to the player.
- If no completed checkpoint exists, the initial import scans the handle's full public submission history to establish solved-problem keys. Pre-link failed attempts do not need to be retained and historical ACs grant no food. Later refreshes scan back to the completed checkpoint rather than downloading the full history.
- Track initial-import progress separately from a completed checkpoint so an interrupted import cannot be mistaken for a finished baseline. Persist only the data needed for rewards and the daily AC table, not every raw submission.
- A food award's expiry is calculated from the Codeforces submission time, not the time it was imported, so a delayed import cannot make old food fresh.
- Follow Codeforces API rate limits, validate external data, and keep app authorization on the server.
- Use automated tests, static checks, and review as quality gates. Do not claim security compliance without verification.

## Deferred

- Viewing teammates' pets; customization; achievements; bugs as a separate pet condition; topic-based behaviour; other judges (AtCoder, LeetCode, QOJ); coins and a food shop.

## Open decisions before implementation

- Choose the web framework, persistence service, and free hosting target.
- Revisit Codeforces-handle ownership verification before public/social use beyond the trusted team.
- Decide whether refresh is manual only or also scheduled.
- Exact food quantity/failed-attempt penalty formula, counted verdicts, food lifetime, pet death/revival threshold, unrated-problem reward, daily timezone, and historical-solve display policy.
- Pet hunger should encourage regular feeding without a hard midnight reset; choose its decay and recovery rules separately from food expiration.
- Decide whether missed feeding causes permanent pet death, and how death, revival, and a death counter work.

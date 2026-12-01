# Verification status

## Labels
| Label | Meaning | Example |
|---|---|---|
| **VERIFIED** | Confirmed against reliable current evidence: the game files of the current version, or the code and a test | Crâ unlocks Flèche Explosive at level 45 (3.7.14.18) |
| **COMMUNITY** | From community guides, tools or recommendations | A Fashionista build |
| **UNVERIFIED** | Not independently confirmed | The scanner's OCR accuracy on real screenshots |
| **OUTDATED** | Was valid, may be obsolete (older game version) | Facts from 3.7.14.18 after a new patch, until re-imported |
| **HYPOTHESIS** | An idea that needs testing | Meaning of condition code `BT` |
| **NEEDS VERIFICATION** | Technical marker, not a research label: a claim about the code, tooling or infrastructure that has not been checked yet | Production deployment, Bases view rendering |

Ankama's own statements are separate from game files (see [[Official Sources]]), and both are separate from community advice ([[Community Sources]]).

## Current status of key claims
| Claim | Label | Last checked |
|---|---|---|
| Game data counts (quests, achievements, items…) | VERIFIED (3.7.14.18) | 2026-11-20 |
| Quest prerequisites from `startCriterion` | VERIFIED for 1,363 quests; the rest show uninterpreted conditions | 2026-11-20 |
| 40 condition-code meanings | VERIFIED (dodumap / dofusdb) | 2026-11-19 |
| `BT` meaning | HYPOTHESIS | 2026-11-19 |
| 18 undocumented codes (`BI`, `lB`…) | UNVERIFIED | 2026-11-20 |
| Pandawa states (Porteur, Saoul, Sobre) and which spells set them | VERIFIED | 2026-11-19 |
| DPLN links match the right quest | UNVERIFIED (title match; 5 of 5 exact sampled correct 2026-11-19; 3 of 3 variant/series pages opened by hand correct 2026-12-01; the 11 « checked by hand » pages each opened and seen to guide their quest, ADR-0016) | 2026-12-01 |
| Fashionista builds are good builds | COMMUNITY | live |
| Scanner OCR accuracy | UNVERIFIED | — |
| Ankama accepts screenshot reading | UNVERIFIED | — |
| N1ark export format | UNVERIFIED | — |
| XP and kamas routes | no data | — |

**After each game patch,** everything labelled VERIFIED for the old version becomes OUTDATED until the import is re-run and the checks pass.

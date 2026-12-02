# Content audit · 3 December 2026

This records which sources support the public Portfolio V2 copy and what still needs evidence or approval.

## Engineering and research

| Entry | Evidence reviewed | Published scope |
| --- | --- | --- |
| QORGAU AI | [Repository](https://github.com/Smrbruh/qorgau-ai), [validation protocol](https://github.com/Smrbruh/qorgau-ai/blob/main/docs/competition-validation.md), [benchmark data](https://github.com/Smrbruh/qorgau-ai/blob/main/reports/v2_4-edge-benchmark.json) | Offline detection, local review, role-based access, SHA-256 and audit chaining. Intel N100 16.42 FPS belongs to Performance. 78.6% mAP@50 belongs to Precision and the reused PyTorch validation split. No municipal accuracy or pilot validation. The public repository's event-review image is reused with attribution. |
| KSBC-RAG | [Repository](https://github.com/Smrbruh/KSBC-RAG), [DataCite version metadata](https://api.datacite.org/dois/10.5281/zenodo.24648831), [ORCID public API](https://pub.orcid.org/v3.0/0009-0007-1515-4773/person), [raw retrieval metrics](https://github.com/Smrbruh/KSBC-RAG/blob/main/results/metrics.json) | Bakdaulet Sotsial, version 0.1.1, preprint without peer review. The version DOI ends in 24648831. DataCite also confirms 24648830 as the concept DOI. The fixed-score mathematical result, three-chunk example and audit of archived rankings have separate evidence boundaries. |
| ORBIT | [README](https://github.com/Smrbruh/ORBIT), [Phase 1 report](https://github.com/Smrbruh/ORBIT/blob/main/reports/phase-1.md), [experiments](https://github.com/Smrbruh/ORBIT/blob/main/docs/experiments.md) | 131,072 training steps and held-out simulation PPO 42/50 versus A* 50/50. A* had the full map. Physical robot performance remains untested. |
| InkMath | [README and demo](https://github.com/Smrbruh/InkMath), [architecture](https://github.com/Smrbruh/InkMath/blob/main/docs/ARCHITECTURE.md) | Windows notebook, local library, Tectonic, PDF tools. The existing repository screenshot has provenance. |
| 1C2API | [README](https://github.com/Smrbruh/1c2api) | EDT export, intermediate model, artifact generation and fixture. Runtime API behavior remains outside the evidence. |
| PROMETHEUS | [README](https://github.com/Smrbruh/PROMETHEUS), [published fields](https://github.com/Smrbruh/PROMETHEUS/blob/main/results/figures/candidate_fields.png) | Numerical plane-stress benchmark. The example fields use synthetic assumptions. |
| Qadam | [Repository](https://github.com/Smrbruh/wafam), [existing screenshot](https://github.com/Smrbruh/wafam/blob/main/demo/01-overview.png) | Walking-route prototype for Astana. Gemini is optional. |
| Komek Kids | [README](https://github.com/Smrbruh/komek-kids) | Prototype, configurable comfort mode and optional backend. Clinical results and accessibility certification remain unverified. |
| DärisAI | Owner brief | Developer, educational AI team project, in development. Public repository and release evidence remain missing. Technical details were kept internal. |
| Support Copilot / Decentrathon 6.0 | [Official track announcement](https://www.gov.kz/org/maidd/press/news/details/1338720?lang=ru) | The track is confirmed. An attributable public project, role, source and result were not located, so there is no public case study. |

## Educational resources

The [AITU Preparation to Exams community](https://t.me/csexampre) is independent and student-led. The owner supplied the December 2026 snapshot of 1,127 subscribers and up to 5,100 views on a single post.

- Discrete mathematics and calculus notes came from public repository READMEs. The calculus and linear algebra generators, electronics prep and randomized quiz, psychology, political science and cultural studies portals were checked against their live pages and GitHub repository links.
- The DBMS reader, SIGNAL lab, SQL practice and the pre-semester probability guide were located in [public channel posts](https://t.me/s/csexampre). Individual open links were checked. These catalogue entries distinguish notes, quizzes, generators and hands-on practice.
- An independently hosted probability and statistics guide was not verified. The catalogue links the public guide announcement. No unsupported course deployments were inferred.
- Some quiz repositories contain code without a top-level README. Public links use the repository itself when the deployed destination lacks separate verification. The catalogue data in `src/lib/portfolio/resources.ts` records the specific URL and evidence per entry.

## Identity, CV and contact

- Education, team roles, location, musical instruments, and availability came from the owner. The [QURYLTAI repository](https://github.com/Smrbruh/qurultai-forma) offers public group context. It does not independently verify the team-lead role.
- GitHub and the supplied portfolio hostname resolved. LinkedIn returned HTTP 999 to automated requests. The same profile slug appears in the [owner's public channel announcement](https://t.me/csexampre/149), so the supplied profile link is retained. The email address is owner-provided and was verified locally as a link and clipboard value.
- No approved downloadable résumé, public performance recordings or approved portrait were identified. The web CV is printable. The music page lists provided interests and instruments. No home address, phone number or date of birth is published.
- Notes links existing public technical documents and experiment reports. The December 2026 Now page is an owner-brief snapshot, and Uses describes evidenced project tooling.

A final sweep checked 52 unique external page links. All resolved through direct requests or DOI/ORCID registry APIs except the LinkedIn automated-request block described above.

---
title: Sponsorships
description: Understand how tscircuit contributor sponsorships are awarded
---

tscircuit automatically sponsors regular contributors based on the impact of
their work. This activity is tracked in the open-source
[contribution-tracker](https://github.com/tscircuit/contribution-tracker),
which powers [contributions.tscircuit.com](https://contributions.tscircuit.com)
and resets every Wednesday.

## How the contribution tracker works

- Every PR across the tscircuit GitHub org is scanned and summarized via an LLM
  so we can consistently understand the scope of each change.
- The LLM classifies each diff/PR into attributes such as **🐳 Major**,
  **🐙 Minor**, and **🐌 Tiny** impact levels and assigns a star rating that feeds
  the weekly score shown on the sponsorship leaderboard.
- The resulting data is organized into the sections you see on the tracker—such
  as Contributor Overview, PRs by Repository, and PRs by Contributor—so you can
  quickly understand where impactful work is happening across the ecosystem.
- Historical exports, including weekly contribution overviews and AI-generated
  monthly changelogs, are kept directly in the
  [contribution-tracker repo](https://github.com/tscircuit/contribution-tracker)
  if you want to dig deeper into past activity.

**The best way to increase sponsorship eligibility is to consistently contribute
high-impact improvements.** A great approach is to actively use tscircuit,
report confusing or buggy behavior, and submit fixes for the issues you uncover.
Contributors who repeatedly do this tend to build deep product context and
deliver meaningful improvements over time.

## How sponsorship amounts are calculated

For contribution months starting in September 2026, the tracker uses the median
of your weekly sponsorship ratings across the month's four or five reporting
weeks (Wednesday through Tuesday). Weeks with zero stars count toward the median.
These ratings summarize each week's contributions and are distinct from the
stars assigned to individual pull requests.

For example, with weekly ratings of 0, 1, 2, and 3 stars, the middle two ratings
average to 1.5 stars. Under the standard rates, that gives a monthly sponsorship
of $102.50. If the median is below one star, the tracker applies fallback
rules that can yield a smaller amount or no sponsorship.

See the [scoring guide](https://github.com/tscircuit/contribution-tracker/blob/main/docs/sponsorship-calculation-explanation.md)
for the rates and fallback rules, and
[`getSponsorshipAmount.ts`](https://github.com/tscircuit/contribution-tracker/blob/main/lib/scoring/getSponsorshipAmount.ts)
for the calculation and individual rate exceptions.

If you receive sponsorship through Open Collective, follow the
[contributor payout guide](https://github.com/tscircuit/handbook/blob/main/guides/receiving-contributor-sponsorships.md)
to set up your payout profile.

# Vercel deployments

How this project decides which Git pushes become Vercel deployments, and how to
get a preview when you actually want one.

## The policy

`main` deploys to production automatically, exactly as before. Nothing else
does. The rule lives in `vercel.json`:

```json
"git": {
  "deploymentEnabled": {
    "main": true,
    "manual-preview": true,
    "*": false,
    "**": false,
    "pareto-data": false,
    "benchmark-data": false
  }
}
```

Vercel reads `vercel.json` from the **pushed commit**, not from `main`. That has
two consequences worth knowing:

- The policy takes effect once it is on `main`: a branch created from the
  updated `main` carries the file and is suppressed.
- A branch whose tip predates the merge (or was forked from an old `main`)
  still contains the old `vercel.json`, so its first push can still deploy once.
  Delete and re-create such a branch from the new `main`, or push the merge
  first. This is the same reason `pareto-data` and `benchmark-data` are created
  from the tip of `main`.

A branch matching any `true` rule deploys; a branch matching a `false` rule does not; a branch matching no rule is
enabled by default, which is why the `*` and `**` catch-alls exist. Both are
listed because `*` does not cross `/`, so on its own it misses `codex/foo` or
`gh-12/x`.

| Branch | Deploys? | Why |
| --- | --- | --- |
| `main` | Yes, production | Explicitly enabled |
| `manual-preview` | Yes, preview | Exact-name escape hatch |
| `pareto-data` | No | Data branch; meaningless as a site |
| `benchmark-data` | No | Data branch; meaningless as a site |
| anything else | No | `*` and `**` are `false` |

`src/lib/content-ops/__tests__/vercel-deployment-policy.test.ts` asserts this
shape, so a future edit cannot quietly turn previews back on or, worse, turn
production off.

### Why an exact branch name for the escape hatch

The policy itself was verified on 2026-09-14 by pushing unique commits and
reading the deployment list back from the Vercel API:

- The `*`/`**` `false` catch-alls do suppress ordinary branches. Pushing
  `chore/vercel-main-only-deployments` (a unique commit, no prior deployment)
  with this policy produced **zero** deployments.
- When no catch-all is present, an unlisted branch deploys. A config of only
  `{ "main": true }` allowed an ordinary branch to build. This is why the
  catch-alls are required, and why removing them silently re-enables previews.

**The escape hatch is not working, and never has.** Vercel's docs say a branch
matching one `true` rule deploys even when a `false` rule also matches, and an
exact name was chosen over a `preview/**` glob for that reason. In practice the
project has created no `Preview` deployment since this policy landed on
`main` (2026-09-14), and the two `manual-preview` pushes on 2026-12-10
produced no Vercel report at all on the pushed commits. The `Preview` records
that appeared on 14 September predate the policy commit, so the original
verification was read off probe branches whose own commits still carried the
old config, exactly the trap described above.

Until the project's Git settings are fixed, the workflow fails in three
minutes with that cause named rather than polling for fifteen.

## Getting a preview on demand

**The Vercel CLI, from a machine signed in to the account that owns the
project** (the `rajeevgills-projects` team, which is a different Vercel login
from the `vercel` CLI default on this Mac):

```bash
vercel deploy --yes     # preview of the working tree
vercel link             # once, in a checkout, if not linked
```

It prints the preview URL. The CLI path is not affected by
`git.deploymentEnabled`; it builds whatever you point it at.

**Not currently working: the `Preview on demand` workflow.** It force-pushes
the requested ref to `manual-preview` and reports the URL; the push succeeds,
but the project creates no deployment for that branch (see above). It now
fails in three minutes and says so, instead of polling for fifteen. Either
enable preview deployments for the branch in the Vercel project settings, or
give CI a project-scoped `VERCEL_TOKEN` so the workflow can run
`vercel deploy` itself.

## What still works

- Production deploys on every merge to `main`.
- The `article-local-ci` workflow's "Wait for Vercel and prove production
  article" step. It only runs on pushes to `main` or an explicit
  `production: true` dispatch, both of which still deploy.
- `pareto-data` and `benchmark-data` stay excluded, as before.
- No GitHub required status check depends on Vercel: branch protection requires
  only `frontier-quality`.

## Trade-off

A branch that is not `main` and not `manual-preview` gets no Vercel preview at
all, so there is no preview URL to click on an ordinary pull request. That is
the intent: CI (`trusted-article-acceptance`) already builds and browser-tests
the change locally on the self-hosted runner, and previews were costing Hobby
build/storage quota for no extra signal. When a real Vercel preview is worth
having, use one of the two paths above.

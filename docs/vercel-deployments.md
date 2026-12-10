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

The policy was verified on 2026-09-14 by pushing unique commits and reading the
deployment list back from the Vercel API:

- The `*`/`**` `false` catch-alls do suppress ordinary branches. Pushing
  `chore/vercel-main-only-deployments` (a unique commit, no prior deployment)
  with this policy produced **zero** deployments.
- When no catch-all is present, an unlisted branch deploys. A config of only
  `{ "main": true }` allowed an ordinary branch to build. This is why the
  catch-alls are required, and why removing them silently re-enables previews.

**The exact-name escape hatch does work, but it is not instant.** On
2026-12-10 a push of `46e31be2` to `manual-preview` produced a `Preview`
deployment in about three and a half minutes, and a second one was still
building twelve minutes after its push. No `Preview` deployment had been
created between 2026-09-14 and that day, because no one had asked for one: the
workflow had existed since 14 September and had never been run.

That same day, two dispatches of the workflow timed out after fifteen minutes.
Their commit got no Vercel report at all, and the branch was later moved to a
newer commit by a follow-up request. The project builds one deployment at a
time, so a preview queued behind a production build can lose its whole window
and then be superseded without ever reporting. When that happens the run now
names it instead of printing a bare timeout.

A build can also fail. `66b7e54c` was pushed to `manual-preview` at 21:57 on
2026-12-10 and its Vercel build failed part-way through; the run reports that
failure, with Vercel's own wording, as soon as Vercel records it. Vercel reuses
the build it already has for a known SHA, so re-running the workflow for the
same commit will not rebuild it — push a new commit instead. That failed build
was of an October commit, so it says nothing about `main` or about a fresh
branch; check the deployment's build log before reading anything into it.

## Getting a preview on demand

Two supported ways, both of which leave the automatic policy untouched.

**1. The `Preview on demand` workflow (no local setup).**
Run `.github/workflows/preview-on-demand.yml` from the Actions tab
(*Run workflow*) and give it a ref (branch, tag or SHA). It force-pushes that
ref to the branch `manual-preview`, which the policy above enables, and prints
the preview URL in the run summary. Only that one preview branch ever exists.
Deleting it afterwards does not remove the deployment.

The URL can take a few minutes and the project builds one deployment at a time,
so a preview queued behind a production deploy can miss the workflow's 15-minute
window. If it does, the run says why and the URL still appears on the commit and
in the Vercel project's deployment list; ask again once nothing is building.
Requesting a new preview replaces the commit on `manual-preview`, which silently
abandons the previous one mid-build. If Vercel's build fails, the run fails
straight away and quotes Vercel's reason; fix the branch and push a new commit
before asking again, because Vercel will not rebuild a SHA it has already built.

**2. The Vercel CLI, from a machine signed in to the account that owns the
project** (the `rajeevgills-projects` team, a different Vercel login from the
CLI's default on this Mac):

```bash
vercel deploy --yes     # preview of the working tree
vercel link             # once, in a checkout, if not linked
```

It prints the preview URL. The CLI path is not affected by
`git.deploymentEnabled`; it builds whatever you point it at.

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

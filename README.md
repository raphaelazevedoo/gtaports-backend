# GTAPorts backend · 0.2.2

[Public feed](https://raphaelazevedoo.github.io/gtaports-backend/catalog-v2.json) · [Workflow](https://github.com/raphaelazevedoo/gtaports-backend/actions/workflows/catalog.yml)

GitHub Actions checks sources at 00:23, 06:23, 12:23 and 18:23 UTC. Actual start times may vary. Run the workflow manually from main for an immediate check. GitHub Pages serves metadata only.

## Editorial scope

sources.json maps immutable IDs and canonical URLs to 79 project repositories and 20 guide pages. The website owns the English copy, requirements, platform mapping and artwork. Adding entries requires editing both datasets and shipping the corresponding client. Never reassign IDs. Only release metadata and page reachability change automatically.

- Requests go directly to the GitHub releases API or an approved documentation host. No Telegram, third-party mirrors, game data, executables or artwork are stored here.
- Examine up to 20 releases per repo. Exclude drafts. Accept GitHub prereleases only for opted-in projects. Require canonical repository, tag and attachment URLs and uploaded, nonempty files. Numeric downgrades and older dates are held. A file extension is not proof of hardware support.
- A research policy freezes four experiments until manual review confirms a playable release. Project2DFX is checked per game. SparkIV follows the successor named by the original author, with explicit prerelease opt-in.
- Each guide receives a GET. Reachability is not an editorial or content check. Redirects are held for review on the next maintenance pass.
- Health values are files, notes, source, guide, research, review and retry. Review retains the previous reference. Retry indicates a failed request. Over 25% request failures abort publication. A prior URL may stop working. The feed does not verify downloads or binary safety.

## Operations

Run Node 24 with node --test test.mjs. Run node sync.mjs with GITHUB_TOKEN already supplied by a trusted environment. Without authentication, GitHub API rate limits may interrupt the run. Copy catalog-v2.json from the snapshots branch to previous.json for local comparisons. Never commit tokens or environment files.

The snapshots branch records successful refreshes before deployment. The public feed changes only on Pages deployment. Check both jobs. If deployment fails, rerun publish. For a bad source, flag review and restore the known-good snapshot with a new commit on snapshots before running again. Verify checked and failures on the published JSON. A client rejects older metadata, so publish a fresh corrective run. No remote data is executed as code.

## Migration and operations

- IDs are permanent nonnegative integers. Never reuse an ID. A change of URL must be coordinated with a website release. Run the local editorial compiler against sources.json. Append new IDs to both datasets. Retain old records as inactive references instead of deleting them.
- catalog-v2.json carries the schema 2 metadata. Match by ID and canonical URL, never by position. Unknown IDs are ignored by the 0.2.2 site until their editorial entries ship. Both formats are deployed together every six hours and committed to snapshots.
- catalog.json projects onto the original 99 IDs in legacy.json. The six original review entries stay at their prior references for old clients, including the archived SparkIV URL. Do not regenerate legacy.json from a reordered or expanded source list.
- Project2DFX is a single entry with variants keyed by game. Only the exact PC tags and matching filenames are allowed. An incomplete batch keeps the prior set. Use the four release pages separately. Do not mix emulator builds or Mafia with PC games.
- Research projects are still queried. They never become public recommendations automatically. Before changing their policy review the author's release, files and platform requirements, then update the site and tests.
- To check a deployment inspect both files and compare checked against the Actions run. Deployment failures leave the previous public version in place. Re-run the failed job after correction.

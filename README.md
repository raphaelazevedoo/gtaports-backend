# GTAPorts backend · 0.2.0

[Public feed](https://raphaelazevedoo.github.io/gtaports-backend/catalog.json) · [Workflow](https://github.com/raphaelazevedoo/gtaports-backend/actions/workflows/catalog.yml)

GitHub Actions checks sources at 00:23, 06:23, 12:23 and 18:23 UTC. Actual start times may vary. Run the workflow manually from main for an immediate check. GitHub Pages serves metadata only.

## Editorial scope

sources.json maps immutable IDs and canonical URLs to 79 project repositories and 20 guide pages. The website owns the English copy, requirements, platform mapping and artwork. Adding entries requires editing both datasets and shipping the corresponding client. Never reassign IDs. Only release metadata and page reachability change automatically.

- Requests go directly to the GitHub releases API or an approved documentation host. No Telegram, third-party mirrors, game data, executables or artwork are stored here.
- Examine up to 20 releases per repo. Exclude drafts. Accept GitHub prereleases only for opted-in projects. Require canonical repository, tag and attachment URLs and uploaded, nonempty files. Numeric downgrades and older dates are held. A file extension is not proof of hardware support.
- Review flags freeze automatic changes for experimental projects, a multi-game repository and an archive. Check those manually before removing the flag. Check releases with new names and platform changes against the author documentation.
- Each guide receives a GET. Reachability is not an editorial or content check. Redirects are held for review on the next maintenance pass.
- Health values are files, notes, source, guide, review and retry. Review retains the previous reference. Retry indicates a failed request. Over 25% request failures abort publication. A prior URL may stop working. The feed does not verify downloads or binary safety.

## Operations

Run Node 24 with node --test test.mjs. Run node sync.mjs with GITHUB_TOKEN already supplied by a trusted environment. Without authentication, GitHub API rate limits may interrupt the run. Use previous.json from the snapshots branch for local comparisons. Never commit tokens or environment files.

The snapshots branch records successful refreshes before deployment. The public feed changes only on Pages deployment. Check both jobs. If deployment fails, rerun publish. For a bad source, flag review and restore the known-good snapshot with a new commit on snapshots before running again. Verify checked and failures on the published JSON. A client rejects older metadata, so publish a fresh corrective run. No remote data is executed as code.

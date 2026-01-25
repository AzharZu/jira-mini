# GitHub -> AI PM-Bot -> Jira Demo

This repository is intentionally minimal and used only to demo GitHub -> Jira automation with AI risk notes on PRs.

Demo steps:
1. Commit with "PROJ-55" in the message.
2. Open a PR with "PROJ-55" in the title.
3. Merge with failing CI -> Jira warning.
4. Flip `exit 1` to `exit 0` in `ci.yml` -> merge -> Jira Done.
5. AI adds risk notes on PRs.

Example text to use:
- Commit: "PROJ-55: demo change"
- PR title: "PROJ-55: demo PR"
- Issue title: "PROJ-55: demo issue"

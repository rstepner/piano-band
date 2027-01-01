# Domain Docs

How the engineering skills should use this repo's domain documentation.

## Each fact has one home

| What                                | Where                                          |
| ----------------------------------- | ---------------------------------------------- |
| The words of the game               | `GLOSSARY.md`                                  |
| Decisions, and why                  | `docs/adr/`                                    |
| Ideas that were turned down         | `docs/adr/0012-ideas-that-were-turned-down.md` |
| Ideas that are open                 | GitHub issues. See `issue-tracker.md`          |
| Which file to change for what       | `docs/changes.md`                              |
| What the game is, and how to run it | `README.md`                                    |

Write a fact in its home and link to it from elsewhere. Do not say it twice.

## Before exploring, read these

- `GLOSSARY.md`.
- The ADRs that touch the area you are about to work in. They are short: when in doubt, read them all.
- The section of `docs/changes.md` for that area.
- The open issues, for what was asked for and is not built yet.

If one of these files is missing, go on without it.

## A decision holds until it is changed

The code says what the game does. An ADR says what was decided and why.

- If your change goes against an ADR, stop and say so before you build it:

  > _Goes against ADR 0013 (the career sign holds the day), but worth reopening because…_

- If the change is agreed, edit the ADR in the same pull request, and keep what was dropped under its _Considered options_ with the reason.
- If the code and an ADR already disagree, say so. Do not pick one quietly.
- A choice that is hard to undo, or that was made against another option, gets an ADR. A number to tune does not.
- A point under _Not settled_ in an ADR is the owner's to decide. Ask before you build on either side of it.

## What is not proven

- Most numbers were picked by an agent, to tune by playing: the limits of the stars, speeds, rounds, coins, prices, how the van moves. The research gives directions and no exact values.
- Many finger numbers were worked out by code, as not every tune has a printed source.
- Most changes were tried in a browser, and not on a real iPhone or piano.

This repo has no `.out-of-scope/` folder. Where a skill reads or writes there, use ADR 0012, with one heading for each idea.

## Use the glossary's words

When your output names a thing of the game, in an issue, a test, a commit or a doc, use the word from `GLOSSARY.md` and none it says to avoid. The code has a few older names, such as `VENUE` for a place and lap for a round. Keep them in code, and use the glossary's word in prose.

If the word you need is not in the glossary, either the game has no such thing, or the glossary has a gap: add the word in the same change.

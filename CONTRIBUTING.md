# Contributing

Thanks for helping. Fixes from people who know the campus are as useful as code.

## Without code

- **Something is in the wrong place, or looks wrong:** open a [campus fix](https://github.com/sshivanshg/ru-campus-walk/issues/new?template=campus-fix.yml). Say where it is and what is really there.
- **You know an answer:** see the [open questions](docs/OPEN-QUESTIONS.md).
- **The game broke:** open a [bug report](https://github.com/sshivanshg/ru-campus-walk/issues/new?template=bug.yml) with your phone or browser.

Describe places in words. Please don't post photos that show people, or anything about hostel security.

## With code

1. For anything bigger than a small fix, open an issue first so two people don't build the same thing.
2. Fork the repository and make a branch.
3. Run it with `npm install` and `npm run dev`.
4. Before you open a pull request, run:

   ```bash
   npm run typecheck
   npm test
   npm run build
   ```

5. Walk to the place you changed, in the game, on a laptop and at phone size. Add a screenshot of the game to the pull request.

Keep each pull request to one change. A maintainer reviews it, and the live site is updated by hand after merging.

### Where to look

- [docs/ENGINE.md](docs/ENGINE.md): the rules for all code. Read this first.
- [docs/KIT.md](docs/KIT.md): how to add a building or a room.
- `src/world/rooms.ts` and `src/world/buildings.ts`: where everything is, and how sure we are.
- `src/game/data`: quests, people, places and other text. This is the easiest place to start.

## What we can't accept

- Real people's names, faces or likenesses.
- Private room numbers, or how security, hostel access or cameras work.
- The university's official logo, or anything that makes this look official.
- Photos, video frames, satellite images, or models and sounds you don't have the right to share.
- Trackers, logins, or anything loaded from another website.
- Invented rooms shown as real. If you are not certain, mark it as a best guess.

## Licence

By contributing, you agree that your code is shared under the [MIT licence](LICENSE), and any map data under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/).

Everyone here follows the [code of conduct](CODE_OF_CONDUCT.md).

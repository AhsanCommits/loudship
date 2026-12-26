// Writes invented GitHub work to src/sample/activity.json, for running the app without a GitHub App.
import { writeFileSync } from "node:fs";
import { faker } from "@faker-js/faker";

faker.seed(42); // Same work every time. Only the dates move, so the feed always looks recent.

const now = Date.now();
const repos = faker.helpers.uniqueArray(
  () => `sample-dev/${faker.color.human().split(" ").pop()}-${faker.animal.type()}`,
  4,
);

const thing = () => faker.helpers.arrayElement(["search page", "import screen", "settings page", "sign-in form", "export screen", "date picker"]);
const change = () =>
  faker.helpers.arrayElement([
    () => `Make the ${thing()} load faster`,
    () => `Fix a crash in the ${thing()}`,
    () => `Add keyboard shortcuts to the ${thing()}`,
    () => `Write tests for the ${thing()}`,
    () => `Remember the last choice in the ${thing()}`,
  ])();

const why = () =>
  faker.helpers.arrayElement([
    "Someone reported it last week and it was easy to repeat.",
    "It bothered me every time I used the app.",
    "Older phones felt it most.",
    "It took three tries to get right, and the final version is shorter.",
  ]);
const about = () =>
  faker.helpers.arrayElement(["A small app for planning shared meals", "Track what you lend to friends", "Turn photos of notes into text"]);

const KINDS = {
  pr: (repo) => ({ title: change(), summary: why(), path: `pull/${faker.number.int(400)}`, repo }),
  release: (repo) => {
    const tag = `v${faker.system.semver()}`;
    return { title: `${repo.split("/")[1]} ${tag}`, summary: `${change()}. ${change()}.`, path: `releases/tag/${tag}`, repo, meta: tag };
  },
  repo: (repo) => ({ title: repo.split("/")[1], summary: about(), path: "", repo, meta: "TypeScript" }),
  commits: (repo) => {
    const n = faker.number.int({ min: 2, max: 9 });
    return { title: `Recent work on ${repo.split("/")[1]}`, summary: `${change()} · ${change()}`, path: "commits", repo, meta: `${n} commits` };
  },
};

const items = ["pr", "commits", "pr", "release", "pr", "repo", "pr", "commits", "release", "pr", "repo", "pr"].map((type, i) => {
  const { path, ...work } = KINDS[type](repos[i % repos.length]);
  return {
    id: `sample:${i}`,
    type,
    ...work,
    url: `https://example.com/${work.repo}/${path}`,
    date: new Date(now - (i * 26 + 2) * 3_600_000).toISOString(),
  };
});

writeFileSync(new URL("../src/sample/activity.json", import.meta.url), `${JSON.stringify(items, null, 2)}\n`);
console.log(`Wrote ${items.length} invented items to src/sample/activity.json`);

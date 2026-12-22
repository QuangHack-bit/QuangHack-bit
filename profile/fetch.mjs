import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONFIG_PATH = path.join(__dirname, 'config.json');
const OUT_DIR = path.join(__dirname, 'data');
const OUT_PATH = path.join(OUT_DIR, 'github.json');

const LEVEL_MAP = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

async function graphql(token, query, variables) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'profile-cards-fetcher',
    },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) {
    throw new Error(`GitHub GraphQL HTTP ${res.status}: ${await res.text()}`);
  }
  const json = await res.json();
  if (json.errors?.length) {
    throw new Error(`GitHub GraphQL error: ${json.errors.map((e) => e.message).join('; ')}`);
  }
  return json.data;
}

function computeStreaks(days) {
  let bestLen = 0;
  let bestStart = null;
  let bestEnd = null;
  let runLen = 0;
  let runStart = null;

  for (const d of days) {
    if (d.count > 0) {
      if (runLen === 0) runStart = d.date;
      runLen += 1;
      if (runLen >= bestLen) {
        bestLen = runLen;
        bestStart = runStart;
        bestEnd = d.date;
      }
    } else {
      runLen = 0;
      runStart = null;
    }
  }

  let curLen = 0;
  let curStart = null;
  let curEnd = null;
  let idx = days.length - 1;
  if (idx >= 0 && days[idx].count === 0) {
    idx -= 1;
  }
  if (idx >= 0 && days[idx].count > 0) {
    curEnd = days[idx].date;
    while (idx >= 0 && days[idx].count > 0) {
      curStart = days[idx].date;
      curLen += 1;
      idx -= 1;
    }
  }

  const longestDates = [];
  if (bestLen > 0 && bestStart && bestEnd) {
    for (const d of days) {
      if (d.date >= bestStart && d.date <= bestEnd) {
        longestDates.push(d.date);
      }
    }
  }

  return {
    current: { count: curLen, start: curStart, end: curEnd },
    longest: { count: bestLen, start: bestStart, end: bestEnd, dates: longestDates },
  };
}

async function main() {
  const token = process.env.GITHUB_TOKEN?.trim();
  if (!token) {
    console.log('No GITHUB_TOKEN provided — skipping fetch. Cards will render with labeled sample data.');
    return;
  }

  const config = JSON.parse(await fs.readFile(CONFIG_PATH, 'utf8'));
  const login = config.username;

  // 1. Core profile, calendar, PRs, issues, followers
  const coreQuery = `
    query($login: String!) {
      user(login: $login) {
        followers { totalCount }
        pullRequests(states: [OPEN, CLOSED, MERGED]) { totalCount }
        issues(states: [OPEN, CLOSED]) { totalCount }
        contributionsCollection {
          contributionYears
          totalCommitContributions
          restrictedContributionsCount
          totalPullRequestContributions
          totalIssueContributions
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
                contributionLevel
              }
            }
          }
        }
      }
    }
  `;

  const coreData = await graphql(token, coreQuery, { login });
  const user = coreData.user;
  if (!user) throw new Error(`GitHub user "${login}" not found`);

  // 2. All-time commit contributions across all contribution years
  const years = user.contributionsCollection.contributionYears || [];
  let totalCommits =
    (user.contributionsCollection.totalCommitContributions || 0) +
    (user.contributionsCollection.restrictedContributionsCount || 0);
  if (years.length > 0) {
    const yearFields = years
      .map(
        (y) =>
          `y${y}: contributionsCollection(from: "${y}-01-01T00:00:00Z", to: "${y}-12-31T23:59:59Z") { totalCommitContributions restrictedContributionsCount }`
      )
      .join('\n');
    const yearData = await graphql(token, `query($login: String!) { user(login: $login) { ${yearFields} } }`, { login });
    const summed = years.reduce(
      (acc, y) =>
        acc +
        (yearData.user?.[`y${y}`]?.totalCommitContributions || 0) +
        (yearData.user?.[`y${y}`]?.restrictedContributionsCount || 0),
      0
    );
    totalCommits = Math.max(totalCommits, summed);
  }

  // 3. Paginate public owned repositories for repo count, stars, language sizes, and per-repo metadata
  const repoQuery = `
    query($login: String!, $cursor: String) {
      user(login: $login) {
        repositories(first: 100, after: $cursor, ownerAffiliations: OWNER, privacy: PUBLIC) {
          totalCount
          pageInfo { hasNextPage endCursor }
          nodes {
            name
            nameWithOwner
            isFork
            stargazerCount
            forkCount
            pushedAt
            primaryLanguage { name color }
            languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
              edges {
                size
                node { name color }
              }
            }
          }
        }
      }
    }
  `;

  let cursor = null;
  let hasNextPage = true;
  let totalRepos = 0;
  let totalStars = 0;
  const langBytes = new Map();
  const repoMeta = {};

  while (hasNextPage) {
    const repoData = await graphql(token, repoQuery, { login, cursor });
    const repos = repoData.user.repositories;
    totalRepos = repos.totalCount;
    for (const node of repos.nodes || []) {
      totalStars += node.stargazerCount || 0;
      repoMeta[node.nameWithOwner] = {
        stars: node.stargazerCount || 0,
        forks: node.forkCount || 0,
        pushedAt: node.pushedAt || null,
        language: node.primaryLanguage?.name || null,
        languageColor: node.primaryLanguage?.color || null,
      };
      if (node.isFork) continue;
      for (const edge of node.languages?.edges || []) {
        const name = edge.node.name;
        const prev = langBytes.get(name) || { name, size: 0, color: edge.node.color || '#2563EB' };
        prev.size += edge.size || 0;
        langBytes.set(name, prev);
      }
    }
    hasNextPage = repos.pageInfo.hasNextPage;
    cursor = repos.pageInfo.endCursor;
  }

  const languages = Array.from(langBytes.values())
    .filter((l) => l.size > 0)
    .sort((a, b) => b.size - a.size);

  const weeks = (user.contributionsCollection.contributionCalendar.weeks || []).map((w) =>
    w.contributionDays.map((d) => ({
      date: d.date,
      count: d.contributionCount,
      level: LEVEL_MAP[d.contributionLevel] ?? 0,
    }))
  );
  const flatDays = weeks.flat();
  const streaks = computeStreaks(flatDays);

  const payload = {
    isSample: false,
    fetchedAt: new Date().toISOString(),
    username: login,
    stats: {
      commits: totalCommits,
      prs: user.pullRequests.totalCount,
      issues: user.issues.totalCount,
      stars: totalStars,
      repos: totalRepos,
      followers: user.followers.totalCount,
    },
    repoMeta,
    languages,
    calendar: {
      totalContributions: user.contributionsCollection.contributionCalendar.totalContributions,
      startDate: flatDays[0]?.date || null,
      endDate: flatDays[flatDays.length - 1]?.date || null,
      weeks,
      streaks,
    },
  };

  await fs.mkdir(OUT_DIR, { recursive: true });
  await fs.writeFile(OUT_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  console.log(
    `Fetched GitHub data for ${login}: ${payload.stats.commits} commits, ${payload.stats.prs} PRs, ${payload.stats.issues} issues, ${payload.stats.stars} stars, ${payload.stats.repos} repos, ${payload.calendar.totalContributions} contributions/yr.`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

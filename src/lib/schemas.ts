import { z } from "zod";

/** Shapes of everything that enters Loudship from outside: GitHub, LinkedIn, cookies and requests. */

/** Text that may be missing or null. */
const text = z.string().nullish().transform((v) => v ?? undefined);

export const tokenReply = z.object({
  access_token: z.string().min(1).optional(),
  expires_in: z.number().optional(),
});

export const githubUser = z.object({
  login: z.string(),
  name: z.string().nullable(),
  avatar_url: z.string(),
});

export const githubSearch = z.object({
  items: z.array(
    z.object({
      title: z.string(),
      body: z.string().nullish(),
      html_url: z.string(),
      closed_at: z.string().nullish(),
      updated_at: z.string(),
      repository_url: z.string(),
    }),
  ),
});

export const githubRepos = z.array(
  z.object({
    full_name: z.string(),
    name: z.string(),
    html_url: z.string(),
    description: z.string().nullish(),
    language: z.string().nullish(),
    stargazers_count: z.number(),
    created_at: z.string(),
  }),
);

export const githubReleases = z.array(
  z.object({
    name: z.string().nullish(),
    tag_name: z.string(),
    body: z.string().nullish(),
    html_url: z.string(),
    published_at: z.string().nullish(),
  }),
);

export const githubCommits = z.array(
  z.object({
    commit: z.object({
      message: z.string(),
      author: z.object({ date: z.string().optional() }).nullish(),
    }),
  }),
);

export const linkedinUser = z.object({ name: text, email: text, picture: text });

/** Cookies hold JSON that anyone can edit, so a bad one reads as "no profile". */
export function readCookie<T>(schema: z.ZodType<T>, raw: string): T | undefined {
  try {
    return schema.safeParse(JSON.parse(raw)).data;
  } catch {
    return undefined;
  }
}

export const githubUserCookie = z.object({ login: z.string(), name: text, avatarUrl: text });

export const linkedinProfileCookie = z.object({ name: text, email: text, pictureUrl: text });

export const disconnectBody = z.object({ provider: z.enum(["github", "linkedin"]) });

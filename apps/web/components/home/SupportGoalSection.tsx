"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import Container from "./Container";

interface SupporterProfile {
  username: string;
  avatar: string | null;
  display_name: string;
}

interface SupporterItem {
  id: string;
  is_anonymous: boolean;
  smile_count: number;
  message: string | null;
  creator_reply: string | null;
  creator_replied_at: string | null;
  created_at: string;
  supporter_name: string | null;
  supporter_social_link: string | null;
  supporter_social_platform: string | null;
  supporter: SupporterProfile | null;
}

interface SupportersPage {
  items: SupporterItem[];
  next_cursor: string | null;
  has_more: boolean;
}

interface SupportersApiResponse {
  success: boolean;
  message: string;
  data: SupportersPage;
}

const GOAL_EMBED_URL =
  "https://myhappr.com/embed/samueltuoyo/dokugen/goal?color=%23C4B4FF&textColor=%2309090B&font=Plus+Jakarta+Sans&theme=transparent&cardBg=%2309090b&cardText=%23FFFFFF";

const SUPPORTERS_API_URL = "https://api.myhappr.com/api/v1/public/subpages/samueltuoyo/dokugen/supporters";

async function fetchSupporters(cursor?: string): Promise<SupportersPage> {
  const url = new URL(SUPPORTERS_API_URL);
  url.searchParams.set("limit", "20");
  if (cursor) {
    url.searchParams.set("cursor", cursor);
  }

  const res = await fetch(url.toString());
  if (!res.ok) {
    throw new Error("Failed to load supporters");
  }

  const json = (await res.json()) as SupportersApiResponse;
  return json.data;
}

function getSupporterName(item: SupporterItem): string {
  if (item.is_anonymous) return "Anonymous";
  return item.supporter?.display_name || item.supporter_name || "Anonymous";
}

function formatSmileCount(count: number): string {
  return `${count} ${count === 1 ? "smile" : "smiles"}`;
}

/** Live Myhappr funding goal widget paired with the public supporters feed. */
export default function SupportGoalSection() {
  const { data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ["dokugenSupporters"],
    queryFn: ({ pageParam }) => fetchSupporters(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => (lastPage.has_more && lastPage.next_cursor ? lastPage.next_cursor : undefined),
    staleTime: 1000 * 60 * 2,
  });

  const supporters = data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <Container className="pb-24">
      <h2 id="support" className="scroll-mt-8 text-4xl font-bold tracking-tight text-zinc-950">
        Support Dokugen
      </h2>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-500">
        Dokugen is free and open-source, but AI API costs add up every day. Pitch in to help keep it running for
        everyone.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,440px)_1fr] md:items-start">
        <div className="w-full">
          <iframe
            title="Dokugen funding goal"
            src={GOAL_EMBED_URL}
            width="100%"
            height={260}
            frameBorder={0}
            scrolling="no"
            style={{ maxWidth: "440px", borderRadius: "16px", overflow: "hidden", border: 0 }}
            className="block w-full"
          />
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-6">
          <h3 className="text-lg font-bold tracking-tight text-zinc-950">Supported by</h3>

          {isLoading ? (
            <div className="mt-4 space-y-3">
              {[0, 1, 2].map((row) => (
                <div key={row} className="h-14 animate-pulse rounded-xl bg-zinc-100" />
              ))}
            </div>
          ) : isError ? (
            <p className="mt-4 text-sm text-zinc-500">Could not load supporters right now.</p>
          ) : supporters.length === 0 ? (
            <p className="mt-4 text-sm text-zinc-500">No supporters yet. Be the first to support Dokugen.</p>
          ) : (
            <ul className="mt-4 max-h-[320px] divide-y divide-zinc-100 overflow-y-auto pr-1">
              {supporters.map((item) => {
                const name = getSupporterName(item);
                return (
                  <li key={item.id} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="truncate text-sm font-semibold text-zinc-950">{name}</span>
                      <span className="shrink-0 font-mono text-xs font-medium text-violet-700">
                        {formatSmileCount(item.smile_count)}
                      </span>
                    </div>
                    {item.message && <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">{item.message}</p>}
                    {item.creator_reply && (
                      <div className="mt-2 border-l-2 border-violet-200 pl-3 text-xs leading-relaxed text-zinc-500">
                        <span className="font-semibold text-zinc-700">Reply: </span>
                        {item.creator_reply}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          {hasNextPage && (
            <button
              type="button"
              onClick={() => void fetchNextPage()}
              disabled={isFetchingNextPage}
              className="mt-4 inline-flex h-9 items-center rounded-lg border border-zinc-200 px-3.5 text-xs font-semibold text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-50 disabled:opacity-50"
            >
              {isFetchingNextPage ? "Loading..." : "Load more"}
            </button>
          )}
        </div>
      </div>
    </Container>
  );
}

import { redirect } from "next/navigation";
import { adLandingPath } from "../lib/ad-attribution";

export default async function Root({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  redirect(adLandingPath(await searchParams));
}

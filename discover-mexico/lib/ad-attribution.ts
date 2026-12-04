const clickParameters = ["gclid", "gbraid", "wbraid", "dclid", "gclsrc", "_gl"] as const;
const clickToken = /^[A-Za-z0-9_.*~+/-]{1,1024}={0,2}$/;
const campaignParameters = ["utm_source", "utm_medium", "utm_campaign", "utm_id", "utm_term", "utm_content", "utm_source_platform", "utm_creative_format", "utm_marketing_tactic"] as const;
const campaignToken = /^[\p{L}\p{N} _.,*~+:/|()\-]{1,256}$/u;

export function marketingParams(query: Record<string, string | string[] | undefined> | URLSearchParams) {
  const adParams = new URLSearchParams();
  const get = (name: string) => {
    if (!(query instanceof URLSearchParams)) return query[name];
    const values = query.getAll(name);
    return values.length === 1 ? values[0] : undefined;
  };
  for (const name of clickParameters) {
    const value = get(name);
    if (typeof value === "string" && clickToken.test(value)) adParams.set(name, value);
  }
  for (const name of campaignParameters) {
    const value = get(name);
    if (typeof value === "string" && campaignToken.test(value)) adParams.set(name, value);
  }
  return adParams;
}

export function adLandingPath(query: Record<string, string | string[] | undefined>) {
  const adParams = marketingParams(query);
  return adParams.size ? `/en?${adParams}` : "/en";
}

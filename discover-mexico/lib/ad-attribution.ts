const clickParameters = ["gclid", "gbraid", "wbraid", "dclid", "gclsrc", "_gl"] as const;
const clickToken = /^[A-Za-z0-9_.*~+/-]{1,1024}={0,2}$/;

export function adLandingPath(query: Record<string, string | string[] | undefined>) {
  const adParams = new URLSearchParams();
  for (const name of clickParameters) {
    const value = query[name];
    if (typeof value === "string" && clickToken.test(value)) adParams.set(name, value);
  }
  return adParams.size ? `/en?${adParams}` : "/en";
}

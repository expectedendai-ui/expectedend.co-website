// @ts-expect-error The gate is plain JavaScript with no type declarations.
import { handleGateRequest, safeNext } from "../../gate/road-gate.mjs";
import { describe, expect, it } from "vitest";

// A made-up code for tests only. The real one lives in the Pages secret ROAD_DOOR_CODE.
const env = { ROAD_DOOR_CODE: "1-2-3-4-5", ROAD_SESSION_SECRET: "x".repeat(40) };
const noSleep = { sleep: async () => {} };

function call(path: string, init: RequestInit = {}, withEnv: Record<string, unknown> = env, form?: Record<string, string>) {
  let reachedPage = false;
  const request = new Request(`https://expectedend.co${path}`, init);
  // jsdom's Request cannot read form bodies, so hand the gate the form directly.
  if (form) {
    Object.defineProperty(request, "formData", {
      value: async () => {
        const data = new FormData();
        for (const [key, value] of Object.entries(form)) data.set(key, value);
        return data;
      },
    });
  }
  const context = {
    request,
    env: withEnv,
    next: async () => {
      reachedPage = true;
      return new Response("<h1>Road</h1>", { headers: { "content-type": "text/html" } });
    },
  };
  return handleGateRequest(context, noSleep).then((response: Response) => ({ response, reachedPage }));
}

function tryCode(code: string) {
  return call("/road-to-1m/__door", { method: "POST", headers: { "x-road-door": "1" } }, env, {
    code,
    next: "/road-to-1m/index.html",
  });
}

describe("Road to $1M door gate", () => {
  it("shows the gold doors instead of the page without a session", async () => {
    const { response, reachedPage } = await call("/road-to-1m/", { headers: { accept: "text/html" } });
    expect(reachedPage).toBe(false);
    expect(response.status).toBe(401);
    const html = await response.text();
    expect(html).toContain("Road to $1M");
    expect(html).toContain("--ink:#f0c850");
    expect(html).not.toContain("39ff88");
  });

  it("stays locked when the secrets are missing", async () => {
    const { response, reachedPage } = await call("/road-to-1m/", { headers: { accept: "text/html" } }, {});
    expect(reachedPage).toBe(false);
    expect(response.status).toBe(503);
  });

  it("refuses a wrong code and opens the page with the right one", async () => {
    const wrong = await tryCode("5,4,3,2,1");
    expect(wrong.response.status).toBe(401);
    expect(wrong.response.headers.get("set-cookie")).toBeNull();

    const right = await tryCode("1,2,3,4,5");
    expect(right.response.status).toBe(200);
    const cookie = right.response.headers.get("set-cookie") ?? "";
    expect(cookie).toMatch(/^ee_road_door=v1\./);
    expect(cookie).toContain("Path=/road-to-1m/");
    expect(cookie).toContain("HttpOnly");

    const page = await call("/road-to-1m/index.html", { headers: { cookie: cookie.split(";")[0] } });
    expect(page.reachedPage).toBe(true);
    expect(page.response.headers.get("cache-control")).toBe("private, no-cache");
  });

  it("only sends people back inside the Road to $1M page", () => {
    expect(safeNext("/road-to-1m/index.html")).toBe("/road-to-1m/index.html");
    expect(safeNext("https://evil.example")).toBe("/road-to-1m/");
    expect(safeNext("/about")).toBe("/road-to-1m/");
    expect(safeNext("/road-to-1m/../about")).toBe("/road-to-1m/");
  });

  it("leaves the rest of the site alone", async () => {
    const { reachedPage } = await call("/denzel-rigaud");
    expect(reachedPage).toBe(true);
  });
});

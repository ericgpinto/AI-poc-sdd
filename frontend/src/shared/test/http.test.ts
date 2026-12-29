import {
  fetchMock,
  PATH,
  respondWith,
  stubFetch,
} from "@/shared/test/fetchStub";
import { http } from "@/shared/services/http";

function lastRequest() {
  const [url, init] = fetchMock.mock.lastCall ?? [];
  return { url, init, headers: new Headers(init?.headers) };
}

beforeEach(() => {
  stubFetch();
});

describe("http requests", () => {
  it("given VITE_API_URL, when a request is made, then it is used as the base", async () => {
    vi.stubEnv("VITE_API_URL", "https://api.example.test/v1");
    respondWith("{}");
    await http.get(PATH);
    expect(lastRequest().url).toBe("https://api.example.test/v1/athletes");
  });

  it("given no VITE_API_URL, when a request is made, then /api is the base", async () => {
    respondWith("{}");
    await http.get(PATH);
    expect(lastRequest().url).toBe("/api/athletes");
    expect(lastRequest().init?.method).toBe("GET");
    expect(lastRequest().headers.get("Accept")).toBe("application/json");
    expect(lastRequest().headers.has("Content-Type")).toBe(false);
  });

  it("given a body, when it is sent, then it goes as JSON", async () => {
    respondWith("{}", 201);
    await http.send({ method: "POST", path: PATH, body: { name: "Ana" } });
    expect(lastRequest().init?.method).toBe("POST");
    expect(lastRequest().init?.body).toBe('{"name":"Ana"}');
    expect(lastRequest().headers.get("Content-Type")).toBe("application/json");
  });

  it("given a JSON response, when it arrives, then the parsed body is returned", async () => {
    respondWith('{"totalPages":3}');
    await expect(http.get(PATH)).resolves.toEqual({ totalPages: 3 });
  });

  it("given a response without content, when it arrives, then nothing is returned", async () => {
    respondWith(null, 204);
    const result = http.send({ method: "DELETE", path: PATH });
    await expect(result).resolves.toBeUndefined();
  });
});

import {
  fetchMock,
  PATH,
  respondWith,
  stubFetch,
} from "@/shared/test/fetchStub";
import { http, REQUEST_TIMEOUT_MS } from "@/shared/services/http";
import { HttpError, NetworkError } from "@/shared/services/httpErrors";

function rejectWhenAborted() {
  fetchMock.mockImplementation((_url, init) => {
    const signal = init?.signal;
    return new Promise((_resolve, reject) => {
      signal?.addEventListener("abort", () => reject(signal.reason));
    });
  });
}

beforeEach(() => {
  stubFetch();
});

describe("http failures", () => {
  it("given a non 2xx response, when it arrives, then HttpError carries status and body", async () => {
    respondWith('{"title":"Atleta não encontrado"}', 404);
    const failure = await http.get(PATH).catch((error: unknown) => error);
    expect(failure).toBeInstanceOf(HttpError);
    expect(failure).toMatchObject({
      status: 404,
      body: { title: "Atleta não encontrado" },
    });
  });

  it("given a non JSON error page, when it arrives, then HttpError has no body", async () => {
    respondWith("<html>Bad gateway</html>", 502);
    const failure = await http.get(PATH).catch((error: unknown) => error);
    expect(failure).toMatchObject({ status: 502, body: undefined });
  });

  it("given a network failure, when requesting, then throws NetworkError", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(http.get(PATH)).rejects.toBeInstanceOf(NetworkError);
  });

  it("given a slow server, when the timeout expires, then throws NetworkError", async () => {
    const timer = new AbortController();
    const timeout = vi.spyOn(AbortSignal, "timeout");
    timeout.mockReturnValue(timer.signal);
    rejectWhenAborted();
    const pending = http.get(PATH);
    timer.abort(new DOMException("Timed out", "TimeoutError"));
    await expect(pending).rejects.toBeInstanceOf(NetworkError);
    expect(timeout).toHaveBeenCalledWith(REQUEST_TIMEOUT_MS);
  });

  it("given a caller abort, when the request is cancelled, then the abort is propagated", async () => {
    const caller = new AbortController();
    rejectWhenAborted();
    const pending = http.get(PATH, caller.signal);
    caller.abort();
    await expect(pending).rejects.toMatchObject({ name: "AbortError" });
  });
});

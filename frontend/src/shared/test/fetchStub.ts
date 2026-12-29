export const PATH = "/athletes";
export const fetchMock = vi.fn<typeof fetch>();

export function stubFetch() {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("VITE_API_URL", "");
}

export function respondWith(body: string | null, status = 200) {
  fetchMock.mockResolvedValue(new Response(body, { status }));
}

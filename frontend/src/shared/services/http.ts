import { env } from "@/shared/lib/env";
import { HttpError, NetworkError } from "@/shared/services/httpErrors";

export const REQUEST_TIMEOUT_MS = 10_000;
const JSON_CONTENT_TYPE = "application/json";

export interface HttpSendRequest {
  method: "POST" | "PUT" | "DELETE";
  path: string;
  body?: unknown;
}

interface HttpRequest {
  method: "GET" | HttpSendRequest["method"];
  path: string;
  body?: unknown;
  signal?: AbortSignal;
}

function toRequestInit({ method, body, signal }: HttpRequest): RequestInit {
  const headers = new Headers({ Accept: JSON_CONTENT_TYPE });
  const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
  const combined = signal ? AbortSignal.any([signal, timeout]) : timeout;
  if (body === undefined) return { method, headers, signal: combined };
  headers.set("Content-Type", JSON_CONTENT_TYPE);
  return { method, headers, signal: combined, body: JSON.stringify(body) };
}

async function exchange(request: HttpRequest) {
  const url = `${env.apiUrl}${request.path}`;
  try {
    const response = await fetch(url, toRequestInit(request));
    return { response, text: await response.text() };
  } catch (error) {
    if (request.signal?.aborted) throw error;
    throw new NetworkError(error);
  }
}

function parseBody(text: string): unknown {
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

async function execute(request: HttpRequest): Promise<unknown> {
  const { response, text } = await exchange(request);
  const body = parseBody(text);
  if (!response.ok) throw new HttpError(response.status, body);
  return body;
}

export const http = {
  get: (path: string, signal?: AbortSignal) =>
    execute({ method: "GET", path, signal }),
  send: ({ method, path, body }: HttpSendRequest) =>
    execute({ method, path, body }),
};

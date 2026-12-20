import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { API_URL } from "../api";

const allowed = z.object({
  method: z.enum(["PATCH", "POST", "DELETE"]),
  path: z
    .string()
    .regex(
      /^\/(websites|pages|content|forms|media|industries|users|templates|modules|activity|revisions)(\/[a-zA-Z0-9_-]+)?$/,
    ),
  payload: z.string().max(102400),
});

const save = createServerFn({ method: "POST" })
  .validator(allowed)
  .handler(async ({ data }) => {
    const session = getRequestHeader("cookie")
      ?.split(";")
      .map((pair) => pair.trim())
      .find((pair) => pair.startsWith("yolo_session="));
    if (!session) throw new Error("Sign in required");
    const response = await fetch(API_URL + data.path, {
      method: data.method,
      redirect: "error",
      headers: { cookie: session, "content-type": "application/json" },
      ...(data.method !== "DELETE" ? { body: data.payload } : {}),
    });
    if (!response.ok) throw new Error("Save failed (" + response.status + ")");
    return response.text();
  });

async function mutateRecord(method: "PATCH" | "POST" | "DELETE", path: string, body: unknown): Promise<unknown> {
  const result = await save({ data: { method, path, payload: JSON.stringify(body) } });
  const parsed: unknown = result ? JSON.parse(result) : null;
  return parsed;
}

export function createRecord(path: string, body: unknown) {
  return mutateRecord("POST", path, body);
}
export function updateRecord(path: string, body: unknown) {
  return mutateRecord("PATCH", path, body);
}
export async function deleteRecord(path: string) {
  await mutateRecord("DELETE", path, null);
}

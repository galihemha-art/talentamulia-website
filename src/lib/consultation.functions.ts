import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { consultationSchema } from "./consultation-rules";

export const submitConsultationFn = createServerFn({ method: "POST" })
  .inputValidator((value: unknown) => consultationSchema.parse(value))
  .handler(async ({ data }) => {
    setResponseHeader("Cache-Control", "no-store");
    const { submitConsultation } = await import("./consultation.server");
    return submitConsultation(data);
  });

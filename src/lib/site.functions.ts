import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { contactSchema, coverageSchema } from "./site-schemas";
import { loadSiteData, saveContact, saveCoverageRequest, savePlanInterest } from "./site.server";

export const getSiteData = createServerFn({ method: "GET" }).handler(async () => loadSiteData());

export const checkCoverage = createServerFn({ method: "POST" })
  .inputValidator((data) => coverageSchema.parse(data))
  .handler(async ({ data }) => saveCoverageRequest(data));

export const submitContact = createServerFn({ method: "POST" })
  .inputValidator((data) => contactSchema.parse(data))
  .handler(async ({ data }) => saveContact(data));

export const registerPlanInterest = createServerFn({ method: "POST" })
  .inputValidator((data) => z.object({ planId: z.string().uuid() }).parse(data))
  .handler(async ({ data }) => savePlanInterest(data.planId));

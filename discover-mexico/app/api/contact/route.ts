import { createContactHandler } from "../../../lib/server/contact-request.mjs";
import { contactTripLines } from "../../../lib/contact-trip";

export const runtime = "nodejs";
export const POST = createContactHandler({ site: "discover", tripDetails: contactTripLines });

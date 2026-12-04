import credits from "../../data/image-credits.json";
import regionalCredits from "../../data/latin-america-image-credits.json";
export function GET() {
  return Response.json({ ...credits, images: [...credits.images, ...regionalCredits] });
}

import { PurrSyncDirectory } from "@/components/PurrSyncDirectory";
import { getDirectoryCats } from "@/lib/catsServer";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { cats } = await getDirectoryCats();
  return <PurrSyncDirectory initialCats={cats} />;
}

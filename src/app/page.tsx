import { PurrSyncDirectory } from "@/components/PurrSyncDirectory";
import { getDirectoryCats } from "@/lib/catsServer";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { cats, freshnessLabel } = await getDirectoryCats();
  return (
    <PurrSyncDirectory
      initialCats={cats}
      freshnessLabel={freshnessLabel}
    />
  );
}

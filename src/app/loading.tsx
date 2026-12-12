import { LocalizedContent } from "@/components/i18n/locale-provider.client";
import { BeyondLoader } from "@/components/ui/beyond-loader";

export default function Loading() {
  return (
    <LocalizedContent>
      <BeyondLoader
        fullscreen
        label="Loading RA & RA"
        size="large"
        variant="portal"
      />
    </LocalizedContent>
  );
}

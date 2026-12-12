import { BeyondLoader } from "@/components/ui/beyond-loader";

export default function Loading() {
  return (
    <BeyondLoader
      fullscreen
      label="Loading RA & RA"
      size="large"
      variant="portal"
    />
  );
}

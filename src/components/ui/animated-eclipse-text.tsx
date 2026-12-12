import { cn } from "@/lib/utilities";

type AnimatedEclipseTextProps = {
  className?: string;
  text: string;
};

export function AnimatedEclipseText({ className, text }: AnimatedEclipseTextProps) {
  const segments = text.split(/([oO])/u);

  return (
    <span aria-label={text} className={cn("eclipse-text", className)}>
      <span aria-hidden="true">
        {segments.map((segment, index) =>
          segment.toLowerCase() === "o" ? (
            <span className="animated-eclipse-o" key={`eclipse-${index}`}>
              <i />
            </span>
          ) : (
            segment
          ),
        )}
      </span>
    </span>
  );
}

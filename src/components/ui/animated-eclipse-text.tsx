import { cn } from "@/lib/utilities";

type AnimatedEclipseTextProps = {
  className?: string;
  text: string;
};

export function AnimatedEclipseText({ className, text }: AnimatedEclipseTextProps) {
  const segments = text.split(/(beyond)/giu);

  return (
    <span aria-label={text} className={cn("eclipse-text", className)}>
      <span aria-hidden="true">
        {segments.map((segment, index) =>
          segment.toLowerCase() === "beyond" ? (
            <span className="animated-eclipse-word" key={`eclipse-${index}`}>
              {segment.slice(0, 3)}
              <span className="animated-eclipse-o">
                <i />
              </span>
              {segment.slice(4)}
            </span>
          ) : (
            segment
          ),
        )}
      </span>
    </span>
  );
}

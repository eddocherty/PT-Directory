/** B: a headline line whose letters rise in one after another (pure CSS, see .ch in globals.css).
 *  Words never split across lines, and screen readers get the plain text. */
export function SplitLetters({ text, start = 0, className = "" }: { text: string; start?: number; className?: string }) {
  let i = start;
  const words = text.split(" ");
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((w, wi) => (
          <span key={wi}>
            <span className="wd">
              {[...w].map((ch, ci) => (
                <span key={ci} className="ch" style={{ ["--i" as string]: i++ }}>{ch}</span>
              ))}
            </span>
            {wi < words.length - 1 ? ((i++), " ") : null}
          </span>
        ))}
      </span>
    </span>
  );
}

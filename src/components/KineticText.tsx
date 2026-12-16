/**
 * Headline lines whose letters rise out of a mask one after another and open up on the width axis.
 * Pure CSS (server-rendered), so the words are in the HTML and arrive before any script.
 * Letters are grouped into unbreakable words, so a line only ever wraps between words.
 */
export default function KineticText({
  lines,
  delay = 0,
  stagger = 0.026,
  lineStagger = 0.11,
}: {
  lines: string[];
  delay?: number;
  stagger?: number;
  lineStagger?: number;
}) {
  return (
    <>
      {lines.map((line, li) => {
        let ci = 0;
        const words = line.split(' ');
        return (
          <span key={li} className="k-line" aria-hidden="true">
            {words.map((word, wi) => {
              const start = ci;
              ci += word.length + 1;
              return (
                <span key={wi}>
                  {wi > 0 && ' '}
                  <span className="k-word">
                    {Array.from(word).map((ch, i) => (
                      <span
                        key={i}
                        className={ch === '*' ? 'k-char text-gold-deep' : 'k-char'}
                        style={{ animationDelay: `${(delay + li * lineStagger + (start + i) * stagger).toFixed(3)}s` }}
                      >
                        {ch}
                      </span>
                    ))}
                  </span>
                </span>
              );
            })}
          </span>
        );
      })}
    </>
  );
}

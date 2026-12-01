interface HighlightTitleProps {
  text: string;
  highlight?: string;
}

export function HighlightTitle({ text, highlight }: HighlightTitleProps) {
  const needle = (highlight || "").trim();
  if (!needle) {
    return <>{text}</>;
  }

  const index = text.indexOf(needle);
  if (index === -1) {
    return <>{text}</>;
  }

  const before = text.slice(0, index);
  const match = text.slice(index, index + needle.length);
  const after = text.slice(index + needle.length);

  return (
    <>
      {before}
      <span className="text-amber-300 drop-shadow-[0_2px_10px_rgba(252,211,77,0.35)]">
        {match}
      </span>
      {after}
    </>
  );
}

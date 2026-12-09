export function RatingBadge({ rating, voteCount }: { rating: number; voteCount?: number }) {
  if (!rating) return <span className="text-xs text-zinc-500">Puan yok</span>;
  const tone =
    rating >= 7.5 ? "text-emerald-400" : rating >= 6 ? "text-amber-400" : "text-rose-400";
  return (
    <span className={`inline-flex items-center gap-1 text-sm font-semibold ${tone}`}>
      <span aria-hidden>★</span>
      <span>{rating.toFixed(1)}</span>
      {voteCount !== undefined && (
        <span className="font-normal text-zinc-500">({voteCount.toLocaleString("tr-TR")})</span>
      )}
    </span>
  );
}

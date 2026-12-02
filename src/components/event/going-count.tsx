// REA-101: prova social só quando o número ajuda (≥ 10) e só com o campo público do BFF.
export function GoingCount({ count }: { count: number | null | undefined }) {
  if (count == null || count < 10) return null;
  return (
    <p className="text-sm">
      <span className="font-semibold text-foreground">{count} vão</span>
    </p>
  );
}

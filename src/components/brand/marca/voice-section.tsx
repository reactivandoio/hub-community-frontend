const ROWS = [
  ['13 de dezembro, Anápolis. 42 pessoas já vão. Você vem?', 'Venha participar deste incrível evento!'],
  ['Inscrição confirmada. Seu QR está em Minhas inscrições.', 'Sucesso! Operação realizada.'],
  ['Não achamos eventos em Goiânia esta semana. Veja os online.', 'Nenhum resultado encontrado.'],
  ['Gratuito · 18 vagas', 'GRÁTIS!!! CORRE!!!'],
] as const;

export function VoiceSection() {
  return (
    <section id="tom" aria-labelledby="tom-title" className="space-y-6">
      <h2 id="tom-title" className="font-display text-3xl font-bold tracking-tight">Tom de voz</h2>
      <p className="max-w-2xl">
        <strong>Direto e animado.</strong> Fatos primeiro (data, lugar, quanto custa, quantos vão), convite no fim.
        Tratamento por &ldquo;você&rdquo;.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th scope="col" className="w-1/2 py-2 text-left">Faça</th>
              <th scope="col" className="w-1/2 py-2 text-left">Evite</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([good, bad]) => (
              <tr key={good} className="border-t border-border align-top">
                <td className="py-3 pr-4">&ldquo;{good}&rdquo;</td>
                <td className="py-3 text-muted-foreground">&ldquo;{bad}&rdquo;</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="max-w-2xl text-sm text-muted-foreground">
        Erros técnicos não aparecem para quem participa. &ldquo;Não foi possível conectar ao servidor GraphQL&rdquo;
        vira &ldquo;Não conseguimos carregar os eventos agora. Tente de novo em instantes.&rdquo;, com um botão
        &ldquo;Tentar de novo&rdquo;.
      </p>
    </section>
  );
}

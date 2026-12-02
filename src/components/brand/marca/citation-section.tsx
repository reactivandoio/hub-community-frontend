export function CitationSection() {
  return (
    <section id="citar" aria-labelledby="citar-title" className="space-y-4">
      <h2 id="citar-title" className="font-display text-3xl font-bold tracking-tight">Como citar</h2>
      <ul className="list-disc space-y-2 pl-5">
        <li>No texto, o nome se escreve &ldquo;Hub Community&rdquo;, com iniciais maiúsculas.</li>
        <li>O logotipo é que vem em minúsculas: <span className="font-display font-semibold tracking-tight">hub community</span>.</li>
        <li>&ldquo;Feito com Hub Community&rdquo; é opcional.</li>
      </ul>
      <p>
        Dúvidas sobre o uso da marca? Escreva para{' '}
        <a href="mailto:contato@8020digital.com.br" className="text-primary-text underline">contato@8020digital.com.br</a>.
      </p>
    </section>
  );
}

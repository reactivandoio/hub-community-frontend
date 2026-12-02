import { Github, Linkedin } from 'lucide-react';
import Link from 'next/link';

import { HubLogo } from '@/components/brand/hub-logo';
import { ModeToggle } from '@/components/mode-toggle';

export function Footer() {
  return (
    <footer className="px-4 pb-4 pt-8">
      <div className="container mx-auto max-w-6xl">
        {/* Main Footer Content */}
        <div className="bg-zinc-900 dark:bg-zinc-950 text-white rounded-2xl shadow-lg shadow-black/10 dark:shadow-black/30 border border-zinc-800/50 overflow-hidden">
          <div className="px-8 py-10">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              {/* Brand */}
              <div>
                <HubLogo tone="dark" className="mb-4 h-8" />
                <p className="text-zinc-400 mb-4 text-sm leading-relaxed">
                  A casa open source da sua comunidade.
                </p>
                <div className="flex space-x-4">
                  <a
                    target="blank"
                    href="https://github.com/reactivando-Community/"
                    className="text-zinc-400 hover:text-white transition-colors"
                  >
                    <Github className="h-5 w-5" />
                  </a>
                  <a
                    target="blank"
                    href="https://www.linkedin.com/company/reactivando/posts/?feedView=all"
                    className="text-zinc-400 hover:text-white transition-colors"
                  >
                    <Linkedin className="h-5 w-5" />
                  </a>
                </div>
              </div>

              {/* Links */}
              <div>
                <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider text-zinc-300">Navegação</h4>
                <ul className="space-y-2.5 text-zinc-400 text-sm">
                  <li>
                    <Link href="/" className="hover:text-white transition-colors">
                      Início
                    </Link>
                  </li>
                  <li>
                    <Link href="/communities" className="hover:text-white transition-colors">
                      Comunidades
                    </Link>
                  </li>
                  <li>
                    <Link href="/events" className="hover:text-white transition-colors">
                      Eventos
                    </Link>
                  </li>
                  <li>
                    <Link href="/about" className="hover:text-white transition-colors">
                      Sobre
                    </Link>
                  </li>
                  <li>
                    <Link href="/marca" className="hover:text-white transition-colors">
                      Marca
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Support */}
              <div>
                <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider text-zinc-300">Suporte</h4>
                <ul className="space-y-2.5 text-zinc-400 text-sm">
                  <li>
                    <a href="mailto:contato@8020digital.com.br" className="hover:text-white transition-colors">
                      Fale com a gente
                      <span className="block text-zinc-400">contato@8020digital.com.br</span>
                    </a>
                  </li>
                  <li>
                    <Link href="/privacy" className="hover:text-white transition-colors">
                      Privacidade
                    </Link>
                  </li>
                  <li>
                    <Link href="/cookies" className="hover:text-white transition-colors">
                      Cookies
                    </Link>
                  </li>
                  <li>
                    <Link href="/terms" className="hover:text-white transition-colors">
                      Termos
                    </Link>
                  </li>
                  <li>
                    <Link href="/excluir-conta" className="hover:text-white transition-colors">
                      Excluir conta
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Copyright */}
          <div className="flex flex-col items-center gap-3 border-t border-zinc-800 px-8 py-5 sm:flex-row sm:justify-between">
            <p className="text-center text-zinc-400 text-sm">
              &copy; {new Date().getFullYear()} Hub Community. Todos os direitos reservados.
            </p>
            {/* The theme toggle's only home on mobile (the bottom bar has no room); on desktop it is also in the header. */}
            <ModeToggle className="text-zinc-300 hover:bg-white/10 hover:text-white" />
          </div>
        </div>
      </div>
    </footer>
  );
}

'use client';

import { Calendar, LogOut, Ticket, User, Users } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/contexts/auth-context';
import { MY_SIGNUPS_ENABLED } from '@/lib/features';
import { cn } from '@/lib/utils';

const ADMIN_EMAILS = [
  'gleidson10daniel@hotmail.com',
  'fjrleao@gmail.com',
  'lucashenriqueblemos@gmail.com',
  'marcelo@softprime.com.br',
  'marcus.vinicius.marques@hotmail.com',
  'pedrogoiania95@gmail.com',
  'pedrogoiania95',
];

/** Red dot on the avatar/profile while the phone is missing (the complete-profile flow asks for it). */
export function PhoneMissingDot({ className }: { className?: string }) {
  return (
    <span
      data-phone-missing
      aria-hidden
      className={cn(
        'absolute h-2.5 w-2.5 rounded-full border-2 border-background bg-red-500 animate-pulse motion-reduce:animate-none',
        className,
      )}
    />
  );
}

/** The signed-in user's menu: Perfil, Inscrições (when the BFF has `mySignups`), the admin shortcuts and Sair. */
export function UserMenu() {
  const { user, signOut } = useAuth();
  const name = user?.name || user?.username || 'Perfil';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="relative gap-2">
          <User className="h-4 w-4" aria-hidden />
          <span className="max-w-[10rem] truncate">{name}</span>
          {!user?.phone && <PhoneMissingDot className="-right-0.5 -top-0.5" />}
          {!user?.phone && <span className="sr-only">(falta o telefone)</span>}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild>
          <Link href="/profile" className="cursor-pointer">
            <User className="mr-2 h-4 w-4" />
            <span>Perfil</span>
          </Link>
        </DropdownMenuItem>
        {MY_SIGNUPS_ENABLED && (
          <DropdownMenuItem asChild>
            <Link href="/minhas-inscricoes" className="cursor-pointer">
              <Ticket className="mr-2 h-4 w-4" />
              <span>Inscrições</span>
            </Link>
          </DropdownMenuItem>
        )}
        {user?.email && ADMIN_EMAILS.includes(user.email) && (
          <>
            <DropdownMenuItem asChild>
              <Link href="/admin/events" className="cursor-pointer">
                <Calendar className="mr-2 h-4 w-4" />
                <span>Gerenciar Eventos</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/admin/speakers" className="cursor-pointer">
                <Users className="mr-2 h-4 w-4" />
                <span>Gerenciar Palestrantes</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/admin/voting-sessions" className="cursor-pointer">
                <Calendar className="mr-2 h-4 w-4" />
                <span>Gerenciar Sessões</span>
              </Link>
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem className="cursor-pointer text-red-700 focus:text-red-700 dark:text-red-400 dark:focus:text-red-400" onClick={() => signOut()}>
          <LogOut className="mr-2 h-4 w-4" />
          <span>Sair</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

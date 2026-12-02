'use client';

import { useMutation, useQuery } from '@apollo/client';
import { AlertTriangle, ChevronLeft, ChevronRight, History, Search, Users } from 'lucide-react';
import { useState } from 'react';

import { AdminPage, AdminPageHeader } from '@/components/admin/admin-page';
import { GuardedLink } from '@/components/admin/unsaved-guard';
import { DuplicateCpfGroups } from '@/components/admin/user-merge/duplicate-cpf-groups';
import { FadeIn } from '@/components/animations';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/auth-context';
import { useDebounce } from '@/hooks/use-debounce';
import { useToast } from '@/hooks/use-toast';
import { roleLabel } from '@/lib/admin-access';
import { accessMismatch } from '@/lib/access-links';
import { adminUserHref } from '@/lib/admin-user';
import { duplicateCpfIds } from '@/lib/admin-user-merge';
import { ADMIN_DUPLICATE_CPF_GROUPS, ADMIN_ROLES, ADMIN_USERS, ROLE_CHANGES, SET_USER_ROLE } from '@/lib/queries';
import type { AdminDuplicateCpfGroup } from '@/lib/types';

// Admin only (ADMIN_ONLY_PATHS in lib/admin-access); the BFF checks it again on every call,
// and refuses taking your own admin role away and leaving the Hub without an admin.

const PAGE_SIZE = 20;
const ALL_ROLES = 'all';

interface AdminUserRow {
  id: string;
  username: string | null;
  email: string | null;
  name: string | null;
  blocked: boolean;
  role: { type: string; name: string } | null;
  communities: { id: string; title: string | null }[];
  /** REA-48: events the user manages. */
  events?: { id: string; title: string | null }[];
}

interface RoleChangeRow {
  id: string;
  actorEmail: string | null;
  targetId: string | null;
  targetEmail: string | null;
  fromRole: string | null;
  toRole: string;
  createdAt: string | null;
}

interface PendingChange {
  user: AdminUserRow;
  roleType: string;
}

const formatDate = (value: string | null) =>
  value ? new Date(value).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '—';

const roleVariant = (type: string | undefined) =>
  type === 'admin' ? 'default' : type === 'community-manager' || type === 'event-manager' ? 'secondary' : 'outline';

const titles = (items: { title: string | null }[] | undefined) =>
  (items || []).map((item) => item.title).filter(Boolean).join(', ');

function Pager({
  page,
  total,
  pageSize,
  onPage,
}: {
  page: number;
  total: number;
  pageSize: number;
  onPage: (page: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  return (
    <div className="flex items-center justify-end gap-2 text-sm text-muted-foreground">
      <span>
        Página {page} de {pages} · {total} no total
      </span>
      <Button
        variant="outline"
        size="icon"
        aria-label="Página anterior"
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>
      <Button
        variant="outline"
        size="icon"
        aria-label="Próxima página"
        disabled={page >= pages}
        onClick={() => onPage(page + 1)}
      >
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}

function RoleHistory({ userId, title }: { userId?: string; title: string }) {
  const [page, setPage] = useState(1);
  const { data, loading, error } = useQuery<{
    roleChanges: { items: RoleChangeRow[]; total: number; page: number; pageSize: number };
  }>(ROLE_CHANGES, {
    variables: { userId, page, pageSize: PAGE_SIZE },
    fetchPolicy: 'cache-and-network',
  });
  const changes = data?.roleChanges;

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold flex items-center gap-2">
        <History className="h-5 w-5" /> {title}
      </h2>
      {error && <p className="text-sm text-destructive">Não foi possível carregar o histórico.</p>}
      {!error && loading && !changes && <p className="text-sm text-muted-foreground">Carregando…</p>}
      {changes && changes.items.length === 0 && (
        <p className="text-sm text-muted-foreground">Nenhuma troca de role registrada.</p>
      )}
      {changes && changes.items.length > 0 && (
        <>
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Quando</TableHead>
                  <TableHead>Usuário</TableHead>
                  <TableHead>De → Para</TableHead>
                  <TableHead>Por</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {changes.items.map((change) => (
                  <TableRow key={change.id}>
                    <TableCell className="whitespace-nowrap">{formatDate(change.createdAt)}</TableCell>
                    <TableCell>{change.targetEmail || change.targetId || '—'}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      {roleLabel(change.fromRole)} → {roleLabel(change.toRole)}
                    </TableCell>
                    <TableCell>{change.actorEmail || '—'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <Pager page={changes.page} total={changes.total} pageSize={changes.pageSize} onPage={setPage} />
        </>
      )}
    </section>
  );
}

export default function UsersAdminPage() {
  const { toast } = useToast();
  const { user: me } = useAuth();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState(ALL_ROLES);
  const [page, setPage] = useState(1);
  const [pending, setPending] = useState<PendingChange | null>(null);
  const [historyUser, setHistoryUser] = useState<AdminUserRow | null>(null);
  const debouncedSearch = useDebounce(search.trim(), 300);

  const { data: rolesData } = useQuery<{ adminRoles: { type: string; name: string }[] }>(ADMIN_ROLES);
  const roles = rolesData?.adminRoles || [];

  const { data, loading, error, refetch } = useQuery<{
    adminUsers: { items: AdminUserRow[]; total: number; page: number; pageSize: number };
  }>(ADMIN_USERS, {
    variables: {
      search: debouncedSearch || null,
      role: roleFilter === ALL_ROLES ? null : roleFilter,
      page,
      pageSize: PAGE_SIZE,
    },
    fetchPolicy: 'cache-and-network',
  });
  const users = data?.adminUsers;

  // REA-96: accounts sharing a CPF — a warning here and the "CPFs duplicados" tab.
  const [tab, setTab] = useState('usuarios');
  const { data: duplicatesData } = useQuery<{
    adminDuplicateCpfGroups: { total: number; groups: AdminDuplicateCpfGroup[] };
  }>(ADMIN_DUPLICATE_CPF_GROUPS, { fetchPolicy: 'cache-and-network' });
  const duplicateGroups = duplicatesData?.adminDuplicateCpfGroups;
  const duplicateIds = duplicateCpfIds(duplicateGroups?.groups);
  const duplicateTotal = duplicateGroups?.total || 0;

  const [setUserRole, { loading: saving }] = useMutation(SET_USER_ROLE, {
    refetchQueries: [ROLE_CHANGES],
  });

  const isMe = (row: AdminUserRow) =>
    !!me?.email && !!row.email && me.email.toLowerCase() === row.email.toLowerCase();

  const confirmChange = async () => {
    if (!pending) return;
    const { user, roleType } = pending;
    try {
      await setUserRole({ variables: { userId: user.id, roleType } });
      toast({
        title: 'Role alterada',
        description: `${user.email || user.username} agora é ${roleLabel(roleType)}. Vale em até 1 minuto.`,
      });
      await refetch();
    } catch (err) {
      toast({
        title: 'Não foi possível alterar a role',
        description: err instanceof Error ? err.message : undefined,
        variant: 'destructive',
      });
    } finally {
      setPending(null);
    }
  };

  return (
    <FadeIn direction="up" duration={0.3}>
      <AdminPage>
        <AdminPageHeader
          title="Usuários e Roles"
          description="Admin vê e faz tudo e define as roles. Community Manager gerencia só as comunidades em que está como organizador e os eventos delas. Os demais são usuários comuns."
          actions={
            // REA-36: accounts without a date of birth and minors.
            <Button asChild variant="outline">
              <GuardedLink href="/admin/usuarios/idade">Idade (18+)</GuardedLink>
            </Button>
          }
        />

        <Tabs value={tab} onValueChange={setTab} className="space-y-6">
          <TabsList>
            <TabsTrigger value="usuarios">Usuários</TabsTrigger>
            <TabsTrigger value="cpfs">
              CPFs duplicados{duplicateTotal > 0 ? ` (${duplicateTotal})` : ''}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="usuarios" className="space-y-8">
            {duplicateTotal > 0 && (
              <div
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200"
                role="status"
              >
                <span className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  {duplicateTotal === 1
                    ? 'Há 1 CPF em mais de uma conta.'
                    : `Há ${duplicateTotal} CPFs em mais de uma conta.`}
                </span>
                <Button size="sm" variant="outline" onClick={() => setTab('cpfs')}>
                  Ver CPFs duplicados
                </Button>
              </div>
            )}

            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    aria-label="Buscar usuários"
                    placeholder="Buscar por nome, e-mail ou usuário"
                    className="pl-9"
                    value={search}
                    maxLength={100}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                  />
                </div>
                <Select
                  value={roleFilter}
                  onValueChange={(value) => {
                    setRoleFilter(value);
                    setPage(1);
                  }}
                >
                  <SelectTrigger className="sm:w-56" aria-label="Filtrar por role">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ALL_ROLES}>Todas as roles</SelectItem>
                    {roles.map((role) => (
                      <SelectItem key={role.type} value={role.type}>
                        {role.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {error && (
                <p className="text-sm text-destructive">Não foi possível carregar os usuários: {error.message}</p>
              )}
              {!error && loading && !users && <p className="text-sm text-muted-foreground">Carregando…</p>}

              {users && (
                <>
                  <div className="border rounded-lg overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Usuário</TableHead>
                          <TableHead>Comunidades e eventos</TableHead>
                          <TableHead>Role</TableHead>
                          <TableHead className="text-right">Ações</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {users.items.length === 0 && (
                          <TableRow>
                            <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                              Nenhum usuário encontrado.
                            </TableCell>
                          </TableRow>
                        )}
                        {users.items.map((row) => (
                          <TableRow key={row.id}>
                            <TableCell>
                              {/* REA-52: the user's page (profile and e-mails). */}
                              <GuardedLink href={adminUserHref(row.id)} className="font-medium text-primary-text hover:underline">
                                {row.name || row.username || row.email || '—'}
                              </GuardedLink>
                              <div className="text-sm text-muted-foreground">{row.email}</div>
                              {row.blocked && <Badge variant="destructive">Bloqueado</Badge>}
                              {duplicateIds.has(row.id) && (
                                <Badge
                                  variant="outline"
                                  className="ml-1 border-amber-400 text-amber-700 dark:text-amber-300"
                                  data-testid={`duplicate-cpf-${row.id}`}
                                >
                                  CPF duplicado
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell className="text-sm">
                              {/* REA-48: the communities it organizes and the events it manages. */}
                              {row.communities.length > 0 && (
                                <div>
                                  <span className="text-muted-foreground">Comunidades: </span>
                                  {titles(row.communities)}
                                </div>
                              )}
                              {(row.events || []).length > 0 && (
                                <div>
                                  <span className="text-muted-foreground">Eventos: </span>
                                  {titles(row.events)}
                                </div>
                              )}
                              {row.communities.length === 0 && (row.events || []).length === 0 && '—'}
                              {(() => {
                                const warning = accessMismatch(
                                  row.role?.type,
                                  row.communities.length,
                                  (row.events || []).length,
                                );
                                return warning ? (
                                  <p
                                    className="mt-1 flex items-start gap-1 text-xs text-amber-600 dark:text-amber-400"
                                    data-testid={`access-warning-${row.id}`}
                                  >
                                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                                    {warning}
                                  </p>
                                ) : null;
                              })()}
                            </TableCell>
                            <TableCell>
                              <Select
                                value={row.role?.type || ''}
                                disabled={saving || roles.length === 0}
                                onValueChange={(roleType) => {
                                  if (roleType !== row.role?.type) setPending({ user: row, roleType });
                                }}
                              >
                                <SelectTrigger
                                  className="w-48"
                                  aria-label={`Role de ${row.email || row.username}`}
                                >
                                  <SelectValue placeholder={roleLabel(row.role?.type)}>
                                    <Badge variant={roleVariant(row.role?.type)}>{roleLabel(row.role?.type)}</Badge>
                                  </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                  {roles.map((role) => (
                                    <SelectItem
                                      key={role.type}
                                      value={role.type}
                                      // Your own admin role stays (the BFF refuses it too).
                                      disabled={isMe(row) && row.role?.type === 'admin' && role.type !== 'admin'}
                                    >
                                      {role.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              {isMe(row) && <span className="ml-2 text-xs text-muted-foreground">você</span>}
                            </TableCell>
                            <TableCell className="text-right">
                              <Button variant="ghost" size="sm" onClick={() => setHistoryUser(row)}>
                                <History className="h-4 w-4 mr-1" /> Histórico
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                  <Pager page={users.page} total={users.total} pageSize={users.pageSize} onPage={setPage} />
                </>
              )}
            </section>

            {historyUser ? (
              <div className="space-y-2">
                <Button variant="link" className="px-0" onClick={() => setHistoryUser(null)}>
                  Ver o histórico de todos
                </Button>
                <RoleHistory
                  key={historyUser.id}
                  userId={historyUser.id}
                  title={`Histórico de ${historyUser.email || historyUser.username}`}
                />
              </div>
            ) : (
              <RoleHistory title="Histórico de trocas de role" />
            )}
          </TabsContent>

          <TabsContent value="cpfs">
            <DuplicateCpfGroups />
          </TabsContent>
        </Tabs>

        <AlertDialog open={!!pending} onOpenChange={(open) => !open && setPending(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Alterar role?</AlertDialogTitle>
              <AlertDialogDescription>
                {pending &&
                  `${pending.user.email || pending.user.username}: ${roleLabel(pending.user.role?.type)} → ${roleLabel(
                    pending.roleType,
                  )}. A troca fica registrada no histórico.`}
                {pending?.roleType === 'community-manager' &&
                  pending.user.communities.length === 0 &&
                  ' Atenção: este usuário não organiza nenhuma comunidade, então não verá nada no admin até ser incluído como organizador.'}
                {pending?.roleType === 'event-manager' &&
                  (pending.user.events || []).length === 0 &&
                  ' Atenção: este usuário não gere nenhum evento, então não verá nada no admin até ser convidado como gestor de um evento.'}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={saving}>Cancelar</AlertDialogCancel>
              <AlertDialogAction disabled={saving} onClick={confirmChange}>
                Confirmar
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </AdminPage>
    </FadeIn>
  );
}

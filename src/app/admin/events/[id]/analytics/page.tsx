'use client';

import { useQuery } from '@apollo/client';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import {
  ArrowLeft,
  Users,
  Ticket,
  Award,
  TrendingUp,
  UserPlus,
  DollarSign,
  BarChart3,
  Loader2,
  ExternalLink,
  RefreshCw,
  Eye,
  MousePointerClick,
  Share2,
  Globe,
  Download,
  UserCheck,
  UserX,
  Clock,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from 'recharts';

import { AdminPage, AdminPageError, AdminPageHeader, AdminPageLoading } from '@/components/admin/admin-page';
import { useAdminAccess } from '@/components/admin/admin-guard';
import { ApproveSignupButton } from '@/components/admin/approve-signup-dialog';
import { ResendConfirmationButton } from '@/components/admin/resend-confirmation-button';
import { canResendConfirmation } from '@/lib/confirmation-email';
import { FadeIn } from '@/components/animations';
import { EventPaymentsCard } from '@/components/admin/event-payments-card';
import { ProductsBreakdownCard } from '@/components/admin/products-breakdown-card';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { getApolloClient } from '@/lib/apollo-client';
import { EVENT_PAYMENTS, GET_EVENT_ANALYTICS, GET_EVENT_TRACKING_METRICS } from '@/lib/queries';
import { formatCents } from '@/lib/money';
import { EventPaymentRow, summarizePayments } from '@/lib/payment-status';
import { EventAnalyticsResponse, SignupEntry } from '@/lib/types';
import { formatLastUpdated, useLastUpdated } from '@/hooks/use-last-updated';
import {
  SignupPaymentTone,
  paidSignupsSubtitle,
  participantsDescription,
  signupPaymentView,
} from '@/lib/paid-signups';
import { ORIGIN_LABELS, absentCount, hourLabel, originSummary } from '@/lib/checkin-analytics';
import { formatCpf } from '@/lib/cpf';
import { canApproveSignup, formatApprovalDate, manualApprovalNote } from '@/lib/manual-approval';
import { cn } from '@/lib/utils';

// estado, não marca (REA-101): green/red mark a status, so they stay out of the brand tokens.

/* ─── Color Palette ──────────────────────────────────────────── */
const COLORS = {
  primary: '#10B981',
  primaryLight: '#34D399',
  primaryDim: 'rgba(16, 185, 129, 0.15)',
  secondary: '#8B5CF6',
  secondaryDim: 'rgba(139, 92, 246, 0.15)',
  accent: '#F59E0B',
  accentDim: 'rgba(245, 158, 11, 0.15)',
  info: '#3B82F6',
  infoDim: 'rgba(59, 130, 246, 0.15)',
  slate: '#64748B',
  slateDim: 'rgba(100, 116, 139, 0.15)',
};


/* ─── Metric Card Component ─────────────────────────────────── */
function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
  bgColor,
  delay = 0,
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ElementType;
  color: string;
  bgColor: string;
  delay?: number;
}) {
  return (
    <div
      className="group relative overflow-hidden rounded-2xl border border-border/50 bg-card p-6 
                 transition-all duration-300 hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-0.5"
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Subtle gradient overlay */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background: `radial-gradient(circle at top right, ${bgColor}, transparent 70%)`,
        }}
      />

      <div className="relative flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-3xl font-bold tracking-tight">{value}</p>
          {subtitle && (
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          )}
        </div>
        <div
          className="rounded-xl p-3 transition-transform duration-300 group-hover:scale-110"
          style={{ backgroundColor: bgColor }}
        >
          <Icon className="h-5 w-5" style={{ color }} />
        </div>
      </div>
    </div>
  );
}

/* ─── Occupancy Ring ─────────────────────────────────────────── */
function OccupancyRing({ percentage }: { percentage: number }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(percentage, 100) / 100) * circumference;
  const getColor = (pct: number) => {
    if (pct >= 90) return '#EF4444';
    if (pct >= 70) return '#F59E0B';
    return '#10B981';
  };

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width="140" height="140" className="-rotate-90">
        <circle
          cx="70" cy="70" r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          className="text-border/30"
        />
        <circle
          cx="70" cy="70" r={radius}
          fill="none"
          stroke={getColor(percentage)}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-2xl font-bold">{Math.round(percentage)}%</span>
        <span className="text-[10px] text-muted-foreground uppercase tracking-wider">
          ocupação
        </span>
      </div>
    </div>
  );
}

/* ─── Custom Tooltip for Area Chart ──────────────────────────── */
function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;

  const date = new Date(label + 'T12:00:00');
  const formattedDate = date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
  });

  return (
    <div className="rounded-xl border border-border/50 bg-card/95 backdrop-blur-sm px-4 py-3 shadow-xl">
      <p className="text-xs text-muted-foreground mb-1">{formattedDate}</p>
      <p className="text-sm font-semibold">
        {payload[0].value}{' '}
        <span className="text-muted-foreground font-normal">
          inscriç{payload[0].value === 1 ? 'ão' : 'ões'}
        </span>
      </p>
    </div>
  );
}

// Analytics and payments are asked again every 30 s, in the background.
const REFRESH_MS = 30_000;

const PAYMENT_TONE: Record<SignupPaymentTone, string> = {
  paid: 'text-green-700 dark:text-green-400',
  free: 'text-muted-foreground',
  pending: 'text-amber-600 dark:text-amber-400',
  lost: 'text-destructive',
  manual: 'text-primary-text',
};

/** "Aprovada manualmente" plus who and when (REA-34), small, under the label. */
function ManualApprovalBadge({ label, note }: { label: string; note: string }) {
  return (
    <div title={note ? `Aprovada manualmente ${note}` : undefined}>
      <span className="inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary-text">
        {label}
      </span>
      {note && <span className="block text-[11px] font-normal text-muted-foreground mt-0.5">{note}</span>}
    </div>
  );
}

/* ─── Main Page ──────────────────────────────────────────────── */
export default function EventAnalyticsPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;
  const [trackingPeriod, setTrackingPeriod] = useState('all');
  const [isDownloading, setIsDownloading] = useState(false);
  // Only an admin approves a signup by hand (REA-34); a community manager sees the badge.
  const { isAdmin } = useAdminAccess();

  const { data, previousData, loading, error, networkStatus, refetch } =
    useQuery<EventAnalyticsResponse>(GET_EVENT_ANALYTICS, {
      variables: { slugOrId: id },
      skip: !id,
      fetchPolicy: 'network-only',
      // Keeps check-ins live on the event day without reloading.
      pollInterval: REFRESH_MS,
      // Each poll reports its end, so "Última atualização" moves even when nothing changed.
      // `loading` then turns true on every poll: only the first load shows the skeleton.
      notifyOnNetworkStatusChange: true,
    });
  // A failed refresh keeps what is on screen (REA-27) — but only the same event: after a
  // move to another event, previousData is the old one.
  const previous = previousData?.eventAnalytics;
  const analytics =
    data?.eventAnalytics ??
    (previous && (previous.event_slug === id || previous.event_id === id) ? previous : undefined);
  const lastUpdated = useLastUpdated(networkStatus, Boolean(error));

  // Use the real documentId from the eventAnalytics response (URL id may be a slug)
  const resolvedEventDocId = analytics?.event_id || id;

  const { data: trackingData, refetch: refetchTracking } = useQuery(
    GET_EVENT_TRACKING_METRICS,
    {
      variables: { eventDocumentId: resolvedEventDocId, period: trackingPeriod },
      skip: !resolvedEventDocId,
      fetchPolicy: 'network-only',
    }
  );

  const trackingMetrics = trackingData?.eventTrackingMetrics;

  // What was actually paid (coupon and meia-entrada included), the same source as the
  // Pagamentos card — not batch price times signups.
  // Polled with the analytics so the paid count and the money move together; the Pagamentos
  // card watches the same query and follows.
  const { data: paymentsData, refetch: refetchPayments } = useQuery<{
    eventPayments: EventPaymentRow[] | null;
  }>(EVENT_PAYMENTS, {
    variables: { slugOrId: id },
    skip: !id,
    fetchPolicy: 'network-only',
    pollInterval: REFRESH_MS,
  });
  const paidRevenueCents = summarizePayments(paymentsData?.eventPayments || []).revenueCents;

  /* ─── CSV Download Handler ──────────────────────────────────── */
  // Must be declared before any early returns to respect Rules of Hooks
  const downloadParticipantsCsv = useCallback(async () => {
    setIsDownloading(true);

    try {
      // Re-fetch fresh data to ensure we have the latest signups
      const client = getApolloClient();
      const { data: freshData } = await client.query<EventAnalyticsResponse>({
        query: GET_EVENT_ANALYTICS,
        variables: { slugOrId: id },
        fetchPolicy: 'network-only',
      });

      const signups: SignupEntry[] = freshData?.eventAnalytics?.all_signups || [];

      if (signups.length === 0) {
        alert('Nenhum participante encontrado.');
        return;
      }

      // Build CSV content
      const header = [
        'Nome',
        'E-mail',
        'CPF',
        'WhatsApp',
        'Produto',
        'Pagamento',
        'Valor pago',
        'Cupom',
        'Data de Inscrição',
        'Aprovado por',
        'Aprovado em',
      ];
      const rows = signups.map((s) => {
        const date = s.created_at
          ? new Date(s.created_at).toLocaleDateString('pt-BR', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })
          : '';
        // Same reading as the list (REA-28): no value unless the payment was confirmed.
        const payment = signupPaymentView(s);

        return [
          s.name || '',
          s.email || '',
          formatCpf(s.cpf),
          s.phone_number || '',
          s.product_name || '',
          payment.status,
          payment.paid || '',
          payment.coupon || '',
          date,
          s.manual_approved ? s.manual_approved_by?.trim() || '' : '',
          s.manual_approved ? formatApprovalDate(s.manual_approved_at) : '',
        ];
      });

      // Escape CSV fields (handle commas, quotes, newlines)
      const escapeField = (field: string) => {
        if (field.includes(',') || field.includes('"') || field.includes('\n')) {
          return `"${field.replace(/"/g, '""')}"`;
        }
        return field;
      };

      const csvContent =
        '\uFEFF' + // BOM for Excel UTF-8 compatibility
        [header, ...rows]
          .map((row) => row.map(escapeField).join(','))
          .join('\n');

      // Trigger download
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const eventTitle = (freshData?.eventAnalytics?.event_title || 'evento')
        .replace(/[^a-zA-Z0-9À-ÿ\s]/g, '')
        .replace(/\s+/g, '_')
        .toLowerCase();
      a.href = url;
      a.download = `participantes_${eventTitle}_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Erro ao baixar CSV:', err);
      alert('Erro ao gerar o CSV. Tente novamente.');
    } finally {
      setIsDownloading(false);
    }
  }, [id]);

  // Only before the first answer: a refresh never goes back to the skeleton (REA-27).
  if (loading && !analytics) return <AdminPageLoading label="Carregando analytics" />;

  if (error && !analytics) {
    return <AdminPageError title="Erro ao carregar analytics" message={error.message} />;
  }

  if (!analytics) {
    return (
      <AdminPageError
        title="Evento não encontrado"
        action={{ label: 'Voltar para os eventos', onClick: () => router.push('/admin/events') }}
      />
    );
  }

  // Prepare pie data for free vs paid
  const signupDistribution = [
    { name: 'Gratuitas', value: analytics.free_signups, color: COLORS.primary },
    { name: 'Pagas', value: analytics.paid_signups, color: COLORS.secondary },
    { name: 'Aprovadas manualmente', value: analytics.manual_signups ?? 0, color: COLORS.accent },
  ].filter(d => d.value > 0);

  // Prepare timeline data with formatted labels
  const timelineData = analytics.signups_timeline.map(point => ({
    ...point,
    label: new Date(point.date + 'T12:00:00').toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
    }),
  }));

  // Cumulative signups
  let cumulative = 0;
  const cumulativeData = timelineData.map(point => {
    cumulative += point.count;
    return { ...point, cumulative };
  });

  return (
    <FadeIn direction="up" duration={0.3}>
      <AdminPage>
        {/* ─── Header ──────────────────────────────────────────── */}
        {/* The event title and the way back are in the breadcrumb and the sidebar (REA-24). */}
        <AdminPageHeader
          title="Analytics"
          description={
            <>
              {analytics.event_slug ? `/${analytics.event_slug}` : 'Inscrições, vendas e acessos do evento.'}
              {lastUpdated && (
                <span className="block text-xs" aria-live="polite">
                  Última atualização: {formatLastUpdated(lastUpdated)}
                  {error ? ' · não foi possível atualizar agora' : ''}
                </span>
              )}
            </>
          }
          actions={
            <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                refetch().catch(() => undefined);
                refetchPayments().catch(() => undefined);
                refetchTracking().catch(() => undefined);
              }}
              className="gap-2"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Atualizar
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                window.open(`/events/${analytics.event_slug || id}`, '_blank')
              }
              className="gap-2"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Ver Evento
            </Button>
            </>
          }
        />

        {/* ─── KPI Cards ───────────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title="Total de Inscritos"
            value={analytics.total_signups}
            subtitle={
              analytics.max_slots
                ? `de ${analytics.max_slots} vagas`
                : undefined
            }
            icon={Users}
            color={COLORS.primary}
            bgColor={COLORS.primaryDim}
            delay={0}
          />
          <MetricCard
            title="Inscrições Gratuitas"
            value={analytics.free_signups}
            subtitle={
              analytics.total_signups > 0
                ? `${Math.round(
                    (analytics.free_signups / analytics.total_signups) * 100
                  )}% do total`
                : undefined
            }
            icon={Ticket}
            color={COLORS.info}
            bgColor={COLORS.infoDim}
            delay={50}
          />
          <MetricCard
            title="Inscrições Pagas"
            value={analytics.paid_signups}
            subtitle={paidSignupsSubtitle(
              paidRevenueCents,
              analytics.pending_paid_signups,
              analytics.manual_signups,
            )}
            icon={DollarSign}
            color={COLORS.secondary}
            bgColor={COLORS.secondaryDim}
            delay={100}
          />
          <MetricCard
            title="Solicitações de Certificado"
            value={analytics.certificate_requests}
            subtitle={
              analytics.total_signups > 0
                ? `${Math.round(
                    (analytics.certificate_requests /
                      analytics.total_signups) *
                      100
                  )}% dos inscritos`
                : undefined
            }
            icon={Award}
            color={COLORS.accent}
            bgColor={COLORS.accentDim}
            delay={150}
          />
        </div>

        <EventPaymentsCard slugOrId={id} />

        {/* ─── Check-in ────────────────────────────────────────── */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-primary-text" />
            Check-in
            <span className="text-xs font-normal text-muted-foreground">
              atualiza a cada 30s
            </span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <MetricCard
              title="Check-ins"
              value={analytics.checked_in_count}
              subtitle={
                analytics.attendance_rate !== null
                  ? `${analytics.attendance_rate.toLocaleString('pt-BR')}% dos ${analytics.total_signups} inscritos`
                  : undefined
              }
              icon={UserCheck}
              color={COLORS.primary}
              bgColor={COLORS.primaryDim}
              delay={0}
            />
            <MetricCard
              title="Ausentes"
              value={absentCount(analytics.total_signups, analytics.checked_in_count)}
              subtitle="inscritos sem check-in"
              icon={UserX}
              color={COLORS.accent}
              bgColor={COLORS.accentDim}
              delay={50}
            />
            <MetricCard
              title="Inscritos no dia do evento"
              value={analytics.day_of_signups}
              subtitle={originSummary(analytics.day_of_signups_by_origin) || undefined}
              icon={Clock}
              color={COLORS.info}
              bgColor={COLORS.infoDim}
              delay={100}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="border-border/50 lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-base font-semibold">Check-ins por hora</CardTitle>
                <CardDescription>Horário de São Paulo</CardDescription>
              </CardHeader>
              <CardContent>
                {analytics.checkins_timeline.length > 0 ? (
                  <div className="h-[220px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={analytics.checkins_timeline.map((point) => ({
                          ...point,
                          label: hourLabel(point.date),
                        }))}
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-border/30" />
                        <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
                        <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} width={32} />
                        <Tooltip
                          cursor={{ fill: 'rgba(16, 185, 129, 0.08)' }}
                          formatter={(value) => [value, 'Check-ins']}
                        />
                        <Bar dataKey="count" fill={COLORS.primary} radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground py-8 text-center">
                    Nenhum check-in ainda.
                  </p>
                )}
              </CardContent>
            </Card>

            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="text-base font-semibold">Por origem</CardTitle>
                <CardDescription>Inscritos e presentes</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead>Origem</TableHead>
                      <TableHead className="text-right">Inscritos</TableHead>
                      <TableHead className="text-right">Check-in</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {analytics.signups_by_origin.map((row) => (
                      <TableRow key={row.origin}>
                        <TableCell className="text-sm">{ORIGIN_LABELS[row.origin]}</TableCell>
                        <TableCell className="text-sm text-right">{row.total}</TableCell>
                        <TableCell className="text-sm text-right">{row.checked_in}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* ─── Website Tracking Section ────────────────────────── */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Eye className="w-4 h-4 text-cyan-500" />
              Engajamento do Site
            </h2>
            <div className="flex items-center bg-muted/50 rounded-lg p-0.5 border border-border/50">
              {[
                { label: '24h', value: '24h' },
                { label: '7d', value: '7d' },
                { label: '30d', value: '30d' },
                { label: 'Tudo', value: 'all' },
              ].map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setTrackingPeriod(opt.value)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                    trackingPeriod === opt.value
                      ? 'bg-card text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

        {trackingMetrics && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              title="Visitas na Página"
              value={trackingMetrics.total_visits}
              subtitle={
                trackingMetrics.unique_visitors > 0
                  ? `${trackingMetrics.unique_visitors} visitantes únicos`
                  : undefined
              }
              icon={Eye}
              color="#06B6D4"
              bgColor="rgba(6, 182, 212, 0.15)"
              delay={200}
            />
            <MetricCard
              title="Visitantes Únicos"
              value={trackingMetrics.unique_visitors}
              subtitle={
                trackingMetrics.total_visits > 0
                  ? `${((trackingMetrics.unique_visitors / trackingMetrics.total_visits) * 100).toFixed(0)}% de conversão`
                  : undefined
              }
              icon={Globe}
              color="#14B8A6"
              bgColor="rgba(20, 184, 166, 0.15)"
              delay={250}
            />
            <MetricCard
              title="Cliques em Participar"
              value={trackingMetrics.signup_clicks}
              subtitle={
                trackingMetrics.total_visits > 0
                  ? `${((trackingMetrics.signup_clicks / trackingMetrics.total_visits) * 100).toFixed(1)}% taxa de conversão`
                  : undefined
              }
              icon={MousePointerClick}
              color="#F97316"
              bgColor="rgba(249, 115, 22, 0.15)"
              delay={300}
            />
            <MetricCard
              title="Compartilhamentos"
              value={trackingMetrics.share_clicks}
              icon={Share2}
              color="#EC4899"
              bgColor="rgba(236, 72, 153, 0.15)"
              delay={350}
            />
          </div>
        )}
        </div>

        {/* ─── Charts Row ──────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Timeline Chart */}
          <Card className="lg:col-span-2 border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary-text" />
                Inscrições ao Longo do Tempo
              </CardTitle>
              <CardDescription>
                Evolução diária e acumulada das inscrições
              </CardDescription>
            </CardHeader>
            <CardContent>
              {cumulativeData.length > 0 ? (
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={cumulativeData}
                      margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient
                          id="gradientPrimary"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor={COLORS.primary}
                            stopOpacity={0.3}
                          />
                          <stop
                            offset="100%"
                            stopColor={COLORS.primary}
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="hsl(var(--border))"
                        opacity={0.3}
                      />
                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                        axisLine={false}
                        tickLine={false}
                        allowDecimals={false}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <Area
                        type="monotone"
                        dataKey="cumulative"
                        stroke={COLORS.primary}
                        strokeWidth={2.5}
                        fill="url(#gradientPrimary)"
                        dot={false}
                        activeDot={{
                          r: 6,
                          fill: COLORS.primary,
                          stroke: '#fff',
                          strokeWidth: 2,
                        }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground text-sm">
                  Nenhuma inscrição registrada ainda.
                </div>
              )}
            </CardContent>
          </Card>

          {/* Occupancy + Distribution */}
          <div className="space-y-6">
            {/* Occupancy */}
            {analytics.max_slots && analytics.occupancy_percentage !== null && (
              <Card className="border-border/50">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-semibold">
                    Ocupação
                  </CardTitle>
                  <CardDescription>
                    {analytics.total_signups} de {analytics.max_slots} vagas
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex justify-center py-4">
                  <OccupancyRing
                    percentage={analytics.occupancy_percentage}
                  />
                </CardContent>
              </Card>
            )}

            {/* Signup Distribution Pie */}
            {signupDistribution.length > 0 && (
              <Card className="border-border/50">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-semibold">
                    Distribuição
                  </CardTitle>
                  <CardDescription>Gratuitas vs. Pagas</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[160px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={signupDistribution}
                          cx="50%"
                          cy="50%"
                          innerRadius={40}
                          outerRadius={65}
                          paddingAngle={4}
                          dataKey="value"
                          strokeWidth={0}
                        >
                          {signupDistribution.map((entry, index) => (
                            <Cell key={index} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            borderRadius: '12px',
                            border: '1px solid hsl(var(--border))',
                            backgroundColor: 'hsl(var(--card))',
                            fontSize: '12px',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex justify-center gap-6 mt-2">
                    {signupDistribution.map((entry) => (
                      <div
                        key={entry.name}
                        className="flex items-center gap-2 text-xs"
                      >
                        <div
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: entry.color }}
                        />
                        <span className="text-muted-foreground">
                          {entry.name}
                        </span>
                        <span className="font-semibold">{entry.value}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* ─── Products Breakdown ──────────────────────────────── */}
        <ProductsBreakdownCard products={analytics.products_breakdown} />

        {/* ─── All Signups ─────────────────────────────────────── */}
        {(analytics.all_signups?.length ?? 0) > 0 && (
          <Card className="border-border/50">
            <CardHeader className="flex flex-row items-start justify-between space-y-0">
              <div>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-primary-text" />
                  Participantes
                </CardTitle>
                <CardDescription className="mt-1.5">
                  {participantsDescription(analytics.all_signups?.length ?? 0, analytics.total_signups)}
                </CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={downloadParticipantsCsv}
                disabled={isDownloading}
                className="gap-2 shrink-0"
              >
                {isDownloading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}
                Baixar CSV
              </Button>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead>Nome</TableHead>
                      <TableHead>E-mail</TableHead>
                      <TableHead>WhatsApp</TableHead>
                      <TableHead>Produto</TableHead>
                      <TableHead>Pagamento</TableHead>
                      <TableHead className="text-right">Valor pago</TableHead>
                      <TableHead>Cupom</TableHead>
                      <TableHead>Data</TableHead>
                      <TableHead>Check-in</TableHead>
                      <TableHead>E-mail de confirmação</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {analytics.all_signups?.map((signup, index) => {
                      const date = signup.created_at
                        ? new Date(signup.created_at).toLocaleDateString(
                            'pt-BR',
                            {
                              day: '2-digit',
                              month: '2-digit',
                              year: '2-digit',
                              hour: '2-digit',
                              minute: '2-digit',
                            }
                          )
                        : '—';

                      let phone = signup.phone_number || '—';
                      if (phone.length >= 10 && phone.length <= 11) {
                        phone = phone.replace(
                          /(\d{2})(\d{4,5})(\d{4})/,
                          '($1) $2-$3'
                        );
                      }

                      const payment = signupPaymentView(signup);

                      return (
                        <TableRow key={index} className="hover:bg-muted/30">
                          <TableCell className="font-medium whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary-text shrink-0">
                                {(signup.name || 'A').charAt(0).toUpperCase()}
                              </div>
                              {signup.name || '—'}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm">
                            {signup.email || '—'}
                          </TableCell>
                          <TableCell className="text-sm whitespace-nowrap">
                            {phone}
                          </TableCell>
                          <TableCell className="text-sm">
                            {signup.product_name || '—'}
                          </TableCell>
                          <TableCell className={cn('text-sm whitespace-nowrap font-medium', PAYMENT_TONE[payment.tone])}>
                            {signup.manual_approved ? (
                              <ManualApprovalBadge note={manualApprovalNote(signup)} label={payment.status} />
                            ) : (
                              <div className="flex items-center gap-2">
                                {payment.status}
                                {isAdmin && canApproveSignup(signup) && (
                                  <ApproveSignupButton
                                    event={resolvedEventDocId}
                                    signup={signup}
                                    onApproved={() => {
                                      refetch().catch(() => undefined);
                                      refetchPayments().catch(() => undefined);
                                    }}
                                  />
                                )}
                              </div>
                            )}
                          </TableCell>
                          <TableCell className="text-sm whitespace-nowrap text-right tabular-nums">
                            {payment.paid ?? <span className="text-muted-foreground">—</span>}
                          </TableCell>
                          <TableCell className="text-sm whitespace-nowrap">
                            {payment.coupon ? (
                              <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
                                {payment.coupon}
                              </span>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </TableCell>
                          <TableCell className="text-sm whitespace-nowrap text-muted-foreground">
                            {date}
                          </TableCell>
                          <TableCell className="text-sm whitespace-nowrap">
                            {signup.checked_in ? (
                              <span className="text-primary-text font-medium">
                                {signup.checked_in_at
                                  ? new Date(signup.checked_in_at).toLocaleTimeString('pt-BR', {
                                      hour: '2-digit',
                                      minute: '2-digit',
                                    })
                                  : 'Sim'}
                              </span>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </TableCell>
                          <TableCell className="text-sm whitespace-nowrap">
                            {canResendConfirmation(signup) ? (
                              <ResendConfirmationButton
                                event={resolvedEventDocId}
                                signup={signup}
                                onResent={() => {
                                  refetch().catch(() => undefined);
                                }}
                              />
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}
      </AdminPage>
    </FadeIn>
  );
}

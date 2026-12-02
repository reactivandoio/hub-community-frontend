import type { SignupOrigin } from './checkin-analytics';
import { BlocksContent } from '@strapi/blocks-react-renderer';
import type { SignatureFont } from '@/lib/certificate-fonts-meta';

export interface Community {
  id: string;
  slug?: string;
  title: string;
  short_description: string | BlocksContent;
  full_description: string | BlocksContent;
  members_quantity: number;
  organizers: string[];
  events: Event[];
  tags: Tag[];
  images?: string[];
  links?: Link[];
}

export interface CommunityDetail {
  id: string;
  slug?: string;
  title: string;
  short_description: string | BlocksContent;
  full_description: string | BlocksContent;
  members_quantity: number;
  images?: string[];
  location?: string;
  founded_date?: string;
  website?: string;
  github?: string;
  twitter?: string;
  linkedin?: string;
  organizers: Organizer[];
  events: Event[];
  tags: Tag[];
  links?: Link[];
}

export interface Organizer {
  id: string;
  username: string;
  email?: string;
  name?: string | null;
  /** Older payloads only: the photo is `speaker.avatar` (REA-54). */
  avatar?: string;
  speaker?: { name?: string | null; avatar?: string | null } | null;
  role?: string;
}

export interface Tag {
  id: string;
  value: string;
}

export interface Link {
  id: string;
  name: string;
  url: string;
  social_media: string;
}

export interface Speaker {
  id: string;
  name: string;
  avatar?: string;
  biography?: string | BlocksContent;
  highlight?: boolean;
  talks?: { id: string; title: string }[];
  socials?: Link[];
  /** REA-53: admin only (null for everyone else). */
  email?: string | null;
  /** REA-53: the account this speaker is; admin only. */
  account?: SpeakerAccount | null;
}

/** REA-53: the account a speaker is linked to. `id` is the numeric users-permissions id. */
export interface SpeakerAccount {
  id: string | null;
  documentId: string;
  name: string | null;
  email: string | null;
}

export interface Talk {
  id: string;
  documentId?: string;
  subtitle?: string;
  title: string;
  description?: string | BlocksContent;
  room_description?: string;
  highlight?: boolean;
  occur_date?: string;
  speakers: Speaker[];
}

export interface EventLocation {
  id?: string;
  title?: string;
  region?: string;
  latitude?: number;
  longitude?: number;
  google_maps_url?: string;
  full_address?: string;
  city?: string;
}

export interface Event {
  id: string;
  documentId?: string;
  slug?: string;
  title: string;
  description?: string | BlocksContent;
  start_date: string;
  end_date: string;
  images?: string[];
  subscription_link?: string;
  is_online?: boolean;
  call_link?: string;
  /** Hidden from the public listings; still reachable by its direct link. */
  unlisted?: boolean;
  /** REA-45: anyone may generate the "eu vou" art, not only the signups. */
  share_art_open?: boolean;
  communities: {
    id: string;
    title: string;
    short_description: string | BlocksContent;
    full_description: string | BlocksContent;
    images?: string[];
  }[];
  talks: Talk[];
  location?: EventLocation;
  products?: Product[];
  max_slots?: number;
  /** Confirmed signups; public BFF field, not queried until the BFF exposes it (REA-101). */
  signups_count?: number | null;
}

export interface Batch {
  id?: string;
  batch_number: number;
  value: number;
  max_quantity?: number;
  valid_from: string;
  valid_until: string;
  enabled: boolean;
  half_price_eligible: boolean;
}

export interface Product {
  id?: string;
  enabled: boolean;
  /** false hides the product from the event page (e.g. import-only batches). */
  can_be_listed?: boolean | null;
  name: string;
  batches: Batch[];
}

export interface CommunitiesResponse {
  communities?: {
    data: Community[];
  };
}

export interface CommunityResponse {
  community?: CommunityDetail;
  communityBySlugOrId?: CommunityDetail;
}

export interface EventsResponse {
  events?: {
    data: Event[];
  };
}

export interface TagsResponse {
  tags?: {
    data: Tag[];
  };
}

export interface EventResponse {
  eventBySlugOrId: Event;
}

export interface TalkResponse {
  talk: Talk & {
    event: Event;
  };
}

// Auth Types
export interface User {
  id?: string;
  email: string;
  username: string;
  name?: string;
  avatar?: string;
  phone?: string;
  /** digits only */
  cpf?: string;
  /** ISO yyyy-mm-dd */
  date_of_birth?: string;
  /** REA-36: the account ticked "Declaro que tenho 18 anos ou mais". */
  adult_declaration?: boolean;
}

export interface RequestLoginCodeResponse {
  requestLoginCode: { sent: boolean; resendIn: number };
}

export interface VerifyLoginCodeResponse {
  verifyLoginCode: {
    token: string;
    email: string;
    username: string;
    name?: string | null;
    phone?: string | null;
    cpf?: string | null;
    date_of_birth?: string | null;
    adult_declaration?: boolean | null;
    id: string;
  };
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  showLogoutModal: boolean;
  /** True once the session saved in localStorage was read (logged in or not). */
  isHydrated?: boolean;
}

export interface AuthContextType extends AuthState {
  /** REA-26: e-mails a login code. Resolves the seconds before another one can be asked for. */
  requestLoginCode: (email: string) => Promise<{ resendIn: number }>;
  /** REA-26: checks the code and opens the session (a new e-mail gets its account now). */
  verifyLoginCode: (email: string, code: string) => Promise<void>;
  signOut: () => void;
  updatePhone: (phone: string) => Promise<void>;
  syncUser: (data: Partial<User>) => void;
  validateToken: () => boolean;
  showLogoutAlert: () => void;
  hideLogoutAlert: () => void;
}

// Public user profile (matches userByUsername API)
export interface UserProfile {
  username: string;
  email?: string;
  speaker?: { avatar?: string };
  agenda?: { event: { title: string; images?: string[] } }[];
}

export interface UserProfileResponse {
  userByUsername?: UserProfile | null;
}

// Agenda Types
export interface AgendaEvent {
  documentId: string;
  title: string;
  images?: string[];
}

export interface Agenda {
  documentId: string;
  event: AgendaEvent;
}

export interface AgendasResponse {
  agendas: {
    data: Agenda[];
  };
}

export interface AgendaTalk {
  documentId: string;
  title: string;
  subtitle: string;
  occur_date: string;
}

export interface AgendaDetail {
  talks: AgendaTalk[];
}

export interface AgendaDetailResponse {
  agenda: AgendaDetail;
}

export interface AgendaContextType {
  agendas: Agenda[];
  isLoading: boolean;
  refetchAgendas: () => Promise<void>;
}

// Comment Types
export interface CommentNode {
  type: 'text' | 'paragraph' | 'heading' | 'list' | 'list-item' | 'quote';
  text?: string;
  children?: CommentNode[];
  level?: number;
}

export interface CommentData {
  type: 'paragraph' | 'heading' | 'list' | 'quote';
  children: CommentNode[];
}

export interface Comment {
  id?: string;
  comment: CommentData[];
  talk?: {
    title: string;
  };
  user?: {
    username: string;
  };
}

export interface CommentInput {
  talk_id: string;
  comment: CommentData[];
}

export interface CreateCommentResponse {
  createComment: {
    comment: CommentData[];
  };
}

export interface CommentsResponse {
  comments: {
    data: Comment[];
  };
}

export interface EventInput {
  title: string;
  slug: string;
  description?: string | BlocksContent;
  start_date: string;
  end_date: string;
  max_slots?: number;
  is_online?: boolean;
  call_link?: string;
  unlisted?: boolean;
  /** REA-45: anyone may generate the "eu vou" art, not only the signups. */
  share_art_open?: boolean;
  products?: string[]; // IDs of products
  communities?: string[]; // IDs of communities
  location?: string; // ID of location
  images?: string[]; // IDs/String representation of images
  talks?: string[]; // IDs of talks
}

export interface CreateEventResponse {
  createEvent: {
    id: string;
    title: string;
    slug: string;
  };
}

export interface UpdateEventResponse {
  updateEvent: {
    id: string;
    title: string;
    slug: string;
  };
}

export interface DeleteEventResponse {
  deleteEvent: {
    id: string;
  };
}

// Eventando Payment.status ("PEDING_PAYMENT" is the stored spelling).
export type PaymentStatus = 'PEDING_PAYMENT' | 'CONFIRMED' | 'EXPIRED' | 'CANCELED' | 'REFUND';

export type PaymentKind = 'PIX_QR' | 'PAYMENT_LINK';

export interface RefundSupport {
  text?: string | null;
  whatsapp?: string | null;
}

export interface SignupPaymentStatus {
  signup_id: string;
  status: PaymentStatus;
  /** "opapingou"; null only on old payments from the retired provider. */
  provider?: string | null;
  kind?: PaymentKind | null;
  expires_at?: string | null;
  confirmed_at?: string | null;
  pix_br_code?: string | null;
  payment_link?: string | null;
  value?: number | null;
  refund_support?: RefundSupport | null;
}

export type DiscountKind = 'coupon' | 'student';

/** `signupToEvent.payment` for an Opa Pingou signup (values in cents). */
export interface SignupPayment {
  kind?: PaymentKind | null;
  pix_br_code?: string | null;
  payment_link?: string | null;
  expires_at?: string | null;
  value?: number | null;
  original_value?: number | null;
  discount_kind?: DiscountKind | null;
  min_charge_applied?: boolean | null;
}

/** previewCoupon: the Eventando's price for a batch + coupon (values in cents). */
export interface CouponPreview {
  valid: boolean;
  message?: string | null;
  discount_kind?: DiscountKind | null;
  final_value?: number | null;
  original_value?: number | null;
  min_charge_applied?: boolean | null;
}

export type CouponDiscountType = 'percentage' | 'fixed';

export interface Coupon {
  id: string;
  code: string;
  discount_type?: CouponDiscountType | null;
  discount_percentage?: number | null;
  discount_value_cents?: number | null;
  starts_at?: string | null;
  expires_at?: string | null;
  max_uses?: number | null;
  uses?: number | null;
  enabled?: boolean | null;
  batches?: { id: string; batch_number?: number | null }[] | null;
}

export interface CouponInput {
  code: string;
  event: string;
  discount_type?: CouponDiscountType;
  discount_percentage?: number | null;
  discount_value_cents?: number | null;
  starts_at?: string | null;
  expires_at?: string | null;
  max_uses?: number | null;
  enabled: boolean;
  batches: string[];
}

export interface EventSaleInput {
  max_slots?: number;
  products?: {
    name: string;
    enabled: boolean;
    batches?: {
      batch_number: number;
      value: number;
      max_quantity: number;
      valid_from?: string;
      valid_until?: string;
      enabled?: boolean;
      half_price_eligible?: boolean;
    }[];
  }[];
}

export interface UpdateEventSaleResponse {
  updateEventSale: {
    id: string;
    products: Product[];
  };
}

export interface CommunityInput {
  title: string;
  slug: string;
  short_description?: string | BlocksContent;
  full_description?: string | BlocksContent;
  members_quantity?: number;
}

export interface CreateCommunityResponse {
  createCommunity: {
    id: string;
    title: string;
    slug: string;
  };
}

export interface SpeakerInput {
  name: string;
  biography?: string | BlocksContent;
  avatar?: string;
}

export interface CreateSpeakerResponse {
  createSpeaker: {
    id: string;
    name: string;
  };
}

export interface SpeakersResponse {
  speakers: {
    data: Speaker[];
  };
}

export interface TalkInput {
  title: string;
  subtitle?: string;
  description?: any[];
  speakers?: string[];
  occur_date: string;
  event: string;
  room_description?: string;
  highlight?: boolean;
}

export interface CreateTalkResponse {
  createTalk: {
    id: string;
    title: string;
    speakers: Speaker[];
  };
}

export interface UpdateTalkResponse {
  updateTalk: {
    id: string;
    title: string;
    occur_date: string;
    description: any[];
    speakers: Speaker[];
  };
}

export interface VotingOption {
  id: number;
  documentId: string;
  name: string;
  description?: string;
  pitch_order: number;
  voting_session?: VotingSession; // reference
}

export interface VotingSession {
  id: number;
  documentId: string;
  title: string;
  description?: string;
  event_id?: string;
  status: 'open' | 'closed' | 'archived';
  max_votes_per_user: number;
  voting_options?: VotingOption[];
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

export interface VotingSessionInput {
  title: string;
  description?: string;
  event_id?: string;
  status: 'open' | 'closed' | 'archived';
  max_votes_per_user: number;
}

export interface VotingSessionsResponse {
  data: VotingSession[];
  meta: {
    pagination: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    }
  };
}

export interface VotingSessionResponse {
  data: VotingSession;
}

// Event Analytics types
export interface BatchAnalytics {
  batch_id: string;
  batch_number: number;
  /** Cents, like `Batch.value` (REA-6). */
  value: number;
  max_quantity: number;
  sold_quantity: number;
  /** Cents. */
  revenue: number;
}

export interface ProductAnalytics {
  product_id: string;
  product_name: string;
  total_signups: number;
  batches: BatchAnalytics[];
}

export interface TimelineDataPoint {
  date: string;
  count: number;
}

export interface SignupEntry {
  name: string;
  email: string;
  phone_number: string;
  created_at: string;
  product_name: string;
  checked_in?: boolean | null;
  checked_in_at?: string | null;
  origin?: SignupOrigin | null;
  cpf?: string | null;
  /** PEDING_PAYMENT | CONFIRMED | EXPIRED | CANCELED | REFUND; null without payment. */
  payment_status?: string | null;
  /** Cents; only for a confirmed payment with a value. */
  paid_cents?: number | null;
  coupon_code?: string | null;
  /** Id accepted by approveSignupManually (REA-34). */
  signup_id?: string | null;
  /** Approved by an admin without a charge: payment_status CONFIRMED, paid_cents 0. */
  manual_approved?: boolean | null;
  manual_approved_at?: string | null;
  /** Name or e-mail of who approved. */
  manual_approved_by?: string | null;
  /** REA-50: the last "Inscrição confirmada" e-mail — 'sent' | 'failed'; null when unknown. */
  confirmation_email_status?: string | null;
  confirmation_email_at?: string | null;
  /** The provider's message when it failed. */
  confirmation_email_error?: string | null;
  /** Last resend from the participants list. */
  confirmation_resent_at?: string | null;
}

/** REA-50: resendSignupConfirmation. */
export interface ResendSignupConfirmationResult {
  success: boolean;
  message?: string | null;
  sent_at?: string | null;
  retry_after?: number | null;
}

/** REA-34: signupApprovalPreview. */
export interface SignupApprovalPreview {
  approvable: boolean;
  /** NOT_FOUND | NO_PAYMENT | ALREADY_CONFIRMED | REFUNDED | ALREADY_APPROVED */
  reason?: string | null;
  status?: string | null;
  /** BATCH_FULL | EVENT_FULL | COUPON_EXHAUSTED */
  warnings: string[];
}

/** REA-34: approveSignupManually. */
export interface ApproveSignupResult {
  success: boolean;
  message?: string | null;
  already_approved?: boolean | null;
  warnings: string[];
  email_sent?: boolean | null;
}

export interface EventAnalytics {
  event_id: string;
  event_title: string;
  event_slug: string;
  total_signups: number;
  free_signups: number;
  /** Confirmed payments with a value; pending, expired, canceled and refunded are out. */
  paid_signups: number;
  /** Charges with a value still waiting for payment, within their deadline. */
  pending_paid_signups?: number | null;
  /** Approved by hand (REA-34): in the total, out of paid, free and revenue. */
  manual_signups?: number | null;
  max_slots: number | null;
  occupancy_percentage: number | null;
  certificate_requests: number;
  products_breakdown: ProductAnalytics[];
  signups_timeline: TimelineDataPoint[];
  all_signups: SignupEntry[];
  checked_in_count: number;
  attendance_rate: number | null;
  day_of_signups: number;
  day_of_signups_by_origin: { origin: SignupOrigin; count: number }[];
  signups_by_origin: { origin: SignupOrigin; total: number; checked_in: number }[];
  checkins_timeline: TimelineDataPoint[];
}

export interface EventAnalyticsResponse {
  eventAnalytics: EventAnalytics;
}

// Checkin / Credentialing types
export interface EventSignup {
  id: string;
  name: string;
  email?: string;
  phone_number?: string;
  checked_in?: boolean;
  checked_in_at?: string;
  product_name?: string;
  /** REA-16: paid half price (the server kept the half-price discount). */
  half_price?: boolean | null;
}

export interface CheckinResponse {
  success: boolean;
  message?: string;
  signup?: EventSignup;
}

export interface EventSignupsResponse {
  eventSignups: EventSignup[];
}

export interface CheckinSignupResponse {
  checkinSignup: CheckinResponse;
}

export interface CredentialCheckedInData {
  credentialCheckedIn: EventSignup;
}

export interface ImportSignupsResponse {
  importSignups: {
    success: boolean;
    message?: string;
    imported_count: number;
    skipped_count: number;
    errors?: string[];
  };
}

export interface BulkEmailResponse {
  success: boolean;
  message?: string | null;
  queued_count: number;
}

export interface SendImportedSignupConfirmationsResponse {
  sendImportedSignupConfirmations: BulkEmailResponse | null;
}

export interface ManualSignupResponse {
  manualSignup: {
    success: boolean;
    message?: string;
    account_created: boolean;
    /** how the existing account was found; null when it was created now */
    matched_by?: 'cpf' | 'email' | null;
    /** created, or pre-existing when the person was already registered */
    signup?: EventSignup | null;
  };
}

export interface EventBatchesResponse {
  eventBySlugOrId: {
    id: string;
    title: string;
    products: {
      id: string;
      name: string;
      enabled: boolean;
      /** false for hidden products (e.g. import-only); missing on older answers */
      can_be_listed?: boolean | null;
      batches: { id: string; batch_number: number; value: number; enabled: boolean }[];
    }[];
  } | null;
}

// Attendance (Lista de Presença) types
export interface AttendanceUser {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  cpf?: string;
  date_of_birth?: string;
}

export interface Attendance {
  id: string;
  user?: AttendanceUser;
  createdAt?: string;
}

export interface EventAttendancesResponse {
  eventAttendances: Attendance[];
}

export interface CreateAttendanceResponse {
  createAttendance: {
    success: boolean;
    message?: string;
  };
}

// Certificates (certificado de participação)
export interface CertificateSponsor {
  name: string;
  logo?: string | null;
  logo_id?: string | null;
  url?: string | null;
}

export interface CertificateSignature {
  name: string;
  role?: string | null;
  image?: string | null;
  image_id?: string | null;
  /** Typed cursive signature, used when there is no image. */
  text?: string | null;
  font?: SignatureFont | null;
}

export interface CertificateConfig {
  id?: string;
  enabled: boolean;
  allow_self_request: boolean;
  title?: string | null;
  body_template?: string | null;
  workload_hours?: number | null;
  issuer_name?: string | null;
  primary_color?: string | null;
  logo?: string | null;
  logo_id?: string | null;
  background?: string | null;
  background_id?: string | null;
  sponsors: CertificateSponsor[];
  signatures: CertificateSignature[];
}

export interface CertificateConfigInput {
  enabled?: boolean;
  allow_self_request?: boolean;
  title?: string;
  body_template?: string;
  workload_hours?: number | null;
  issuer_name?: string;
  primary_color?: string;
  logo?: string | null; // Strapi media id
  background?: string | null;
  sponsors?: { name: string; logo: string; url?: string }[];
  signatures?: { name: string; role?: string; image?: string | null; text?: string | null; font?: SignatureFont }[];
}

export type CertificateSource = 'ATTENDANCE' | 'SELF_REQUEST' | 'ADMIN';

export interface CertificateEvent {
  id: string;
  documentId?: string;
  slug?: string;
  title: string;
  start_date: string;
  end_date: string;
  is_online?: boolean;
  location?: EventLocation | null;
  communities?: { title: string }[];
}

export interface Certificate {
  id?: string;
  code: string;
  name: string;
  identifier?: string | null; // masked (null) on the public certificateByCode query
  email?: string | null; // masked (null) on the public certificateByCode query
  source: CertificateSource;
  /** "Participante" (padrão), "Organizador", "Mentor"... — a lista de onde o certificado saiu. */
  category?: string | null;
  issued_at?: string | null;
  sent_at?: string | null;
  revoked_at?: string | null;
  event?: CertificateEvent | null;
}

export interface LookupResult {
  certificate?: Certificate | null;
  eligible_by_attendance: boolean;
  self_request_allowed: boolean;
  event_ended: boolean;
  revoked: boolean;
}

/** Certificate shape returned to public pages: never carries CPF/e-mail (see CERTIFICATE_PUBLIC_FIELDS). */
export type PublicCertificate = Omit<Certificate, 'identifier' | 'email'>;

export interface CertificateConfigResponse { certificateConfig: CertificateConfig | null }
export interface CertificateByCodeResponse { certificateByCode?: PublicCertificate | null }
export interface LookupCertificateResponse { lookupCertificate: LookupResult }
export interface UpsertCertificateConfigResponse { upsertCertificateConfig: CertificateConfig }
export interface CopyCertificateConfigResponse { copyCertificateConfig: CertificateConfig }
export interface CertificateConfigSummary {
  event: { id: string; slug?: string | null; title: string; start_date?: string | null };
  config: CertificateConfig;
}
export interface CertificateConfigsResponse { certificateConfigs: CertificateConfigSummary[] }
export interface RequestCertificateResponse { requestCertificate: Certificate }

export type CandidateSource = 'SIGNUP' | 'ATTENDANCE' | 'REQUEST';

export type CandidateCertificate = Pick<
  Certificate,
  'id' | 'code' | 'name' | 'source' | 'category' | 'issued_at' | 'sent_at'
>;

export interface CertificateCandidate {
  key: string;
  name: string;
  email?: string | null;
  identifier?: string | null;
  phone?: string | null;
  /** "YYYY-MM-DD". Só quem preencheu um formulário de solicitação informa. */
  date_of_birth?: string | null;
  sources: CandidateSource[];
  checked_in?: boolean | null;
  certificate?: CandidateCertificate | null;
}

export interface CertificateCandidatesResponse { certificateCandidates: CertificateCandidate[] }

/** Formulário público de solicitação de certificado de uma categoria do evento. */
export interface CertificateRequestForm {
  id: string;
  title: string;
  category: string;
  slug: string;
  description?: string | null;
  enabled: boolean;
  submissions: number;
}

export interface CertificateRequestFormInput {
  title: string;
  category: string;
  description?: string | null;
  enabled?: boolean;
}

/** O que a página pública do formulário recebe — nunca quem já solicitou. */
export interface CertificateRequestFormPage {
  title: string;
  category: string;
  description?: string | null;
  enabled: boolean;
  event: { id: string; slug?: string | null; title: string; start_date?: string | null };
}

export interface CertificateRequestFormsResponse {
  certificateRequestForms: CertificateRequestForm[];
}
export interface CertificateRequestFormResponse {
  certificateRequestForm: CertificateRequestFormPage | null;
}
export interface CreateCertificateRequestFormResponse {
  createCertificateRequestForm: CertificateRequestForm;
}
export interface UpdateCertificateRequestFormResponse {
  updateCertificateRequestForm: CertificateRequestForm;
}
export interface DeleteCertificateRequestFormResponse { deleteCertificateRequestForm: boolean }
export interface SubmitCertificateRequestResponse {
  submitCertificateRequest: { ok: boolean; category: string; event_title: string };
}

/** `identifier` (CPF) is optional: without a valid CPF the BFF keys the certificate by the e-mail. */
export interface IssueEntryInput { name: string; identifier?: string; email: string }
export interface IssueActionsInput { register: boolean; email: boolean }

export type IssuedCertificate = Pick<Certificate, 'code' | 'identifier' | 'sent_at'>;

export interface IssueResult {
  issued: number;
  emailed: number;
  certificates: IssuedCertificate[];
  errors: string[];
}

export interface IssueCertificatesResponse { issueCertificates: IssueResult }

export interface UpdateCpfsResponse {
  updateCpfs: {
    saved: number;
    created: number;
    unchanged: number;
    different: number;
    skipped: number;
    failed: number;
    items: { email: string; cpf: string; status: import('./cpf-mapping').CpfMappingStatus }[];
  };
}

/** REA-12: Opa Pingou account of an event. Never the key: company, masked CNPJ, last 4 of the key. */
export interface OpaPingouConnection {
  id: string;
  companyName: string | null;
  companyDocument: string | null;
  testMode: boolean;
  keyLast4: string | null;
  createdByName: string | null;
  createdAt: string | null;
}

export interface EventOpaPingouAccount {
  connection: OpaPingouConnection | null;
  legacy: boolean;
  available: boolean;
  reusable: OpaPingouConnection[];
}

// E-mail marketing do evento (REA-29)
export type EmailCampaignType = 'invite' | 'share' | 'reminder';
export type EmailCampaignStatus = 'draft' | 'sending' | 'paused' | 'done' | 'canceled';

export interface EmailCampaign {
  id: string;
  type: EmailCampaignType;
  subject: string;
  message: string | null;
  status: EmailCampaignStatus;
  total: number;
  sent: number;
  failed: number;
  created_by_email: string | null;
  started_at: string | null;
  finished_at: string | null;
  createdAt: string | null;
}

export interface EmailCampaignAudience {
  total: number;
  approximate: boolean;
  daily_limit: number;
  estimated_days: number | null;
  sending_enabled: boolean;
  redirect_to: string | null;
}

// ─── REA-36: age review (admin only) ───────────────────────────────

export type AgeReviewKind = 'NO_BIRTH_DATE' | 'MINOR';
export type AgeReviewStatus = 'dob_requested' | 'dob_update_required' | 'dob_blocked' | 'minor_blocked';

export interface AgeReviewUser {
  id: string;
  username: string | null;
  email: string | null;
  name: string | null;
  blocked: boolean;
  createdAt: string | null;
  dateOfBirth: string | null;
  age: number | null;
  adultDeclaredAt: string | null;
  status: AgeReviewStatus | null;
  requestedAt: string | null;
  deadline: string | null;
  blockedAt: string | null;
}

export interface AgeReviewPage {
  items: AgeReviewUser[];
  total: number;
  page: number;
  pageSize: number;
  emailsLeftToday: number;
}

export interface AgeReviewSummary {
  noBirthDate: number;
  notRequested: number;
  requested: number;
  /** REA-60: past the 7 days without a date; not blocked, asked on the next access. */
  pendingUpdate: number;
  minors: number;
  minorsBlocked: number;
  emailsLeftToday: number;
}

export interface AgeReviewRequestBatch {
  sent: number;
  failed: number;
  skipped: number;
  emailsLeftToday: number;
  results: { userId: string; outcome: string; message: string | null }[];
}

export interface AgeReviewBlockResult {
  emailSent: boolean;
  message: string;
  emailsLeftToday: number;
  user: AgeReviewUser;
}

// REA-52: the admin's page of one user.
export interface AdminEventRef {
  id: string;
  title?: string | null;
  slug?: string | null;
}

export interface AdminUserSignup {
  id: string;
  event?: AdminEventRef | null;
  created_at?: string | null;
  product_name?: string | null;
  payment_status?: string | null;
  paid_cents?: number | null;
  manual_approved?: boolean | null;
  checked_in?: boolean | null;
  checked_in_at?: string | null;
}

export interface AdminUserCertificate {
  id: string;
  code?: string | null;
  category?: string | null;
  event?: AdminEventRef | null;
  issued_at?: string | null;
  sent_at?: string | null;
  revoked_at?: string | null;
}

export interface AdminUserAttendance {
  id: string;
  event?: AdminEventRef | null;
  created_at?: string | null;
}

export interface AdminUserProfile {
  id: string;
  documentId?: string | null;
  username?: string | null;
  email?: string | null;
  name?: string | null;
  phone?: string | null;
  cpf_masked?: string | null;
  date_of_birth?: string | null;
  blocked?: boolean | null;
  confirmed?: boolean | null;
  registration_pending?: boolean | null;
  created_at?: string | null;
  role?: { type: string; name: string } | null;
  communities: { id: string; title?: string | null }[];
  events: { id: string; title?: string | null }[];
  adult_declaration?: boolean | null;
  adult_declaration_at?: string | null;
  marketing_opt_in?: boolean | null;
  marketing_opt_in_at?: string | null;
  age_review_status?: string | null;
  age_review_requested_at?: string | null;
  age_review_blocked_at?: string | null;
  /** null = that source could not be read now. */
  signups?: AdminUserSignup[] | null;
  certificates?: AdminUserCertificate[] | null;
  attendances?: AdminUserAttendance[] | null;
  email_count?: number | null;
}

/** REA-63: what changing a user's e-mail to an address would do. */
export interface AdminEmailCheck {
  available: boolean;
  message?: string | null;
  signupsToMove: number;
  signupConflicts: number;
}

export interface AdminUserUpdateResult {
  changedFields: string[];
  signupsMoved: number;
  signupsKept: number;
  signupsFailed: number;
  sessionsRevoked: boolean;
  message: string;
}

export interface AdminEmailEvent {
  event: string;
  at?: string | null;
  severity?: string | null;
  reason?: string | null;
  message?: string | null;
  url?: string | null;
}

export interface AdminUserEmail {
  id: string;
  kind?: string | null;
  subject?: string | null;
  status?: string | null;
  error?: string | null;
  sent_at?: string | null;
  message_id?: string | null;
  last_event?: string | null;
  last_event_at?: string | null;
  events: AdminEmailEvent[];
}

export interface AdminUserEmailPage {
  items: AdminUserEmail[];
  total: number;
  page: number;
  pageSize: number;
}

// ─── REA-51: AI texts for e-mail campaigns (termhub runs) ──────────

/** The signed-in admin user's termhub credential. The token itself never comes back. */
export interface TermhubSettings {
  configured: boolean;
  /** Last 4 characters of the saved token, e.g. "…ab12". */
  token_hint: string | null;
  project: string | null;
  verified_at: string | null;
  /** False while the server has no TERMHUB_TOKEN_KEY. */
  server_ready: boolean;
  base_url: string;
}

export type AiTextGenerationStatus = 'queued' | 'running' | 'succeeded' | 'failed' | 'cancelled';

export interface AiTextGeneration {
  id: string;
  campaign_type: EmailCampaignType;
  status: AiTextGenerationStatus;
  preview: string | null;
  subject: string | null;
  message: string | null;
  error_code: string | null;
  error_message: string | null;
  created_at: string | null;
  finished_at: string | null;
}

// REA-59: the admin's scheduled e-mails page.
export interface AdminEmailUsage {
  sent_today: number;
  sent_this_month: number;
  daily_limit: number;
  monthly_limit: number | null;
  reserve: number;
  campaigns_left_today: number;
}

export interface AdminQueuedCampaign {
  id: string;
  event_slug?: string | null;
  event_title?: string | null;
  type: EmailCampaignType;
  subject: string;
  status: 'sending' | 'paused' | string;
  total: number;
  sent: number;
  failed: number;
  remaining: number;
  created_by_email?: string | null;
  started_at?: string | null;
  createdAt?: string | null;
  /** YYYY-MM-DD (São Paulo); null when paused, off or beyond the forecast. */
  finish_date?: string | null;
}

export interface AdminScheduledDay {
  date: string;
  count: number;
  campaigns: { id: string; count: number }[];
}

export interface AdminEmailQueue {
  sending_enabled: boolean;
  redirect_to?: string | null;
  usage: AdminEmailUsage;
  campaigns: AdminQueuedCampaign[];
  schedule: AdminScheduledDay[];
  schedule_truncated: boolean;
  dob_requests?: AgeReviewPage | null;
}

// REA-96: accounts sharing a CPF and joining them (admin only).
export interface AdminMergeLink {
  label: string;
  count: number;
}

export interface AdminMergeUser {
  id: string;
  name?: string | null;
  email?: string | null;
  created_at?: string | null;
  last_login_at?: string | null;
  blocked: boolean;
  role?: string | null;
  isAdmin: boolean;
  isManager: boolean;
  signups: number;
  certificates: number;
  links: number;
  linkDetails: AdminMergeLink[];
}

export interface AdminDuplicateCpfGroup {
  id: string;
  suggestedKeepId?: string | null;
  suggestionReason: string;
  users: AdminMergeUser[];
}

export interface AdminMergeAccount {
  id: string;
  name?: string | null;
  email?: string | null;
  role?: string | null;
  blocked: boolean;
}

export interface AdminMergePreview {
  keep?: AdminMergeAccount | null;
  drop?: AdminMergeAccount | null;
  blockers: string[];
  canMerge: boolean;
  links: AdminMergeLink[];
  certificatesByEmail: number;
  requestsByEmail: number;
  filledFields: string[];
  signupsToMove: number;
  signupConflicts: number;
}

export interface AdminMergeResult {
  keepUserId: string;
  linksMoved: AdminMergeLink[];
  certificatesByEmail: number;
  requestsByEmail: number;
  filledFields: string[];
  signupsMoved: number;
  signupsKept: number;
  signupsFailed: number;
  recorded: boolean;
  message: string;
}

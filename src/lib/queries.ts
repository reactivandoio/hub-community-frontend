import { gql } from '@apollo/client';

/** Every GET_COMMUNITIES caller passes this, so the cache keys match (the BFF default is 25). */
export const COMMUNITIES_VARIABLES = { pagination: { page: 1, pageSize: 100 } };

export const GET_COMMUNITIES = gql`
  query GetCommunities($filters: CommunityFilter, $pagination: PaginationInput) {
    communities(filters: $filters, pagination: $pagination) {
      data {
        id
        title
        short_description
        full_description
        members_quantity
        images
        slug
        organizers {
          id
          username
          email
        }
        events {
          id
          title
          start_date
        }
        tags {
          id
          value
        }
        links {
          id
          url
        }
      }
    }
  }
`;

export const GET_COMMUNITY_BY_ID = gql`
  query GetCommunityById($id: String!) {
    community(id: $id) {
      id
      slug
      title
      short_description
      full_description
      members_quantity
      images
      organizers {
        id
        username
        email
      }
      events {
        id
        documentId
        slug
        title
        start_date
        end_date
      }
      tags {
        id
        value
      }
      links {
        id
        name
        url
      }
    }
  }
`;

export const GET_COMMUNITY_BY_SLUG_OR_ID = gql`
  query GetCommunityBySlugOrId($slugOrId: String!) {
    communityBySlugOrId(slugOrId: $slugOrId) {
      id
      slug
      title
      short_description
      full_description
      members_quantity
      images
      organizers {
        id
        username
        name
        # REA-54: the person's photo is the avatar of their speaker profile.
        speaker {
          id
          name
          avatar
        }
      }
      # Only the id: the BFF fills this relation shallowly (images: [], location: null, talks: null) and
      # any of those fields would overwrite the full Event:<id> in the cache. The page reads the events
      # from GET_EVENTS (docs/lessons/2026-12-02-apollo-relacao-rasa-sobrescreve-evento.md).
      events {
        id
      }
      tags {
        id
        value
      }
      links {
        id
        name
        url
      }
    }
  }
`;

/** Public lists ask for one big page: the BFF defaults to 25 and would drop upcoming events. */
export const PUBLIC_EVENTS_PAGE = { page: 1, pageSize: 100 };

export const GET_EVENTS = gql`
  query GetEvents($filters: EventFilter, $sort: [EventSort], $include_unlisted: Boolean, $pagination: PaginationInput) {
    events(filters: $filters, sort: $sort, include_unlisted: $include_unlisted, pagination: $pagination) {
      data {
        id
        documentId
        slug
        title
        description
        start_date
        end_date
        images
        unlisted
        is_online
        # Scalar: safe in the normalized cache. The community highlight's "Quero ir" uses it.
        subscription_link
        products {
          id
          enabled
          can_be_listed
          name
          batches {
            id
            batch_number
            value
            max_quantity
            enabled
            valid_from
            valid_until
            half_price_eligible
          }
        }
        communities {
          id
          slug
          title
          short_description
          full_description
        }
        talks {
          id
          documentId
          title
          speakers {
            id
            name
            avatar
          }
        }
        location {
          id
          title
          region
          latitude
          longitude
          google_maps_url
          full_address
          city
        }
      }
    }
  }
`;

export const GET_TAGS = gql`
  query GetTags {
    tags {
      data {
        id
        value
        events {
          id
          title
        }
        communities {
          id
          title
        }
      }
    }
  }
`;

export const GET_LOCATIONS = gql`
  query GetLocations {
    locations {
      data {
        id
        title
        region
        latitude
        longitude
        google_maps_url
        full_address
        city
      }
    }
  }
`;

// Just what the admin sidebar and breadcrumb show of an event (REA-24).
export const GET_EVENT_ADMIN_NAV = gql`
  query GetEventAdminNav($slugOrId: String!) {
    eventBySlugOrId(slugOrId: $slugOrId) {
      id
      documentId
      slug
      title
    }
  }
`;

export const GET_EVENT_BY_SLUG_OR_ID = gql`
  query GetEventBySlugOrId($slugOrId: String!) {
    eventBySlugOrId(slugOrId: $slugOrId) {
      id
      documentId
      slug
      title
      description
      start_date
      end_date
      images
      max_slots
      subscription_link
      is_online
      call_link
      unlisted
      share_art_open
      communities {
        id
        slug
        title
        short_description
        full_description
        images
      }
      talks {
        id
        documentId
        title
        description
        room_description
        highlight
        occur_date
        speakers {
          id
          name
          avatar
        }
      }
      products {
        id
        enabled
        name
        can_be_listed
        batches {
          id
          batch_number
          value
          max_quantity
          valid_from
          valid_until
          enabled
          half_price_eligible
        }
      }
      location {
        id
        title
        region
        latitude
        longitude
        google_maps_url
        full_address
        city
      }
    }
  }
`;

// Event Signup Mutations & Queries
export const SIGNUP_TO_EVENT = gql`
  mutation SignupToEvent(
    $eventId: String!
    $name: String!
    $email: String!
    $batch_id: String!
    $coupon_code: String
    $is_student: Boolean
    $phone_number: String
    $adult_declaration: Boolean
  ) {
    signupToEvent(
      eventId: $eventId
      name: $name
      email: $email
      batch_id: $batch_id
      coupon_code: $coupon_code
      is_student: $is_student
      phone_number: $phone_number
      adult_declaration: $adult_declaration
    ) {
      success
      message
      payment
      is_free
      signup_id
    }
  }
`;

// Paid signups (REA-6): the payment step polls this until the provider's webhook
// confirms or the charge expires.
export const SIGNUP_PAYMENT_STATUS = gql`
  query SignupPaymentStatus($signupId: ID!) {
    signupPaymentStatus(signupId: $signupId) {
      signup_id
      status
      provider
      expires_at
      confirmed_at
      kind
      pix_br_code
      payment_link
      value
      refund_support {
        text
        whatsapp
      }
    }
  }
`;

// Asks the BFF whether it already speaks REA-6 (see lib/server-support.ts).
// An unknown signup id resolves to null on the new BFF; the old one refuses the field.
export const PAYMENTS_V2_PROBE = gql`
  query PaymentsV2Probe {
    signupPaymentStatus(signupId: "0") {
      signup_id
    }
  }
`;

// signupToEvent with the REA-6 arguments: only sent when the probe said yes.
export const SIGNUP_TO_EVENT_V2 = gql`
  mutation SignupToEventV2(
    $eventId: String!
    $name: String!
    $email: String!
    $batch_id: String!
    $coupon_code: String
    $is_student: Boolean
    $phone_number: String
    $adult_declaration: Boolean
    $cpf: String
    $kind: String
  ) {
    signupToEvent(
      eventId: $eventId
      name: $name
      email: $email
      batch_id: $batch_id
      coupon_code: $coupon_code
      is_student: $is_student
      phone_number: $phone_number
      adult_declaration: $adult_declaration
      cpf: $cpf
      kind: $kind
    ) {
      success
      message
      payment
      is_free
      signup_id
    }
  }
`;

// REA-22: whether the BFF already has the signup without login (outcome and
// confirmation_sent_to on SignupResponse). See hooks/use-guest-signup-support.ts.
export const SIGNUP_RESPONSE_FIELDS = gql`
  query SignupResponseFields {
    __type(name: "SignupResponse") {
      fields {
        name
      }
    }
  }
`;

// REA-22: signup without login. Only sent when the probe above said yes.
export const SIGNUP_TO_EVENT_GUEST = gql`
  mutation SignupToEventGuest(
    $eventId: String!
    $name: String!
    $email: String!
    $batch_id: String!
    $coupon_code: String
    $is_student: Boolean
    $phone_number: String
    $adult_declaration: Boolean
    $cpf: String
    $kind: String
  ) {
    signupToEvent(
      eventId: $eventId
      name: $name
      email: $email
      batch_id: $batch_id
      coupon_code: $coupon_code
      is_student: $is_student
      phone_number: $phone_number
      adult_declaration: $adult_declaration
      cpf: $cpf
      kind: $kind
    ) {
      success
      message
      payment
      is_free
      signup_id
      outcome
      confirmation_sent_to
    }
  }
`;

// Final price as the Eventando computes it (coupon or half price, never both).
export const PREVIEW_COUPON = gql`
  query PreviewCoupon($eventSlug: String!, $batchId: ID!, $code: String!, $isStudent: Boolean) {
    previewCoupon(eventSlug: $eventSlug, batchId: $batchId, code: $code, isStudent: $isStudent) {
      valid
      message
      discount_kind
      final_value
      original_value
      min_charge_applied
    }
  }
`;

const COUPON_FIELDS = `
  id
  code
  discount_type
  discount_percentage
  discount_value_cents
  starts_at
  expires_at
  max_uses
  uses
  enabled
  batches {
    id
    batch_number
  }
`;

// Admin only.
export const EVENT_COUPONS = gql`
  query EventCoupons($eventId: ID!) {
    eventCoupons(eventId: $eventId) {
      ${COUPON_FIELDS}
    }
  }
`;

export const CREATE_COUPON = gql`
  mutation CreateCoupon($data: CouponInput!) {
    createCoupon(data: $data) {
      ${COUPON_FIELDS}
    }
  }
`;

export const UPDATE_COUPON = gql`
  mutation UpdateCoupon($id: String!, $data: CouponInput!) {
    updateCoupon(id: $id, data: $data) {
      ${COUPON_FIELDS}
    }
  }
`;

export const DELETE_COUPON = gql`
  mutation DeleteCoupon($id: String!) {
    deleteCoupon(id: $id) {
      id
    }
  }
`;

// Admin only: payment state of each paid signup (Eventando Payment).
export const EVENT_PAYMENTS = gql`
  query EventPayments($slugOrId: String!) {
    eventPayments(slugOrId: $slugOrId) {
      email
      name
      status
      value
      expires_at
      manual_approved
      manual_approved_at
      manual_approved_by
    }
  }
`;

// REA-34 (admin only): can this signup be approved by hand, and what would it break.
export const SIGNUP_APPROVAL_PREVIEW = gql`
  query SignupApprovalPreview($event: String!, $signupId: ID!) {
    signupApprovalPreview(event: $event, signup_id: $signupId) {
      approvable
      reason
      status
      warnings
    }
  }
`;

// REA-34 (admin only): confirms a paid signup without a charge; the person gets the ticket e-mail.
export const APPROVE_SIGNUP_MANUALLY = gql`
  mutation ApproveSignupManually($event: String!, $signupId: ID!) {
    approveSignupManually(event: $event, signup_id: $signupId) {
      success
      message
      already_approved
      warnings
      email_sent
    }
  }
`;

// REA-50: "Reenviar e-mail" on a row of the participants list (admin, organizers, managers).
export const RESEND_SIGNUP_CONFIRMATION = gql`
  mutation ResendSignupConfirmation($event: String!, $signupId: ID!) {
    resendSignupConfirmation(event: $event, signup_id: $signupId) {
      success
      message
      sent_at
      retry_after
    }
  }
`;

export const IS_USER_SIGNED_UP = gql`
  query IsUserSignedUp($eventId: String!, $email: String!) {
    isUserSignedUp(eventId: $eventId, email: $email) {
      is_signed_up
      call_link
      signup_id
    }
  }
`;

export const VALIDATE_COUPON = gql`
  query ValidateCoupon($eventSlug: String!, $code: String!) {
    validateCoupon(eventSlug: $eventSlug, code: $code) {
      valid
      discount_percentage
      message
    }
  }
`;

// Authentication (REA-26): the only login is a code sent to the e-mail. A new e-mail gets its
// account when the code is confirmed.
export const REQUEST_LOGIN_CODE = gql`
  mutation RequestLoginCode($email: String!) {
    requestLoginCode(email: $email) {
      sent
      resendIn
    }
  }
`;

export const VERIFY_LOGIN_CODE = gql`
  mutation VerifyLoginCode($email: String!, $code: String!) {
    verifyLoginCode(email: $email, code: $code) {
      token
      email
      username
      name
      phone
      cpf
      date_of_birth
      adult_declaration
      id
    }
  }
`;

// REA-65 (spec REA-58 §4.2): deletes (anonymizes) the signed-in user's account. Needs a fresh login
// code sent to the account's e-mail (REQUEST_LOGIN_CODE), so a stolen token alone cannot delete it.
// Errors: UNAUTHENTICATED, LOGIN_CODE_INVALID, LOGIN_CODE_EXPIRED, RATE_LIMITED.
export const DELETE_MY_ACCOUNT = gql`
  mutation DeleteMyAccount($code: String!) {
    deleteMyAccount(code: $code) {
      success
      message
    }
  }
`;

// REA-58 §4.1 (B1): the signed-in user's signups, by the token's e-mail. The account deletion page
// only reads what it needs to warn about tickets that stop being valid; while the BFF does not
// have the query yet, the page leaves the list out.
export const MY_SIGNUPS = gql`
  query MySignups {
    mySignups {
      id
      product_name
      payment_status
      holds_place
      event {
        id
        slug
        title
        start_date
        end_date
      }
    }
  }
`;

// REA-101 Etapa 6: the "/minhas-inscricoes" list. Kept apart from MY_SIGNUPS (used by account
// deletion). `certificate_code` and `payment_id` are what the BFF card must deliver, and `id` must be
// the ticket id (BFF signupIdOf): the QR is built from it. Every sub-object selects `id`, and callers
// run it with fetchPolicy 'no-cache': `event` comes shallow and must never overwrite Event:<id>
// (docs/lessons/2026-12-02-apollo-relacao-rasa-sobrescreve-evento.md).
export const MY_SIGNUPS_LIST = gql`
  query MySignupsList {
    mySignups {
      id
      product_name
      payment_status
      holds_place
      certificate_code
      payment_id
      event {
        id
        slug
        title
        start_date
        end_date
        images
        is_online
        location {
          id
          city
        }
      }
    }
  }
`;

// The authenticated user's own profile, read fresh from the server.
export const ME = gql`
  query Me {
    me {
      id
      username
      email
      name
      phone
      cpf
      date_of_birth
      adult_declaration
    }
  }
`;

export const UPDATE_USER_PHONE = gql`
  mutation UpdateUserPhone($email: String!, $phone: String!) {
    updateUserPhone(email: $email, phone: $phone) {
      id
      username
      email
      phone
    }
  }
`;

export const UPDATE_PROFILE = gql`
  mutation UpdateProfile($input: ProfileInput!) {
    updateProfile(input: $input) {
      id
      username
      email
      name
      phone
      cover_photo
      twitter
      linkedin
      github
      website
      instagram
    }
  }
`;

export const GET_TALK_BY_ID = gql`
  query GetTalkById($talkId: String!) {
    talk(id: $talkId) {
      id
      title
      description
      subtitle
      room_description
      highlight
      speakers {
        id
        name
        avatar
        biography
      }
      event {
        id
        title
        start_date
        end_date
        images
        location {
          title
          region
          latitude
          longitude
          google_maps_url
          full_address
          city
        }
        communities {
          id
          slug
          title
          short_description
          images
        }
      }
    }
  }
`;

export const GET_AGENDAS = gql`
  query GetAgendas {
    agendas {
      data {
        documentId
        event {
          documentId
          title
          images
        }
      }
    }
  }
`;

export const GET_AGENDA_BY_ID = gql`
  query GetAgendaById($agendaId: String!) {
    agenda(id: $agendaId) {
      talks {
        documentId
        title
        subtitle
        occur_date
      }
    }
  }
`;

// Agenda Mutations
export const CREATE_AGENDA = gql`
  mutation CreateAgenda($input: AgendaInput!) {
    createAgenda(input: $input) {
      documentId
    }
  }
`;

export const UPDATE_AGENDA = gql`
  mutation UpdateAgenda($updateAgendaId: String!, $input: AgendaUpdateInput!) {
    updateAgenda(id: $updateAgendaId, input: $input) {
      documentId
      event {
        title
      }
    }
  }
`;

// Query to get agenda by event ID
export const GET_AGENDA_BY_EVENT_ID = gql`
  query GetAgendaByEventId($eventId: String!) {
    agendas(filters: { event: { documentId: { eq: $eventId } } }) {
      data {
        documentId
        talks {
          documentId
        }
      }
    }
  }
`;

// Comment Queries and Mutations
export const CREATE_COMMENT = gql`
  mutation CreateComment($input: CommentInput!) {
    createComment(input: $input) {
      comment
    }
  }
`;

export const GET_COMMENTS = gql`
  query GetComments($talkId: String!) {
    comments(
      filters: { talk: { documentId: { eq: $talkId } } }
      populate: ["talk", "user_creator"]
    ) {
      data {
        comment
        talk {
          title
        }
        user {
          username
        }
      }
    }
  }
`;

export const GET_USER_BY_USERNAME = gql`
  query UserByUsername($username: String!) {
    userByUsername(username: $username) {
      username
      email
      name
      phone
      cover_photo
      twitter
      linkedin
      github
      website
      instagram
      speaker {
        avatar
      }
      agenda {
        documentId
        event {
          documentId
          title
          images
        }
      }
    }
  }
`;

// Event Management Mutations
export const CREATE_EVENT = gql`
  mutation CreateEvent($data: EventInput!) {
    createEvent(data: $data) {
      id
      title
      slug
    }
  }
`;

export const UPDATE_EVENT = gql`
  mutation UpdateEvent($id: String!, $data: EventInput!) {
    updateEvent(id: $id, data: $data) {
      id
      title
      slug
    }
  }
`;

export const DELETE_EVENT = gql`
  mutation DeleteEvent($id: String!) {
    deleteEvent(id: $id) {
      id
    }
  }
`;

export const UPDATE_EVENT_SALE = gql`
  mutation UpdateEventSale($id: String!, $data: EventSaleInput!) {
    updateEventSale(id: $id, data: $data) {
      id
      products {
        id
        name
        enabled
        batches {
          id
          batch_number
          value
          max_quantity
          enabled
        }
      }
    }
  }
`;

export const CREATE_LOCATION = gql`
  mutation CreateLocation($data: LocationInput!) {
    createLocation(data: $data) {
      id
      title
      city
      region
      full_address
      google_maps_url
      latitude
      longitude
    }
  }
`;

export const CREATE_COMMUNITY = gql`
  mutation CreateCommunity($data: CommunityInput!) {
    createCommunity(data: $data) {
      id
      title
      slug
    }
  }
`;

export const CREATE_SPEAKER = gql`
  mutation CreateSpeaker($data: SpeakerInput!) {
    createSpeaker(data: $data) {
      id
      name
    }
  }
`;

export const GET_SPEAKERS = gql`
  query GetSpeakers($filters: SpeakerFilter, $sort: [SpeakerSort], $pagination: PaginationInput, $search: String) {
    speakers(filters: $filters, sort: $sort, pagination: $pagination, search: $search) {
      data {
        id
        name
        avatar
        highlight
        biography
        talks {
          id
          title
        }
      }
      meta {
        total
        page
        pageSize
        pageCount
      }
    }
  }
`;

// REA-53: the /admin/speakers list, with the account each speaker is (admin only in the BFF).
export const GET_ADMIN_SPEAKERS = gql`
  query GetAdminSpeakers($sort: [SpeakerSort], $pagination: PaginationInput) {
    speakers(sort: $sort, pagination: $pagination) {
      data {
        id
        name
        avatar
        highlight
        biography
        email
        account {
          id
          documentId
          name
          email
        }
        talks {
          id
          title
        }
      }
      meta {
        total
        page
        pageSize
        pageCount
      }
    }
  }
`;

export const SPEAKER_ACCOUNT_REVIEW = gql`
  query SpeakerAccountReview {
    speakerAccountReview {
      total
      withAccount
      withoutAccount
      withoutAccountWithTalks
      suggestions {
        reason
        speakerId
        speakerName
        talks
        account {
          id
          documentId
          name
          email
        }
      }
    }
  }
`;

export const LINK_SPEAKER_ACCOUNT = gql`
  mutation LinkSpeakerAccount($speakerId: String!, $userId: ID!) {
    linkSpeakerAccount(speakerId: $speakerId, userId: $userId) {
      joined
      speaker {
        id
      }
    }
  }
`;

export const UNLINK_SPEAKER_ACCOUNT = gql`
  mutation UnlinkSpeakerAccount($speakerId: String!) {
    unlinkSpeakerAccount(speakerId: $speakerId) {
      id
    }
  }
`;

// REA-53: accounts to link a speaker to (admin only), by name, username or e-mail.
export const SPEAKER_ACCOUNT_SEARCH = gql`
  query SpeakerAccountSearch($search: String) {
    adminUsers(search: $search, page: 1, pageSize: 8) {
      total
      items {
        id
        documentId
        username
        email
        name
        blocked
      }
    }
  }
`;

// Lean list for the speaker picker: paged through by fetchAllSpeakers.
export const GET_SPEAKER_OPTIONS = gql`
  query GetSpeakerOptions($sort: [SpeakerSort], $pagination: PaginationInput) {
    speakers(sort: $sort, pagination: $pagination) {
      data {
        id
        name
        avatar
      }
      meta {
        total
        page
        pageSize
        pageCount
      }
    }
  }
`;

export const CREATE_TALK = gql`
  mutation CreateTalk($data: TalkInput!) {
    createTalk(data: $data) {
      id
      title
      speakers {
        name
        id
      }
    }
  }
`;

export const UPDATE_TALK = gql`
  mutation UpdateTalk($updateTalkId: String!, $data: TalkInput!) {
    updateTalk(id: $updateTalkId, data: $data) {
      id
      title
      occur_date
      description
      speakers {
        name
        id
      }
    }
  }
`;

export const DELETE_SPEAKER = gql`
  mutation DeleteSpeaker($id: String!) {
    deleteSpeaker(id: $id) {
      id
      name
    }
  }
`;

export const UPDATE_SPEAKER = gql`
  mutation UpdateSpeaker($id: String!, $data: SpeakerInput!) {
    updateSpeaker(id: $id, data: $data) {
      id
      name
      avatar
      highlight
      biography
    }
  }
`;

export const GET_EVENT_ANALYTICS = gql`
  query GetEventAnalytics($slugOrId: String!) {
    eventAnalytics(slugOrId: $slugOrId) {
      event_id
      event_title
      event_slug
      total_signups
      free_signups
      paid_signups
      pending_paid_signups
      manual_signups
      max_slots
      occupancy_percentage
      certificate_requests
      products_breakdown {
        product_id
        product_name
        total_signups
        batches {
          batch_id
          batch_number
          value
          max_quantity
          sold_quantity
          revenue
        }
      }
      signups_timeline {
        date
        count
      }
      all_signups {
        name
        email
        phone_number
        created_at
        product_name
        checked_in
        checked_in_at
        origin
        cpf
        payment_status
        paid_cents
        coupon_code
        signup_id
        manual_approved
        manual_approved_at
        manual_approved_by
        confirmation_email_status
        confirmation_email_at
        confirmation_email_error
        confirmation_resent_at
      }
      checked_in_count
      attendance_rate
      day_of_signups
      day_of_signups_by_origin {
        origin
        count
      }
      signups_by_origin {
        origin
        total
        checked_in
      }
      checkins_timeline {
        date
        count
      }
    }
  }
`;

export const TRACK_EVENT = gql`
  mutation TrackEvent($input: TrackEventInput!) {
    trackEvent(input: $input) {
      success
      id
    }
  }
`;

export const GET_EVENT_TRACKING_METRICS = gql`
  query GetEventTrackingMetrics($eventDocumentId: String!, $period: String) {
    eventTrackingMetrics(eventDocumentId: $eventDocumentId, period: $period) {
      total_visits
      unique_visitors
      signup_clicks
      share_clicks
      visits_by_day {
        date
        count
      }
      visits_by_referrer {
        referrer
        count
      }
    }
  }
`;

export const DELETE_COMMUNITY = gql`
  mutation DeleteCommunity($id: String!) {
    deleteCommunity(id: $id) {
      id
    }
  }
`;

// Checkin / Credentialing
export const EVENT_SIGNUPS = gql`
  query EventSignups($eventSlug: String!, $search: String) {
    eventSignups(eventSlug: $eventSlug, search: $search) {
      id
      name
      email
      phone_number
      checked_in
      checked_in_at
      product_name
    }
  }
`;

// REA-16: the same list with who paid half price, asked only once the BFF has the
// field (see hooks/use-half-price-field.ts).
export const EVENT_SIGNUPS_HALF_PRICE = gql`
  query EventSignupsHalfPrice($eventSlug: String!, $search: String) {
    eventSignups(eventSlug: $eventSlug, search: $search) {
      id
      name
      email
      phone_number
      checked_in
      checked_in_at
      product_name
      half_price
    }
  }
`;

// Which fields the BFF's EventSignup has (introspection is on in production).
export const EVENT_SIGNUP_FIELDS = gql`
  query EventSignupFields {
    __type(name: "EventSignup") {
      fields {
        name
      }
    }
  }
`;

export const CHECKIN_SIGNUP = gql`
  mutation CheckinSignup($eventSlug: String!, $signupId: String!) {
    checkinSignup(eventSlug: $eventSlug, signupId: $signupId) {
      success
      message
      signup {
        id
        name
        email
        phone_number
        checked_in
        checked_in_at
        product_name
      }
    }
  }
`;

export const CREDENTIAL_CHECKED_IN = gql`
  subscription CredentialCheckedIn($eventSlug: String!) {
    credentialCheckedIn(eventSlug: $eventSlug) {
      id
      name
      email
      phone_number
      checked_in
      checked_in_at
      product_name
    }
  }
`;

export const IMPORT_SIGNUPS = gql`
  mutation ImportSignups($eventSlug: String!, $batchId: String!, $signups: [SignupImportInput!]!) {
    importSignups(eventSlug: $eventSlug, batchId: $batchId, signups: $signups) {
      success
      message
      imported_count
      skipped_count
      errors
    }
  }
`;

export const SEND_IMPORTED_SIGNUP_CONFIRMATIONS = gql`
  mutation SendImportedSignupConfirmations($eventSlug: String!) {
    sendImportedSignupConfirmations(eventSlug: $eventSlug) {
      success
      message
      queued_count
    }
  }
`;

export const MANUAL_SIGNUP = gql`
  mutation ManualSignup($eventSlug: String!, $batchId: String!, $input: ManualSignupInput!) {
    manualSignup(eventSlug: $eventSlug, batchId: $batchId, input: $input) {
      success
      message
      account_created
      matched_by
      signup {
        id
        name
        email
        phone_number
        checked_in
        checked_in_at
        product_name
      }
    }
  }
`;

// Just what the badge printer needs to register a walk-in: the event's batches.
export const EVENT_BATCHES = gql`
  query EventBatches($slugOrId: String!) {
    eventBySlugOrId(slugOrId: $slugOrId) {
      id
      title
      products {
        id
        name
        enabled
        can_be_listed
        batches {
          id
          batch_number
          value
          enabled
        }
      }
    }
  }
`;

// Attendance (Lista de Presença)
export const GET_EVENT_ATTENDANCES = gql`
  query GetEventAttendances($eventDocumentId: String!) {
    eventAttendances(eventDocumentId: $eventDocumentId) {
      id
      user {
        id
        name
        email
        phone
        cpf
        date_of_birth
      }
      createdAt
    }
  }
`;

export const CREATE_ATTENDANCE = gql`
  mutation CreateAttendance(
    $eventDocumentId: String!
    $cpf: String!
    $date_of_birth: String!
    $phone: String!
    $name: String!
    $adult_declaration: Boolean
  ) {
    createAttendance(
      eventDocumentId: $eventDocumentId
      cpf: $cpf
      date_of_birth: $date_of_birth
      phone: $phone
      name: $name
      adult_declaration: $adult_declaration
    ) {
      success
      message
    }
  }
`;

// Certificates (certificado de participação)
export const CERTIFICATE_FIELDS = gql`
  fragment CertificateFields on Certificate {
    id
    code
    name
    identifier
    email
    source
    category
    issued_at
    sent_at
    revoked_at
    event {
      id
      documentId
      slug
      title
      start_date
      end_date
      is_online
      location {
        title
        city
      }
      communities {
        title
      }
    }
  }
`;

// Subset of CERTIFICATE_FIELDS without `identifier`/`email`: used by public pages
// (GET_CERTIFICATE_BY_CODE) that must never fetch CPF/e-mail.
export const CERTIFICATE_PUBLIC_FIELDS = gql`
  fragment CertificatePublicFields on Certificate {
    id
    code
    name
    source
    category
    issued_at
    sent_at
    revoked_at
    event {
      id
      documentId
      slug
      title
      start_date
      end_date
      is_online
      location {
        title
        city
      }
      communities {
        title
      }
    }
  }
`;

export const CERTIFICATE_CONFIG_FIELDS = gql`
  fragment CertificateConfigFields on CertificateConfig {
    id
    enabled
    allow_self_request
    title
    body_template
    workload_hours
    issuer_name
    primary_color
    logo
    logo_id
    background
    background_id
    sponsors {
      name
      logo
      logo_id
      url
    }
    signatures {
      name
      role
      image
      image_id
      text
      font
    }
  }
`;

export const GET_CERTIFICATE_CONFIG = gql`
  ${CERTIFICATE_CONFIG_FIELDS}
  query GetCertificateConfig($eventId: String!) {
    certificateConfig(eventId: $eventId) {
      ...CertificateConfigFields
    }
  }
`;

export const GET_CERTIFICATE_BY_CODE = gql`
  ${CERTIFICATE_PUBLIC_FIELDS}
  query GetCertificateByCode($code: String!) {
    certificateByCode(code: $code) {
      ...CertificatePublicFields
    }
  }
`;

export const LOOKUP_CERTIFICATE = gql`
  ${CERTIFICATE_FIELDS}
  query LookupCertificate($eventId: String!, $identifier: String!) {
    lookupCertificate(eventId: $eventId, identifier: $identifier) {
      certificate {
        ...CertificateFields
      }
      eligible_by_attendance
      self_request_allowed
      event_ended
      revoked
    }
  }
`;

export const UPSERT_CERTIFICATE_CONFIG = gql`
  ${CERTIFICATE_CONFIG_FIELDS}
  mutation UpsertCertificateConfig($eventId: String!, $data: CertificateConfigInput!) {
    upsertCertificateConfig(eventId: $eventId, data: $data) {
      ...CertificateConfigFields
    }
  }
`;

// Every event that has a certificate model — the source list for copying one.
export const CERTIFICATE_CONFIGS = gql`
  ${CERTIFICATE_CONFIG_FIELDS}
  query CertificateConfigs {
    certificateConfigs {
      event {
        id
        slug
        title
        start_date
      }
      config {
        ...CertificateConfigFields
      }
    }
  }
`;

export const COPY_CERTIFICATE_CONFIG = gql`
  ${CERTIFICATE_CONFIG_FIELDS}
  mutation CopyCertificateConfig($fromEventId: String!, $toEventId: String!) {
    copyCertificateConfig(fromEventId: $fromEventId, toEventId: $toEventId) {
      ...CertificateConfigFields
    }
  }
`;

export const REQUEST_CERTIFICATE = gql`
  ${CERTIFICATE_FIELDS}
  mutation RequestCertificate(
    $eventId: String!
    $name: String!
    $identifier: String!
    $email: String!
    $phone: String
    $adult_declaration: Boolean
  ) {
    requestCertificate(
      eventId: $eventId
      name: $name
      identifier: $identifier
      email: $email
      phone: $phone
      adult_declaration: $adult_declaration
    ) {
      ...CertificateFields
    }
  }
`;

// `category` picks the list: sem ela, a de participantes (inscritos, presenças e solicitações).
export const GET_CERTIFICATE_CANDIDATES = gql`
  query GetCertificateCandidates($eventId: String!, $category: String) {
    certificateCandidates(eventId: $eventId, category: $category) {
      key
      name
      email
      identifier
      phone
      date_of_birth
      sources
      checked_in
      certificate {
        id
        code
        name
        source
        category
        issued_at
        sent_at
      }
    }
  }
`;

export const ISSUE_CERTIFICATES = gql`
  mutation IssueCertificates(
    $eventId: String!
    $entries: [IssueEntryInput!]!
    $actions: IssueActionsInput!
    $category: String
  ) {
    issueCertificates(eventId: $eventId, entries: $entries, actions: $actions, category: $category) {
      issued
      emailed
      errors
      certificates {
        code
        identifier
        sent_at
      }
    }
  }
`;

// Certificate request forms: one public link per category (participante, organizador, mentor...).
export const CERTIFICATE_REQUEST_FORM_FIELDS = gql`
  fragment CertificateRequestFormFields on CertificateRequestForm {
    id
    title
    category
    slug
    description
    enabled
    submissions
  }
`;

export const GET_CERTIFICATE_REQUEST_FORMS = gql`
  ${CERTIFICATE_REQUEST_FORM_FIELDS}
  query GetCertificateRequestForms($eventId: String!) {
    certificateRequestForms(eventId: $eventId) {
      ...CertificateRequestFormFields
    }
  }
`;

export const GET_CERTIFICATE_REQUEST_FORM = gql`
  query GetCertificateRequestForm($slug: String!) {
    certificateRequestForm(slug: $slug) {
      title
      category
      description
      enabled
      event {
        id
        slug
        title
        start_date
      }
    }
  }
`;

export const CREATE_CERTIFICATE_REQUEST_FORM = gql`
  ${CERTIFICATE_REQUEST_FORM_FIELDS}
  mutation CreateCertificateRequestForm($eventId: String!, $data: CertificateRequestFormInput!) {
    createCertificateRequestForm(eventId: $eventId, data: $data) {
      ...CertificateRequestFormFields
    }
  }
`;

export const UPDATE_CERTIFICATE_REQUEST_FORM = gql`
  ${CERTIFICATE_REQUEST_FORM_FIELDS}
  mutation UpdateCertificateRequestForm($id: String!, $data: CertificateRequestFormInput!) {
    updateCertificateRequestForm(id: $id, data: $data) {
      ...CertificateRequestFormFields
    }
  }
`;

export const DELETE_CERTIFICATE_REQUEST_FORM = gql`
  mutation DeleteCertificateRequestForm($id: String!) {
    deleteCertificateRequestForm(id: $id)
  }
`;

export const SUBMIT_CERTIFICATE_REQUEST = gql`
  mutation SubmitCertificateRequest(
    $slug: String!
    $name: String!
    $identifier: String!
    $email: String!
    $phone: String!
    $date_of_birth: String
    $adult_declaration: Boolean
  ) {
    submitCertificateRequest(
      slug: $slug
      name: $name
      identifier: $identifier
      email: $email
      phone: $phone
      date_of_birth: $date_of_birth
      adult_declaration: $adult_declaration
    ) {
      ok
      category
      event_title
    }
  }
`;

export const UPDATE_CPFS = gql`
  mutation UpdateCpfs($rows: [CpfMappingInput!]!) {
    updateCpfs(rows: $rows) {
      saved
      created
      unchanged
      different
      skipped
      failed
      items {
        email
        cpf
        status
      }
    }
  }
`;

// ── Hub admin: access, users and roles (REA-10) ──
// adminAccess decides who enters /admin; everything else is admin only (checked by the BFF).

export const ADMIN_ACCESS = gql`
  query AdminAccess {
    adminAccess {
      role
      isAdmin
      isCommunityManager
      isEventManager
      canAccessAdmin
      communities {
        id
        title
        slug
      }
      events {
        id
        title
        slug
      }
    }
  }
`;

export const ADMIN_USERS = gql`
  query AdminUsers($search: String, $role: String, $page: Int, $pageSize: Int) {
    adminUsers(search: $search, role: $role, page: $page, pageSize: $pageSize) {
      total
      page
      pageSize
      items {
        id
        username
        email
        name
        blocked
        role {
          type
          name
        }
        communities {
          id
          title
        }
        events {
          id
          title
        }
      }
    }
  }
`;

export const ADMIN_ROLES = gql`
  query AdminRoles {
    adminRoles {
      type
      name
    }
  }
`;

export const ROLE_CHANGES = gql`
  query RoleChanges($userId: ID, $page: Int, $pageSize: Int) {
    roleChanges(userId: $userId, page: $page, pageSize: $pageSize) {
      total
      page
      pageSize
      items {
        id
        actorEmail
        targetId
        targetEmail
        fromRole
        toRole
        createdAt
      }
    }
  }
`;

export const SET_USER_ROLE = gql`
  mutation SetUserRole($userId: ID!, $roleType: String!) {
    setUserRole(userId: $userId, roleType: $roleType) {
      id
      role {
        type
        name
      }
    }
  }
`;

// REA-12: Opa Pingou account of an event (admin). The key goes in connectEventOpaPingou and never comes back.
const OPAPINGOU_ACCOUNT_FIELDS = `
  connection { id companyName companyDocument testMode keyLast4 createdByName createdAt }
  legacy
  available
  reusable { id companyName companyDocument testMode keyLast4 createdByName createdAt }
`;

export const EVENT_OPAPINGOU_ACCOUNT = gql`
  query EventOpaPingouAccount($eventId: ID!) {
    eventOpaPingouAccount(eventId: $eventId) {
      ${OPAPINGOU_ACCOUNT_FIELDS}
    }
  }
`;

export const CONNECT_EVENT_OPAPINGOU = gql`
  mutation ConnectEventOpaPingou($eventId: ID!, $apiKey: String!) {
    connectEventOpaPingou(eventId: $eventId, apiKey: $apiKey) {
      ${OPAPINGOU_ACCOUNT_FIELDS}
    }
  }
`;

export const USE_OPAPINGOU_CONNECTION = gql`
  mutation UseOpaPingouConnection($eventId: ID!, $connectionId: ID!) {
    useOpaPingouConnection(eventId: $eventId, connectionId: $connectionId) {
      ${OPAPINGOU_ACCOUNT_FIELDS}
    }
  }
`;

export const DISCONNECT_EVENT_OPAPINGOU = gql`
  mutation DisconnectEventOpaPingou($eventId: ID!) {
    disconnectEventOpaPingou(eventId: $eventId) {
      ${OPAPINGOU_ACCOUNT_FIELDS}
    }
  }
`;

// E-mail marketing do evento (REA-29): convite para a base (admin), "convide alguém" e lembrete
// para os inscritos. A fila e a cota diária ficam no BFF.
const EMAIL_CAMPAIGN_FIELDS = `
  id
  type
  subject
  message
  status
  total
  sent
  failed
  created_by_email
  started_at
  finished_at
  createdAt
`;

export const GET_EVENT_EMAIL_CAMPAIGNS = gql`
  query EventEmailCampaigns($eventSlug: String!) {
    eventEmailCampaigns(eventSlug: $eventSlug) {
      ${EMAIL_CAMPAIGN_FIELDS}
    }
  }
`;

export const GET_EMAIL_CAMPAIGN_AUDIENCE = gql`
  query EmailCampaignAudience($eventSlug: String!, $type: EmailCampaignType!) {
    emailCampaignAudience(eventSlug: $eventSlug, type: $type) {
      total
      approximate
      daily_limit
      estimated_days
      sending_enabled
      redirect_to
    }
  }
`;

export const GET_EMAIL_CAMPAIGN_PREVIEW = gql`
  query EmailCampaignPreview($input: EmailCampaignInput!) {
    emailCampaignPreview(input: $input) {
      subject
      html
    }
  }
`;

export const SEND_EMAIL_CAMPAIGN_TEST = gql`
  mutation SendEmailCampaignTest($input: EmailCampaignInput!) {
    sendEmailCampaignTest(input: $input)
  }
`;

export const START_EMAIL_CAMPAIGN = gql`
  mutation StartEmailCampaign($input: EmailCampaignInput!) {
    startEmailCampaign(input: $input) {
      ${EMAIL_CAMPAIGN_FIELDS}
    }
  }
`;

export const UPDATE_EMAIL_CAMPAIGN_STATUS = gql`
  mutation UpdateEmailCampaignStatus($eventSlug: String!, $id: ID!, $action: EmailCampaignAction!) {
    updateEmailCampaignStatus(eventSlug: $eventSlug, id: $id, action: $action) {
      ${EMAIL_CAMPAIGN_FIELDS}
    }
  }
`;

export const UNSUBSCRIBE_EMAIL = gql`
  mutation UnsubscribeEmail($token: String!) {
    unsubscribeEmail(token: $token)
  }
`;

// ─── REA-36: age review (admin only) ───────────────────────────────

const AGE_REVIEW_USER_FIELDS = `
  id
  username
  email
  name
  blocked
  createdAt
  dateOfBirth
  age
  adultDeclaredAt
  status
  requestedAt
  deadline
  blockedAt
`;

export const ADMIN_AGE_REVIEW = gql`
  query AdminAgeReview($kind: AgeReviewKind!, $status: String, $page: Int, $pageSize: Int) {
    adminAgeReview(kind: $kind, status: $status, page: $page, pageSize: $pageSize) {
      total
      page
      pageSize
      emailsLeftToday
      items {${AGE_REVIEW_USER_FIELDS}}
    }
  }
`;

export const ADMIN_AGE_REVIEW_SUMMARY = gql`
  query AdminAgeReviewSummary {
    adminAgeReviewSummary {
      noBirthDate
      notRequested
      requested
      pendingUpdate
      minors
      minorsBlocked
      emailsLeftToday
    }
  }
`;

export const ADMIN_REQUEST_DATE_OF_BIRTH = gql`
  mutation AdminRequestDateOfBirth($userIds: [ID!]!) {
    adminRequestDateOfBirth(userIds: $userIds) {
      sent
      failed
      skipped
      emailsLeftToday
      results {
        userId
        outcome
        message
      }
    }
  }
`;

export const ADMIN_BLOCK_MINOR = gql`
  mutation AdminBlockMinor($userId: ID!) {
    adminBlockMinor(userId: $userId) {
      emailSent
      message
      emailsLeftToday
      user {${AGE_REVIEW_USER_FIELDS}}
    }
  }
`;

// REA-43 — arte "eu vou" personalizada do evento (fundo e área da foto por formato).
export const SHARE_ART_CONFIG_FIELDS = gql`
  fragment ShareArtTextFields on ShareArtText {
    x
    y
    width
    height
    font
    size
    color
    align
  }
  fragment ShareArtFormatFields on ShareArtFormatConfig {
    background
    background_id
    background_width
    background_height
    photo_area {
      x
      y
      width
      height
      radius
    }
    name_text {
      ...ShareArtTextFields
    }
    role_text {
      ...ShareArtTextFields
    }
  }
  fragment ShareArtConfigFields on ShareArtConfig {
    id
    story {
      ...ShareArtFormatFields
    }
    feed {
      ...ShareArtFormatFields
    }
    retired_formats
    roles
  }
`;

export const GET_SHARE_ART_CONFIG = gql`
  ${SHARE_ART_CONFIG_FIELDS}
  query GetShareArtConfig($eventId: String!) {
    shareArtConfig(eventId: $eventId) {
      ...ShareArtConfigFields
    }
  }
`;

export const UPSERT_SHARE_ART_CONFIG = gql`
  ${SHARE_ART_CONFIG_FIELDS}
  mutation UpsertShareArtConfig($eventId: String!, $data: ShareArtConfigInput!) {
    upsertShareArtConfig(eventId: $eventId, data: $data) {
      ...ShareArtConfigFields
    }
  }
`;

// ─── REA-48: organizers of a community and managers of an event, by invite ─────────────────
const MANAGEMENT_FIELDS = gql`
  fragment ManagementPersonFields on ManagementPerson {
    id
    name
    email
  }
  fragment ManagementInviteFields on ManagementInvite {
    id
    kind
    email
    status
    expiresAt
    invitedByEmail
    createdAt
  }
`;

export const COMMUNITY_ORGANIZERS = gql`
  ${MANAGEMENT_FIELDS}
  query CommunityOrganizers($communityId: String!) {
    communityOrganizers(communityId: $communityId) {
      organizers {
        ...ManagementPersonFields
      }
      invites {
        ...ManagementInviteFields
      }
    }
  }
`;

export const EVENT_MANAGERS = gql`
  ${MANAGEMENT_FIELDS}
  query EventManagers($eventId: String!) {
    eventManagers(eventId: $eventId) {
      canManage
      managers {
        ...ManagementPersonFields
      }
      invites {
        ...ManagementInviteFields
      }
    }
  }
`;

export const INVITE_COMMUNITY_ORGANIZER = gql`
  mutation InviteCommunityOrganizer($communityId: String!, $email: String!) {
    inviteCommunityOrganizer(communityId: $communityId, email: $email) {
      id
      email
    }
  }
`;

export const REMOVE_COMMUNITY_ORGANIZER = gql`
  mutation RemoveCommunityOrganizer($communityId: String!, $userId: ID!) {
    removeCommunityOrganizer(communityId: $communityId, userId: $userId)
  }
`;

export const INVITE_EVENT_MANAGER = gql`
  mutation InviteEventManager($eventId: String!, $email: String!) {
    inviteEventManager(eventId: $eventId, email: $email) {
      id
      email
    }
  }
`;

export const REMOVE_EVENT_MANAGER = gql`
  mutation RemoveEventManager($eventId: String!, $userId: ID!) {
    removeEventManager(eventId: $eventId, userId: $userId)
  }
`;

export const REVOKE_MANAGEMENT_INVITE = gql`
  mutation RevokeManagementInvite($id: ID!) {
    revokeManagementInvite(id: $id)
  }
`;

export const MANAGEMENT_INVITE = gql`
  query ManagementInvite($token: String!) {
    managementInvite(token: $token) {
      kind
      status
      maskedEmail
      communityTitle
      eventTitle
      expiresAt
    }
  }
`;

export const ACCEPT_MANAGEMENT_INVITE = gql`
  mutation AcceptManagementInvite($token: String!) {
    acceptManagementInvite(token: $token) {
      kind
      role
      communityId
      communityTitle
      eventId
      eventSlug
      eventTitle
    }
  }
`;

// REA-52 (admin only): one user's page — profile and the e-mails sent to it.
const ADMIN_EVENT_REF = `id title slug`;

export const ADMIN_USER_PROFILE = gql`
  query AdminUserProfile($userId: ID!) {
    adminUserProfile(userId: $userId) {
      id
      documentId
      username
      email
      name
      phone
      cpf_masked
      date_of_birth
      blocked
      confirmed
      registration_pending
      created_at
      role {
        type
        name
      }
      communities {
        id
        title
      }
      events {
        id
        title
      }
      adult_declaration
      adult_declaration_at
      marketing_opt_in
      marketing_opt_in_at
      age_review_status
      age_review_requested_at
      age_review_blocked_at
      signups {
        id
        event { ${ADMIN_EVENT_REF} }
        created_at
        product_name
        payment_status
        paid_cents
        manual_approved
        checked_in
        checked_in_at
      }
      certificates {
        id
        code
        category
        event { ${ADMIN_EVENT_REF} }
        issued_at
        sent_at
        revoked_at
      }
      attendances {
        id
        event { ${ADMIN_EVENT_REF} }
        created_at
      }
      email_count
    }
  }
`;

export const ADMIN_USER_EMAILS = gql`
  query AdminUserEmails($userId: ID!, $page: Int, $pageSize: Int) {
    adminUserEmails(userId: $userId, page: $page, pageSize: $pageSize) {
      total
      page
      pageSize
      items {
        id
        kind
        subject
        status
        error
        sent_at
        message_id
        last_event
        last_event_at
        events {
          event
          at
          severity
          reason
          message
          url
        }
      }
    }
  }
`;

// ─── REA-51: AI texts for e-mail campaigns (termhub runs) ──────────

const TERMHUB_SETTINGS_FIELDS = `
  configured
  token_hint
  project
  verified_at
  server_ready
  base_url
`;

const AI_TEXT_GENERATION_FIELDS = `
  id
  campaign_type
  status
  preview
  subject
  message
  error_code
  error_message
  created_at
  finished_at
`;

export const GET_TERMHUB_SETTINGS = gql`
  query TermhubSettings {
    termhubSettings {
      ${TERMHUB_SETTINGS_FIELDS}
    }
  }
`;

export const SAVE_TERMHUB_SETTINGS = gql`
  mutation SaveTermhubSettings($input: TermhubSettingsInput!) {
    saveTermhubSettings(input: $input) {
      ${TERMHUB_SETTINGS_FIELDS}
    }
  }
`;

export const TEST_TERMHUB_SETTINGS = gql`
  mutation TestTermhubSettings {
    testTermhubSettings {
      ${TERMHUB_SETTINGS_FIELDS}
    }
  }
`;

export const DELETE_TERMHUB_SETTINGS = gql`
  mutation DeleteTermhubSettings {
    deleteTermhubSettings {
      ${TERMHUB_SETTINGS_FIELDS}
    }
  }
`;

export const GENERATE_EMAIL_CAMPAIGN_TEXT = gql`
  mutation GenerateEmailCampaignText($input: GenerateEmailCampaignTextInput!) {
    generateEmailCampaignText(input: $input) {
      ${AI_TEXT_GENERATION_FIELDS}
    }
  }
`;

export const GET_AI_TEXT_GENERATION = gql`
  query AiTextGeneration($id: ID!) {
    aiTextGeneration(id: $id) {
      ${AI_TEXT_GENERATION_FIELDS}
    }
  }
`;

export const CANCEL_AI_TEXT_GENERATION = gql`
  mutation CancelAiTextGeneration($id: ID!) {
    cancelAiTextGeneration(id: $id) {
      ${AI_TEXT_GENERATION_FIELDS}
    }
  }
`;

// REA-63: the admin corrects a user's account data on /admin/usuarios/<id>.
export const ADMIN_CHECK_USER_EMAIL = gql`
  query AdminCheckUserEmail($userId: ID!, $email: String!) {
    adminCheckUserEmail(userId: $userId, email: $email) {
      available
      message
      signupsToMove
      signupConflicts
    }
  }
`;

export const ADMIN_UPDATE_USER = gql`
  mutation AdminUpdateUser($userId: ID!, $input: AdminUserInput!, $moveSignups: Boolean) {
    adminUpdateUser(userId: $userId, input: $input, moveSignups: $moveSignups) {
      changedFields
      signupsMoved
      signupsKept
      signupsFailed
      sessionsRevoked
      message
    }
  }
`;

// REA-59 (admin only): every e-mail still scheduled — campaign queue of every event with the
// forecast, date of birth requests waiting, and today's / this month's usage.
export const ADMIN_EMAIL_QUEUE = gql`
  query AdminEmailQueue {
    adminEmailQueue {
      sending_enabled
      redirect_to
      usage {
        sent_today
        sent_this_month
        daily_limit
        monthly_limit
        reserve
        campaigns_left_today
      }
      campaigns {
        id
        event_slug
        event_title
        type
        subject
        status
        total
        sent
        failed
        remaining
        created_by_email
        started_at
        createdAt
        finish_date
      }
      schedule {
        date
        count
        campaigns {
          id
          count
        }
      }
      schedule_truncated
      dob_requests {
        total
        page
        pageSize
        emailsLeftToday
        items {${AGE_REVIEW_USER_FIELDS}}
      }
    }
  }
`;

// REA-96 (admin only): accounts sharing a CPF (never the CPF itself), with a suggestion of which
// stays, and joining two accounts of the same person.
const ADMIN_MERGE_USER_FIELDS = `
  id
  name
  email
  created_at
  last_login_at
  blocked
  role
  isAdmin
  isManager
  signups
  certificates
  links
  linkDetails {
    label
    count
  }
`;

export const ADMIN_DUPLICATE_CPF_GROUPS = gql`
  query AdminDuplicateCpfGroups {
    adminDuplicateCpfGroups {
      total
      groups {
        id
        suggestedKeepId
        suggestionReason
        users {
          ${ADMIN_MERGE_USER_FIELDS}
        }
      }
    }
  }
`;

export const ADMIN_MERGE_PREVIEW = gql`
  query AdminMergePreview($keepUserId: ID!, $dropUserId: ID!) {
    adminMergePreview(keepUserId: $keepUserId, dropUserId: $dropUserId) {
      keep {
        id
        name
        email
        role
        blocked
      }
      drop {
        id
        name
        email
        role
        blocked
      }
      blockers
      canMerge
      links {
        label
        count
      }
      certificatesByEmail
      requestsByEmail
      filledFields
      signupsToMove
      signupConflicts
    }
  }
`;

export const ADMIN_MERGE_USERS = gql`
  mutation AdminMergeUsers($keepUserId: ID!, $dropUserId: ID!) {
    adminMergeUsers(keepUserId: $keepUserId, dropUserId: $dropUserId) {
      keepUserId
      linksMoved {
        label
        count
      }
      certificatesByEmail
      requestsByEmail
      filledFields
      signupsMoved
      signupsKept
      signupsFailed
      recorded
      message
    }
  }
`;

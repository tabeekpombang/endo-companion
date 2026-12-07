# Decision Log

This file records project decisions that affect product scope or architecture.
New decisions should include context, the selected direction, and
consequences. The entries below capture the project brief; open questions are
kept separate so they are not treated as settled design choices.

## D-001: Build a mobile companion for endometriosis support

- **Status:** Accepted
- **Context:** The product is intended for people with diagnosed or suspected
  endometriosis.
- **Decision:** Focus on symptom documentation, understanding personal health
  history, appointment preparation, and supportive educational resources.
- **Consequences:** Welcome users regardless of diagnosis status. The app
  supports, but does not diagnose or replace professional care.

## D-002: Limit the initial release to the defined MVP

- **Status:** Accepted
- **Context:** The long-term vision includes community and further insights,
  but the first release needs a focused scope.
- **Decision:** MVP features are the home dashboard, symptom tracker, health
  history, appointment preparation, and educational resources. Community,
  profiles/moderation, and additional insights are future features.
- **Consequences:** Do not implement future features unless explicitly
  requested.

## D-003: Use the planned mobile and backend stack

- **Status:** Accepted
- **Context:** The project brief specifies the initial technologies.
- **Decision:** Use React Native, Expo, and TypeScript for mobile; Java and
  Spring Boot for the backend; PostgreSQL for persistence; and JUnit for
  backend tests.
- **Consequences:** Keep dependencies and infrastructure minimal. Revisit
  choices only when a concrete requirement warrants it.

## D-004: Start with a modular monolith

- **Status:** Accepted
- **Context:** This is a solo-developer project and the initial backend should
  stay understandable and maintainable.
- **Decision:** Organize the Spring Boot backend as one modular monolith, not
  microservices.
- **Consequences:** Keep domain boundaries clear inside the application and
  avoid introducing distributed-system complexity without a demonstrated need.

## D-005: Treat health data and medical safety as core requirements

- **Status:** Accepted
- **Context:** The app stores sensitive health information and serves people
  navigating a medical condition.
- **Decision:** Minimize data collection, enforce authorization on the
  backend, avoid logging sensitive information, use fictional development
  data, and plan secure authentication and account deletion. Do not include
  an AI medical chatbot or diagnostic prediction in the MVP.
- **Consequences:** Do not claim HIPAA compliance without a proper assessment.
  The product must clearly state that it does not replace professional care.

## D-006: Use Figma as the visual reference

- **Status:** Accepted
- **Context:** Initial screen designs exist in Figma.
- **Decision:** Reuse the supplied designs where possible and avoid unnecessary
  redesigns. The visual direction is calming, welcoming, and accessible.
- **Consequences:** The designs still need to be accessible to the
  implementation workflow before screen-level decisions are made.

## D-007: Use Firebase Authentication for mobile sign-in

- **Status:** Accepted
- **Context:** The mobile app needs user identity before private health records
  can be associated with an account.
- **Decision:** Use Firebase Authentication with email/password for the mobile
  app. The Spring Boot backend must verify Firebase ID tokens and authorize
  record access using the verified UID.
- **Consequences:** Firebase Authentication does not store symptom records and
  does not replace backend authorization. Do not store real health data until
  token verification and owner-scoped access are implemented and tested.

## D-008: Start with a small check-in and omit cycle tracking

- **Status:** Superseded
- **Context:** A first vertical slice is needed to learn and validate the
  mobile-to-backend-to-database flow without prematurely expanding the model.
- **Decision:** The initial check-in contained an editable calendar date,
  required pain level (0–10), required daily impact (`NOT_AT_ALL`, `A_LITTLE`,
  `A_LOT`), a small set of symptoms, and optional notes. Cycle information
  remains deferred.
- **Consequences:** The initial symptom set was later expanded by D-009. Cycle
  tracking remains deferred, and symptom summaries must remain descriptive
  rather than imply a diagnosis.

## D-009: Organize symptom tracking into user-selected categories

- **Status:** Accepted
- **Context:** The initial symptom list did not cover the range of experiences
  the user wants to record, and displaying every option at once made the form
  difficult to scan.
- **Decision:** Offer a curated set of pelvic/menstrual, digestive, urinary,
  sexual/intimacy, musculoskeletal, neurological/general, and emotional
  well-being experiences. Show the groups as collapsible sections, with
  emotional well-being separate and optional. Store selected symptom codes;
  category grouping remains a mobile presentation concern. The app's
  selectable catalog may be narrowed while previously supported backend codes
  remain valid for existing records.
- **Consequences:** Keep labels descriptive and non-diagnostic. Emotional
  well-being selections are personal experiences, not assumed effects of
  endometriosis. Update backend validation and database constraints whenever
  the supported code set changes.

## Open decisions

- Offline use, synchronization, API details beyond the first proposed
  check-in endpoints, and deployment model.
- Whether and how cycle information will be added after the first slice.
- Educational content sources, review responsibility, and update cadence.
- Backups, retention, encryption, and account-deletion behavior.
- Target launch regions and applicable privacy or regulatory requirements.

## Decision record template

### D-NNN: Short decision title

- **Status:** Proposed, Accepted, Superseded, or Rejected
- **Context:** What prompted the decision?
- **Decision:** What direction was selected?
- **Consequences:** What trade-offs, constraints, or follow-up work result?

# The Weather Archive — arc42 Architecture Draft

**Course:** Serverless Computing (SERVL-S5)  
**Deliverable:** Hand-In 2: Arc42 Draft  
**Status:** Proposed architecture — Hand-In 2 draft\
**Source:** Team concept provided in `summary_arc42.txt`

> **Attribution / disclaimer:** The architectural concept in this draft was provided by [barrieBot](https://github.com/barrieBot) in `summary_arc42.txt`. An AI assistant structured that concept into this document and added diagrams and requirement references. These additions explain the concept; they do not represent new technology decisions or a verified implementation status.

> This document describes the proposed architecture, not a verified implementation status. It preserves the team's baseline concept. Alternatives mentioned in the concept (such as JavaScript/Java, SQS/EventBridge, or pre-signed URLs/CDN) remain open rather than being presented as finalized decisions. Sections 4 and 5 form the minimum scope of the draft hand-in.

**Requirements reference:** [Semester project specification and FAQs](semester_project_serverless_computing_and_FAQs_2024.md).

### Contents

- [1. Introduction and Goals](#1-introduction-and-goals)
- [2. Architecture Constraints](#2-architecture-constraints)
- [3. Context and Scope](#3-context-and-scope)
- [4. Solution Strategy](#4-solution-strategy)
- [5. Building Block View](#5-building-block-view)
- [6. Runtime View](#6-runtime-view)
- [7. Deployment View](#7-deployment-view)
- [8. Cross-cutting Concepts](#8-cross-cutting-concepts)
- [9. Architecture Decisions](#9-architecture-decisions)
- [10. Quality Requirements](#10-quality-requirements)
- [11. Risks and Technical Debt](#11-risks-and-technical-debt)
- [12. Glossary](#12-glossary)

## 1. Introduction and Goals

### 1.1 Purpose

Provide **The Weather Archive** web application where users can:

- Search valid topics, such as cities, via autocomplete.
- View a topic page with a compiled video for a selected time period.
- Inspect a plot of temperature, humidity, and air pressure.
- Select only available dates using a date picker.
- Select only available hours for that date using an hour-of-day slider.
- Receive clear, human-readable error messages.

### 1.2 Top Quality Goals

| Quality goal | Architectural intent |
| --- | --- |
| Cache-first read performance | Serve cached topic and time-period data directly from Redis without hitting PostgreSQL on cache hits. |
| Authenticated push ingestion and non-reusing video compilation | Authenticate webcam/client POST uploads via an API key tied to a topic, asynchronously resize/compress images in PictureService, and compile non-overlapping scheduled videos in VideoService. |
| Clear error handling and testability | Return clear HTTP error codes to webcam clients, friendly messages to browser users, and support repeatable end-to-end testing via a containerized client that uploads every five minutes. |

### 1.3 Stakeholders

- **End users:** Browser viewers searching and inspecting historical weather data.
- **Webcam/test clients:** Data producers, including the five-minute Docker test client.
- **Developers and maintainers:** Implement and evolve the application.
- **Operators:** Deploy and operate the system.

## 2. Architecture Constraints

| Area | Baseline choice |
| --- | --- |
| Frontend | Angular web application. |
| Serverless compute | AWS Lambda functions implemented in JavaScript/Node.js and/or Java. |
| Persistence | PostgreSQL database. |
| Cache | Redis. |
| Object storage | S3 for raw images, compressed images, and compiled videos. |
| Ingestion model | Authenticated REST POST uploads from webcam clients and/or a containerized five-minute test client configured via `.env`. |

Public weather/camera sources are typically pull-based rather than push-based. The baseline therefore centers ingestion on a POST endpoint fed by registered clients, including the test client.

## 3. Context and Scope

### 3.1 Actors and External Systems

| Actor/system | Interaction or responsibility |
| --- | --- |
| Browser user | Searches autocomplete topics, navigates to/from the topic view via the logo, picks available dates/hours, watches the compiled video, inspects weather plots, and sees human-readable errors. |
| Webcam / containerized test client | Authenticates with an `X-API-Key` associated with a topic and POSTs an image, topic, timestamp, and weather metadata every five minutes. The test client cycles through a folder of images. |
| Client registration / key management | Issues API keys, stores hashed keys, returns the plaintext key once, and associates each client with a topic. |
| S3 object storage | Stores raw images, resized/compressed images, and scheduled compiled videos. Media is delivered directly to browsers using pre-signed URLs or CDN links rather than proxied through Lambda. |
| PostgreSQL | Stores topics, webcam clients, videos, and snapshots with weather metadata and `used_in_video` tracking. |
| Redis | Caches read responses using cache-aside. |

### 3.2 Exchanged Information

- **Upload:** Image, topic, timestamp, temperature, humidity, and air pressure.
- **Topic discovery:** Available topics for autocomplete.
- **Availability:** Available dates and hours for a topic.
- **Period response:** Video URL and temperature/humidity/pressure series for the requested topic and time period.

### 3.3 System Context

```mermaid
flowchart LR
    user["Browser user"]
    camera["Webcam / Docker test client"]
    archive["The Weather Archive"]
    user -->|"Topic search, date/hour selection"| archive
    archive -->|"Weather series, video URLs, availability"| user
    camera -->|"REST POST: image, topic, timestamp, weather; X-API-Key"| archive
    archive -->|"HTTP success / error status"| camera
```

The system includes the frontend, backend services, key management, and its storage/cache integrations. The browser user and uploading clients are external actors. The Docker client is supplied as a test tool, not as a substitute for the ingestion API.

## 4. Solution Strategy

### 4.1 Push Ingestion and Read API

Ingestion and read API Lambdas handle two main request types:

- **Authenticated webcam POST uploads:** Validate the client and topic, save the image to S3, insert metadata into PostgreSQL, and emit a new-entry notification.
- **Frontend GET queries:** Provide autocomplete topics, date/hour availability, and topic/time-period data using Redis cache-aside.

### 4.2 Direct Object Storage Media Delivery

The read API returns S3 pre-signed URLs or CDN links for pre-compiled videos and snapshots. Video streaming and image delivery are not proxied through Lambda/API Gateway.

### 4.3 Decoupled PictureService

PictureService is triggered asynchronously when a new database entry is created. It retrieves the image from S3, resizes/compresses it, and stores the result in S3.

The baseline describes asynchronous event/queue infrastructure, for example SQS or EventBridge. The triggering event represents a newly created database entry; the specific event source is not fixed here. The project FAQ permits a suitable event source rather than requiring a direct RDS insert trigger.

### 4.4 Scheduled VideoService

VideoService runs on a schedule for a specific time period. It:

1. Reads unused snapshots for a topic from PostgreSQL (`used_in_video = false`).
2. Builds a video from those snapshots.
3. Uploads the video to S3.
4. Marks the included snapshots as used so that they are never reused in future compilations.

### 4.5 Cache-Aside Reads

For topic and time-period requests, the API checks Redis before PostgreSQL:

- **Cache hit:** Return the cached result without querying PostgreSQL.
- **Cache miss:** Query PostgreSQL/S3, populate Redis, and return the result.

Cache TTL and invalidation must align with new data/video creation and media URL expiry.

### 4.6 Relationship to Project Requirements

| Requirement area | Strategy and responsible building blocks | User stories |
| --- | --- | --- |
| Search and historical weather presentation | Angular homepage/topic page backed by topic, availability, and period GET endpoints. | 1–10 |
| Authenticated uploads and client error handling | Topic-scoped API keys and ingestion Lambda. | 11–13 |
| Image and metadata persistence | Ingestion writes media to S3 and metadata to PostgreSQL; the read API retrieves archived information. | 14–17 |
| Cache-first reads | Redis cache-aside; a period cache hit must not access PostgreSQL. | 18–21 |
| Asynchronous image processing | New-entry notification invokes PictureService, which reads and writes S3. | 22–25 |
| Scheduled video generation | VideoService compiles unused snapshots for a topic/time period, stores a video in S3, and records snapshot usage. | 26–30 |

The project specification additionally requires **hourly average weather values**. The weather series displayed in the topic-page plot must satisfy this requirement. The baseline does not assign the averaging calculation to a specific component; this draft does not introduce a new processing service or choose a calculation/storage mechanism.

## 5. Building Block View

### 5.1 Overview

The application consists of an Angular frontend, API/authentication Lambdas, PictureService, VideoService, and a containerized test client. PostgreSQL, Redis, and S3 provide persistence, caching, and media storage.

#### Level 1: Main Building Blocks

```mermaid
flowchart TB
    browser["Browser user"]
    client["Webcam / containerized test client"]

    subgraph system["The Weather Archive — proposed architecture"]
        frontend["Angular frontend"]
        gateway["API Gateway"]
        api["API & Auth Lambdas\nRegistration, ingestion, reads"]
        events["Asynchronous new-entry notification\nEvent/queue mechanism"]
        picture["PictureService Lambda"]
        schedule["Scheduled trigger"]
        video["VideoService Lambda"]
        db[("PostgreSQL")]
        cache[("Redis cache")]
        s3[("S3: raw images, compressed images, videos")]
    end

    browser -->|"Use web application"| frontend
    frontend -->|"Topic / availability / period GET requests"| gateway
    client -->|"Authenticated POST upload"| gateway
    gateway --> api
    api -->|"Metadata and client-key persistence / reads"| db
    api -->|"Cache-aside reads and writes"| cache
    api -->|"Raw image upload / media references"| s3
    api -->|"After new database entry"| events
    events --> picture
    picture -->|"Read raw image; write compressed image"| s3
    schedule --> video
    video -->|"Read unused snapshots; mark used; record video"| db
    video -->|"Read images; write compiled video"| s3
    frontend -->|"Load media directly using returned URLs"| s3
```

**Diagram scope:** Connections show logical dependencies, not separate infrastructure resources for each arrow. Direct browser media delivery follows the baseline's pre-signed URL/CDN approach; the diagram shows the S3 option without selecting against the CDN alternative. PostgreSQL is not queried on a period cache hit. The event source is abstract, and the scheduled trigger does not imply a newly selected scheduling technology.

| Building block | Main responsibility | Main dependencies |
| --- | --- | --- |
| Angular frontend | Topic search and historical weather presentation. | Read API and media URLs. |
| API & Auth Lambdas | Client registration, API-key authentication, ingestion, and read endpoints. | PostgreSQL, Redis, S3, and asynchronous event infrastructure. |
| PictureService Lambda | Asynchronous image resizing/compression. | New-entry notifications and S3. |
| VideoService Lambda | Scheduled compilation of unused snapshots into videos. | Scheduler, PostgreSQL, and S3. |
| Containerized test client | Repeated image/telemetry uploads for testing. | Configured API endpoint, API key, and local image folder. |

### 5.2 Angular Frontend

#### Homepage

- Displays the **The Weather Archive** logo.
- Provides a search bar with autocomplete restricted to valid topics.
- Provides a search button.
- Displays an error when searching for a topic outside the autocomplete list.

#### Topic Page

- Displays a clickable logo linking back to the homepage.
- Displays the topic heading, for example Vienna.
- Provides a video player for the compiled time-period video.
- Shows a chart of temperature, humidity, and air pressure.
- Provides an available-date picker and an available-hour slider.
- Shows human-readable error messages.

### 5.3 API & Auth Lambdas

Implemented in JavaScript/Node.js and/or Java.

#### Level 2: Logical Responsibilities within API & Auth

```mermaid
flowchart LR
    registration["Client registration / key issuance"]
    ingestion["Ingestion"]
    reads["Read API"]
    db[("PostgreSQL")]
    redis[("Redis")]
    storage[("S3")]
    event["New-entry notification"]

    registration -->|"Client, topic, hashed API key"| db
    ingestion -->|"Validate key/topic; insert snapshot metadata"| db
    ingestion -->|"Store raw image"| storage
    ingestion -->|"Notify after database insert"| event
    reads -->|"Check/populate period cache"| redis
    reads -->|"Topic/availability reads; period reads on cache miss"| db
    reads -->|"Media references / URLs"| storage
```

These are responsibilities within the API/authentication building block, not a decision to deploy exactly three Lambda functions. The baseline leaves the physical function split unspecified.

| Interface | Responsibility |
| --- | --- |
| Client registration / API-key issuance | Register a client and issue an API key bound to a topic. A concrete endpoint path is not specified in the baseline. |
| `POST /api/v1/ingest` | Authenticate the API key, check topic authorization, upload the image to S3, write the database entry, emit an event, and return clear HTTP error codes. |
| `GET /api/v1/topics` | Provide topics for autocomplete. |
| `GET /api/v1/topics/{topic}/availability` | Provide available dates and hours for a topic. |
| `GET /api/v1/topics/{topic}/period` | Return topic/time-period data using Redis cache-aside before database access. |

### 5.4 PictureService Lambda

Implemented in JavaScript/Node.js and/or Java.

Processing sequence:

1. Receive a notification about a new database entry.
2. Read the corresponding image from S3.
3. Resize/compress the image.
4. Save the compressed image to S3.

Re-delivered notifications must be handled safely.

### 5.5 VideoService Lambda

Implemented in JavaScript/Node.js and/or Java.

Processing sequence:

1. Receive a scheduled trigger for a time period.
2. Query unused snapshots for the topic and period from PostgreSQL.
3. Create a video from those snapshots.
4. Save the video to S3.
5. Mark the included snapshots as used in PostgreSQL.

### 5.6 Containerized Test Client

A Docker container cycles sequentially through a local folder of images and sends randomized weather telemetry every five minutes.

Configuration is supplied through `.env`:

| Variable | Purpose |
| --- | --- |
| `API_DOMAIN` | API domain. |
| `API_KEY` | Client API key. |
| `CLIENT_NAME` | Client name. |
| `TOPIC` | Associated topic. |
| `LOCATION` | Location configuration. |
| `IMAGES_DIR` | Folder containing input images. |
| `INTERVAL_SECONDS` | Upload interval; baseline value: `300`. |

### 5.7 Data and Storage Building Blocks

| Building block | Stored information |
| --- | --- |
| PostgreSQL | Topics, `webcam_clients`, videos, snapshots, weather metadata, and `used_in_video` tracking. |
| Redis | Cached topic/time-period read responses. |
| S3 | Raw images, compressed images, and compiled videos. |

The snapshot information includes the topic, timestamp, image location, temperature, humidity, pressure, and usage tracking. Client information associates a client and its hashed key with a topic. Video information identifies compiled output. These are conceptual data responsibilities, not a finalized SQL schema.

### 5.8 Interface Boundaries

- **Client → ingestion:** REST POST with image/topic/weather data and the `X-API-Key` header. The ingestion path performs authentication and topic authorization before accepting the upload.
- **Frontend → read API:** Topic search, date/hour availability, and period data. The period response contains weather series and a media URL; the browser loads media separately.
- **Ingestion → PictureService:** An asynchronous notification follows creation of a snapshot database entry. Compression is outside the synchronous ingestion work.
- **Scheduler → VideoService:** A time-based invocation initiates compilation for the target period.
- **Services → storage:** S3 holds media; PostgreSQL holds metadata and usage state; Redis holds cached read responses.

Payload schemas, event fields, and individual Lambda boundaries are not specified by the supplied baseline. The endpoint paths and responsibilities above are preserved without inventing those contracts.

## 6. Runtime View

### 6.1 Client Registration and Five-Minute Ingestion

1. A client is registered with a topic and receives an API key.
2. The key is hashed and stored in PostgreSQL; the raw key is returned once for the client's `.env` configuration.
3. Every five minutes, the Docker test client selects the next image from its folder and generates telemetry.
4. The client POSTs to `/api/v1/ingest` with `X-API-Key`.
5. The ingestion Lambda validates the key and topic authorization.
6. It uploads the image to S3 and inserts metadata/image location into PostgreSQL.
7. It emits a new-entry event and returns HTTP `201`, or an appropriate error code on failure.

### 6.2 Asynchronous Picture Compression

1. A new-entry notification triggers PictureService.
2. PictureService retrieves the image from S3.
3. It resizes/compresses the image.
4. It writes the compressed image back to S3.

### 6.3 Scheduled Video Compilation

1. A scheduler invokes VideoService for a target time period.
2. VideoService reads unused snapshots (`used_in_video = false`) for the topic/period from PostgreSQL.
3. It compiles a video and stores it in S3.
4. It marks the included snapshots as used in PostgreSQL.

### 6.4 User Search and Topic View

1. The user searches autocomplete topics.
2. Submitting an invalid topic shows an error; submitting a valid topic navigates to the topic page.
3. The UI fetches available dates and hours so only valid selections are possible.
4. For the requested topic and time period, the API checks Redis first.
5. On a cache hit, it returns cached results without accessing PostgreSQL.
6. On a cache miss, it queries PostgreSQL/S3, caches the result in Redis, and returns the video URL and temperature/humidity/pressure series.

## 7. Deployment View

| Deployment element | Baseline |
| --- | --- |
| Frontend | Static Angular build served over HTTPS. |
| Backend Lambdas | Serverless functions deployed through infrastructure as code, for example SAM, CDK, or Terraform, connected to API Gateway. |
| PictureService trigger | Asynchronous event/queue infrastructure, for example SQS or EventBridge. |
| VideoService trigger | Scheduled trigger, for example EventBridge Scheduler. |
| Data and media tier | Managed PostgreSQL, managed Redis, and S3 bucket(s) for raw images, compressed images, and compiled videos. |
| Test client | Docker / Docker Compose service mounting a local image folder and injecting `.env` variables. |

## 8. Cross-cutting Concepts

### 8.1 API-Key Security and Topic Scoping

- API keys are hashed at rest and are never stored in plaintext in the database.
- Keys are bound to a topic.
- Invalid keys, inactive clients, unauthorized topics, and invalid requests produce clear HTTP status/error codes, including `401`, `403`, `400`, `413`, and `500` as appropriate.

### 8.2 Cache-Aside and Database Bypass

- Read endpoints for topic/time-period data consult Redis before PostgreSQL.
- Cache hits skip database reads.
- TTL/invalidation aligns with new data/video creation.

### 8.3 Non-Reuse and Idempotency

- VideoService tracks used snapshots so that no image is reused in a subsequent video.
- PictureService safely handles re-delivered notifications.

### 8.4 Human-Readable UI Errors

The frontend translates backend and network errors into clear messages for users.

## 9. Architecture Decisions

The following decisions summarize the team's proposed baseline.

### ADR-001: Pre-Compiled Scheduled S3 Videos over Live Stream Proxying

**Decision:** VideoService generates time-period videos from unused snapshots, stores them in S3, and serves them directly to the client through media URLs.

**Rationale:** Aligns with user stories 6 and 26–30 rather than proxying a live stream through the API.

### ADR-002: Push POST Ingestion and Containerized Five-Minute Test Client

**Decision:** Registered clients use an API-key-authenticated POST endpoint. A `.env`-configured Docker client provides repeatable five-minute uploads.

**Rationale:** Satisfies user stories 11–13 despite public external sources typically being pull-based.

### ADR-003: Redis Cache-Aside Skipping the Database on a Hit

**Decision:** Return cached topic/time-period data directly when it is present in Redis.

**Rationale:** Reduces PostgreSQL load and read latency.

### ADR-004: Event-Driven PictureService and Non-Reusing Scheduled VideoService

**Decision:** Process images asynchronously and compile videos on a schedule, tracking which snapshots have already been used.

**Rationale:** Decouples image resizing/compression from ingestion and enforces one-time snapshot usage across compiled videos.

### ADR-005: Hashed API Keys Associated with Topics

**Decision:** Store hashed API keys and associate clients/keys with topics.

**Rationale:** Enables per-client authentication and topic authorization while keeping raw keys out of the database.

## 10. Quality Requirements

| Requirement | Expected behavior |
| --- | --- |
| Zero database queries on a cache hit | Requesting a cached `(topic, time_period)` returns from Redis without executing a PostgreSQL query. |
| Strict non-reuse of snapshots | Snapshots already included in a compiled video are excluded from future VideoService compilations. |
| Valid availability and autocomplete constraints | Users can only submit topics from autocomplete and select available dates and hours. |
| Reliable error reporting | Webcam clients receive clear HTTP error codes for invalid authentication/payloads; browser users see human-readable messages. |

## 11. Risks and Technical Debt

### 11.1 Video Compilation Limits in Lambda

Encoding images into videos inside Lambda can hit memory/timeout limits depending on clip length, resolution, and runtime, especially with Java cold starts. Proper sizing, frame limits, or a container/FFmpeg setup may be required.

### 11.2 Cache Freshness versus Pre-Signed URL Expiry

Cached period payloads must balance freshness after new uploads/videos against S3 pre-signed URL lifetimes.

### 11.3 Test Client versus Production Key Management

Starting with `.env`-based test-client configuration and basic key issuance is fast for development. Production multi-client scaling will require key rotation, revocation, and secret management.

## 12. Glossary

| Term | Definition |
| --- | --- |
| Topic | A searchable weather subject or location, such as Vienna. |
| Snapshot | An ingested image with weather telemetry (temperature, humidity, pressure) and a timestamp. |
| PictureService | Asynchronous service triggered by a new-entry notification; fetches an image from S3, resizes/compresses it, and saves it to S3. |
| VideoService | Scheduled service that compiles unused snapshots for a topic and time period into a video in S3 without reusing past images. |
| Cache-aside | Read pattern where the API checks Redis first, skips the database on a hit, and populates Redis from PostgreSQL/S3 on a miss. |

-- ============================================================================
-- ARALYN LMS - Migration 005: Web Services & Service Integration Module
-- Adds Module 3, 4 structured lessons, a mixed quiz, and a lab assignment
-- to SIA 101 (Systems Integration and Architecture 1).
-- ============================================================================

-- 1. Module 3 under SIA 101
INSERT INTO public.modules (id, course_id, title, description, sort_order, is_published)
VALUES (
  '22222222-2222-2222-2222-222222222103',
  '11111111-1111-1111-1111-111111111101',
  'Module 3: Web Services, Enterprise Protocols & OpenAPI',
  'Architectural styles (REST), strict enterprise messaging protocols (SOAP/WSDL), and contract-first API engineering with OpenAPI 3.2.',
  3,
  TRUE
)
ON CONFLICT (id) DO NOTHING;

-- 2. Lessons for Module 3
INSERT INTO public.lessons (id, module_id, title, summary, content, estimated_minutes, sort_order, is_published)
VALUES
  (
    '33333333-3333-3333-3333-333333333104',
    '22222222-2222-2222-2222-222222222103',
    'Lesson 3.1: Conceptual Foundations — REST vs. SOAP',
    'Understanding distributed service integration and comparing resource-oriented REST with action-oriented SOAP.',
    E'# Conceptual Foundations of Distributed Service Integration\n\nIn modern software engineering, distributed systems rely on standardized communication interfaces to exchange data seamlessly across heterogeneous platforms, programming languages, and network boundaries.\n\nWeb services represent a specialized subset of Application Programming Interfaces (APIs) designed to facilitate web-based interoperability using standard internet protocols (HTTP, HTTPS, or SMTP). While all web services are APIs, not all APIs are web services.\n\n## Architectural Styles (REST) vs. Strict Messaging Protocols (SOAP)\n- **REST (Representational State Transfer):** Provides high-level design constraints and structural guidelines rather than a rigid specification. Emphasizes resource-centric URIs, stateless communication, standard HTTP methods, and lightweight JSON payloads.\n- **SOAP (Simple Object Access Protocol):** A formal, standardized messaging protocol defined by strict XML envelope structures, explicit WSDL interfaces, and WS-* extensions for enterprise governance, transactional integrity, and message-level security.\n\n## Core Structural Comparison\n- **Fundamental Paradigm:** REST is resource-oriented; SOAP is action-oriented.\n- **Data Formats:** REST supports JSON, XML, Plain Text, and HTML; SOAP uses XML exclusively.\n- **Contract Definition:** REST uses optional OpenAPI / AsyncAPI specs; SOAP mandates WSDL XML Schemas.\n- **Transport Protocols:** REST runs over HTTP/HTTPS; SOAP is transport-agnostic (HTTP, SMTP, TCP, MSMQ).\n- **State Management:** REST is strictly stateless; SOAP supports both stateless and stateful patterns.\n- **Security & Caching:** REST uses HTTPS/TLS + OAuth 2.0/JWT and native HTTP caching; SOAP uses message-level WS-Security and requires custom caching logic.',
    20,
    1,
    TRUE
  ),
  (
    '33333333-3333-3333-3333-333333333105',
    '22222222-2222-2222-2222-222222222103',
    'Lesson 3.2: RESTful Architecture & Guiding Constraints',
    'Roy Fielding''s six REST constraints, HTTP method idempotency, resource-centric URIs, and HATEOAS.',
    E'# RESTful Architecture & Guiding Constraints\n\nOriginally formulated by **Roy Fielding** in his 2000 doctoral dissertation at UC Irvine, REST treats HTTP as an application-level protocol.\n\n## The Six Guiding Architectural Constraints\n1. **Uniform Interface:** Enforces generalized interactions via unique URIs, manipulation through representations, self-descriptive messages, and HATEOAS.\n2. **Client-Server Separation:** Decouples UI clients from data storage and business logic so each can evolve independently.\n3. **Statelessness:** Every request must carry all context and credentials; the server stores no client session state between requests.\n4. **Cacheability:** Responses explicitly declare whether they can be cached (`Cache-Control`, `ETag`, `Last-Modified`).\n5. **Layered System:** Supports intermediary layers (API gateways, reverse proxies, load balancers) transparently.\n6. **Code on Demand (Optional):** Allows servers to extend client functionality dynamically via executable scripts.\n\n## HTTP Methods, Safety & Idempotency\n- **Safety:** Executing the method produces no side effects on the server (`GET`, `HEAD`, `OPTIONS`).\n- **Idempotency:** Executing the method multiple times sequentially produces the same server state as executing it once (`GET`, `PUT`, `DELETE` are idempotent; `POST` is **non-idempotent**).\n\n## Resource-Centric URI Design & HATEOAS\n- Use plural lowercase nouns (e.g., `/v1/users/12345`) and avoid RPC action verbs like `GET /adduser`.\n- **HATEOAS (Hypermedia as the Engine of Application State)** embeds `_links` in JSON responses to advertise valid next actions.',
    25,
    2,
    TRUE
  ),
  (
    '33333333-3333-3333-3333-333333333106',
    '22222222-2222-2222-2222-222222222103',
    'Lesson 3.3: SOAP Protocol, WSDL & Enterprise WS-* Standards',
    'SOAP XML envelope layers, WSDL service contracts, WS-Security, and ACID transaction support.',
    E'# The SOAP Protocol, XML Messaging, and WSDL Service Contracts\n\nSOAP is a W3C-standardized messaging protocol designed for formal, contract-driven XML message exchange.\n\n## SOAP XML Envelope Architecture\n1. **Envelope:** The root XML element wrapping the entire payload and defining XML namespaces.\n2. **Header (Optional):** Carries metadata, security tokens, routing info, and transaction contexts.\n3. **Body:** Contains the actual request parameters or response payload.\n4. **Fault (Optional):** Placed inside the Body to return standardized error codes and fault strings.\n\n## Service Contracts via WSDL\nA Web Services Description Language (WSDL) document defines:\n- **Types:** Data types using XML Schema Definition (XSD).\n- **Messages:** Input and output parameter structures.\n- **PortType:** Groups related service operations (like an OOP interface).\n- **Binding:** Concrete transport protocol (e.g., HTTP POST or SMTP) and formatting rules.\n\n## Enterprise WS-* Standards & Domain Selection\n- **WS-Security:** Message-level encryption, digital signatures, and token authentication across untrusted proxies.\n- **WS-ReliableMessaging:** Guarantees delivery via acknowledgments and retries.\n- **WS-Addressing:** Transport-independent routing metadata.\n- **ACID Compliance:** Multi-step enterprise transactions roll back cleanly via `WS-AtomicTransaction`.\n\n**When to Choose:** Choose **REST** for public web APIs, mobile backends, and cloud microservices; choose **SOAP** for legacy banking/healthcare/ERP integrations requiring strict WSDL contracts and ACID guarantees.',
    25,
    3,
    TRUE
  ),
  (
    '33333333-3333-3333-3333-333333333107',
    '22222222-2222-2222-2222-222222222103',
    'Lesson 3.4: OpenAPI Specification (OAS 3.2) & Enterprise Roadmap',
    'Design-First vs. Code-First API workflows, OpenAPI 3.2 structure, and adopting REST facades.',
    E'# Modern API Documentation & OpenAPI Specification (OAS 3.2)\n\nThe **OpenAPI Specification (OAS)** is an industry-standard, language-agnostic format (YAML or JSON) for describing HTTP RESTful interfaces.\n\n## Design-First vs. Code-First\n- **Code-First:** Implement API code first, then generate docs from annotations. Fast to start, but risks documentation drift and breaking changes.\n- **Design-First:** Draft the OpenAPI YAML/JSON contract before coding. Establishes a single source of truth, enables parallel frontend/backend work, and supports automated CI/CD contract testing.\n\n## Core Sections of an OpenAPI 3.2 Document\n1. `openapi` & `info`: Specification version (`3.2.0`), API title, version, and description.\n2. `servers`: Target production/staging base URLs.\n3. `paths`: Endpoints, HTTP operations, parameters, and status responses (`200`, `404`).\n4. `components`: Reusable `schemas` and `securitySchemes` (e.g., OAuth 2.0).\n\n## Enterprise Integration Roadmap\n- **Adopt REST Facades for Legacy SOAP Services:** Wrap SOAP backends with lightweight REST API Gateways.\n- **Mandate Design-First OpenAPI Protocols:** Publish approved OpenAPI specs before implementation.\n- **Implement Robust API Governance:** Standardize error payloads, URI versioning (`/v1/`), and rate limiting.',
    20,
    4,
    TRUE
  )
ON CONFLICT (id) DO NOTHING;

-- 3. Mixed Quiz for Module 3
INSERT INTO public.quizzes (id, course_id, module_id, title, description, instructions, activity_type, passing_score, max_attempts, is_published)
VALUES (
  '55555555-5555-5555-5555-555555555104',
  '11111111-1111-1111-1111-111111111101',
  '22222222-2222-2222-2222-222222222103',
  'Activity 4: Web Services, REST, SOAP & OpenAPI (Mixed)',
  'Assess your understanding of REST constraints, HTTP idempotency, SOAP/WSDL, and Design-First OpenAPI.',
  'Answer all 5 questions (Multiple Choice, True/False, and Identification). You have 2 attempts.',
  'mixed',
  60,
  2,
  TRUE
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.quiz_questions (id, quiz_id, question_type, question_text, options, correct_answer, points, explanation, sort_order)
VALUES
  (
    '66666666-6666-6666-6666-666666666401',
    '55555555-5555-5555-5555-555555555104',
    'multiple_choice',
    'Which HTTP method is non-idempotent because executing it multiple times creates distinct resources?',
    '["GET", "PUT", "POST", "DELETE"]'::jsonb,
    'POST',
    1,
    'POST is non-idempotent; GET, PUT, and DELETE are idempotent.',
    1
  ),
  (
    '66666666-6666-6666-6666-666666666402',
    '55555555-5555-5555-5555-555555555104',
    'multiple_choice',
    'In a SOAP XML message, which optional element returns standardized error codes and fault strings when processing fails?',
    '["Envelope", "Header", "Fault", "PortType"]'::jsonb,
    'Fault',
    1,
    'The optional Fault element inside the SOAP Body carries standardized error details.',
    2
  ),
  (
    '66666666-6666-6666-6666-666666666403',
    '55555555-5555-5555-5555-555555555104',
    'true_false',
    'All APIs are web services, and RESTful APIs exclusively require XML envelopes.',
    '["True", "False"]'::jsonb,
    'False',
    1,
    'All web services are APIs, not all APIs are web services; REST commonly uses JSON rather than XML envelopes.',
    3
  ),
  (
    '66666666-6666-6666-6666-666666666404',
    '55555555-5555-5555-5555-555555555104',
    'true_false',
    'In a Design-First API workflow, teams draft the OpenAPI specification before writing implementation code.',
    '["True", "False"]'::jsonb,
    'True',
    1,
    'Design-First establishes the OpenAPI spec as a single source of truth before coding begins.',
    4
  ),
  (
    '66666666-6666-6666-6666-666666666405',
    '55555555-5555-5555-5555-555555555104',
    'identification',
    'Who formulated the REST architectural style in his 2000 doctoral dissertation?',
    '[]'::jsonb,
    'Roy Fielding',
    1,
    'Roy Fielding introduced REST in his 2000 UC Irvine doctoral dissertation.',
    5
  )
ON CONFLICT (id) DO NOTHING;

-- 4. Lab Assignment for Module 3
INSERT INTO public.assignments (id, course_id, module_id, title, instructions, due_date, allowed_extensions, max_file_size_mb, max_score, is_published)
VALUES (
  '77777777-7777-7777-7777-777777777103',
  '11111111-1111-1111-1111-111111111101',
  '22222222-2222-2222-2222-222222222103',
  'Lab 3: REST vs. SOAP Comparison & OpenAPI Contract',
  'Submit a PDF or document comparing a RESTful API design and a SOAP/WSDL service for an academic system, including a sample OpenAPI 3.2 YAML contract.',
  NOW() + INTERVAL '18 days',
  ARRAY['pdf', 'doc', 'docx', 'txt'],
  10,
  100,
  TRUE
)
ON CONFLICT (id) DO NOTHING;

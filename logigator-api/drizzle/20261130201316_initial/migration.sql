CREATE TYPE "document_visibility" AS ENUM('private', 'unlisted', 'public');--> statement-breakpoint
CREATE TYPE "hidden_by" AS ENUM('moderator', 'machine');--> statement-breakpoint
CREATE TYPE "document_text_origin" AS ENUM('human', 'machine');--> statement-breakpoint
CREATE TYPE "document_kind" AS ENUM('project', 'component');--> statement-breakpoint
CREATE TYPE "report_reason" AS ENUM('illegal', 'copyright', 'personal_data', 'harassment', 'spam', 'other');--> statement-breakpoint
CREATE TYPE "report_source" AS ENUM('reader', 'machine');--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"username" varchar(32) NOT NULL,
	"email" varchar(254) NOT NULL UNIQUE,
	"email_verified" boolean DEFAULT false NOT NULL,
	"password_hash" varchar(72),
	"google_user_id" varchar(64) UNIQUE,
	"avatar_id" uuid,
	"bio" varchar(1024) DEFAULT '' NOT NULL,
	"website_url" varchar(2048),
	"social_links" jsonb DEFAULT '[]' NOT NULL,
	"profile_version" integer DEFAULT 1 NOT NULL,
	"member_since" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "components" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" varchar(20) NOT NULL,
	"description" varchar(2048) DEFAULT '' NOT NULL,
	"document" jsonb NOT NULL,
	"document_bytes" integer GENERATED ALWAYS AS (octet_length("document"::text)) STORED NOT NULL,
	"format_version" integer NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"component_count" integer DEFAULT 0 NOT NULL,
	"wire_count" integer DEFAULT 0 NOT NULL,
	"link" uuid DEFAULT gen_random_uuid() NOT NULL UNIQUE,
	"visibility" "document_visibility" DEFAULT 'unlisted'::"document_visibility" NOT NULL,
	"hidden_at" timestamp with time zone,
	"hidden_reason" varchar(500),
	"hidden_by" "hidden_by",
	"hidden_category" "report_reason",
	"moderated_digest" char(32),
	"checked_digest" char(32),
	"preview_id" uuid,
	"preview_bytes" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_edited_at" timestamp with time zone DEFAULT now() NOT NULL,
	"text_digest" char(32) GENERATED ALWAYS AS (md5("name" || chr(31) || "description")) STORED NOT NULL,
	"text_language_hint" varchar(8),
	"name_language" varchar(8),
	"description_language" varchar(8),
	"analyzed_digest" char(32),
	"analysis_claimed_at" timestamp with time zone,
	"analysis_attempts" integer DEFAULT 0 NOT NULL,
	"analysis_attempt_digest" char(32),
	"user_id" uuid NOT NULL,
	"forked_from_id" uuid,
	"symbol" varchar(5) NOT NULL,
	"num_inputs" integer DEFAULT 0 NOT NULL,
	"num_outputs" integer DEFAULT 0 NOT NULL,
	"labels" text[] DEFAULT '{}'::text[] NOT NULL
);
--> statement-breakpoint
CREATE TABLE "projects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" varchar(20) NOT NULL,
	"description" varchar(2048) DEFAULT '' NOT NULL,
	"document" jsonb NOT NULL,
	"document_bytes" integer GENERATED ALWAYS AS (octet_length("document"::text)) STORED NOT NULL,
	"format_version" integer NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"component_count" integer DEFAULT 0 NOT NULL,
	"wire_count" integer DEFAULT 0 NOT NULL,
	"link" uuid DEFAULT gen_random_uuid() NOT NULL UNIQUE,
	"visibility" "document_visibility" DEFAULT 'unlisted'::"document_visibility" NOT NULL,
	"hidden_at" timestamp with time zone,
	"hidden_reason" varchar(500),
	"hidden_by" "hidden_by",
	"hidden_category" "report_reason",
	"moderated_digest" char(32),
	"checked_digest" char(32),
	"preview_id" uuid,
	"preview_bytes" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_edited_at" timestamp with time zone DEFAULT now() NOT NULL,
	"text_digest" char(32) GENERATED ALWAYS AS (md5("name" || chr(31) || "description")) STORED NOT NULL,
	"text_language_hint" varchar(8),
	"name_language" varchar(8),
	"description_language" varchar(8),
	"analyzed_digest" char(32),
	"analysis_claimed_at" timestamp with time zone,
	"analysis_attempts" integer DEFAULT 0 NOT NULL,
	"analysis_attempt_digest" char(32),
	"user_id" uuid NOT NULL,
	"forked_from_id" uuid
);
--> statement-breakpoint
CREATE TABLE "component_dependencies" (
	"dependent_id" uuid,
	"dependency_id" uuid,
	"model_id" integer NOT NULL,
	CONSTRAINT "component_dependencies_pkey" PRIMARY KEY("dependent_id","dependency_id")
);
--> statement-breakpoint
CREATE TABLE "project_dependencies" (
	"dependent_id" uuid,
	"dependency_id" uuid,
	"model_id" integer NOT NULL,
	CONSTRAINT "project_dependencies_pkey" PRIMARY KEY("dependent_id","dependency_id")
);
--> statement-breakpoint
CREATE TABLE "component_stars" (
	"user_id" uuid,
	"component_id" uuid,
	"starred_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "component_stars_pkey" PRIMARY KEY("user_id","component_id")
);
--> statement-breakpoint
CREATE TABLE "project_stars" (
	"user_id" uuid,
	"project_id" uuid,
	"starred_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "project_stars_pkey" PRIMARY KEY("user_id","project_id")
);
--> statement-breakpoint
CREATE TABLE "component_texts" (
	"document_id" uuid,
	"language" varchar(8),
	"origin" "document_text_origin",
	"name" varchar(20),
	"description" varchar(4096),
	"source_digest" char(32) NOT NULL,
	"model" varchar(128),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "component_texts_pkey" PRIMARY KEY("document_id","language","origin")
);
--> statement-breakpoint
CREATE TABLE "project_texts" (
	"document_id" uuid,
	"language" varchar(8),
	"origin" "document_text_origin",
	"name" varchar(20),
	"description" varchar(4096),
	"source_digest" char(32) NOT NULL,
	"model" varchar(128),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "project_texts_pkey" PRIMARY KEY("document_id","language","origin")
);
--> statement-breakpoint
CREATE TABLE "document_reports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"document_kind" "document_kind" NOT NULL,
	"document_id" uuid NOT NULL,
	"reason" "report_reason" NOT NULL,
	"explanation" varchar(2000) NOT NULL,
	"contact_email" varchar(254),
	"reporter_id" uuid,
	"source" "report_source" DEFAULT 'reader'::"report_source" NOT NULL,
	"text_digest" char(32),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"resolved_at" timestamp with time zone,
	"resolution" varchar(500)
);
--> statement-breakpoint
CREATE INDEX "users_username_idx" ON "users" ("username");--> statement-breakpoint
CREATE INDEX "components_user_idx" ON "components" ("user_id");--> statement-breakpoint
CREATE INDEX "components_format_version_idx" ON "components" ("format_version");--> statement-breakpoint
CREATE INDEX "components_visibility_idx" ON "components" ("visibility","last_edited_at");--> statement-breakpoint
CREATE INDEX "components_forked_from_idx" ON "components" ("forked_from_id");--> statement-breakpoint
CREATE INDEX "components_analysis_pending_idx" ON "components" ("last_edited_at") WHERE "analyzed_digest" IS DISTINCT FROM "text_digest" AND "visibility" <> 'private' AND "hidden_at" IS NULL AND NOT ("analysis_attempt_digest" = "text_digest" AND "analysis_attempts" >= 3);--> statement-breakpoint
CREATE INDEX "projects_user_idx" ON "projects" ("user_id");--> statement-breakpoint
CREATE INDEX "projects_format_version_idx" ON "projects" ("format_version");--> statement-breakpoint
CREATE INDEX "projects_visibility_idx" ON "projects" ("visibility","last_edited_at");--> statement-breakpoint
CREATE INDEX "projects_forked_from_idx" ON "projects" ("forked_from_id");--> statement-breakpoint
CREATE INDEX "projects_analysis_pending_idx" ON "projects" ("last_edited_at") WHERE "analyzed_digest" IS DISTINCT FROM "text_digest" AND "visibility" <> 'private' AND "hidden_at" IS NULL AND NOT ("analysis_attempt_digest" = "text_digest" AND "analysis_attempts" >= 3);--> statement-breakpoint
CREATE INDEX "component_dependencies_dependency_idx" ON "component_dependencies" ("dependency_id");--> statement-breakpoint
CREATE INDEX "project_dependencies_dependency_idx" ON "project_dependencies" ("dependency_id");--> statement-breakpoint
CREATE INDEX "component_stars_component_idx" ON "component_stars" ("component_id","starred_at");--> statement-breakpoint
CREATE INDEX "project_stars_project_idx" ON "project_stars" ("project_id","starred_at");--> statement-breakpoint
CREATE INDEX "document_reports_document_idx" ON "document_reports" ("document_kind","document_id");--> statement-breakpoint
ALTER TABLE "components" ADD CONSTRAINT "components_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "components" ADD CONSTRAINT "components_forked_from_id_components_id_fkey" FOREIGN KEY ("forked_from_id") REFERENCES "components"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_forked_from_id_projects_id_fkey" FOREIGN KEY ("forked_from_id") REFERENCES "projects"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "component_dependencies" ADD CONSTRAINT "component_dependencies_dependent_id_components_id_fkey" FOREIGN KEY ("dependent_id") REFERENCES "components"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "component_dependencies" ADD CONSTRAINT "component_dependencies_dependency_id_components_id_fkey" FOREIGN KEY ("dependency_id") REFERENCES "components"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "project_dependencies" ADD CONSTRAINT "project_dependencies_dependent_id_projects_id_fkey" FOREIGN KEY ("dependent_id") REFERENCES "projects"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "project_dependencies" ADD CONSTRAINT "project_dependencies_dependency_id_components_id_fkey" FOREIGN KEY ("dependency_id") REFERENCES "components"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "component_stars" ADD CONSTRAINT "component_stars_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "component_stars" ADD CONSTRAINT "component_stars_component_id_components_id_fkey" FOREIGN KEY ("component_id") REFERENCES "components"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "project_stars" ADD CONSTRAINT "project_stars_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "project_stars" ADD CONSTRAINT "project_stars_project_id_projects_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "component_texts" ADD CONSTRAINT "component_texts_document_id_components_id_fkey" FOREIGN KEY ("document_id") REFERENCES "components"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "project_texts" ADD CONSTRAINT "project_texts_document_id_projects_id_fkey" FOREIGN KEY ("document_id") REFERENCES "projects"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "document_reports" ADD CONSTRAINT "document_reports_reporter_id_users_id_fkey" FOREIGN KEY ("reporter_id") REFERENCES "users"("id") ON DELETE SET NULL;
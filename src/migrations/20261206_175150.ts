import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_uzivatele_role" AS ENUM('tym', 'ucitel');
  CREATE TABLE "skoly" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"kod" varchar NOT NULL,
  	"nazev" varchar NOT NULL,
  	"mesto" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "tridy" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"skola_id" integer NOT NULL,
  	"oznaceni" varchar NOT NULL,
  	"rocnik" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "hraci" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hrac_id" varchar NOT NULL,
  	"prezdivka" varchar NOT NULL,
  	"token" varchar NOT NULL,
  	"skola_id" integer,
  	"trida_id" integer,
  	"verejnost" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "vysledky" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hrac_id" integer NOT NULL,
  	"datum_registrace" timestamp(3) with time zone NOT NULL,
  	"datum_dohrani" timestamp(3) with time zone,
  	"dokonceno" boolean DEFAULT false,
  	"cas_hrani_min" numeric,
  	"celkem_skore" numeric,
  	"celkem_percentil" numeric,
  	"kompetence_logicke_skore" numeric,
  	"kompetence_logicke_percentil" numeric,
  	"kompetence_reseni_skore" numeric,
  	"kompetence_reseni_percentil" numeric,
  	"kompetence_zodpovednost_skore" numeric,
  	"kompetence_zodpovednost_percentil" numeric,
  	"kompetence_uceni_skore" numeric,
  	"kompetence_uceni_percentil" numeric,
  	"kompetence_analyticke_skore" numeric,
  	"kompetence_analyticke_percentil" numeric,
  	"ukoly_vitriny" numeric,
  	"ukoly_nahrobky" numeric,
  	"ukoly_bludiste" numeric,
  	"ukoly_sochy" numeric,
  	"ukoly_okna" numeric,
  	"ukoly_svicky" numeric,
  	"ukoly_krypta" numeric,
  	"ukoly_pismena" numeric,
  	"ukoly_rytir" numeric,
  	"ukoly_parkour" numeric,
  	"ukoly_klenoty" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "kompetence" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"klic" varchar NOT NULL,
  	"nazev" varchar NOT NULL,
  	"popis" varchar NOT NULL,
  	"tipy_k_rozvoji" varchar NOT NULL,
  	"prah_dobra" numeric DEFAULT 50,
  	"prah_silna" numeric DEFAULT 70,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "uzivatele_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "uzivatele" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"role" "enum_uzivatele_role" DEFAULT 'ucitel' NOT NULL,
  	"skola_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "uzivatele_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"tridy_id" integer
  );
  
  ALTER TABLE "users_sessions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "users" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "media" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "media" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_users_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_media_fk";
  
  ALTER TABLE "payload_preferences_rels" DROP CONSTRAINT "payload_preferences_rels_users_fk";
  
  DROP INDEX "payload_locked_documents_rels_users_id_idx";
  DROP INDEX "payload_locked_documents_rels_media_id_idx";
  DROP INDEX "payload_preferences_rels_users_id_idx";
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "skoly_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "tridy_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "hraci_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "vysledky_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "kompetence_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "uzivatele_id" integer;
  ALTER TABLE "payload_preferences_rels" ADD COLUMN "uzivatele_id" integer;
  ALTER TABLE "tridy" ADD CONSTRAINT "tridy_skola_id_skoly_id_fk" FOREIGN KEY ("skola_id") REFERENCES "public"."skoly"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "hraci" ADD CONSTRAINT "hraci_skola_id_skoly_id_fk" FOREIGN KEY ("skola_id") REFERENCES "public"."skoly"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "hraci" ADD CONSTRAINT "hraci_trida_id_tridy_id_fk" FOREIGN KEY ("trida_id") REFERENCES "public"."tridy"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "vysledky" ADD CONSTRAINT "vysledky_hrac_id_hraci_id_fk" FOREIGN KEY ("hrac_id") REFERENCES "public"."hraci"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "uzivatele_sessions" ADD CONSTRAINT "uzivatele_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."uzivatele"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "uzivatele" ADD CONSTRAINT "uzivatele_skola_id_skoly_id_fk" FOREIGN KEY ("skola_id") REFERENCES "public"."skoly"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "uzivatele_rels" ADD CONSTRAINT "uzivatele_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."uzivatele"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "uzivatele_rels" ADD CONSTRAINT "uzivatele_rels_tridy_fk" FOREIGN KEY ("tridy_id") REFERENCES "public"."tridy"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "skoly_kod_idx" ON "skoly" USING btree ("kod");
  CREATE INDEX "skoly_updated_at_idx" ON "skoly" USING btree ("updated_at");
  CREATE INDEX "skoly_created_at_idx" ON "skoly" USING btree ("created_at");
  CREATE INDEX "tridy_skola_idx" ON "tridy" USING btree ("skola_id");
  CREATE INDEX "tridy_updated_at_idx" ON "tridy" USING btree ("updated_at");
  CREATE INDEX "tridy_created_at_idx" ON "tridy" USING btree ("created_at");
  CREATE UNIQUE INDEX "hraci_hrac_id_idx" ON "hraci" USING btree ("hrac_id");
  CREATE UNIQUE INDEX "hraci_token_idx" ON "hraci" USING btree ("token");
  CREATE INDEX "hraci_skola_idx" ON "hraci" USING btree ("skola_id");
  CREATE INDEX "hraci_trida_idx" ON "hraci" USING btree ("trida_id");
  CREATE INDEX "hraci_updated_at_idx" ON "hraci" USING btree ("updated_at");
  CREATE INDEX "hraci_created_at_idx" ON "hraci" USING btree ("created_at");
  CREATE UNIQUE INDEX "vysledky_hrac_idx" ON "vysledky" USING btree ("hrac_id");
  CREATE INDEX "vysledky_updated_at_idx" ON "vysledky" USING btree ("updated_at");
  CREATE INDEX "vysledky_created_at_idx" ON "vysledky" USING btree ("created_at");
  CREATE UNIQUE INDEX "kompetence_klic_idx" ON "kompetence" USING btree ("klic");
  CREATE INDEX "kompetence_updated_at_idx" ON "kompetence" USING btree ("updated_at");
  CREATE INDEX "kompetence_created_at_idx" ON "kompetence" USING btree ("created_at");
  CREATE INDEX "uzivatele_sessions_order_idx" ON "uzivatele_sessions" USING btree ("_order");
  CREATE INDEX "uzivatele_sessions_parent_id_idx" ON "uzivatele_sessions" USING btree ("_parent_id");
  CREATE INDEX "uzivatele_skola_idx" ON "uzivatele" USING btree ("skola_id");
  CREATE INDEX "uzivatele_updated_at_idx" ON "uzivatele" USING btree ("updated_at");
  CREATE INDEX "uzivatele_created_at_idx" ON "uzivatele" USING btree ("created_at");
  CREATE UNIQUE INDEX "uzivatele_email_idx" ON "uzivatele" USING btree ("email");
  CREATE INDEX "uzivatele_rels_order_idx" ON "uzivatele_rels" USING btree ("order");
  CREATE INDEX "uzivatele_rels_parent_idx" ON "uzivatele_rels" USING btree ("parent_id");
  CREATE INDEX "uzivatele_rels_path_idx" ON "uzivatele_rels" USING btree ("path");
  CREATE INDEX "uzivatele_rels_tridy_id_idx" ON "uzivatele_rels" USING btree ("tridy_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_skoly_fk" FOREIGN KEY ("skoly_id") REFERENCES "public"."skoly"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_tridy_fk" FOREIGN KEY ("tridy_id") REFERENCES "public"."tridy"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_hraci_fk" FOREIGN KEY ("hraci_id") REFERENCES "public"."hraci"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_vysledky_fk" FOREIGN KEY ("vysledky_id") REFERENCES "public"."vysledky"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_kompetence_fk" FOREIGN KEY ("kompetence_id") REFERENCES "public"."kompetence"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_uzivatele_fk" FOREIGN KEY ("uzivatele_id") REFERENCES "public"."uzivatele"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_uzivatele_fk" FOREIGN KEY ("uzivatele_id") REFERENCES "public"."uzivatele"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_skoly_id_idx" ON "payload_locked_documents_rels" USING btree ("skoly_id");
  CREATE INDEX "payload_locked_documents_rels_tridy_id_idx" ON "payload_locked_documents_rels" USING btree ("tridy_id");
  CREATE INDEX "payload_locked_documents_rels_hraci_id_idx" ON "payload_locked_documents_rels" USING btree ("hraci_id");
  CREATE INDEX "payload_locked_documents_rels_vysledky_id_idx" ON "payload_locked_documents_rels" USING btree ("vysledky_id");
  CREATE INDEX "payload_locked_documents_rels_kompetence_id_idx" ON "payload_locked_documents_rels" USING btree ("kompetence_id");
  CREATE INDEX "payload_locked_documents_rels_uzivatele_id_idx" ON "payload_locked_documents_rels" USING btree ("uzivatele_id");
  CREATE INDEX "payload_preferences_rels_uzivatele_id_idx" ON "payload_preferences_rels" USING btree ("uzivatele_id");
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "users_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "media_id";
  ALTER TABLE "payload_preferences_rels" DROP COLUMN "users_id";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  ALTER TABLE "skoly" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "tridy" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "hraci" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "vysledky" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "kompetence" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "uzivatele_sessions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "uzivatele" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "uzivatele_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "skoly" CASCADE;
  DROP TABLE "tridy" CASCADE;
  DROP TABLE "hraci" CASCADE;
  DROP TABLE "vysledky" CASCADE;
  DROP TABLE "kompetence" CASCADE;
  DROP TABLE "uzivatele_sessions" CASCADE;
  DROP TABLE "uzivatele" CASCADE;
  DROP TABLE "uzivatele_rels" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_skoly_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_tridy_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_hraci_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_vysledky_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_kompetence_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_uzivatele_fk";
  
  ALTER TABLE "payload_preferences_rels" DROP CONSTRAINT "payload_preferences_rels_uzivatele_fk";
  
  DROP INDEX "payload_locked_documents_rels_skoly_id_idx";
  DROP INDEX "payload_locked_documents_rels_tridy_id_idx";
  DROP INDEX "payload_locked_documents_rels_hraci_id_idx";
  DROP INDEX "payload_locked_documents_rels_vysledky_id_idx";
  DROP INDEX "payload_locked_documents_rels_kompetence_id_idx";
  DROP INDEX "payload_locked_documents_rels_uzivatele_id_idx";
  DROP INDEX "payload_preferences_rels_uzivatele_id_idx";
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "users_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "media_id" integer;
  ALTER TABLE "payload_preferences_rels" ADD COLUMN "users_id" integer;
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "skoly_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "tridy_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "hraci_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "vysledky_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "kompetence_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "uzivatele_id";
  ALTER TABLE "payload_preferences_rels" DROP COLUMN "uzivatele_id";
  DROP TYPE "public"."enum_uzivatele_role";`)
}

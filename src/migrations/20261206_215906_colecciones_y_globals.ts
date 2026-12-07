import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_recuerdos_estado" AS ENUM('pendiente', 'aprobado', 'rechazado');
  CREATE TYPE "public"."enum_avisos_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__avisos_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_albumes_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__albumes_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_zonas_bicis" AS ENUM('dirt', 'bmx', 'trail', 'enduro', 'dh');
  CREATE TYPE "public"."enum_zonas_tipo" AS ENUM('linea', 'zona');
  CREATE TYPE "public"."enum_zonas_dificultad" AS ENUM('iniciacion', 'media', 'avanzada', 'experta');
  CREATE TYPE "public"."enum_estado_parque_estado" AS ENUM('abierto', 'cerrado', 'lluvia', 'obras');
  CREATE TYPE "public"."enum_horario_excepciones_tipo" AS ENUM('cerrado', 'especial');
  CREATE TYPE "public"."enum_horario_semana_lunes_estado" AS ENUM('abierto', 'cerrado');
  CREATE TYPE "public"."enum_horario_semana_martes_estado" AS ENUM('abierto', 'cerrado');
  CREATE TYPE "public"."enum_horario_semana_miercoles_estado" AS ENUM('abierto', 'cerrado');
  CREATE TYPE "public"."enum_horario_semana_jueves_estado" AS ENUM('abierto', 'cerrado');
  CREATE TYPE "public"."enum_horario_semana_viernes_estado" AS ENUM('abierto', 'cerrado');
  CREATE TYPE "public"."enum_horario_semana_sabado_estado" AS ENUM('abierto', 'cerrado');
  CREATE TYPE "public"."enum_horario_semana_domingo_estado" AS ENUM('abierto', 'cerrado');
  CREATE TYPE "public"."enum_normas_normas_categoria" AS ENUM('seguridad', 'respeto', 'lineas', 'entorno');
  CREATE TYPE "public"."enum_como_ayudar_formas_icono" AS ENUM('pala', 'donacion', 'material', 'difundir', 'otro');
  CREATE TYPE "public"."enum_ajustes_redes_red" AS ENUM('instagram', 'facebook', 'youtube', 'tiktok', 'strava', 'whatsapp', 'otra');
  CREATE TABLE "recuerdos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"estado" "enum_recuerdos_estado" DEFAULT 'pendiente' NOT NULL,
  	"aprobado_el" timestamp(3) with time zone,
  	"nombre" varchar NOT NULL,
  	"mensaje" varchar NOT NULL,
  	"foto_id" integer,
  	"consentimiento" boolean DEFAULT false NOT NULL,
  	"ip_hash" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "fotos_recuerdos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"aprobada" boolean DEFAULT false,
  	"alt" varchar,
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
  	"focal_y" numeric,
  	"sizes_thumbnail_url" varchar,
  	"sizes_thumbnail_width" numeric,
  	"sizes_thumbnail_height" numeric,
  	"sizes_thumbnail_mime_type" varchar,
  	"sizes_thumbnail_filesize" numeric,
  	"sizes_thumbnail_filename" varchar
  );
  
  CREATE TABLE "avisos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"titulo" varchar,
  	"slug" varchar,
  	"fecha" timestamp(3) with time zone,
  	"imagen_id" integer,
  	"resumen" varchar,
  	"contenido" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_avisos_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_avisos_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_titulo" varchar,
  	"version_slug" varchar,
  	"version_fecha" timestamp(3) with time zone,
  	"version_imagen_id" integer,
  	"version_resumen" varchar,
  	"version_contenido" jsonb,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__avisos_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "albumes_fotos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"foto_id" integer,
  	"pie" varchar
  );
  
  CREATE TABLE "albumes_videos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"url" varchar,
  	"titulo" varchar
  );
  
  CREATE TABLE "albumes" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_order" varchar,
  	"titulo" varchar,
  	"slug" varchar,
  	"fecha" timestamp(3) with time zone,
  	"portada_id" integer,
  	"descripcion" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_albumes_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_albumes_v_version_fotos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"foto_id" integer,
  	"pie" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_albumes_v_version_videos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"url" varchar,
  	"titulo" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_albumes_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version__order" varchar,
  	"version_titulo" varchar,
  	"version_slug" varchar,
  	"version_fecha" timestamp(3) with time zone,
  	"version_portada_id" integer,
  	"version_descripcion" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__albumes_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "zonas_bicis" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_zonas_bicis",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "zonas" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_order" varchar,
  	"nombre" varchar NOT NULL,
  	"tipo" "enum_zonas_tipo" DEFAULT 'linea',
  	"dificultad" "enum_zonas_dificultad",
  	"foto_id" integer,
  	"descripcion" varchar,
  	"visible" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "jornadas" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"titulo" varchar NOT NULL,
  	"inicio" timestamp(3) with time zone NOT NULL,
  	"fin" timestamp(3) with time zone,
  	"punto_encuentro" varchar,
  	"descripcion" varchar,
  	"que_traer" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "estado_parque" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"estado" "enum_estado_parque_estado",
  	"mensaje" varchar,
  	"actualizado" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "horario_semana_lunes_franjas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"desde" varchar,
  	"hasta" varchar
  );
  
  CREATE TABLE "horario_semana_martes_franjas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"desde" varchar,
  	"hasta" varchar
  );
  
  CREATE TABLE "horario_semana_miercoles_franjas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"desde" varchar,
  	"hasta" varchar
  );
  
  CREATE TABLE "horario_semana_jueves_franjas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"desde" varchar,
  	"hasta" varchar
  );
  
  CREATE TABLE "horario_semana_viernes_franjas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"desde" varchar,
  	"hasta" varchar
  );
  
  CREATE TABLE "horario_semana_sabado_franjas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"desde" varchar,
  	"hasta" varchar
  );
  
  CREATE TABLE "horario_semana_domingo_franjas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"desde" varchar,
  	"hasta" varchar
  );
  
  CREATE TABLE "horario_excepciones" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"desde" timestamp(3) with time zone NOT NULL,
  	"hasta" timestamp(3) with time zone,
  	"tipo" "enum_horario_excepciones_tipo" DEFAULT 'cerrado' NOT NULL,
  	"horario" varchar,
  	"motivo" varchar
  );
  
  CREATE TABLE "horario" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nota" varchar,
  	"semana_lunes_estado" "enum_horario_semana_lunes_estado",
  	"semana_martes_estado" "enum_horario_semana_martes_estado",
  	"semana_miercoles_estado" "enum_horario_semana_miercoles_estado",
  	"semana_jueves_estado" "enum_horario_semana_jueves_estado",
  	"semana_viernes_estado" "enum_horario_semana_viernes_estado",
  	"semana_sabado_estado" "enum_horario_semana_sabado_estado",
  	"semana_domingo_estado" "enum_horario_semana_domingo_estado",
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "normas_normas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"texto" varchar NOT NULL,
  	"detalle" varchar,
  	"categoria" "enum_normas_normas_categoria"
  );
  
  CREATE TABLE "normas" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"intro" varchar,
  	"aviso_responsabilidad" jsonb,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "parque" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"foto_id" integer,
  	"descripcion" jsonb,
  	"mantenimiento" jsonb,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "como_ayudar_formas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"titulo" varchar NOT NULL,
  	"icono" "enum_como_ayudar_formas_icono",
  	"descripcion" varchar,
  	"enlace_texto" varchar,
  	"enlace_url" varchar
  );
  
  CREATE TABLE "como_ayudar" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"intro" jsonb,
  	"mostrar_jornadas" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "inicio" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"frase_hero" varchar,
  	"foto_hero_id" integer,
  	"willy_titulo" varchar,
  	"willy_texto" varchar,
  	"willy_foto_id" integer,
  	"intro_parque" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "willy_hitos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"fecha" varchar NOT NULL,
  	"titulo" varchar NOT NULL,
  	"descripcion" varchar,
  	"foto_id" integer
  );
  
  CREATE TABLE "willy_frases" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"texto" varchar NOT NULL,
  	"autor" varchar
  );
  
  CREATE TABLE "willy_galeria" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"foto_id" integer NOT NULL,
  	"pie" varchar
  );
  
  CREATE TABLE "willy" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL,
  	"nombre_completo" varchar,
  	"nacimiento" varchar,
  	"fallecimiento" varchar,
  	"foto_id" integer,
  	"entradilla" varchar,
  	"texto" jsonb,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "ajustes_redes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"red" "enum_ajustes_redes_red" NOT NULL,
  	"url" varchar NOT NULL
  );
  
  CREATE TABLE "ajustes" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL,
  	"descripcion" varchar,
  	"imagen_compartir_id" integer,
  	"email_contacto" varchar,
  	"email_publico" boolean DEFAULT false,
  	"direccion" varchar,
  	"codigo_postal" varchar,
  	"localidad" varchar,
  	"google_maps_url" varchar,
  	"latitud" numeric,
  	"longitud" numeric,
  	"indicaciones" jsonb,
  	"aparcamiento" varchar,
  	"titular" varchar,
  	"nif" varchar,
  	"domicilio_legal" varchar,
  	"email_legal" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "recuerdos_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "fotos_recuerdos_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "avisos_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "albumes_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "zonas_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "jornadas_id" integer;
  ALTER TABLE "recuerdos" ADD CONSTRAINT "recuerdos_foto_id_fotos_recuerdos_id_fk" FOREIGN KEY ("foto_id") REFERENCES "public"."fotos_recuerdos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "avisos" ADD CONSTRAINT "avisos_imagen_id_media_id_fk" FOREIGN KEY ("imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_avisos_v" ADD CONSTRAINT "_avisos_v_parent_id_avisos_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."avisos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_avisos_v" ADD CONSTRAINT "_avisos_v_version_imagen_id_media_id_fk" FOREIGN KEY ("version_imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "albumes_fotos" ADD CONSTRAINT "albumes_fotos_foto_id_media_id_fk" FOREIGN KEY ("foto_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "albumes_fotos" ADD CONSTRAINT "albumes_fotos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."albumes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "albumes_videos" ADD CONSTRAINT "albumes_videos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."albumes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "albumes" ADD CONSTRAINT "albumes_portada_id_media_id_fk" FOREIGN KEY ("portada_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_albumes_v_version_fotos" ADD CONSTRAINT "_albumes_v_version_fotos_foto_id_media_id_fk" FOREIGN KEY ("foto_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_albumes_v_version_fotos" ADD CONSTRAINT "_albumes_v_version_fotos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_albumes_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_albumes_v_version_videos" ADD CONSTRAINT "_albumes_v_version_videos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_albumes_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_albumes_v" ADD CONSTRAINT "_albumes_v_parent_id_albumes_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."albumes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_albumes_v" ADD CONSTRAINT "_albumes_v_version_portada_id_media_id_fk" FOREIGN KEY ("version_portada_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "zonas_bicis" ADD CONSTRAINT "zonas_bicis_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."zonas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "zonas" ADD CONSTRAINT "zonas_foto_id_media_id_fk" FOREIGN KEY ("foto_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "horario_semana_lunes_franjas" ADD CONSTRAINT "horario_semana_lunes_franjas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."horario"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "horario_semana_martes_franjas" ADD CONSTRAINT "horario_semana_martes_franjas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."horario"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "horario_semana_miercoles_franjas" ADD CONSTRAINT "horario_semana_miercoles_franjas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."horario"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "horario_semana_jueves_franjas" ADD CONSTRAINT "horario_semana_jueves_franjas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."horario"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "horario_semana_viernes_franjas" ADD CONSTRAINT "horario_semana_viernes_franjas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."horario"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "horario_semana_sabado_franjas" ADD CONSTRAINT "horario_semana_sabado_franjas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."horario"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "horario_semana_domingo_franjas" ADD CONSTRAINT "horario_semana_domingo_franjas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."horario"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "horario_excepciones" ADD CONSTRAINT "horario_excepciones_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."horario"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "normas_normas" ADD CONSTRAINT "normas_normas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."normas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "parque" ADD CONSTRAINT "parque_foto_id_media_id_fk" FOREIGN KEY ("foto_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "como_ayudar_formas" ADD CONSTRAINT "como_ayudar_formas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."como_ayudar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "inicio" ADD CONSTRAINT "inicio_foto_hero_id_media_id_fk" FOREIGN KEY ("foto_hero_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "inicio" ADD CONSTRAINT "inicio_willy_foto_id_media_id_fk" FOREIGN KEY ("willy_foto_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "willy_hitos" ADD CONSTRAINT "willy_hitos_foto_id_media_id_fk" FOREIGN KEY ("foto_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "willy_hitos" ADD CONSTRAINT "willy_hitos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."willy"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "willy_frases" ADD CONSTRAINT "willy_frases_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."willy"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "willy_galeria" ADD CONSTRAINT "willy_galeria_foto_id_media_id_fk" FOREIGN KEY ("foto_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "willy_galeria" ADD CONSTRAINT "willy_galeria_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."willy"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "willy" ADD CONSTRAINT "willy_foto_id_media_id_fk" FOREIGN KEY ("foto_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "ajustes_redes" ADD CONSTRAINT "ajustes_redes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."ajustes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ajustes" ADD CONSTRAINT "ajustes_imagen_compartir_id_media_id_fk" FOREIGN KEY ("imagen_compartir_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "recuerdos_foto_idx" ON "recuerdos" USING btree ("foto_id");
  CREATE INDEX "recuerdos_ip_hash_idx" ON "recuerdos" USING btree ("ip_hash");
  CREATE INDEX "recuerdos_updated_at_idx" ON "recuerdos" USING btree ("updated_at");
  CREATE INDEX "recuerdos_created_at_idx" ON "recuerdos" USING btree ("created_at");
  CREATE INDEX "fotos_recuerdos_updated_at_idx" ON "fotos_recuerdos" USING btree ("updated_at");
  CREATE INDEX "fotos_recuerdos_created_at_idx" ON "fotos_recuerdos" USING btree ("created_at");
  CREATE UNIQUE INDEX "fotos_recuerdos_filename_idx" ON "fotos_recuerdos" USING btree ("filename");
  CREATE INDEX "fotos_recuerdos_sizes_thumbnail_sizes_thumbnail_filename_idx" ON "fotos_recuerdos" USING btree ("sizes_thumbnail_filename");
  CREATE UNIQUE INDEX "avisos_slug_idx" ON "avisos" USING btree ("slug");
  CREATE INDEX "avisos_imagen_idx" ON "avisos" USING btree ("imagen_id");
  CREATE INDEX "avisos_updated_at_idx" ON "avisos" USING btree ("updated_at");
  CREATE INDEX "avisos_created_at_idx" ON "avisos" USING btree ("created_at");
  CREATE INDEX "avisos__status_idx" ON "avisos" USING btree ("_status");
  CREATE INDEX "_avisos_v_parent_idx" ON "_avisos_v" USING btree ("parent_id");
  CREATE INDEX "_avisos_v_version_version_slug_idx" ON "_avisos_v" USING btree ("version_slug");
  CREATE INDEX "_avisos_v_version_version_imagen_idx" ON "_avisos_v" USING btree ("version_imagen_id");
  CREATE INDEX "_avisos_v_version_version_updated_at_idx" ON "_avisos_v" USING btree ("version_updated_at");
  CREATE INDEX "_avisos_v_version_version_created_at_idx" ON "_avisos_v" USING btree ("version_created_at");
  CREATE INDEX "_avisos_v_version_version__status_idx" ON "_avisos_v" USING btree ("version__status");
  CREATE INDEX "_avisos_v_created_at_idx" ON "_avisos_v" USING btree ("created_at");
  CREATE INDEX "_avisos_v_updated_at_idx" ON "_avisos_v" USING btree ("updated_at");
  CREATE INDEX "_avisos_v_latest_idx" ON "_avisos_v" USING btree ("latest");
  CREATE INDEX "albumes_fotos_order_idx" ON "albumes_fotos" USING btree ("_order");
  CREATE INDEX "albumes_fotos_parent_id_idx" ON "albumes_fotos" USING btree ("_parent_id");
  CREATE INDEX "albumes_fotos_foto_idx" ON "albumes_fotos" USING btree ("foto_id");
  CREATE INDEX "albumes_videos_order_idx" ON "albumes_videos" USING btree ("_order");
  CREATE INDEX "albumes_videos_parent_id_idx" ON "albumes_videos" USING btree ("_parent_id");
  CREATE INDEX "albumes__order_idx" ON "albumes" USING btree ("_order");
  CREATE UNIQUE INDEX "albumes_slug_idx" ON "albumes" USING btree ("slug");
  CREATE INDEX "albumes_portada_idx" ON "albumes" USING btree ("portada_id");
  CREATE INDEX "albumes_updated_at_idx" ON "albumes" USING btree ("updated_at");
  CREATE INDEX "albumes_created_at_idx" ON "albumes" USING btree ("created_at");
  CREATE INDEX "albumes__status_idx" ON "albumes" USING btree ("_status");
  CREATE INDEX "_albumes_v_version_fotos_order_idx" ON "_albumes_v_version_fotos" USING btree ("_order");
  CREATE INDEX "_albumes_v_version_fotos_parent_id_idx" ON "_albumes_v_version_fotos" USING btree ("_parent_id");
  CREATE INDEX "_albumes_v_version_fotos_foto_idx" ON "_albumes_v_version_fotos" USING btree ("foto_id");
  CREATE INDEX "_albumes_v_version_videos_order_idx" ON "_albumes_v_version_videos" USING btree ("_order");
  CREATE INDEX "_albumes_v_version_videos_parent_id_idx" ON "_albumes_v_version_videos" USING btree ("_parent_id");
  CREATE INDEX "_albumes_v_parent_idx" ON "_albumes_v" USING btree ("parent_id");
  CREATE INDEX "_albumes_v_version_version__order_idx" ON "_albumes_v" USING btree ("version__order");
  CREATE INDEX "_albumes_v_version_version_slug_idx" ON "_albumes_v" USING btree ("version_slug");
  CREATE INDEX "_albumes_v_version_version_portada_idx" ON "_albumes_v" USING btree ("version_portada_id");
  CREATE INDEX "_albumes_v_version_version_updated_at_idx" ON "_albumes_v" USING btree ("version_updated_at");
  CREATE INDEX "_albumes_v_version_version_created_at_idx" ON "_albumes_v" USING btree ("version_created_at");
  CREATE INDEX "_albumes_v_version_version__status_idx" ON "_albumes_v" USING btree ("version__status");
  CREATE INDEX "_albumes_v_created_at_idx" ON "_albumes_v" USING btree ("created_at");
  CREATE INDEX "_albumes_v_updated_at_idx" ON "_albumes_v" USING btree ("updated_at");
  CREATE INDEX "_albumes_v_latest_idx" ON "_albumes_v" USING btree ("latest");
  CREATE INDEX "zonas_bicis_order_idx" ON "zonas_bicis" USING btree ("order");
  CREATE INDEX "zonas_bicis_parent_idx" ON "zonas_bicis" USING btree ("parent_id");
  CREATE INDEX "zonas__order_idx" ON "zonas" USING btree ("_order");
  CREATE INDEX "zonas_foto_idx" ON "zonas" USING btree ("foto_id");
  CREATE INDEX "zonas_updated_at_idx" ON "zonas" USING btree ("updated_at");
  CREATE INDEX "zonas_created_at_idx" ON "zonas" USING btree ("created_at");
  CREATE INDEX "jornadas_updated_at_idx" ON "jornadas" USING btree ("updated_at");
  CREATE INDEX "jornadas_created_at_idx" ON "jornadas" USING btree ("created_at");
  CREATE INDEX "horario_semana_lunes_franjas_order_idx" ON "horario_semana_lunes_franjas" USING btree ("_order");
  CREATE INDEX "horario_semana_lunes_franjas_parent_id_idx" ON "horario_semana_lunes_franjas" USING btree ("_parent_id");
  CREATE INDEX "horario_semana_martes_franjas_order_idx" ON "horario_semana_martes_franjas" USING btree ("_order");
  CREATE INDEX "horario_semana_martes_franjas_parent_id_idx" ON "horario_semana_martes_franjas" USING btree ("_parent_id");
  CREATE INDEX "horario_semana_miercoles_franjas_order_idx" ON "horario_semana_miercoles_franjas" USING btree ("_order");
  CREATE INDEX "horario_semana_miercoles_franjas_parent_id_idx" ON "horario_semana_miercoles_franjas" USING btree ("_parent_id");
  CREATE INDEX "horario_semana_jueves_franjas_order_idx" ON "horario_semana_jueves_franjas" USING btree ("_order");
  CREATE INDEX "horario_semana_jueves_franjas_parent_id_idx" ON "horario_semana_jueves_franjas" USING btree ("_parent_id");
  CREATE INDEX "horario_semana_viernes_franjas_order_idx" ON "horario_semana_viernes_franjas" USING btree ("_order");
  CREATE INDEX "horario_semana_viernes_franjas_parent_id_idx" ON "horario_semana_viernes_franjas" USING btree ("_parent_id");
  CREATE INDEX "horario_semana_sabado_franjas_order_idx" ON "horario_semana_sabado_franjas" USING btree ("_order");
  CREATE INDEX "horario_semana_sabado_franjas_parent_id_idx" ON "horario_semana_sabado_franjas" USING btree ("_parent_id");
  CREATE INDEX "horario_semana_domingo_franjas_order_idx" ON "horario_semana_domingo_franjas" USING btree ("_order");
  CREATE INDEX "horario_semana_domingo_franjas_parent_id_idx" ON "horario_semana_domingo_franjas" USING btree ("_parent_id");
  CREATE INDEX "horario_excepciones_order_idx" ON "horario_excepciones" USING btree ("_order");
  CREATE INDEX "horario_excepciones_parent_id_idx" ON "horario_excepciones" USING btree ("_parent_id");
  CREATE INDEX "normas_normas_order_idx" ON "normas_normas" USING btree ("_order");
  CREATE INDEX "normas_normas_parent_id_idx" ON "normas_normas" USING btree ("_parent_id");
  CREATE INDEX "parque_foto_idx" ON "parque" USING btree ("foto_id");
  CREATE INDEX "como_ayudar_formas_order_idx" ON "como_ayudar_formas" USING btree ("_order");
  CREATE INDEX "como_ayudar_formas_parent_id_idx" ON "como_ayudar_formas" USING btree ("_parent_id");
  CREATE INDEX "inicio_foto_hero_idx" ON "inicio" USING btree ("foto_hero_id");
  CREATE INDEX "inicio_willy_foto_idx" ON "inicio" USING btree ("willy_foto_id");
  CREATE INDEX "willy_hitos_order_idx" ON "willy_hitos" USING btree ("_order");
  CREATE INDEX "willy_hitos_parent_id_idx" ON "willy_hitos" USING btree ("_parent_id");
  CREATE INDEX "willy_hitos_foto_idx" ON "willy_hitos" USING btree ("foto_id");
  CREATE INDEX "willy_frases_order_idx" ON "willy_frases" USING btree ("_order");
  CREATE INDEX "willy_frases_parent_id_idx" ON "willy_frases" USING btree ("_parent_id");
  CREATE INDEX "willy_galeria_order_idx" ON "willy_galeria" USING btree ("_order");
  CREATE INDEX "willy_galeria_parent_id_idx" ON "willy_galeria" USING btree ("_parent_id");
  CREATE INDEX "willy_galeria_foto_idx" ON "willy_galeria" USING btree ("foto_id");
  CREATE INDEX "willy_foto_idx" ON "willy" USING btree ("foto_id");
  CREATE INDEX "ajustes_redes_order_idx" ON "ajustes_redes" USING btree ("_order");
  CREATE INDEX "ajustes_redes_parent_id_idx" ON "ajustes_redes" USING btree ("_parent_id");
  CREATE INDEX "ajustes_imagen_compartir_idx" ON "ajustes" USING btree ("imagen_compartir_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_recuerdos_fk" FOREIGN KEY ("recuerdos_id") REFERENCES "public"."recuerdos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_fotos_recuerdos_fk" FOREIGN KEY ("fotos_recuerdos_id") REFERENCES "public"."fotos_recuerdos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_avisos_fk" FOREIGN KEY ("avisos_id") REFERENCES "public"."avisos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_albumes_fk" FOREIGN KEY ("albumes_id") REFERENCES "public"."albumes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_zonas_fk" FOREIGN KEY ("zonas_id") REFERENCES "public"."zonas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_jornadas_fk" FOREIGN KEY ("jornadas_id") REFERENCES "public"."jornadas"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_recuerdos_id_idx" ON "payload_locked_documents_rels" USING btree ("recuerdos_id");
  CREATE INDEX "payload_locked_documents_rels_fotos_recuerdos_id_idx" ON "payload_locked_documents_rels" USING btree ("fotos_recuerdos_id");
  CREATE INDEX "payload_locked_documents_rels_avisos_id_idx" ON "payload_locked_documents_rels" USING btree ("avisos_id");
  CREATE INDEX "payload_locked_documents_rels_albumes_id_idx" ON "payload_locked_documents_rels" USING btree ("albumes_id");
  CREATE INDEX "payload_locked_documents_rels_zonas_id_idx" ON "payload_locked_documents_rels" USING btree ("zonas_id");
  CREATE INDEX "payload_locked_documents_rels_jornadas_id_idx" ON "payload_locked_documents_rels" USING btree ("jornadas_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "recuerdos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "fotos_recuerdos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "avisos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_avisos_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "albumes_fotos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "albumes_videos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "albumes" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_albumes_v_version_fotos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_albumes_v_version_videos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_albumes_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "zonas_bicis" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "zonas" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "jornadas" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "estado_parque" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "horario_semana_lunes_franjas" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "horario_semana_martes_franjas" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "horario_semana_miercoles_franjas" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "horario_semana_jueves_franjas" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "horario_semana_viernes_franjas" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "horario_semana_sabado_franjas" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "horario_semana_domingo_franjas" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "horario_excepciones" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "horario" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "normas_normas" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "normas" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "parque" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "como_ayudar_formas" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "como_ayudar" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "inicio" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "willy_hitos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "willy_frases" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "willy_galeria" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "willy" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "ajustes_redes" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "ajustes" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "recuerdos" CASCADE;
  DROP TABLE "fotos_recuerdos" CASCADE;
  DROP TABLE "avisos" CASCADE;
  DROP TABLE "_avisos_v" CASCADE;
  DROP TABLE "albumes_fotos" CASCADE;
  DROP TABLE "albumes_videos" CASCADE;
  DROP TABLE "albumes" CASCADE;
  DROP TABLE "_albumes_v_version_fotos" CASCADE;
  DROP TABLE "_albumes_v_version_videos" CASCADE;
  DROP TABLE "_albumes_v" CASCADE;
  DROP TABLE "zonas_bicis" CASCADE;
  DROP TABLE "zonas" CASCADE;
  DROP TABLE "jornadas" CASCADE;
  DROP TABLE "estado_parque" CASCADE;
  DROP TABLE "horario_semana_lunes_franjas" CASCADE;
  DROP TABLE "horario_semana_martes_franjas" CASCADE;
  DROP TABLE "horario_semana_miercoles_franjas" CASCADE;
  DROP TABLE "horario_semana_jueves_franjas" CASCADE;
  DROP TABLE "horario_semana_viernes_franjas" CASCADE;
  DROP TABLE "horario_semana_sabado_franjas" CASCADE;
  DROP TABLE "horario_semana_domingo_franjas" CASCADE;
  DROP TABLE "horario_excepciones" CASCADE;
  DROP TABLE "horario" CASCADE;
  DROP TABLE "normas_normas" CASCADE;
  DROP TABLE "normas" CASCADE;
  DROP TABLE "parque" CASCADE;
  DROP TABLE "como_ayudar_formas" CASCADE;
  DROP TABLE "como_ayudar" CASCADE;
  DROP TABLE "inicio" CASCADE;
  DROP TABLE "willy_hitos" CASCADE;
  DROP TABLE "willy_frases" CASCADE;
  DROP TABLE "willy_galeria" CASCADE;
  DROP TABLE "willy" CASCADE;
  DROP TABLE "ajustes_redes" CASCADE;
  DROP TABLE "ajustes" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_recuerdos_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_fotos_recuerdos_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_avisos_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_albumes_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_zonas_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_jornadas_fk";
  
  DROP INDEX "payload_locked_documents_rels_recuerdos_id_idx";
  DROP INDEX "payload_locked_documents_rels_fotos_recuerdos_id_idx";
  DROP INDEX "payload_locked_documents_rels_avisos_id_idx";
  DROP INDEX "payload_locked_documents_rels_albumes_id_idx";
  DROP INDEX "payload_locked_documents_rels_zonas_id_idx";
  DROP INDEX "payload_locked_documents_rels_jornadas_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "recuerdos_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "fotos_recuerdos_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "avisos_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "albumes_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "zonas_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "jornadas_id";
  DROP TYPE "public"."enum_recuerdos_estado";
  DROP TYPE "public"."enum_avisos_status";
  DROP TYPE "public"."enum__avisos_v_version_status";
  DROP TYPE "public"."enum_albumes_status";
  DROP TYPE "public"."enum__albumes_v_version_status";
  DROP TYPE "public"."enum_zonas_bicis";
  DROP TYPE "public"."enum_zonas_tipo";
  DROP TYPE "public"."enum_zonas_dificultad";
  DROP TYPE "public"."enum_estado_parque_estado";
  DROP TYPE "public"."enum_horario_excepciones_tipo";
  DROP TYPE "public"."enum_horario_semana_lunes_estado";
  DROP TYPE "public"."enum_horario_semana_martes_estado";
  DROP TYPE "public"."enum_horario_semana_miercoles_estado";
  DROP TYPE "public"."enum_horario_semana_jueves_estado";
  DROP TYPE "public"."enum_horario_semana_viernes_estado";
  DROP TYPE "public"."enum_horario_semana_sabado_estado";
  DROP TYPE "public"."enum_horario_semana_domingo_estado";
  DROP TYPE "public"."enum_normas_normas_categoria";
  DROP TYPE "public"."enum_como_ayudar_formas_icono";
  DROP TYPE "public"."enum_ajustes_redes_red";`)
}

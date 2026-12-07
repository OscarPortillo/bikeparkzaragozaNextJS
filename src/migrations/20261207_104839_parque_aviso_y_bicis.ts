import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "zonas_bicis" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "public"."enum_zonas_bicis";
  CREATE TYPE "public"."enum_zonas_bicis" AS ENUM('bmx', 'bmx-race', 'dirt', 'slopestyle', 'trail', 'enduro', 'dh');
  ALTER TABLE "zonas_bicis" ALTER COLUMN "value" SET DATA TYPE "public"."enum_zonas_bicis" USING "value"::"public"."enum_zonas_bicis";
  ALTER TABLE "parque" ADD COLUMN "aviso" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DELETE FROM "zonas_bicis" WHERE "value" IN ('bmx-race', 'slopestyle');
  ALTER TABLE "zonas_bicis" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "public"."enum_zonas_bicis";
  CREATE TYPE "public"."enum_zonas_bicis" AS ENUM('dirt', 'bmx', 'trail', 'enduro', 'dh');
  ALTER TABLE "zonas_bicis" ALTER COLUMN "value" SET DATA TYPE "public"."enum_zonas_bicis" USING "value"::"public"."enum_zonas_bicis";
  ALTER TABLE "parque" DROP COLUMN "aviso";`)
}

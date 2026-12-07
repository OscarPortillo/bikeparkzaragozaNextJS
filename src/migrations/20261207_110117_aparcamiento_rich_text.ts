import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** «Aparcamiento» pasa de texto a rich text: el texto que hubiera se conserva como un párrafo. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "ajustes" ALTER COLUMN "aparcamiento" SET DATA TYPE jsonb USING
    CASE WHEN coalesce("aparcamiento", '') = '' THEN NULL ELSE jsonb_build_object('root', jsonb_build_object(
      'type', 'root', 'format', '', 'indent', 0, 'version', 1, 'direction', 'ltr',
      'children', jsonb_build_array(jsonb_build_object(
        'type', 'paragraph', 'format', '', 'indent', 0, 'version', 1, 'direction', 'ltr',
        'textFormat', 0, 'textStyle', '',
        'children', jsonb_build_array(jsonb_build_object(
          'type', 'text', 'text', "aparcamiento", 'format', 0, 'style', '',
          'mode', 'normal', 'detail', 0, 'version', 1)))))) END;`)
}

/** Vuelta atrás con pérdida: el rich text no se puede convertir a texto plano sin perder formato. */
export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "ajustes" ALTER COLUMN "aparcamiento" SET DATA TYPE varchar USING NULL;`)
}

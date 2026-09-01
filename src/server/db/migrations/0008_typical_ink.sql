CREATE TABLE "permissions" (
	"id" serial PRIMARY KEY NOT NULL,
	"key" varchar(60) NOT NULL,
	"label" varchar(120) NOT NULL,
	"description" text,
	CONSTRAINT "permissions_key_unique" UNIQUE("key")
);
--> statement-breakpoint
CREATE TABLE "roles" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(80) NOT NULL,
	"is_system" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "roles_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "role_permissions" (
	"role_id" integer NOT NULL,
	"permission_id" integer NOT NULL,
	CONSTRAINT "role_permissions_role_id_permission_id_pk" PRIMARY KEY("role_id","permission_id")
);
--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "role_id" integer;
--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "avatar_image" bytea;
--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "avatar_mime_type" varchar(60);
--> statement-breakpoint
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_role_id_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."roles"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_permission_id_permissions_id_fk" FOREIGN KEY ("permission_id") REFERENCES "public"."permissions"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_role_id_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."roles"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
INSERT INTO "roles" ("name", "is_system") VALUES ('Administrador', true), ('Usuário padrão', true);
--> statement-breakpoint
INSERT INTO "permissions" ("key", "label", "description") VALUES
	('view_financial', 'Ver financeiro e relatórios', 'Acessa as páginas Financeiro e Relatórios, e os números de lucro/faturamento no painel inicial.'),
	('manage_users', 'Gerenciar usuários e permissões', 'Cria e edita usuários, e altera papéis e permissões.'),
	('view_audit', 'Ver auditoria', 'Acessa o histórico de ações do sistema.'),
	('manage_sensitive', 'Cancelar vendas, inativar cadastros e editar preços/custos', 'Cancela vendas, inativa produtos/clientes/formas de pagamento e altera preço de venda ou custo.');
--> statement-breakpoint
INSERT INTO "role_permissions" ("role_id", "permission_id")
	SELECT r.id, p.id FROM "roles" r CROSS JOIN "permissions" p WHERE r.name = 'Administrador';
--> statement-breakpoint
UPDATE "users" SET "role_id" = (SELECT id FROM "roles" WHERE name = 'Administrador') WHERE "role_id" IS NULL;
--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "role_id" SET NOT NULL;

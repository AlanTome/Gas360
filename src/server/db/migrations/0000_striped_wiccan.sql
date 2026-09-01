CREATE TABLE "products" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(120) NOT NULL,
	"sku" varchar(60),
	"unit" varchar(20) DEFAULT 'unidade' NOT NULL,
	"sale_price" numeric(10, 2) NOT NULL,
	"cost_price" numeric(10, 2),
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

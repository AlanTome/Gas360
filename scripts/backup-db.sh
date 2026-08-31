#!/usr/bin/env bash
# Gera um dump comprimido do banco Postgres rodando no docker-compose.
# Uso: ./scripts/backup-db.sh
set -euo pipefail

cd "$(dirname "$0")/.."

if [ -f .env ]; then
  set -a
  # shellcheck disable=SC1091
  source .env
  set +a
fi

POSTGRES_USER="${POSTGRES_USER:-sistema_vendas}"
POSTGRES_DB="${POSTGRES_DB:-sistema_vendas}"
BACKUP_DIR="backups"
TIMESTAMP=$(date +%Y%m%d-%H%M%S)
BACKUP_FILE="$BACKUP_DIR/sistema-vendas-$TIMESTAMP.sql.gz"

mkdir -p "$BACKUP_DIR"

echo "Gerando backup em $BACKUP_FILE..."
docker compose exec -T postgres pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB" | gzip > "$BACKUP_FILE"
echo "Backup concluído: $BACKUP_FILE ($(du -h "$BACKUP_FILE" | cut -f1))"

# Mantém só os 30 backups mais recentes, pra não acumular disco indefinidamente.
BACKUPS_TO_REMOVE=$(ls -1t "$BACKUP_DIR"/sistema-vendas-*.sql.gz 2>/dev/null | tail -n +31)
if [ -n "$BACKUPS_TO_REMOVE" ]; then
  echo "$BACKUPS_TO_REMOVE" | xargs rm --
  echo "Backups antigos removidos (mantidos os 30 mais recentes)."
fi

#!/usr/bin/env bash
# Restaura um dump gerado por backup-db.sh. APAGA os dados atuais do banco.
# Uso: ./scripts/restore-db.sh backups/sistema-vendas-20260101-120000.sql.gz
set -euo pipefail

cd "$(dirname "$0")/.."

if [ -z "${1:-}" ]; then
  echo "Uso: $0 <arquivo-de-backup.sql.gz>"
  echo
  echo "Backups disponíveis:"
  ls -1t backups/sistema-vendas-*.sql.gz 2>/dev/null || echo "  (nenhum backup encontrado em ./backups)"
  exit 1
fi

BACKUP_FILE="$1"
if [ ! -f "$BACKUP_FILE" ]; then
  echo "Arquivo não encontrado: $BACKUP_FILE"
  exit 1
fi

if [ -f .env ]; then
  set -a
  # shellcheck disable=SC1091
  source .env
  set +a
fi

POSTGRES_USER="${POSTGRES_USER:-sistema_vendas}"
POSTGRES_DB="${POSTGRES_DB:-sistema_vendas}"

echo "Isso vai APAGAR os dados atuais do banco '$POSTGRES_DB' e restaurar $BACKUP_FILE."
read -r -p "Digite 'sim' para confirmar: " CONFIRM
if [ "$CONFIRM" != "sim" ]; then
  echo "Cancelado."
  exit 1
fi

gunzip -c "$BACKUP_FILE" | docker compose exec -T postgres psql -U "$POSTGRES_USER" "$POSTGRES_DB"
echo "Restauração concluída."

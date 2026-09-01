export const PERMISSIONS = [
  {
    key: "view_financial",
    label: "Ver financeiro e relatórios",
    description: "Acessa as páginas Financeiro e Relatórios, e os números de lucro/faturamento no painel inicial.",
  },
  {
    key: "manage_users",
    label: "Gerenciar usuários e permissões",
    description: "Cria e edita usuários, e altera papéis e permissões.",
  },
  {
    key: "view_audit",
    label: "Ver auditoria",
    description: "Acessa o histórico de ações do sistema.",
  },
  {
    key: "manage_sensitive",
    label: "Cancelar vendas, inativar cadastros e editar preços/custos",
    description:
      "Cancela vendas, inativa produtos/clientes/formas de pagamento e altera preço de venda ou custo.",
  },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

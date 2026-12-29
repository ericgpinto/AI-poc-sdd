export const ATHLETE_MESSAGES = {
  loading: "Carregando atletas…",
  loadError:
    "Não foi possível carregar os atletas. Verifique sua conexão e tente novamente.",
  retry: "Tentar novamente",
  emptyState: "Nenhum atleta cadastrado ainda.",
  registerFirst: "Cadastrar primeiro atleta",
  nameRequired: "Informe o nome do atleta.",
  nameTooShort: "Informe um nome com pelo menos 2 caracteres.",
  nameTooLong: "Informe um nome com no máximo 100 caracteres.",
  positionRequired: "Escolha a posição do atleta.",
  created: "Atleta cadastrado com sucesso.",
  updated: "Atleta atualizado com sucesso.",
  deleted: "Atleta excluído com sucesso.",
  saveFailed: "Não foi possível salvar o atleta. Tente novamente.",
  deleteFailed: "Não foi possível excluir o atleta. Tente novamente.",
  notFound:
    "Atleta não encontrado. Ele pode ter sido excluído; a listagem foi atualizada.",
  deleteTitle: "Excluir atleta?",
  cancel: "Cancelar",
  confirmDelete: "Excluir atleta",
} as const;

export function deleteConfirmationMessage(athleteName: string) {
  return `Tem certeza de que deseja excluir ${athleteName}? Esta ação não pode ser desfeita.`;
}

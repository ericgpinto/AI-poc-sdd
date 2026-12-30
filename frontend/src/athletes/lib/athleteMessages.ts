export const ATHLETE_MESSAGES = {
  title: "Atletas",
  newAthlete: "Novo atleta",
  nameColumn: "Nome",
  positionColumn: "Posição",
  ratingColumn: "Nota",
  registeredOnColumn: "Data de cadastro",
  actionsColumn: "Ações",
  registeredOnPrefix: "Cadastrado em",
  edit: "Editar",
  delete: "Excluir",
  paginationLabel: "Paginação de atletas",
  previousPage: "Anterior",
  nextPage: "Próxima",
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
  ratingNotNumeric: "Informe a nota em números, por exemplo 7,5.",
  ratingOutOfRange: "Informe uma nota de 0,0 a 10,0.",
  ratingTooPrecise:
    "Informe a nota com no máximo uma casa decimal, por exemplo 7,5.",
  created: "Atleta cadastrado com sucesso.",
  updated: "Atleta atualizado com sucesso.",
  deleted: "Atleta excluído com sucesso.",
  saveFailed: "Não foi possível salvar o atleta. Tente novamente.",
  deleteFailed: "Não foi possível excluir o atleta. Tente novamente.",
  notFound:
    "Atleta não encontrado. Ele pode ter sido excluído; a listagem foi atualizada.",
  deleteTitle: "Excluir atleta?",
  cancel: "Cancelar",
  save: "Salvar",
  editTitle: "Editar atleta",
  nameLabel: "Nome",
  positionLabel: "Posição",
  positionPlaceholder: "Selecione a posição",
  ratingLabel: "Nota",
  notRated: "Sem avaliação",
  optionalMark: "(opcional)",
  ratingHint: "De 0,0 a 10,0, com uma casa decimal.",
  confirmDelete: "Excluir atleta",
} as const;

export function deleteConfirmationMessage(athleteName: string) {
  return `Tem certeza de que deseja excluir ${athleteName}? Esta ação não pode ser desfeita.`;
}

export function editAthleteLabel(athleteName: string) {
  return `${ATHLETE_MESSAGES.edit} ${athleteName}`;
}

export function deleteAthleteLabel(athleteName: string) {
  return `${ATHLETE_MESSAGES.delete} ${athleteName}`;
}

export function pageIndicator(pageNumber: number, totalPages: number) {
  return `Página ${pageNumber} de ${totalPages}`;
}

export function athleteCount(total: number) {
  return total === 1 ? "1 atleta" : `${total} atletas`;
}

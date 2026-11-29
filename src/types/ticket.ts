export type TicketStatus = 'Aberto' | 'Em Andamento' | 'Resolvido';
export type TicketPriority = 'Baixa' | 'Média' | 'Alta';

export interface Ticket {
  id: string;
  user_id: string;
  titulo: string;
  descricao: string;
  anexo_url: string | null;
  status: TicketStatus;
  ia_prioridade: TicketPriority;
  ia_categoria: string;
  ia_resumo: string;
  created_at: string;
}

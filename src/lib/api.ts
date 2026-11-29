import { supabase } from './supabase';
import { Ticket, TicketStatus } from '../types/ticket';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(/\/$/, '');

async function getAuthHeader(): Promise<string> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) {
    throw new Error('Usuário não autenticado.');
  }
  return `Bearer ${token}`;
}

export async function fetchTickets(): Promise<Ticket[]> {
  const authHeader = await getAuthHeader();
  const response = await fetch(`${API_URL}/api/tickets`, {
    headers: {
      Authorization: authHeader,
    },
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || 'Falha ao carregar chamados.');
  }

  return response.json();
}

export async function createTicket(formData: FormData): Promise<Ticket> {
  const authHeader = await getAuthHeader();

  // Envio via FormData sem definir Content-Type manualmente (o navegador injeta o boundary)
  const response = await fetch(`${API_URL}/api/tickets`, {
    method: 'POST',
    headers: {
      Authorization: authHeader,
    },
    body: formData,
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || 'Erro ao registrar chamado.');
  }

  return response.json();
}

export async function updateTicketStatus(id: string, status: TicketStatus): Promise<Ticket> {
  const authHeader = await getAuthHeader();
  const response = await fetch(`${API_URL}/api/tickets/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: authHeader,
    },
    body: JSON.stringify({ status }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || 'Erro ao atualizar status.');
  }

  return response.json();
}

export async function deleteTicket(id: string): Promise<void> {
  const authHeader = await getAuthHeader();
  const response = await fetch(`${API_URL}/api/tickets/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: authHeader,
    },
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || 'Erro ao excluir chamado.');
  }
}

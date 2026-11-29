import { useEffect, useState, FormEvent, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LogOut,
  PlusCircle,
  Sparkles,
  ExternalLink,
  Trash2,
  ImagePlus,
  Loader2,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import {
  fetchTickets,
  createTicket,
  updateTicketStatus,
  deleteTicket,
} from '../lib/api';
import { Ticket, TicketPriority, TicketStatus } from '../types/ticket';
import { Logo } from '../components/Logo';

export function Dashboard() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [userEmail, setUserEmail] = useState('');
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loadingList, setLoadingList] = useState(true);

  // Estados do formulário (Bloco A)
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [anexo, setAnexo] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user?.email) setUserEmail(data.user.email);
    });
    loadTickets();
  }, []);

  async function loadTickets() {
    setLoadingList(true);
    try {
      const data = await fetchTickets();
      setTickets(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingList(false);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    navigate('/login');
  }

  async function handleCreateTicket(e: FormEvent) {
    e.preventDefault();
    if (submitting) return; // Trava de duplo clique

    setFormError('');
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('titulo', titulo);
      formData.append('descricao', descricao);
      if (anexo) {
        formData.append('anexo', anexo);
      }

      const newTicket = await createTicket(formData);
      setTickets((prev) => [newTicket, ...prev]);

      // Limpa formulário
      setTitulo('');
      setDescricao('');
      setAnexo(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao criar chamado.';
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(id: string, newStatus: TicketStatus) {
    try {
      const updated = await updateTicketStatus(id, newStatus);
      setTickets((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Erro ao atualizar status.');
    }
  }

  async function handleDelete(id: string) {
    const confirmed = window.confirm('Tem certeza que deseja excluir este chamado?');
    if (!confirmed) return;

    try {
      await deleteTicket(id);
      setTickets((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Erro ao excluir chamado.');
    }
  }

  function getPriorityBadgeStyle(priority: TicketPriority) {
    switch (priority) {
      case 'Alta':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      case 'Média':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Baixa':
      default:
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Barra Superior (Header) */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Logo lightText />

          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-300 hidden sm:inline">
              {userEmail}
            </span>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sair
            </button>
          </div>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="max-w-6xl w-full mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Bloco A — Formulário de Novo Chamado (Create) */}
        <section className="lg:col-span-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 sticky top-24">
            <div className="flex items-center gap-2 mb-4">
              <PlusCircle className="w-5 h-5 text-blue-600" />
              <h2 className="text-base font-semibold text-slate-900">
                Abrir Novo Chamado
              </h2>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Título do Problema
                </label>
                <input
                  type="text"
                  required
                  minLength={3}
                  maxLength={150}
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  placeholder="Ex: Erro ao emitir nota fiscal"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Descrição Detalhada
                </label>
                <textarea
                  required
                  minLength={5}
                  maxLength={2000}
                  rows={4}
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  placeholder="Descreva o erro, mensagem exibida e impacto..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Anexo (Print do erro)
                </label>
                <label className="flex items-center justify-center gap-2 w-full px-3 py-2.5 border border-dashed border-slate-300 rounded-lg text-sm text-slate-600 hover:bg-slate-50 cursor-pointer transition">
                  <ImagePlus className="w-4 h-4 text-slate-500" />
                  <span className="truncate">
                    {anexo ? anexo.name : 'Selecionar .png, .jpg ou .jpeg'}
                  </span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".png,.jpg,.jpeg,image/png,image/jpeg"
                    onChange={(e) => setAnexo(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
              </div>

              {formError && (
                <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg p-2.5">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium text-sm rounded-lg inline-flex items-center justify-center gap-2 transition cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Analisando com IA...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Registrar Chamado
                  </>
                )}
              </button>
            </form>
          </div>
        </section>

        {/* Bloco B — Lista de Chamados (Read, Update, Delete) */}
        <section className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Chamados Registrados ({tickets.length})
            </h2>
          </div>

          {loadingList ? (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
              Carregando chamados...
            </div>
          ) : tickets.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
              <p className="text-sm font-medium text-slate-700">
                Nenhum chamado aberto ainda.
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Utilize o formulário ao lado para criar o primeiro ticket e testar a triagem por IA.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {tickets.map((ticket) => (
                <article
                  key={ticket.id}
                  className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 transition hover:border-slate-300"
                >
                  {/* Topo do Card: Título + Badges IA */}
                  <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                    <h3 className="text-base font-semibold text-slate-900">
                      {ticket.titulo}
                    </h3>

                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                        {ticket.ia_categoria}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border ${getPriorityBadgeStyle(
                          ticket.ia_prioridade
                        )}`}
                      >
                        Prioridade {ticket.ia_prioridade}
                      </span>
                    </div>
                  </div>

                  {/* Resumo Gerado pela IA */}
                  <div className="flex items-start gap-2 bg-blue-50/70 border border-blue-100 rounded-lg px-3 py-2 mb-3">
                    <Sparkles className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <p className="text-xs text-blue-950">
                      <span className="font-semibold">Resumo IA:</span> {ticket.ia_resumo}
                    </p>
                  </div>

                  {/* Descrição original */}
                  <p className="text-sm text-slate-600 whitespace-pre-line mb-4">
                    {ticket.descricao}
                  </p>

                  {/* Rodapé do Card: Anexo + Seletor Status (Update) + Excluir (Delete) */}
                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      {ticket.anexo_url ? (
                        <a
                          href={ticket.anexo_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-800"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          Ver Print
                        </a>
                      ) : (
                        <span className="text-xs text-slate-400">Sem print anexado</span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        aria-label="Status do chamado"
                        value={ticket.status}
                        onChange={(e) =>
                          handleStatusChange(ticket.id, e.target.value as TicketStatus)
                        }
                        className="text-xs font-medium rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="Aberto">Aberto</option>
                        <option value="Em Andamento">Em Andamento</option>
                        <option value="Resolvido">Resolvido</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => handleDelete(ticket.id)}
                        title="Excluir chamado"
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

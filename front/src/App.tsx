import React, { useState, useEffect } from 'react';
import { Shield, AlertTriangle, Home, Activity, Clock, Users, Lock, Sparkles, Loader2, LogOut, Phone } from 'lucide-react';

// ============================================================================
// 1. CONFIGURAÇÕES SUPABASE E GEMINI IA (COM MOCKS PARA VISUALIZAÇÃO)
// ============================================================================
// NOTA PARA USO LOCAL: Descomente as importações abaixo e apague os mocks.
import { supabase } from '@supabase/supabase-js/dist/index.cjs';
import { Caso } from '../../core/domain_A/c';
import { Abrigo } from '../../core/domain_B/abrigo';

const apiKey = ""; 


// ============================================================================
// 2. INTERFACES DE UI
// ============================================================================

interface CasoUI {
  id: number;
  vitimaId: number;
  descricaoFatos: string;
  grauRisco?: string;
}

interface AbrigoUI {
  id: string;
  nome: string;
  vagasDisponiveis: number;
  TaxaOcupacao: number;
  estaLotado: boolean;
}

interface MedidaUI {
    id: number;
    tipo: string;
    ativa: boolean;
}

// ============================================================================
// 3. FUNÇÕES MAPPER 
// ============================================================================

const mapDBCasoToDomain = (dbCaso: any): CasoUI => ({
  id: dbCaso.id_ocorrencia,
  vitimaId: dbCaso.id_vitima,
  descricaoFatos: dbCaso.descricao,
  grauRisco: dbCaso.grau_risco
});

const mapDBAbrigoToDomain = (dbAbrigo: any): AbrigoUI => ({
  id: dbAbrigo.id_abrigo.toString(),
  nome: dbAbrigo.nome,
  vagasDisponiveis: dbAbrigo.vagas_disponiveis,
  TaxaOcupacao: ((dbAbrigo.capacidade - dbAbrigo.vagas_disponiveis) / dbAbrigo.capacidade) * 100,
  estaLotado: dbAbrigo.vagas_disponiveis <= 0
});

const mapDBMedidaToDomain = (dbMedida: any): MedidaUI => ({
    id: dbMedida.id_medida,
    tipo: dbMedida.tipo,
    ativa: dbMedida.ativa
});

// ============================================================================
// 4. COMPONENTES DO SISTEMA
// ============================================================================

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [profissionalLogado, setProfissionalLogado] = useState<any>(null);
  const [telaAtiva, setTelaAtiva] = useState<'profissional' | 'abrigo' | 'vitima'>('profissional');

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) carregarPerfilProfissional(session.user.id);
      else setLoadingAuth(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) carregarPerfilProfissional(session.user.id);
      else setProfissionalLogado(null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const carregarPerfilProfissional = async (userId: string) => {
    const { data, error } = await supabase
      .from('profissional')
      .select()
      .eq('user_id', userId)
      .single();
    
    if (data && !error) {
      setProfissionalLogado(data);
      setTelaAtiva('profissional'); // Entra por defeito na área profissional
    } else {
      setProfissionalLogado(null);
      setTelaAtiva('vitima'); // Força e encaminha para a área restrita da vítima
    }
    setLoadingAuth(false);
  };

  if (loadingAuth) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-50"><Loader2 className="animate-spin text-indigo-600 w-10 h-10" /></div>;
  }

  if (!session) {
    return <TelaLogin />;
  }

  // --- TELA DE LOGIN ---
  function TelaLogin() {
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [erro, setErro] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true);
      const { data, error } = await supabase.auth.signInWithPassword({ email, password: senha });
      
      if (error) {
        setErro(error.message);
      } else if (data?.session) {
        // Como o Mock do onAuthStateChange não dispara eventos reais contínuos,
        // forçamos a atualização do estado da aplicação manualmente aqui.
        setSession(data.session);
        carregarPerfilProfissional(data.session.user.id);
      }
      setLoading(false);
    };

    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 space-y-6">
          <div className="text-center">
            <div className="bg-indigo-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Shield className="text-white" size={32} />
            </div>
            <h2 className="text-2xl font-bold text-slate-800">Caminho Seguro</h2>
            <p className="text-slate-500 text-sm mt-2">Acesso restrito para profissionais e utentes.</p>
          </div>

          <div className="bg-indigo-50 border border-indigo-100 p-3 rounded-lg text-xs text-indigo-800 text-center">
            <b>Dica de Teste:</b><br/>
            - Usa um email com a palavra <b>"vitima"</b> (ex: <i>vitima@teste.com</i>) para testar o acesso restrito da utente.<br/>
            - Usa outro email qualquer para testar o acesso do profissional.
          </div>
          
          <form onSubmit={handleLogin} className="space-y-4 mt-8">
            {erro && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm text-center font-medium">{erro}</div>}
            <div>
              <label className="text-sm font-medium text-slate-700 block mb-1">E-mail</label>
              <input 
                type="email" value={email} onChange={e => setEmail(e.target.value)} required
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 block mb-1">Palavra-passe</label>
              <input 
                type="password" value={senha} onChange={e => setSenha(e.target.value)} required
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:outline-none"
              />
            </div>
            <button 
              type="submit" disabled={loading}
              className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-md transition-colors flex justify-center items-center gap-2"
            >
              {loading ? <Loader2 className="animate-spin" /> : <><Lock size={18}/> Iniciar Sessão</>}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // --- TELA 1: DASHBOARD DO PROFISSIONAL ---
  const ProfissionalDashboard = () => {
    const [casos, setCasos] = useState<CasoUI[]>([]);
    const [loadingDados, setLoadingDados] = useState(true);
    const [analiseIA, setAnaliseIA] = useState<{ [key: number]: string }>({});
    const [carregandoIA, setCarregandoIA] = useState<{ [key: number]: boolean }>({});

    useEffect(() => {
      async function fetchCasos() {
        if (!profissionalLogado) return;
        
        const { data, error } = await supabase
          .from('ocorrencia')
          .select()
          .eq('atendimento.id_profissional', profissionalLogado.id_profissional);
        
        if (data && !error) {
          setCasos((data as any[]).map(mapDBCasoToDomain));
        }
        setLoadingDados(false);
      }
      fetchCasos();
    }, []);

    const acionarGemini = async (caso: CasoUI) => {
      setCarregandoIA(prev => ({ ...prev, [caso.id]: true }));
      try {
        const resultado = await fetchGeminiAnalysis(caso.descricaoFatos); 
        setAnaliseIA(prev => ({ ...prev, [caso.id]: resultado }));
      } catch (err: any) {
        setAnaliseIA(prev => ({ ...prev, [caso.id]: "Erro: " + err.message }));
      } finally {
        setCarregandoIA(prev => ({ ...prev, [caso.id]: false }));
      }
    };

    return (
      <div className="p-6 max-w-6xl mx-auto space-y-6 animate-in fade-in">
        <div className="flex flex-col md:flex-row md:items-center justify-between bg-white p-6 rounded-2xl border border-slate-200 shadow-sm gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              <Activity className="text-indigo-600" /> Gestão de Casos Atribuídos
            </h2>
          </div>
          <div className="bg-slate-100 px-4 py-2 rounded-xl flex flex-col items-end">
             <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Logado Como</span>
             <span className="text-sm font-semibold text-slate-800">{profissionalLogado?.nome}</span>
             <span className="text-xs text-indigo-600 font-medium">{profissionalLogado?.especialidade}</span>
          </div>
        </div>

        {loadingDados ? (
          <div className="flex justify-center py-12"><Loader2 className="animate-spin text-indigo-500 w-8 h-8" /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {casos.map(caso => (
              <div key={caso.id} className="p-6 rounded-2xl border-l-4 shadow-sm bg-white border-slate-800">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-lg text-slate-800">Ocorrência #{caso.id}</h3>
                    <p className="text-xs font-mono text-slate-500">Vítima ID: {caso.vitimaId}</p>
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full uppercase border border-slate-200 text-slate-700">
                    Risco {caso.grauRisco}
                  </span>
                </div>

                <div className="text-slate-700 text-sm mb-4 bg-white/60 p-4 rounded-xl border border-slate-100/50">
                  <p className="font-medium text-slate-800 mb-1">Relato dos Fatos:</p>
                  "{caso.descricaoFatos}"
                </div>

                {/* IA GEMINI */}
                <div className="mt-4">
                  {!analiseIA[caso.id] && !carregandoIA[caso.id] ? (
                    <button onClick={() => acionarGemini(caso)} className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-sm font-medium py-3 rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md shadow-indigo-200">
                      <Sparkles size={16} /> Analisar Risco com IA
                    </button>
                  ) : carregandoIA[caso.id] ? (
                    <div className="w-full flex items-center justify-center gap-2 bg-slate-100 text-slate-500 text-sm font-medium py-3 rounded-xl">
                      <Loader2 className="animate-spin" size={16} /> Processando relato...
                    </div>
                  ) : (
                    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-5 rounded-xl border border-indigo-100">
                      <h4 className="text-xs font-bold text-indigo-800 uppercase flex items-center gap-1 mb-2">
                        <Sparkles size={14}/> Parecer Técnico (IA)
                      </h4>
                      <div className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed space-y-2">
                        {analiseIA[caso.id]}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  // --- TELA 2: GESTÃO DE ABRIGOS ---
  const AbrigoGestao = () => {
    const [abrigos, setAbrigos] = useState<AbrigoUI[]>([]);

    useEffect(() => {
      async function fetchAbrigos() {
        const { data } = await supabase.from('abrigo').select();
        if (data) {
          setAbrigos((data as any[]).map(mapDBAbrigoToDomain));
        }
      }
      fetchAbrigos();
    }, []);

    return (
      <div className="p-6 max-w-6xl mx-auto space-y-6 animate-in fade-in">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Home className="text-indigo-600" /> Rede Habitacional Sigilosa
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {abrigos.map(abrigo => (
            <div key={abrigo.id} className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-bold text-slate-800">{abrigo.nome}</h3>
                {abrigo.estaLotado && (
                  <span className="flex items-center gap-1 text-xs font-bold text-red-600 bg-red-50 px-2 py-1 rounded">
                    <AlertTriangle size={14}/> LOTADO
                  </span>
                )}
              </div>
              
              <p className="text-sm text-slate-500 mb-6 flex items-center gap-2">
                <Users size={16}/> {abrigo.vagasDisponiveis} vagas disponíveis
              </p>
              
              <div className="w-full bg-slate-100 rounded-full h-3 mb-2 overflow-hidden">
                <div 
                  className={`h-3 rounded-full transition-all duration-500 ${abrigo.estaLotado ? 'bg-red-500' : 'bg-indigo-500'}`}
                  style={{ width: `${abrigo.TaxaOcupacao}%` }}
                ></div>
              </div>

              <button 
                disabled={abrigo.estaLotado}
                className="w-full mt-6 py-3 rounded-xl font-medium transition-colors disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed bg-slate-900 text-white hover:bg-slate-800"
              >
                {abrigo.estaLotado ? 'Capacidade Máxima Atingida' : 'Alocar Vítima Neste Abrigo'}
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // --- TELA 3: PORTAL DA VÍTIMA (Visualização Protegida) ---
  const VitimaPortal = () => {
    const [medidas, setMedidas] = useState<MedidaUI[]>([]);
    const [emEmergencia, setEmEmergencia] = useState(false);

    useEffect(() => {
      async function fetchMedidas() {
         // Na vida real, o RLS do Supabase faria esse filtro automaticamente pelo Auth da Vítima
         const { data } = await supabase.from('medida').select();
         if (data) {
             setMedidas((data as any[]).map(mapDBMedidaToDomain));
         }
      }
      fetchMedidas();
    }, []);

    const handlePanico = () => {
      setEmEmergencia(true);
      setTimeout(() => setEmEmergencia(false), 5000);
    };

    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 animate-in fade-in">
        <div className="max-w-md w-full space-y-8">
          
          <div className="text-center">
            <Shield className="mx-auto h-12 w-12 text-slate-300 mb-4" />
            <h2 className="text-xl font-medium text-slate-700">Área Segura</h2>
            <p className="text-sm text-slate-500 mt-2">Visão simplificada para a utente.</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-4">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Suas Medidas Protetivas</h3>
            
            {medidas.length === 0 && (
              <p className="text-sm text-slate-500 text-center py-4">Nenhuma medida ativa no momento.</p>
            )}

            {medidas.map((medida) => (
              <div key={medida.id} className="flex flex-col p-4 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="text-slate-400" size={16} />
                    <span className="text-sm font-bold text-slate-700">{medida.tipo}</span>
                  </div>
                  {medida.ativa ? (
                    <span className="text-xs font-bold px-2 py-1 bg-green-100 text-green-700 rounded border border-green-200">Vigente</span>
                  ) : (
                    <span className="text-xs font-bold px-2 py-1 bg-red-100 text-red-700 rounded border border-red-200">Vencida</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <button 
            onClick={handlePanico}
            className={`w-full py-6 rounded-2xl font-bold text-white shadow-xl transition-all transform active:scale-95 flex flex-col items-center justify-center gap-2 ${emEmergencia ? 'bg-red-700 animate-pulse scale-105' : 'bg-red-600 hover:bg-red-700 hover:shadow-red-500/30'}`}
          >
            <AlertTriangle size={32} />
            {emEmergencia ? 'AJUDA A CAMINHO' : 'BOTÃO DE PÂNICO'}
          </button>

          {emEmergencia && (
            <div className="text-center bg-red-50 text-red-800 p-4 rounded-xl border border-red-100 animate-in slide-in-from-bottom-4">
              <p className="text-sm font-semibold mb-1">A Polícia de Segurança Pública foi acionada.</p>
              <p className="text-xs">A sua localização foi enviada à viatura mais próxima.</p>
            </div>
          )}

          <div className="text-center pt-8">
            <button className="text-slate-400 hover:text-slate-600 transition-colors text-sm flex items-center justify-center gap-2 w-full">
              <Phone size={14} /> Ligar 112 (Emergência Nacional)
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans pb-12">
      <nav className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <Shield className="text-white" size={20} />
          </div>
          <span className="font-bold text-xl tracking-tight text-slate-800 hidden sm:block">Caminho Seguro</span>
        </div>
        
        <div className="flex gap-2 bg-slate-100 p-1 rounded-xl">
          {/* RENDERIZAÇÃO CONDICIONAL: Separação total de acessos entre Profissional e Vítima */}
          {profissionalLogado ? (
            <>
              <button onClick={() => setTelaAtiva('profissional')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${telaAtiva === 'profissional' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                Profissionais
              </button>
              <button onClick={() => setTelaAtiva('abrigo')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${telaAtiva === 'abrigo' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                Abrigos
              </button>
            </>
          ) : (
            <button onClick={() => setTelaAtiva('vitima')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${telaAtiva === 'vitima' ? 'bg-red-50 text-red-700 shadow-sm' : 'text-slate-500 hover:text-red-600'}`}>
              Área da Vítima
            </button>
          )}
        </div>

        <button onClick={async () => { await supabase.auth.signOut(); setSession(null); setProfissionalLogado(null); }} className="text-slate-400 hover:text-red-600 p-2 rounded-lg">
          <LogOut size={20} />
        </button>
      </nav>

      <main className="pt-6">
        {telaAtiva === 'profissional' && profissionalLogado && <ProfissionalDashboard />}
        {telaAtiva === 'abrigo' && profissionalLogado && <AbrigoGestao />}
        {telaAtiva === 'vitima' && !profissionalLogado && <VitimaPortal />}
      </main>
    </div>
  );
}
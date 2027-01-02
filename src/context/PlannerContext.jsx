import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import { useAuth } from "./AuthContext";

import {
  observarDados,
  salvarDados,
} from "../firebase/firestore";

const PlannerContext = createContext();

export const configuracoesPadrao = {
  tema: "escuro",
  corDestaque: "#2DD4BF",
  primeiroDiaSemana: "segunda",
  formatoHora: "24h",
  horaInicio: 7,
  horaFim: 23,
  modoCompacto: false,
};

const perfilPadrao = {
  nome: "",
  curso: "Sistemas de Informação",
  campus: "Crateús",
  semestre: "",
};

// IDs únicos mesmo criando vários itens no mesmo milissegundo
// (Date.now() sozinho podia repetir). IDs antigos (números) continuam
// funcionando: as comparações do app já usam String(id).
function gerarId() {
  if (window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random()
    .toString(36)
    .slice(2)}`;
}

export function PlannerProvider({ children }) {
  const {
    usuario,
    carregando: carregandoAuth,
  } = useAuth();

  const [perfil, setPerfil] = useState(perfilPadrao);
  const [materias, setMaterias] = useState([]);
  const [tarefas, setTarefas] = useState([]);
  const [notas, setNotas] = useState([]);

  const [configuracoes, setConfiguracoes] =
    useState(configuracoesPadrao);

  const [erro, setErro] = useState("");

  // Para qual usuário os dados atuais foram carregados. Evita salvar
  // os dados de uma conta por cima da outra ao trocar de login.
  const [carregadoParaUid, setCarregadoParaUid] =
    useState(null);

  // Última versão conhecida como salva no Firestore (JSON). É o que
  // impede o loop salvar → snapshot → salvar → snapshot... que
  // queimava escrita no Firestore sem nenhuma mudança real.
  const ultimoSincronizado = useRef(null);

  const dadosCarregados =
    Boolean(usuario) &&
    carregadoParaUid === usuario.uid;

  useEffect(() => {
    if (carregandoAuth || !usuario) {
      return;
    }

    const cancelar = observarDados(
      usuario.uid,
      (dados) => {
        const normalizados = {
          perfil: {
            ...perfilPadrao,
            ...(dados.perfil || {}),
          },
          materias: dados.materias || [],
          tarefas: dados.tarefas || [],
          notas: dados.notas || [],
          configuracoes: {
            ...configuracoesPadrao,
            ...(dados.configuracoes || {}),
          },
        };

        ultimoSincronizado.current =
          JSON.stringify(normalizados);

        setPerfil(normalizados.perfil);
        setMaterias(normalizados.materias);
        setTarefas(normalizados.tarefas);
        setNotas(normalizados.notas);
        setConfiguracoes(
          normalizados.configuracoes
        );

        setCarregadoParaUid(usuario.uid);
        setErro("");
      },
      () => {
        setErro(
          "Não foi possível carregar seus dados. Verifique sua conexão e recarregue a página."
        );
      }
    );

    return cancelar;
  }, [usuario, carregandoAuth]);

  // Salvamento automático (com uma pequena espera para agrupar
  // mudanças rápidas em uma escrita só).
  useEffect(() => {
    if (!dadosCarregados) {
      return;
    }

    const dados = {
      perfil,
      materias,
      tarefas,
      notas,
      configuracoes,
    };

    const serializado = JSON.stringify(dados);

    if (
      serializado ===
      ultimoSincronizado.current
    ) {
      return;
    }

    const temporizador = setTimeout(
      async () => {
        try {
          await salvarDados(usuario.uid, dados);

          ultimoSincronizado.current =
            serializado;

          setErro("");
        } catch (error) {
          console.error(
            "Erro ao salvar dados:",
            error
          );

          setErro(
            "Não foi possível salvar suas alterações. Verifique sua conexão."
          );
        }
      },
      600
    );

    return () => clearTimeout(temporizador);
  }, [
    perfil,
    materias,
    tarefas,
    notas,
    configuracoes,
    usuario,
    dadosCarregados,
  ]);

  // Marca um campo como já sincronizado após um salvamento direto
  // (perfil/configurações), para o salvamento automático não repetir.
  function marcarSincronizado(campo, valor) {
    if (!ultimoSincronizado.current) return;

    try {
      const dados = JSON.parse(
        ultimoSincronizado.current
      );

      dados[campo] = valor;

      ultimoSincronizado.current =
        JSON.stringify(dados);
    } catch {
      ultimoSincronizado.current = null;
    }
  }

  // =========================
  // MATÉRIAS
  // =========================

  function adicionarMateria(materia) {
    setMaterias((atual) => [
      ...atual,
      {
        ...materia,
        id: gerarId(),
      },
    ]);
  }

  function editarMateria(id, dadosAtualizados) {
    setMaterias((atual) =>
      atual.map((materia) =>
        String(materia.id) === String(id)
          ? {
              ...materia,
              ...dadosAtualizados,
              id: materia.id,
            }
          : materia
      )
    );
  }

  function removerMateria(id) {
    setMaterias((atual) =>
      atual.filter(
        (materia) =>
          String(materia.id) !== String(id)
      )
    );

    // Notas da matéria são removidas junto; tarefas continuam
    // existindo, só ficam sem matéria.
    setNotas((atual) =>
      atual.filter(
        (nota) =>
          String(nota.materiaId) !== String(id)
      )
    );

    setTarefas((atual) =>
      atual.map((tarefa) =>
        String(tarefa.materiaId) === String(id)
          ? { ...tarefa, materiaId: "" }
          : tarefa
      )
    );
  }

  // =========================
  // TAREFAS
  // =========================

  function adicionarTarefa(tarefa) {
    setTarefas((atual) => [
      ...atual,
      {
        concluida: false,
        ...tarefa,
        id: gerarId(),
      },
    ]);
  }

  function alternarTarefa(id) {
    setTarefas((atual) =>
      atual.map((tarefa) =>
        String(tarefa.id) === String(id)
          ? {
              ...tarefa,
              concluida: !tarefa.concluida,
            }
          : tarefa
      )
    );
  }

  function removerTarefa(id) {
    setTarefas((atual) =>
      atual.filter(
        (tarefa) =>
          String(tarefa.id) !== String(id)
      )
    );
  }

  function editarTarefa(id, dadosAtualizados) {
    setTarefas((atual) =>
      atual.map((tarefa) =>
        String(tarefa.id) === String(id)
          ? {
              ...tarefa,
              ...dadosAtualizados,
              id: tarefa.id,
            }
          : tarefa
      )
    );
  }

  // =========================
  // NOTAS
  // =========================

  function adicionarNota(nota) {
    setNotas((atual) => [
      ...atual,
      {
        ...nota,
        id: gerarId(),
      },
    ]);
  }

  function editarNota(id, dadosAtualizados) {
    setNotas((atual) =>
      atual.map((nota) =>
        String(nota.id) === String(id)
          ? {
              ...nota,
              ...dadosAtualizados,
              id: nota.id,
            }
          : nota
      )
    );
  }

  function removerNota(id) {
    setNotas((atual) =>
      atual.filter(
        (nota) =>
          String(nota.id) !== String(id)
      )
    );
  }

  // =========================
  // PERFIL
  // =========================

  async function salvarPerfil(dados) {
    if (!usuario) {
      throw new Error("Usuário não está logado.");
    }

    await salvarDados(usuario.uid, {
      perfil: dados,
    });

    marcarSincronizado("perfil", dados);
    setPerfil(dados);
  }

  // =========================
  // CONFIGURAÇÕES
  // =========================

  async function salvarConfiguracoes(
    novasConfiguracoes
  ) {
    if (!usuario) {
      throw new Error("Usuário não está logado.");
    }

    await salvarDados(usuario.uid, {
      configuracoes: novasConfiguracoes,
    });

    marcarSincronizado(
      "configuracoes",
      novasConfiguracoes
    );

    setConfiguracoes(novasConfiguracoes);
  }

  // Sem login, expõe os padrões (nunca os dados da conta anterior).
  const logado = Boolean(usuario);

  return (
    <PlannerContext.Provider
      value={{
        perfil: logado ? perfil : perfilPadrao,
        materias: logado ? materias : [],
        tarefas: logado ? tarefas : [],
        notas: logado ? notas : [],
        configuracoes: logado
          ? configuracoes
          : configuracoesPadrao,

        salvarPerfil,
        salvarConfiguracoes,

        // Enquanto os dados desta conta não chegam (ex.: logo após
        // trocar de login), mostra "carregando" em vez de dados velhos.
        carregando:
          carregandoAuth ||
          (logado && !dadosCarregados && !erro),
        erro,

        adicionarMateria,
        editarMateria,
        removerMateria,

        adicionarTarefa,
        alternarTarefa,
        removerTarefa,
        editarTarefa,

        adicionarNota,
        editarNota,
        removerNota,
      }}
    >
      {children}
    </PlannerContext.Provider>
  );
}

export function usePlanner() {
  return useContext(PlannerContext);
}

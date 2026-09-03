import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { useAuth } from "./AuthContext";

import {
  observarDados,
  salvarDados,
} from "../firebase/firestore";

const PlannerContext = createContext();

const configuracoesPadrao = {
  tema: "escuro",
  corDestaque: "#8b5cf6",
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

  const [carregando, setCarregando] = useState(true);
  const [dadosCarregados, setDadosCarregados] =
    useState(false);

  useEffect(() => {
    if (carregandoAuth) return;

    if (!usuario) {
      setMaterias([]);
      setTarefas([]);
      setNotas([]);
      setPerfil(perfilPadrao);
      setConfiguracoes(configuracoesPadrao);

      setDadosCarregados(false);
      setCarregando(false);

      return;
    }

    setCarregando(true);
    setDadosCarregados(false);

    console.log(
      "☁️ Conectando ao Firestore..."
    );

    const cancelar = observarDados(
      usuario.uid,
      (dados) => {
        console.log(
          "📦 Dados recebidos:",
          dados
        );

        setMaterias(dados.materias || []);
        setTarefas(dados.tarefas || []);
        setNotas(dados.notas || []);

        setPerfil(
          dados.perfil || perfilPadrao
        );

        setConfiguracoes({
          ...configuracoesPadrao,
          ...(dados.configuracoes || {}),
        });

        setDadosCarregados(true);
        setCarregando(false);
      }
    );

    return () => {
      console.log(
        "🔌 Desconectando do Firestore..."
      );

      cancelar();
    };
  }, [usuario, carregandoAuth]);

  useEffect(() => {
    if (
      !usuario ||
      carregandoAuth ||
      carregando ||
      !dadosCarregados
    ) {
      return;
    }

    async function salvar() {
      try {
        console.log(
          "💾 Salvando dados..."
        );

        await salvarDados(usuario.uid, {
          perfil,
          materias,
          tarefas,
          notas,
          configuracoes,
        });

        console.log(
          "✅ Dados salvos!"
        );
      } catch (error) {
        console.error(
          "❌ Erro ao salvar dados:",
          error
        );
      }
    }

    salvar();
  }, [
    perfil,
    materias,
    tarefas,
    notas,
    configuracoes,
    usuario,
    carregandoAuth,
    carregando,
    dadosCarregados,
  ]);

  // =========================
  // MATÉRIAS
  // =========================

  function adicionarMateria(materia) {
    setMaterias((atual) => [
      ...atual,
      {
        id: Date.now(),
        ...materia,
      },
    ]);
  }

  function editarMateria(
    id,
    dadosAtualizados
  ) {
    setMaterias((atual) =>
      atual.map((materia) =>
        materia.id === id
          ? {
              ...materia,
              ...dadosAtualizados,
            }
          : materia
      )
    );
  }

  function removerMateria(id) {
    setMaterias((atual) =>
      atual.filter(
        (materia) =>
          materia.id !== id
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
        id: Date.now(),
        concluida: false,
        ...tarefa,
      },
    ]);
  }

  function alternarTarefa(id) {
    setTarefas((atual) =>
      atual.map((tarefa) =>
        tarefa.id === id
          ? {
              ...tarefa,
              concluida:
                !tarefa.concluida,
            }
          : tarefa
      )
    );
  }

  function removerTarefa(id) {
    setTarefas((atual) =>
      atual.filter(
        (tarefa) =>
          tarefa.id !== id
      )
    );
  }

  function editarTarefa(
    id,
    dadosAtualizados
  ) {
    setTarefas((atual) =>
      atual.map((tarefa) =>
        tarefa.id === id
          ? {
              ...tarefa,
              ...dadosAtualizados,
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
        id: Date.now(),
        ...nota,
      },
    ]);
  }

  function removerNota(id) {
    setNotas((atual) =>
      atual.filter(
        (nota) =>
          nota.id !== id
      )
    );
  }

  // =========================
  // PERFIL
  // =========================

  async function salvarPerfil(dados) {
    if (!usuario) {
      console.error(
        "❌ Usuário não está logado."
      );

      return;
    }

    try {
      await salvarDados(
        usuario.uid,
        {
          perfil: dados,
        }
      );

      setPerfil(dados);

      console.log(
        "✅ Perfil salvo no Firebase!"
      );
    } catch (error) {
      console.error(
        "❌ Erro ao salvar perfil:",
        error
      );

      throw error;
    }
  }

  // =========================
  // CONFIGURAÇÕES
  // =========================

  async function salvarConfiguracoes(
    novasConfiguracoes
  ) {
    if (!usuario) {
      console.error(
        "❌ Usuário não está logado."
      );

      return;
    }

    try {
      setConfiguracoes(
        novasConfiguracoes
      );

      await salvarDados(
        usuario.uid,
        {
          configuracoes:
            novasConfiguracoes,
        }
      );

      console.log(
        "✅ Configurações salvas!"
      );
    } catch (error) {
      console.error(
        "❌ Erro ao salvar configurações:",
        error
      );

      throw error;
    }
  }

  return (
    <PlannerContext.Provider
      value={{
        perfil,
        materias,
        tarefas,
        notas,
        configuracoes,

        salvarPerfil,
        salvarConfiguracoes,

        carregando,

        adicionarMateria,
        editarMateria,
        removerMateria,

        adicionarTarefa,
        alternarTarefa,
        removerTarefa,
        editarTarefa,

        adicionarNota,
        removerNota,
      }}
    >
      {children}
    </PlannerContext.Provider>
  );
}

export function usePlanner() {
  return useContext(
    PlannerContext
  );
}
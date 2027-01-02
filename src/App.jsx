import { Suspense, lazy } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import AppLayout from "./components/AppLayout";

import Login from "./pages/Login";
import Register from "./pages/Register";

// Páginas internas carregadas sob demanda (code-splitting):
// quem cai na tela de login não baixa o app inteiro de uma vez.
const Home = lazy(() => import("./pages/Home"));
const Schedule = lazy(() => import("./pages/Schedule"));
const Subjects = lazy(() => import("./pages/Subjects"));
const Tasks = lazy(() => import("./pages/Tasks"));
const Grades = lazy(() => import("./pages/Grades"));
const Settings = lazy(() => import("./pages/Settings"));
const Profile = lazy(() => import("./pages/Profile"));

import { PlannerProvider } from "./context/PlannerContext";
import { AuthProvider } from "./context/AuthContext";
import { SettingsProvider } from "./context/SettingsContext";

function CarregandoPagina() {
  return (
    <div className="page" role="status">
      <h2>Carregando...</h2>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <PlannerProvider>
        <SettingsProvider>
          {/* basename acompanha a base do Vite (GitHub Pages usa
              /planner-universitario/; em dev, a raiz). */}
          <BrowserRouter basename={import.meta.env.BASE_URL}>
            <Suspense fallback={<CarregandoPagina />}>
              <Routes>
                <Route path="/login" element={<Login />} />

                <Route path="/cadastro" element={<Register />} />

                <Route element={<ProtectedRoute />}>
                  <Route element={<AppLayout />}>
                    <Route path="/" element={<Home />} />

                    <Route path="/horarios" element={<Schedule />} />

                    <Route path="/materias" element={<Subjects />} />

                    <Route path="/tarefas" element={<Tasks />} />

                    <Route path="/notas" element={<Grades />} />

                    <Route path="/perfil" element={<Profile />} />

                    <Route
                      path="/configuracoes"
                      element={<Settings />}
                    />
                  </Route>
                </Route>

                {/* Qualquer endereço desconhecido volta para o início
                    (que redireciona para o login se não estiver logado). */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </SettingsProvider>
      </PlannerProvider>
    </AuthProvider>
  );
}

export default App;

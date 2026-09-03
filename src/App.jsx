import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import AppLayout from "./components/AppLayout";

import Home from "./pages/Home";
import Schedule from "./pages/Schedule";
import Subjects from "./pages/Subjects";
import Tasks from "./pages/Tasks";
import Grades from "./pages/Grades";
import Settings from "./pages/Settings";
import Profile from "./pages/Profile";

import Login from "./pages/Login";
import Register from "./pages/Register";

import { PlannerProvider } from "./context/PlannerContext";
import { AuthProvider } from "./context/AuthContext";
import { SettingsProvider } from "./context/SettingsContext";

function App() {
  return (
    <AuthProvider>
      <PlannerProvider>
        <SettingsProvider>
          <BrowserRouter>
            <Routes>

              <Route
                path="/login"
                element={<Login />}
              />

              <Route
                path="/cadastro"
                element={<Register />}
              />

              <Route element={<ProtectedRoute />}>
                <Route element={<AppLayout />}>

                  <Route
                    path="/"
                    element={<Home />}
                  />

                  <Route
                    path="/horarios"
                    element={<Schedule />}
                  />

                  <Route
                    path="/materias"
                    element={<Subjects />}
                  />

                  <Route
                    path="/tarefas"
                    element={<Tasks />}
                  />

                  <Route
                    path="/notas"
                    element={<Grades />}
                  />

                  <Route
                    path="/perfil"
                    element={<Profile />}
                  />

                  <Route
                    path="/configuracoes"
                    element={<Settings />}
                  />

                </Route>
              </Route>

            </Routes>
          </BrowserRouter>
        </SettingsProvider>
      </PlannerProvider>
    </AuthProvider>
  );
}

export default App;
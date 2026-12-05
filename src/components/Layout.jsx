
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import {
  Utensils,
  LayoutDashboard,
  Apple,
  ClipboardList,
  Target,
  ShieldCheck,
  LogOut
} from 'lucide-react'

export default function Layout() {
  const { perfil, isAdmin, logout } = useAuth()

  async function handleLogout() {
    try {
      await logout()
    } catch {
      alert('Não foi possível sair.')
    }
  }

  return (
    <div className="app-layout">

      <aside className="sidebar">

        <div className="sidebar-logo">
          <Utensils size={28} />
          <h2>NutriControl</h2>
        </div>

        <div className="user-info">
          <strong>{perfil?.nome}</strong>
          <span>
            {isAdmin ? 'Administrador' : 'Usuário comum'}
          </span>
        </div>

        <nav className="sidebar-nav">

          <NavLink to="/dashboard">
            <LayoutDashboard size={20} />
            Dashboard
          </NavLink>

          <NavLink to="/alimentos">
            <Apple size={20} />
            Alimentos
          </NavLink>

          <NavLink to="/refeicoes">
            <ClipboardList size={20} />
            Refeições
          </NavLink>

          <NavLink to="/metas">
            <Target size={20} />
            Metas
          </NavLink>

          {isAdmin && (
            <NavLink to="/admin">
              <ShieldCheck size={20} />
              Administração
            </NavLink>
          )}

        </nav>

        <button
          className="logout-button"
          onClick={handleLogout}
        >
          <LogOut size={20} />
          Sair
        </button>

      </aside>

      <main className="main-content">
        <Outlet />
      </main>

    </div>
  )
}

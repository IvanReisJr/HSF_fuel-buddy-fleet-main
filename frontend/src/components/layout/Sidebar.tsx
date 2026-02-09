import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Truck, Fuel, Wrench, Receipt, LogOut, Users, KeyRound } from 'lucide-react';
import logoHsf from '@/assets/Associacao_Lar_Sao_Francisco.png';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/vehicles', icon: Truck, label: 'Veículos' },
  { href: '/fuel', icon: Fuel, label: 'Combustível' },
  { href: '/services', icon: Wrench, label: 'Serviços' },
  { href: '/expenses', icon: Receipt, label: 'Despesas' },
  { href: '/team', icon: Users, label: 'Equipe' },
  { href: '/change-password', icon: KeyRound, label: 'Alterar Senha' },
];

export function Sidebar() {
  const location = useLocation();
  const { user, signOut } = useAuth();

  const filteredNavItems = navItems.filter(item => {
    if (user?.role === 'DRIVER') {
      // Motoristas não veem Dashboard, Financeiro (Despesas) nem Equipe
      return !['/dashboard', '/expenses', '/team'].includes(item.href);
    }
    return true;
  });

  return (
    <aside className="hidden md:flex h-screen w-64 flex-col bg-sidebar border-r border-sidebar-border fixed left-0 top-0">
      <div className="flex items-center gap-3 px-6 py-5 border-b border-sidebar-border">
        <img src={logoHsf} alt="Logo Transportes HSF" className="h-12 w-12 rounded-lg object-contain bg-white" />
        <div>
          <h1 className="text-lg font-semibold text-sidebar-foreground">Transportes HSF</h1>
          <p className="text-xs text-sidebar-foreground/60">Gestão de Frota</p>
        </div>
      </div>
      
      <nav className="flex-1 px-3 py-4 space-y-1">
        {filteredNavItems.map((item) => {
          const isActive = location.pathname === item.href;
          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all',
                isActive
                  ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                  : 'text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent'
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-sidebar-border space-y-3">
        {user && (
          <div className="rounded-lg bg-sidebar-accent p-3">
            <p className="text-xs text-sidebar-foreground/60 mb-1">Logado como</p>
            <p className="text-sm font-medium text-sidebar-foreground truncate">{user.email || user.username}</p>
            {user.sede_nome && (
              <p className="text-xs text-sidebar-foreground/70 mt-1 truncate">Sede: {user.sede_nome}</p>
            )}
          </div>
        )}
        <Button 
          variant="ghost" 
          className="w-full justify-start text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent"
          onClick={signOut}
        >
          <LogOut className="h-4 w-4 mr-2" />
          Sair
        </Button>
      </div>
    </aside>
  );
}

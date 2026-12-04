import { NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export default function AdminNav() {
  const { user } = useAuth();
  const role = user?.role;
  const dept = user?.departmentId;

  const allLinks = [
    // Presidency Only
    { to: '/admin', label: 'Overview', end: true, roles: ['presidency'] },
    { to: '/admin/events', label: 'Manage Events', roles: ['presidency'] },
    { to: '/admin/complaints', label: 'Complaints', roles: ['presidency'] },
    { to: '/admin/partners', label: 'Partners', roles: ['presidency'] },
    { to: '/admin/executives', label: 'Executives', roles: ['presidency'] },
    { to: '/admin/departments', label: 'Departments', roles: ['presidency'] },
    { to: '/admin/content', label: 'Edit History', roles: ['presidency'] },
    
    // Presidency & Coordinator
    { to: '/admin/plans', label: 'Event Plans', roles: ['presidency', 'coordinator'] }, 
    { to: '/admin/finance', label: 'Finance', roles: ['presidency', 'coordinator'] }, 
    { to: '/admin/reports', label: 'Reports', roles: ['presidency', 'coordinator'] }, 
    
    // Shared Admin (Registrations & Bio-Data)
    { to: '/admin/registrations', label: 'Registrations', roles: ['presidency', 'coordinator', 'reg_admin', 'executive'], deptRestrict: ['Registration'] }, 
    { to: '/admin/biodata', label: 'Bio-Data', roles: ['presidency', 'coordinator', 'reg_admin', 'executive'], deptRestrict: ['Registration'] },
    
    // Prayer Requests
    { to: '/admin/prayer-requests', label: 'Prayer', roles: ['presidency', 'executive'], deptRestrict: ['Prayer'] },

    // Medical (NEW)
    { to: '/admin/medical', label: 'Medical Info', roles: ['presidency', 'executive'], deptRestrict: ['Medical', 'Health', 'Medical Team'] },
  ];

  const linksToShow = allLinks.filter(link => {
    if (!link.roles.includes(role)) return false;
    if (link.deptRestrict && role === 'executive' && !link.deptRestrict.includes(dept)) return false;
    return true;
  });

  return (
    <div className="bg-gray-100 border-b border-gray-200 mb-8 sticky top-[72px] z-30 shadow-sm w-full">
      <div className="max-w-7xl mx-auto overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']">
        <nav className="flex gap-6 py-4 px-4 min-w-max">
          {linksToShow.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end}
              className={({ isActive }) =>
                `whitespace-nowrap font-medium text-sm pb-1 border-b-2 transition-colors ${
                  isActive ? 'border-brand-orange text-brand-purple' : 'border-transparent text-gray-500 hover:text-brand-purple'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}
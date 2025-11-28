// src/pages/admin/UserManagement.tsx - SOLO SUPER ADMIN ✅
import { useState, useEffect } from 'react'
import { useAppContext } from '../../contexts/AppContext'
import { Link } from 'react-router-dom'

interface UserRole {
  id: string
  user_id: string
  branch_id: string
  role: string
  branches?: {
    name: string
  } | null
}

interface User {
  id: string
  email: string
  created_at: string
  user_roles?: UserRole[]
}

interface Branch {
  id: string
  name: string
}

export default function UserManagement() {
  const { supabase, user } = useAppContext() // 🔴 Cambiado: Usar user directamente
  const [users, setUsers] = useState<User[]>([])
  const [branches, setBranches] = useState<Branch[]>([])
  const [loading, setLoading] = useState(true)
  const [checkingPermissions, setCheckingPermissions] = useState(true)
  const [selectedUser, setSelectedUser] = useState<string | null>(null)

  // 🆕 Verificar si es SUPER ADMIN
  const isSuperAdmin = user?.email === 'diarionoticias9@gmail.com'

  useEffect(() => {
    const timer = setTimeout(() => setCheckingPermissions(false), 50)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!checkingPermissions && isSuperAdmin) {
      loadUsers()
      loadBranches()
    }
  }, [checkingPermissions, isSuperAdmin])

  const loadBranches = async () => {
    try {
      const { data, error } = await supabase
        .from('branches')
        .select('id, name')
        .order('name')
      
      if (error) throw error
      setBranches(data || [])
    } catch (error) {
      console.error('Error loading branches:', error)
    }
  }

  const loadUsers = async () => {
    type SupabaseRole = {
      id: string
      user_id: string
      branch_id: string
      role: string
      branches: { name: string } | { name: string }[] | null
    }

    try {
      setLoading(true)

      const { data: usersData, error: usersError } = await supabase
        .from('user_list')
        .select('id, email, created_at')
        .order('created_at', { ascending: false })

      if (usersError) throw usersError

      const { data: rolesData, error: rolesError } = await supabase
        .from('user_branch_roles')
        .select('id, user_id, branch_id, role, branches(name)')

      if (rolesError) throw rolesError

      const normalizedRoles: UserRole[] = ((rolesData || []) as SupabaseRole[]).map(role => {
        let branchName: string | null = null
        
        if (role.branches) {
          if (Array.isArray(role.branches)) {
            branchName = role.branches.length > 0 ? role.branches[0].name : null
          } else {
            branchName = role.branches.name
          }
        }

        return {
          id: role.id,
          user_id: role.user_id,
          branch_id: role.branch_id,
          role: role.role,
          branches: branchName ? { name: branchName } : null
        }
      })

      const usersWithRoles: User[] = (usersData || []).map(user => ({
        id: user.id,
        email: user.email,
        created_at: user.created_at,
        user_roles: normalizedRoles.filter(role => role.user_id === user.id)
      }))

      setUsers(usersWithRoles)
    } catch (error) {
      console.error('Error loading users:', error)
    } finally {
      setLoading(false)
    }
  }

  const assignRole = async (userId: string, branchId: string, role: string) => {
    try {
      const { error } = await supabase
        .from('user_branch_roles')
        .upsert({
          user_id: userId,
          branch_id: branchId,
          role: role
        }, {
          onConflict: 'user_id,branch_id'
        })

      if (error) {
        alert('Error asignando rol: ' + error.message)
      } else {
        alert('✅ Rol asignado exitosamente')
        loadUsers()
      }
    } catch (error) {
      console.error('Error:', error)
      alert('❌ Error asignando rol')
    }
  }

  const removeRole = async (userId: string, branchId: string) => {
    if (!confirm('¿Eliminar este rol?')) return

    try {
      const { error } = await supabase
        .from('user_branch_roles')
        .delete()
        .eq('user_id', userId)
        .eq('branch_id', branchId)

      if (error) {
        alert('Error eliminando rol: ' + error.message)
      } else {
        alert('✅ Rol eliminado')
        loadUsers()
      }
    } catch (error) {
      console.error('Error:', error)
      alert('❌ Error eliminando rol')
    }
  }

  const toggleUserDetails = (userId: string) => {
    setSelectedUser(selectedUser === userId ? null : userId)
  }

  if (checkingPermissions) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  // 🔴 VERIFICACIÓN DE SUPER ADMIN
  if (!isSuperAdmin) {
    return (
      <div className="max-w-4xl mx-auto p-4">
        <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
          <div className="text-red-600 text-6xl mb-4">🚫</div>
          <h2 className="text-2xl font-bold text-red-800 mb-3">Acceso Restringido</h2>
          <p className="text-red-600 mb-2">
            Esta sección está reservada exclusivamente para el <strong>Super Administrador</strong> de la plataforma.
          </p>
          <p className="text-sm text-gray-600 mb-6">
            Solo el super admin puede gestionar usuarios y asignar roles en las ferreterías.
          </p>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
            <p className="text-sm text-yellow-800">
              <strong>Nota para administradores de ferretería:</strong><br />
              Como administrador de una ferretería, puedes gestionar productos, categorías, stock y pedidos,
              pero no usuarios del sistema.
            </p>
          </div>
          <Link 
            to="/admin" 
            className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold"
          >
            ← Volver al Dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm">
        <Link to="/admin" className="text-blue-600 hover:text-blue-700 font-medium">
          Dashboard
        </Link>
        <span className="text-gray-400">›</span>
        <span className="text-gray-900 font-medium">Usuarios</span>
      </nav>

      {/* Banner Super Admin */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg shadow-lg p-6">
        <div className="flex items-center gap-4">
          <div className="text-5xl">👑</div>
          <div>
            <h2 className="text-2xl font-bold mb-1">Panel de Super Administrador</h2>
            <p className="text-purple-100">
              Tienes acceso completo al sistema. Gestiona usuarios y asigna roles en todas las ferreterías.
            </p>
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <span className="text-3xl">👥</span>
              Gestión de Usuarios
            </h1>
            <p className="text-gray-600 mt-1">Total: {users.length}</p>
          </div>
          <button
            onClick={loadUsers}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Recargar
          </button>
        </div>
      </div>

      {/* Lista de Usuarios */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="p-6 border-b">
          <h2 className="font-semibold text-lg">Lista de Usuarios</h2>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Cargando usuarios...</p>
          </div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-gray-500">No hay usuarios registrados</p>
          </div>
        ) : (
          <div className="divide-y">
            {users.map(userItem => {
              const isExpanded = selectedUser === userItem.id
              const roles = userItem.user_roles || []

              return (
                <div key={userItem.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                        <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                        </svg>
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900">{userItem.email}</p>
                        <p className="text-sm text-gray-500">
                          ID: {userItem.id.substring(0, 8)}...
                        </p>
                        <p className="text-sm text-gray-500">
                          Registrado: {new Date(userItem.created_at).toLocaleDateString('es-PE', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric'
                          })}
                        </p>

                        {roles.length > 0 && (
                          <div className="flex flex-wrap gap-2 mt-3">
                            {roles.map((role) => (
                              <span
                                key={role.id}
                                className={`inline-flex items-center gap-1 px-3 py-1 text-xs font-medium rounded ${
                                  role.role === 'administrator' ? 'bg-red-100 text-red-800' :
                                  role.role === 'manager' ? 'bg-purple-100 text-purple-800' :
                                  role.role === 'employee' ? 'bg-blue-100 text-blue-800' :
                                  'bg-gray-100 text-gray-800'
                                }`}
                              >
                                {role.branches?.name || 'Sin sucursal'} - {role.role}
                                <button
                                  onClick={() => removeRole(userItem.id, role.branch_id)}
                                  className="ml-1 hover:text-red-600 font-bold"
                                  title="Eliminar rol"
                                >
                                  ×
                                </button>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => toggleUserDetails(userItem.id)}
                      className="flex items-center gap-1 px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
                    >
                      <span className="mr-1">{isExpanded ? '▲' : '▼'}</span>
                      {isExpanded ? 'Cerrar' : 'Gestionar'}
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="mt-4 p-4 bg-gray-50 rounded-lg border">
                      <h4 className="font-semibold text-base mb-3">Asignar Rol en Ferretería</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {branches.map((branch) => {
                          const existingRole = roles.find(r => r.branch_id === branch.id)

                          return (
                            <div key={branch.id} className="border rounded-lg p-3 bg-white">
                              <p className="font-medium text-sm mb-2">🏪 {branch.name}</p>
                              
                              {existingRole ? (
                                <div className="flex items-center justify-between">
                                  <span className="text-sm text-gray-600">
                                    Rol: <strong className="capitalize">{existingRole.role}</strong>
                                  </span>
                                  <button
                                    onClick={() => removeRole(userItem.id, branch.id)}
                                    className="text-red-600 hover:text-red-800 text-sm font-medium"
                                  >
                                    Eliminar
                                  </button>
                                </div>
                              ) : (
                                <div className="space-y-2">
                                  <select
                                    id={`role-${userItem.id}-${branch.id}`}
                                    className="w-full border rounded px-2 py-1 text-sm"
                                    defaultValue=""
                                  >
                                    <option value="">Seleccionar rol...</option>
                                    <option value="customer">Cliente</option>
                                    <option value="employee">Empleado</option>
                                    <option value="manager">Manager</option>
                                    <option value="administrator">Administrador</option>
                                  </select>
                                  <button
                                    onClick={() => {
                                      const select = document.getElementById(`role-${userItem.id}-${branch.id}`) as HTMLSelectElement
                                      const role = select.value
                                      if (role) {
                                        assignRole(userItem.id, branch.id, role)
                                      } else {
                                        alert('⚠️ Selecciona un rol')
                                      }
                                    }}
                                    className="w-full bg-blue-600 text-white px-3 py-2 rounded text-sm hover:bg-blue-700 transition-colors"
                                  >
                                    Asignar
                                  </button>
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Descripción de Roles */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
          <span>📋</span>
          Descripción de Roles por Ferretería
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-semibold text-red-700 mb-1">Administrator:</h3>
            <p className="text-sm text-gray-600">Acceso completo a gestión de su ferretería (productos, stock, pedidos, categorías). NO puede gestionar usuarios.</p>
          </div>
          <div>
            <h3 className="font-semibold text-purple-700 mb-1">Manager:</h3>
            <p className="text-sm text-gray-600">Gestión de productos, categorías y reportes de su ferretería</p>
          </div>
          <div>
            <h3 className="font-semibold text-blue-700 mb-1">Employee:</h3>
            <p className="text-sm text-gray-600">Gestión básica: ventas e inventario de su ferretería</p>
          </div>
          <div>
            <h3 className="font-semibold text-gray-700 mb-1">Customer:</h3>
            <p className="text-sm text-gray-600">Ver productos y realizar compras</p>
          </div>
        </div>
      </div>
    </div>
  )
}
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'
async function request(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, { headers: { 'Content-Type': 'application/json', ...options.headers }, ...options })
  if (!response.ok) throw new Error(`Request failed: ${response.status}`)
  return response.status === 204 ? null : response.json()
}
export const studentApi = {
  getAll: () => request('/students'),
  getById: id => request(`/students/${id}`),
  create: student => request('/students', { method: 'POST', body: JSON.stringify(student) }),
  update: (id, student) => request(`/students/${id}`, { method: 'PUT', body: JSON.stringify(student) }),
  remove: id => request(`/students/${id}`, { method: 'DELETE' })
}

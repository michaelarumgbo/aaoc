import { createRouter, createWebHistory } from 'vue-router'
import { useAuth } from '../stores/auth'
const routes = [
  {
    path: '/',
    component: () => import('../layouts/PublicLayout.vue'),
    children: [
      {
        path: '',
        name: 'home',
        component: () => import('../pages/public/Home.vue'),
        meta: { title: 'Home' },
      },
      {
        path: 'services',
        component: () => import('../pages/public/Services.vue'),
        meta: { title: 'Services' },
      },
      {
        path: 'consultation/new',
        name: 'consult',
        component: () => import('../pages/public/Consult.vue'),
        meta: { title: 'Request a consultation' },
      },
      {
        path: 'booking',
        component: () => import('../pages/public/Booking.vue'),
        meta: { title: 'Book a consultation' },
      },
    ],
  },
  {
    path: '/consultation',
    name: 'current',
    component: () => import('../pages/public/Current.vue'),
    meta: { title: 'Customer care' },
  },
  {
    path: '/login',
    component: () => import('../pages/auth/Login.vue'),
    meta: { title: 'Sign in', guest: true },
  },
  {
    path: '/agent',
    component: () => import('../layouts/AgentLayout.vue'),
    meta: { roles: ['agent'] },
    children: [
      {
        path: '',
        component: () => import('../pages/agent/Dashboard.vue'),
        meta: { title: 'Agent dashboard' },
      },
      {
        path: 'consultations/:id',
        component: () => import('../pages/agent/Consultation.vue'),
        meta: { title: 'Consultation' },
      },
    ],
  },
  {
    path: '/admin',
    component: () => import('../layouts/AdminLayout.vue'),
    meta: { roles: ['admin', 'super-admin'] },
    children: [
      {
        path: '',
        component: () => import('../pages/admin/Dashboard.vue'),
        meta: { title: 'Overview' },
      },
      {
        path: 'agents',
        component: () => import('../pages/admin/Agents.vue'),
        meta: { title: 'Agents' },
      },
      {
        path: 'agents/:id',
        component: () => import('../pages/admin/AgentDetail.vue'),
        meta: { title: 'Agent details' },
      },
      {
        path: 'clients',
        component: () => import('../pages/admin/Clients.vue'),
        meta: { title: 'Clients' },
      },
      {
        path: 'consultations',
        component: () => import('../pages/admin/Consultations.vue'),
        meta: { title: 'Consultations' },
      },
      {
        path: 'bookings',
        component: () => import('../pages/admin/Bookings.vue'),
        meta: { title: 'Bookings' },
      },
    ],
  },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]
const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: (to) => (to.hash ? { el: to.hash, top: 80, behavior: 'smooth' } : { top: 0 }),
})
router.beforeEach(async (to) => {
  const needsRole = to.matched.find((r) => r.meta.roles)?.meta.roles
  const auth = useAuth()
  if (needsRole || to.meta.guest) await auth.init()
  if (needsRole) {
    if (!auth.user) return { path: '/login', query: { redirect: to.fullPath } }
    if (!needsRole.includes(auth.role)) return auth.homeFor(auth.role)
  }
  if (to.meta.guest && auth.user) return auth.homeFor(auth.role)
})
router.afterEach((to) => {
  document.title = `${to.meta.title ? to.meta.title + ' · ' : ''}AAOC`
})
window.addEventListener('auth:expired', () => {
  const a = useAuth()
  a.user = null
  router.push('/login')
})
export default router

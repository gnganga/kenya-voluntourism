import { createBrowserRouter, Navigate } from 'react-router-dom'
import {
  adminBlogCommentsLoader,
  AdminBlogCommentsPage,
} from './pages/admin/AdminBlogCommentsPage'
import {
  adminBlogEditorLoader,
  AdminBlogEditorPage,
} from './pages/admin/AdminBlogEditorPage'
import {
  adminBlogPostsLoader,
  AdminBlogPostsPage,
} from './pages/admin/AdminBlogPostsPage'
import { AdminLayout, adminLayoutLoader } from './pages/admin/AdminLayout'
import { AdminLoginPage } from './pages/admin/AdminLoginPage'
import {
  adminProgramEditorLoader,
  AdminProgramEditorPage,
} from './pages/admin/AdminProgramEditorPage'
import {
  adminApplicationsLoader,
  AdminApplicationsPage,
} from './pages/admin/AdminApplicationsPage'
import {
  adminDonationsLoader,
  AdminDonationsPage,
} from './pages/admin/AdminDonationsPage'
import {
  adminProgramsLoader,
  AdminProgramsPage,
} from './pages/admin/AdminProgramsPage'
import { RootLayout } from './layouts/RootLayout'
import type { RootLoaderData } from './layouts/RootLayout'
import { fetchSiteSettings } from './lib/content'
import {
  applyIndexLoader,
  applyLoader,
  ApplyPage,
} from './pages/ApplyPage'
import { ApplySuccessPage } from './pages/ApplySuccessPage'
import {
  blogIndexLoader,
  BlogIndexPage,
} from './pages/BlogIndexPage'
import { blogPostLoader, BlogPostPage } from './pages/BlogPostPage'
import { faqLoader, FaqPage } from './pages/FaqPage'
import { homeLoader, HomePage } from './pages/HomePage'
import { kenyaLoader, KenyaPage } from './pages/KenyaPage'
import { legalLoader, LegalPage } from './pages/LegalPage'
import { donateLoader, DonatePage } from './pages/DonatePage'
import { DonateSuccessPage } from './pages/DonateSuccessPage'
import { NotFoundPage } from './pages/NotFoundPage'
import {
  programDetailLoader,
  ProgramDetailPage,
} from './pages/ProgramDetailPage'
import { RouteError } from './pages/RouteError'
import { VisitIndexPage } from './pages/VisitIndexPage'
import {
  visitPlaceLoader,
  VisitPlacePage,
} from './pages/VisitPlacePage'

export const router = createBrowserRouter([
  { path: '/admin/login', element: <AdminLoginPage /> },
  {
    path: '/admin',
    loader: adminLayoutLoader,
    element: <AdminLayout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <Navigate to="programs" replace /> },
      {
        path: 'programs',
        loader: adminProgramsLoader,
        element: <AdminProgramsPage />,
      },
      {
        path: 'programs/new',
        loader: async () => ({ program: null }),
        element: <AdminProgramEditorPage />,
      },
      {
        path: 'programs/:programId',
        loader: adminProgramEditorLoader,
        element: <AdminProgramEditorPage />,
      },
      {
        path: 'blog/comments',
        loader: adminBlogCommentsLoader,
        element: <AdminBlogCommentsPage />,
      },
      {
        path: 'blog',
        loader: adminBlogPostsLoader,
        element: <AdminBlogPostsPage />,
      },
      {
        path: 'blog/new',
        loader: async () => ({ post: null }),
        element: <AdminBlogEditorPage />,
      },
      {
        path: 'blog/:postId',
        loader: adminBlogEditorLoader,
        element: <AdminBlogEditorPage />,
      },
      {
        path: 'applications',
        loader: adminApplicationsLoader,
        element: <AdminApplicationsPage />,
      },
      {
        path: 'donations',
        loader: adminDonationsLoader,
        element: <AdminDonationsPage />,
      },
    ],
  },
  {
    id: 'root',
    path: '/',
    loader: async (): Promise<RootLoaderData> => ({
      settings: await fetchSiteSettings(),
    }),
    element: <RootLayout />,
    errorElement: <RouteError />,
    children: [
      { index: true, loader: homeLoader, element: <HomePage /> },
      { path: 'kenya', loader: kenyaLoader, element: <KenyaPage /> },
      {
        path: 'kenya/programs/:slug',
        loader: programDetailLoader,
        element: <ProgramDetailPage />,
      },
      { path: 'donate/success', element: <DonateSuccessPage /> },
      { path: 'donate', loader: donateLoader, element: <DonatePage /> },
      { path: 'visit', element: <VisitIndexPage /> },
      {
        path: 'visit/:slug',
        loader: visitPlaceLoader,
        element: <VisitPlacePage />,
      },
      { path: 'faq', loader: faqLoader, element: <FaqPage /> },
      { path: 'blog', loader: blogIndexLoader, element: <BlogIndexPage /> },
      {
        path: 'blog/:slug',
        loader: blogPostLoader,
        element: <BlogPostPage />,
      },
      {
        path: 'legal/:slug',
        loader: legalLoader,
        element: <LegalPage />,
      },
      {
        path: 'apply/success',
        element: <ApplySuccessPage />,
      },
      {
        path: 'apply',
        loader: applyIndexLoader,
        element: <ApplyPage />,
      },
      {
        path: 'apply/:slug',
        loader: applyLoader,
        element: <ApplyPage />,
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

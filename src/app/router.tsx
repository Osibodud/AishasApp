import { createBrowserRouter } from 'react-router'
import { AppShell } from './app-shell'
import { Layout } from './layout'
import Guides from './routes/guides'
import Home from './routes/home'
import NewModule from './routes/new-module'
import NewPage from './routes/new-page'
import NotFound from './routes/not-found'
import Studio from './routes/studio'
import Tools from './routes/tools'
import Vanity from './routes/vanity'

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      {
        element: <AppShell />,
        children: [
          { index: true, element: <Guides /> },
          { path: 'new', element: <NewPage /> },
          { path: 'new/:id', element: <NewModule /> },
          { path: 'studio', element: <Studio /> },
          { path: 'tools', element: <Tools /> },
          { path: 'vanity', element: <Vanity /> },
          { path: 'modules', element: <Home /> },
          {
            path: 'module/:slug',
            lazy: async () => ({ Component: (await import('./routes/module')).default }),
          },
          { path: '*', element: <NotFound /> },
        ],
      },
    ],
  },
])

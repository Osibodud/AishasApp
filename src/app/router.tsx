import { createBrowserRouter } from 'react-router'
import { Layout } from './layout'
import Home from './routes/home'
import NotFound from './routes/not-found'

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      {
        path: 'module/:slug',
        lazy: async () => ({ Component: (await import('./routes/module')).default }),
      },
      {
        path: 'spike',
        lazy: async () => ({ Component: (await import('./routes/spike')).default }),
      },
      { path: '*', element: <NotFound /> },
    ],
  },
])

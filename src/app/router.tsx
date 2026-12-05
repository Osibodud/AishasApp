import { createBrowserRouter } from 'react-router'
import { Layout } from './layout'
import Home from './routes/home'
import NotFound from './routes/not-found'

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])

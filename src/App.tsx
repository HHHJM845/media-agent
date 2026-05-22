/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { ContentManagement } from './pages/ContentManagement';
import { HotTopics } from './pages/HotTopics';
import { Editor } from './pages/Editor';
import { Review } from './pages/Review';
import { Publish } from './pages/Publish';

const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <ContentManagement />
      },
      {
        path: 'hot-topics',
        element: <HotTopics />
      },
      {
        path: 'editor',
        element: <Editor />
      },
      {
        path: 'review',
        element: <Review />
      },
      {
        path: 'publish',
        element: <Publish />
      }
    ]
  }
]);

export default function App() {
  return <RouterProvider router={router} />;
}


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
import { Settings } from './pages/Settings';
import { AppStateProvider } from './domain/AppStateContext';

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
        path: 'editor/:contentId',
        element: <Editor />
      },
      {
        path: 'review',
        element: <Review />
      },
      {
        path: 'review/:contentId',
        element: <Review />
      },
      {
        path: 'publish',
        element: <Publish />
      },
      {
        path: 'publish/:contentId',
        element: <Publish />
      },
      {
        path: 'settings',
        element: <Settings />
      }
    ]
  }
]);

export default function App() {
  return (
    <AppStateProvider>
      <RouterProvider router={router} />
    </AppStateProvider>
  );
}

import { createApp } from '@backstage/app-defaults';
import { AppRouter, FlatRoutes } from '@backstage/core-app-api';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, Navigate, Route, useParams } from 'react-router-dom';

function Entity() {
  const { name } = useParams();
  return <h1>{name}</h1>;
}

it('redirects to the catalog and opens an entity through Backstage routing', async () => {
  const user = userEvent.setup();
  const app = createApp({
    configLoader: async () => [
      {
        context: 'test',
        data: {
          app: { title: 'Test', baseUrl: 'http://localhost' },
          backend: { baseUrl: 'http://localhost:7007' },
        },
      },
    ],
  });
  const TestApp = app.createRoot(
    <AppRouter>
      <FlatRoutes>
        <Route path="/" element={<Navigate to="catalog" />} />
        <Route
          path="/catalog"
          element={
            <Link to="/catalog/default/component/example">Open entity</Link>
          }
        />
        <Route path="/catalog/:namespace/:kind/:name" element={<Entity />} />
      </FlatRoutes>
    </AppRouter>,
  );

  render(<TestApp />);
  await user.click(await screen.findByRole('link', { name: 'Open entity' }));
  expect(
    await screen.findByRole('heading', { name: 'example' }),
  ).toBeInTheDocument();
});

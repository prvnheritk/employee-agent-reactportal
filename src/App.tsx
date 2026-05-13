import { Route, Routes } from 'react-router-dom';
import AppLayout from '@/components/Layout/AppLayout';
import Dashboard from '@/pages/Dashboard';
import Knowledge from '@/pages/Knowledge';
import AgentPage from '@/pages/AgentPage';
import NotFound from '@/pages/NotFound';
import FloatingChat from '@/components/Agent/FloatingChat';
import { env } from '@/config/env';

const App = () => {
  return (
    <>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="knowledge" element={<Knowledge />} />
          <Route path="agent" element={<AgentPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>

      {/*
        The floating launcher is rendered globally so the agent is reachable
        from every page. The AgentPage uses `inline` mode and disables the
        floating launcher locally to avoid two clients on one page.
      */}
      {env.chatMode === 'floating' ? <FloatingChat /> : null}
    </>
  );
};

export default App;

import { Routes, Route } from 'react-router-dom';
import { HomePage } from './HomePage';
import { ExplorerPage } from './ExplorerPage';
import { TemplatesPage } from './TemplatesPage';

const App = () => (
  <Routes>
    <Route index element={<HomePage />} />
    <Route path="explorer" element={<ExplorerPage />} />
    <Route path="templates" element={<TemplatesPage />} />
  </Routes>
);

export { App };
export default App;
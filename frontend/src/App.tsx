import { Routes, Route } from 'react-router-dom';
import { Layout } from './components/common';
import FeaturesPage from './components/features/FeaturesPage';
import CityListPage from './components/city/CityListPage';
import CityDetailsPage from './components/city/CityDetailsPage';
import CulturalInsightsPage from './components/cultural/CulturalInsightsPage';
import SlangExplorer from './components/translator/SlangExplorer';
import './App.css';

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<FeaturesPage />} />
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/cities" element={<CityListPage />} />
        <Route path="/cities/:cityName" element={<CityDetailsPage />} />
        <Route path="/culture" element={<CulturalInsightsPage />} />
        <Route path="/translate" element={<SlangExplorer />} />
        <Route path="/slang-explorer" element={<SlangExplorer />} />
        <Route path="/traffic" element={<div>Traffic Planner - Coming Soon</div>} />
        <Route path="/food" element={<div>Street Food Guide - Coming Soon</div>} />
      </Routes>
    </Layout>
  );
}

export default App;
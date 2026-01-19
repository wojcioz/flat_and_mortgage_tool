import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { CalculatorPage } from './pages/CalculatorPage';
import { SavedMortgagesPage } from './pages/SavedMortgagesPage';
import { DetailsPage } from './pages/DetailsPage';
import { ListingsPage } from './pages/ListingsPage';

function App() {
    return (
        <BrowserRouter>
            <Layout>
                <Routes>
                    <Route path="/" element={<CalculatorPage />} />
                    <Route path="/listings" element={<ListingsPage />} />
                    <Route path="/saved" element={<SavedMortgagesPage />} />
                    <Route path="/details/:id" element={<DetailsPage />} />
                </Routes>
            </Layout>
        </BrowserRouter>
    );
}

export default App;

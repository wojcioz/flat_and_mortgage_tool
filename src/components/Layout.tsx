import { Link, useLocation } from 'react-router-dom';
import { LABELS } from '../constants';

interface LayoutProps {
    children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
    const location = useLocation();

    const isActive = (path: string) => location.pathname === path;

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* Header */}
            <header className="bg-white shadow-sm border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        {/* Logo */}
                        <Link to="/" className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
                                <svg
                                    className="w-5 h-5 text-white"
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                >
                                    <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
                                </svg>
                            </div>
                            <span className="font-semibold text-gray-900 text-lg hidden sm:block">
                                Kalkulator Kredytu
                            </span>
                        </Link>

                        {/* Navigation */}
                        <nav className="flex gap-1">
                            <Link
                                to="/"
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isActive('/')
                                    ? 'bg-primary-50 text-primary-700'
                                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                                    }`}
                            >
                                {LABELS.newCalculation}
                            </Link>
                            <Link
                                to="/listings"
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isActive('/listings')
                                    ? 'bg-primary-50 text-primary-700'
                                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                                    }`}
                            >
                                Mieszkania
                            </Link>
                            <Link
                                to="/saved"
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isActive('/saved') || location.pathname.startsWith('/details')
                                    ? 'bg-primary-50 text-primary-700'
                                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                                    }`}
                            >
                                {LABELS.savedMortgages}
                            </Link>
                        </nav>
                    </div>
                </div>
            </header>

            {/* Main content */}
            <main className="flex-1">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {children}
                </div>
            </main>

            {/* Footer */}
            <footer className="bg-white border-t border-gray-200 py-4">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <p className="text-center text-sm text-gray-500">
                        Kalkulator kredytu hipotecznego dla rynku polskiego. Wyniki mają charakter informacyjny.
                    </p>
                </div>
            </footer>
        </div>
    );
}

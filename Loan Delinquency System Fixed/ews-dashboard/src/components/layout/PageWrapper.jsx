import Sidebar from './Sidebar';
import Navbar from './Navbar';

export default function PageWrapper({ children, title }) {
  return (
    <div className="flex min-h-screen" style={{ background: '#0F172A' }}>
      <Sidebar />
      <div className="flex-1 ml-60 flex flex-col min-h-screen">
        <Navbar title={title} />
        <main className="flex-1 p-6 fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}

import React from 'react';
import { FolderKanbanIcon, DollarSignIcon, UsersIcon, CheckIcon } from '../constants';

const FeatureCard: React.FC<{ title: string; description: string; icon: React.ReactNode }> = ({ title, description, icon }) => (
    <div className="bg-brand-surface p-6 rounded-2xl shadow-lg border border-brand-border text-center">
        <div className="w-16 h-16 rounded-full bg-brand-accent/10 flex items-center justify-center mx-auto mb-4 text-brand-accent">
            {icon}
        </div>
        <h3 className="text-xl font-bold text-brand-text-light mb-2">{title}</h3>
        <p className="text-brand-text-secondary">{description}</p>
    </div>
);

const PricingCard: React.FC<{ title: string; price: string; period: string; features: string[]; popular?: boolean }> = ({ title, price, period, features, popular }) => (
    <div className={`bg-brand-surface rounded-2xl p-8 border ${popular ? 'border-brand-accent shadow-2xl' : 'border-brand-border shadow-lg'} relative`}>
        {popular && <span className="absolute top-0 -translate-y-1/2 bg-brand-accent text-white text-xs font-bold px-3 py-1 rounded-full">Paling Populer</span>}
        <h3 className="text-lg font-semibold text-brand-text-light">{title}</h3>
        <p className="text-4xl font-extrabold text-brand-text-light my-4">{price}<span className="text-base font-medium text-brand-text-secondary">/{period}</span></p>
        <ul className="space-y-3 text-brand-text-secondary my-6">
            {features.map((feature, i) => (
                <li key={i} className="flex items-center gap-3">
                    <CheckIcon className="w-5 h-5 text-brand-success"/>
                    <span>{feature}</span>
                </li>
            ))}
        </ul>
        <button type="button" onClick={() => window.location.hash = '#/signup'} className={`block w-full text-center font-semibold py-3 rounded-lg ${popular ? 'button-primary' : 'button-secondary'}`}>Mulai Uji Coba Gratis</button>
    </div>
);

const Homepage: React.FC = () => {
    return (
        <div className="bg-brand-bg text-brand-text-primary">
            {/* Header */}
            <header className="py-4 px-6 md:px-12 flex justify-between items-center bg-brand-surface/80 backdrop-blur-sm sticky top-0 z-50 border-b border-brand-border">
                <span className="text-xl font-extrabold text-gradient">Vena Pictures</span>
                <div className="space-x-2">
                    <button type="button" onClick={() => window.location.hash = '#/login'} className="button-secondary px-6 py-2 text-sm">Masuk</button>
                    <button type="button" onClick={() => window.location.hash = '#/signup'} className="button-primary px-6 py-2 text-sm">Daftar</button>
                </div>
            </header>

            {/* Hero Section */}
            <section className="text-center py-20 md:py-32 px-6 bg-gradient-to-b from-brand-surface to-brand-bg">
                <h1 className="text-4xl md:text-6xl font-extrabold text-brand-text-light leading-tight">
                    Sistem Manajemen All-in-One <br /> untuk <span className="text-gradient">Bisnis Fotografi Anda</span>
                </h1>
                <p className="max-w-2xl mx-auto mt-6 text-lg text-brand-text-secondary">
                    Dari manajemen klien dan proyek hingga keuangan dan penjadwalan tim, Vena Pictures menyediakan semua yang Anda butuhkan untuk berkembang.
                </p>
                <button type="button" onClick={() => window.location.hash = '#/signup'} className="mt-8 button-primary text-lg">Mulai Uji Coba Gratis 14 Hari</button>
            </section>
            
            {/* Features Section */}
            <section id="features" className="py-20 px-6">
                <div className="max-w-5xl mx-auto">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold text-brand-text-light">Sederhanakan Alur Kerja Anda</h2>
                        <p className="text-brand-text-secondary mt-2">Fokus pada kreativitas Anda, biarkan kami yang mengurus administrasinya.</p>
                    </div>
                    <div className="grid md:grid-cols-3 gap-8">
                        <FeatureCard 
                            title="Manajemen Proyek"
                            description="Lacak setiap proyek dari prospek hingga selesai dengan papan Kanban visual dan checklist progres."
                            icon={<FolderKanbanIcon className="w-8 h-8"/>}
                        />
                        <FeatureCard 
                            title="Keuangan Terintegrasi"
                            description="Catat setiap transaksi, kelola akun, dan pantau arus kas bisnis Anda secara real-time."
                            icon={<DollarSignIcon className="w-8 h-8"/>}
                        />
                        <FeatureCard 
                            title="Portal Klien & Tim"
                            description="Berikan akses eksklusif kepada klien dan freelancer untuk melihat progres, file, dan jadwal."
                            icon={<UsersIcon className="w-8 h-8"/>}
                        />
                    </div>
                </div>
            </section>

            {/* Pricing Section */}
            <section id="pricing" className="py-20 px-6 bg-brand-surface">
                <div className="max-w-5xl mx-auto">
                     <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold text-brand-text-light">Harga yang Sederhana</h2>
                        <p className="text-brand-text-secondary mt-2">Pilih paket yang sesuai dengan skala bisnis Anda. Mulai gratis selama 14 hari.</p>
                    </div>
                    <div className="grid md:grid-cols-3 gap-8 items-center">
                        <PricingCard 
                            title="Bulanan"
                            price="Rp150k"
                            period="bulan"
                            features={['Semua Fitur Pro', '5 Pengguna Tim', 'Proyek Tanpa Batas', 'Dukungan Email']}
                        />
                        <PricingCard 
                            title="3 Bulanan"
                            price="Rp400k"
                            period="3 bulan"
                            features={['Semua Fitur Pro', '10 Pengguna Tim', 'Proyek Tanpa Batas', 'Dukungan Prioritas', 'Diskon 11%']}
                            popular={true}
                        />
                        <PricingCard 
                            title="Tahunan"
                            price="Rp1.5Jt"
                            period="tahun"
                            features={['Semua Fitur Pro', 'Pengguna Tim Tanpa Batas', 'Proyek Tanpa Batas', 'Dukungan VIP', 'Hemat 2 Bulan']}
                        />
                    </div>
                </div>
            </section>
            
            {/* Footer */}
            <footer className="py-12 px-6 text-center text-brand-text-secondary text-sm">
                <p>&copy; {new Date().getFullYear()} Vena Pictures. All rights reserved.</p>
            </footer>
        </div>
    );
};

export default Homepage;
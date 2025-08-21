import React, { useMemo, useState } from 'react';
import { MockVendor, SubscriptionStatus, Project } from '../types';
import PageHeader from './PageHeader';
import StatCard from './StatCard';
import DonutChart from './DonutChart';
import Modal from './Modal';
import { UsersIcon, CheckSquareIcon, ClockIcon, AlertCircleIcon, FolderKanbanIcon, DollarSignIcon, KeyIcon, Trash2Icon, UserCheckIcon, MessageSquareIcon, ArrowDownIcon, ArrowUpIcon, Share2Icon, SparkleIcon, BarChart2Icon } from '../constants';

const getStatusClass = (status: SubscriptionStatus) => {
    switch (status) {
        case 'Active': return 'bg-green-500/20 text-green-400';
        case 'Trial': return 'bg-blue-500/20 text-blue-400';
        case 'Expired': return 'bg-yellow-500/20 text-yellow-400';
        case 'Unpaid': return 'bg-red-500/20 text-red-400';
        default: return 'bg-gray-500/20 text-gray-400';
    }
};

const CHAT_TEMPLATES = [
    {
        id: 'trial_ending',
        title: 'Pengingat Masa Percobaan Segera Berakhir',
        template: 'Halo {vendorName},\n\nMasa percobaan Anda di platform kami akan berakhir pada {trialEndDate}. Jangan lewatkan kesempatan untuk melanjutkan akses ke semua fitur dengan berlangganan.\n\nJika ada pertanyaan, jangan ragu untuk menghubungi kami.\n\nTerima kasih!'
    },
    {
        id: 'payment_due',
        title: 'Pengingat Pembayaran Langganan',
        template: 'Halo {vendorName},\n\nIni adalah pengingat bahwa pembayaran langganan Anda telah jatuh tempo. Mohon segera selesaikan pembayaran untuk menghindari gangguan layanan.\n\nTerima kasih!'
    },
    {
        id: 'welcome',
        title: 'Email Sambutan',
        template: 'Selamat datang di platform kami, {vendorName}!\n\nKami sangat senang Anda bergabung. Silakan jelajahi semua fitur yang kami tawarkan. Jika Anda butuh bantuan, tim kami siap membantu.\n\nSelamat berkarya!'
    }
];

const ToggleSwitch: React.FC<{ enabled: boolean; onChange: () => void; id?: string }> = ({ enabled, onChange, id }) => (
    <button
      type="button"
      id={id}
      className={`${enabled ? 'bg-brand-accent' : 'bg-gray-600'} relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-brand-accent focus:ring-offset-2 focus:ring-offset-brand-surface`}
      onClick={onChange}
    >
      <span
        className={`${enabled ? 'translate-x-5' : 'translate-x-0'} inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
      />
    </button>
);


const LineChart: React.FC<{ data: { label: string; value: number }[]; color: string }> = ({ data, color }) => {
    const width = 500;
    const height = 200;
    const padding = { top: 10, right: 10, bottom: 20, left: 30 };
    if (data.length === 0) return <div className="h-full flex items-center justify-center text-brand-text-secondary">Tidak ada data pertumbuhan.</div>;
    
    const chartWidth = width - padding.left - padding.right;
    const maxValue = Math.max(...data.map(d => d.value), 1);
    const xScale = (index: number) => padding.left + (data.length > 1 ? (index / (data.length - 1)) * chartWidth : chartWidth / 2);
    const yScale = (value: number) => height - padding.bottom - (value / maxValue) * (height - padding.top - padding.bottom);

    const path = data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${xScale(i)} ${yScale(d.value)}`).join(' ');
    const areaPath = `${path} L ${xScale(data.length - 1)} ${height - padding.bottom} L ${xScale(0)} ${height - padding.bottom} Z`;

    return (
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full">
            <defs>
                <linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={color} stopOpacity={0.4} />
                    <stop offset="100%" stopColor={color} stopOpacity={0} />
                </linearGradient>
            </defs>
            <path d={areaPath} fill="url(#gradient)" />
            <path d={path} fill="none" stroke={color} strokeWidth="2" />
            {data.map((d, i) => (
                <g key={i}>
                    <circle cx={xScale(i)} cy={yScale(d.value)} r="3" fill={color} />
                    <text x={xScale(i)} y={height - padding.bottom + 15} textAnchor="middle" fontSize="10" className="fill-current text-brand-text-secondary">{d.label}</text>
                </g>
            ))}
        </svg>
    );
};

const ActivityFeed: React.FC<{ items: { icon: React.ReactNode; text: string; time: string }[] }> = ({ items }) => (
    <div className="space-y-4">
        {items.map((item, index) => (
            <div key={index} className="flex items-start gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-brand-bg flex items-center justify-center">{item.icon}</div>
                <div>
                    <p className="text-sm text-brand-text-primary" dangerouslySetInnerHTML={{ __html: item.text }}></p>
                    <p className="text-xs text-brand-text-secondary">{item.time}</p>
                </div>
            </div>
        ))}
    </div>
);

export const SuperAdminReports: React.FC<{ vendors: MockVendor[] }> = ({ vendors }) => {
    const vendorGrowthData = useMemo(() => {
        const monthlySignups: { [key: string]: number } = {};
        vendors.forEach(v => {
            const month = new Date(v.joinDate).toLocaleString('default', { month: 'short', year: '2-digit' });
            monthlySignups[month] = (monthlySignups[month] || 0) + 1;
        });
        
        const sortedMonths = Object.keys(monthlySignups).sort((a, b) => new Date(`1 ${a}`).getTime() - new Date(`1 ${b}`).getTime());

        return sortedMonths.map(month => ({
            label: month,
            value: monthlySignups[month]
        }));
    }, [vendors]);

    const specialtyData = useMemo(() => {
        const counts = vendors.reduce((acc, v) => {
            acc[v.specialty] = (acc[v.specialty] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);
        const colors = ['#3b82f6', '#10b981', '#f97316', '#8b5cf6', '#ef4444', '#eab308'];
        return Object.entries(counts).map(([label, value], i) => ({ label, value, color: colors[i % colors.length]}));
    }, [vendors]);

     const locationData = useMemo(() => {
        const counts = vendors.reduce((acc, v) => {
            acc[v.location] = (acc[v.location] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);
        const colors = ['#6366f1', '#14b8a6', '#f59e0b', '#ec4899', '#64748b', '#06b6d4'];
        return Object.entries(counts).map(([label, value], i) => ({ label, value, color: colors[i % colors.length]}));
    }, [vendors]);

    return (
        <div className="space-y-6">
            <PageHeader title="Laporan & Analitik" subtitle="Visualisasi data pertumbuhan dan demografi vendor di platform Anda." />
            <div className="bg-brand-surface p-6 rounded-2xl shadow-lg border border-brand-border">
                <h3 className="text-lg font-bold text-gradient mb-4">Pertumbuhan Vendor Baru per Bulan</h3>
                <div className="h-64">
                    <LineChart data={vendorGrowthData} color="#3b82f6" />
                </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-brand-surface p-6 rounded-2xl shadow-lg border border-brand-border">
                    <h3 className="text-lg font-bold text-gradient mb-4">Distribusi Spesialisasi Vendor</h3>
                    <DonutChart data={specialtyData} />
                </div>
                 <div className="bg-brand-surface p-6 rounded-2xl shadow-lg border border-brand-border">
                    <h3 className="text-lg font-bold text-gradient mb-4">Distribusi Lokasi Vendor</h3>
                    <DonutChart data={locationData} />
                </div>
            </div>
        </div>
    );
};


interface SuperAdminDashboardProps {
    vendors: MockVendor[];
    setVendors: React.Dispatch<React.SetStateAction<MockVendor[]>>;
    projects: Project[];
    showNotification: (message: string) => void;
}

const SuperAdminDashboard: React.FC<SuperAdminDashboardProps> = ({ vendors, setVendors, projects, showNotification }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedVendor, setSelectedVendor] = useState<MockVendor | null>(null);
    const [editableVendor, setEditableVendor] = useState<MockVendor | null>(null);
    const [modalTab, setModalTab] = useState<'details' | 'actions' | 'templates' | 'features'>('details');
    const [sortConfig, setSortConfig] = useState<{ key: keyof MockVendor; direction: 'asc' | 'desc' } | null>({ key: 'joinDate', direction: 'desc' });

    const stats = useMemo(() => {
        const now = new Date();
        const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        
        return {
            totalVendors: vendors.length,
            activeSubscriptions: vendors.filter(v => v.subscriptionStatus === 'Active').length,
            onTrial: vendors.filter(v => v.subscriptionStatus === 'Trial').length,
            atRisk: vendors.filter(v => v.subscriptionStatus === 'Expired' || v.subscriptionStatus === 'Unpaid').length,
        };
    }, [vendors]);

    const activityFeedItems = useMemo(() => {
        const items = vendors
            .sort((a, b) => new Date(b.joinDate).getTime() - new Date(a.joinDate).getTime())
            .slice(0, 5)
            .map(v => ({
                icon: <UserCheckIcon className="w-5 h-5 text-green-400" />,
                text: `Vendor baru <strong>${v.companyName}</strong> telah bergabung.`,
                time: `${new Date(v.joinDate).toLocaleDateString('id-ID')}`
            }));
        return items;
    }, [vendors]);


    const sortedVendors = useMemo(() => {
        let sortableVendors = [...vendors].filter(v => 
            v.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            v.adminEmail.toLowerCase().includes(searchTerm.toLowerCase())
        );
        if (sortConfig !== null) {
            sortableVendors.sort((a, b) => {
                const valA = a[sortConfig.key];
                const valB = b[sortConfig.key];
                if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
                if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
                return 0;
            });
        }
        return sortableVendors;
    }, [vendors, searchTerm, sortConfig]);

    const requestSort = (key: keyof MockVendor) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };
    
    const handleManageClick = (vendor: MockVendor) => {
        setSelectedVendor(vendor);
        setEditableVendor(JSON.parse(JSON.stringify(vendor))); // Deep copy for editing
        setModalTab('details');
        setIsModalOpen(true);
    };
    
    const handleModalFormChange = (type: 'flag' | 'limit', key: string, value: boolean | number | null) => {
        setEditableVendor(prev => {
            if (!prev) return null;
            if (type === 'flag') {
                return { ...prev, featureFlags: { ...prev.featureFlags, [key]: value as boolean } };
            }
            if (type === 'limit') {
                return { ...prev, limits: { ...prev.limits, [key]: value === null || isNaN(value as number) ? null : Number(value) } };
            }
            return prev;
        });
    };
    
    const handleSaveChanges = () => {
        if (editableVendor) {
            setVendors(prev => prev.map(v => v.id === editableVendor.id ? editableVendor : v));
            showNotification(`Data vendor ${editableVendor.companyName} berhasil disimpan.`);
            setIsModalOpen(false);
        }
    };

    const handleStatusChange = (newStatus: SubscriptionStatus) => {
        if (selectedVendor) {
            setVendors(prev => prev.map(v => v.id === selectedVendor.id ? {...v, subscriptionStatus: newStatus} : v));
            setSelectedVendor(prev => prev ? {...prev, subscriptionStatus: newStatus} : null);
            showNotification(`Status ${selectedVendor.companyName} diubah menjadi ${newStatus}.`);
        }
    };
    
    const handleDeleteVendor = (vendorId: string) => {
        const vendor = vendors.find(v => v.id === vendorId);
        if(vendor && window.confirm(`Apakah Anda yakin ingin menghapus vendor "${vendor.companyName}" secara permanen? Aksi ini tidak dapat dibatalkan.`)) {
            setVendors(prev => prev.filter(v => v.id !== vendorId));
            showNotification(`Vendor ${vendor.companyName} telah dihapus.`);
            setIsModalOpen(false);
        }
    }

    const handleSendToWhatsApp = (message: string) => {
        const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, '_blank');
    };

    const handleCopyToClipboard = (message: string) => {
        navigator.clipboard.writeText(message).then(() => {
            showNotification('Pesan disalin ke clipboard!');
        });
    };
    
    const renderSortArrow = (key: keyof MockVendor) => {
        if (!sortConfig || sortConfig.key !== key) return <span className="w-4 h-4"></span>;
        return sortConfig.direction === 'asc' ? <ArrowUpIcon className="w-4 h-4 ml-1"/> : <ArrowDownIcon className="w-4 h-4 ml-1"/>;
    };

    return (
        <div className="space-y-6">
            <PageHeader title="Dasbor Super Admin" subtitle="Pantau aktivitas terbaru dan kelola semua vendor di platform." />
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard icon={<UsersIcon className="w-6 h-6"/>} title="Total Vendor" value={stats.totalVendors.toString()} iconBgColor="bg-blue-500/20" iconColor="text-blue-400"/>
                <StatCard icon={<CheckSquareIcon className="w-6 h-6"/>} title="Langganan Aktif" value={stats.activeSubscriptions.toString()} iconBgColor="bg-green-500/20" iconColor="text-green-400"/>
                <StatCard icon={<ClockIcon className="w-6 h-6"/>} title="Dalam Masa Percobaan" value={stats.onTrial.toString()} iconBgColor="bg-yellow-500/20" iconColor="text-yellow-400"/>
                <StatCard icon={<AlertCircleIcon className="w-6 h-6"/>} title="Berisiko (Expired/Unpaid)" value={stats.atRisk.toString()} iconBgColor="bg-red-500/20" iconColor="text-red-400"/>
            </div>
            
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-brand-surface p-6 rounded-2xl shadow-lg border border-brand-border">
                    <h3 className="text-lg font-bold text-gradient mb-4">Daftar Vendor</h3>
                    <div className="input-group mb-4">
                        <input type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="input-field" placeholder=" " />
                        <label className="input-label">Cari Vendor (Nama atau Email)</label>
                    </div>
                     <div className="overflow-x-auto max-h-96">
                        <table className="w-full text-sm">
                            <thead className="text-xs text-brand-text-secondary uppercase sticky top-0 bg-brand-surface">
                                <tr>
                                    <th className="px-4 py-3"><button onClick={() => requestSort('companyName')} className="flex items-center hover:text-brand-text-light transition-colors">Vendor {renderSortArrow('companyName')}</button></th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3"><button onClick={() => requestSort('projectCount')} className="flex items-center hover:text-brand-text-light transition-colors">Proyek {renderSortArrow('projectCount')}</button></th>
                                    <th className="px-4 py-3"><button onClick={() => requestSort('memberCount')} className="flex items-center hover:text-brand-text-light transition-colors">Tim {renderSortArrow('memberCount')}</button></th>
                                    <th className="px-4 py-3 text-center">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-brand-border">
                                {sortedVendors.map(vendor => (
                                    <tr key={vendor.id} className="hover:bg-brand-bg">
                                        <td className="px-4 py-3"><p className="font-semibold text-brand-text-light">{vendor.companyName}</p><p className="text-xs text-brand-text-secondary">{vendor.adminEmail}</p></td>
                                        <td className="px-4 py-3"><span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusClass(vendor.subscriptionStatus)}`}>{vendor.subscriptionStatus}</span></td>
                                        <td className="px-4 py-3 text-center font-medium text-brand-text-primary">{vendor.projectCount}</td>
                                        <td className="px-4 py-3 text-center font-medium text-brand-text-primary">{vendor.memberCount}</td>
                                        <td className="px-4 py-3 text-center"><button onClick={() => handleManageClick(vendor)} className="button-secondary text-xs px-3 py-1">Kelola</button></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
                 <div className="lg:col-span-1 bg-brand-surface p-6 rounded-2xl shadow-lg border border-brand-border">
                    <h3 className="text-lg font-bold text-gradient mb-4">Aktivitas Terbaru</h3>
                    <ActivityFeed items={activityFeedItems} />
                </div>
            </div>

            {selectedVendor && editableVendor && (
                <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={`Kelola Vendor: ${selectedVendor.companyName}`} size="3xl">
                    <div>
                        <div className="border-b border-brand-border mb-4">
                            <nav className="-mb-px flex space-x-6 overflow-x-auto">
                                <button onClick={() => setModalTab('details')} className={`shrink-0 py-3 px-1 border-b-2 font-medium text-sm ${modalTab === 'details' ? 'border-brand-accent text-brand-accent' : 'border-transparent text-brand-text-secondary hover:text-brand-text-light'}`}>Detail</button>
                                <button onClick={() => setModalTab('features')} className={`shrink-0 py-3 px-1 border-b-2 font-medium text-sm ${modalTab === 'features' ? 'border-brand-accent text-brand-accent' : 'border-transparent text-brand-text-secondary hover:text-brand-text-light'}`}>Fitur & Batasan</button>
                                <button onClick={() => setModalTab('actions')} className={`shrink-0 py-3 px-1 border-b-2 font-medium text-sm ${modalTab === 'actions' ? 'border-brand-accent text-brand-accent' : 'border-transparent text-brand-text-secondary hover:text-brand-text-light'}`}>Aksi</button>
                                <button onClick={() => setModalTab('templates')} className={`shrink-0 py-3 px-1 border-b-2 font-medium text-sm ${modalTab === 'templates' ? 'border-brand-accent text-brand-accent' : 'border-transparent text-brand-text-secondary hover:text-brand-text-light'}`}>Template Obrolan</button>
                            </nav>
                        </div>

                        {modalTab === 'details' && (
                            <div className="space-y-2 text-sm p-2">
                                <p><strong>ID Vendor:</strong> {selectedVendor.id}</p>
                                <p><strong>Nama Perusahaan:</strong> {selectedVendor.companyName}</p>
                                <p><strong>Email Admin:</strong> {selectedVendor.adminEmail}</p>
                                <p><strong>Status Langganan:</strong> <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getStatusClass(selectedVendor.subscriptionStatus)}`}>{selectedVendor.subscriptionStatus}</span></p>
                                {selectedVendor.trialEndDate && <p><strong>Akhir Trial:</strong> {new Date(selectedVendor.trialEndDate).toLocaleDateString('id-ID')}</p>}
                                <p><strong>Tanggal Bergabung:</strong> {new Date(selectedVendor.joinDate).toLocaleDateString('id-ID')}</p>
                                <p><strong>Login Terakhir:</strong> {new Date(selectedVendor.lastLogin).toLocaleString('id-ID')}</p>
                                <p><strong>Jumlah Proyek:</strong> {selectedVendor.projectCount}</p>
                                <p><strong>Jumlah Anggota Tim:</strong> {selectedVendor.memberCount}</p>
                            </div>
                        )}
                        
                        {modalTab === 'features' && (
                             <div className="p-2 space-y-6">
                                <div>
                                    <h4 className="font-semibold text-brand-text-light mb-3">Fitur Premium</h4>
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center p-2 bg-brand-bg rounded-md"><label htmlFor="ft-ai" className="text-sm font-medium">AI Tools (Pembuat Caption, dll.)</label><ToggleSwitch id="ft-ai" enabled={editableVendor.featureFlags.aiTools} onChange={() => handleModalFormChange('flag', 'aiTools', !editableVendor.featureFlags.aiTools)} /></div>
                                        <div className="flex justify-between items-center p-2 bg-brand-bg rounded-md"><label htmlFor="ft-analytics" className="text-sm font-medium">Laporan & Analitik Lanjutan</label><ToggleSwitch id="ft-analytics" enabled={editableVendor.featureFlags.advancedAnalytics} onChange={() => handleModalFormChange('flag', 'advancedAnalytics', !editableVendor.featureFlags.advancedAnalytics)} /></div>
                                        <div className="flex justify-between items-center p-2 bg-brand-bg rounded-md"><label htmlFor="ft-whitelabel" className="text-sm font-medium">Portal Klien White-Label</label><ToggleSwitch id="ft-whitelabel" enabled={editableVendor.featureFlags.whiteLabel} onChange={() => handleModalFormChange('flag', 'whiteLabel', !editableVendor.featureFlags.whiteLabel)} /></div>
                                        <div className="flex justify-between items-center p-2 bg-brand-bg rounded-md"><label htmlFor="ft-api" className="text-sm font-medium">Akses API</label><ToggleSwitch id="ft-api" enabled={editableVendor.featureFlags.apiAccess} onChange={() => handleModalFormChange('flag', 'apiAccess', !editableVendor.featureFlags.apiAccess)} /></div>
                                    </div>
                                </div>
                                <div className="pt-4 border-t border-brand-border">
                                    <h4 className="font-semibold text-brand-text-light mb-3">Batasan Kustom</h4>
                                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="input-group"><input type="number" id="limit-projects" value={editableVendor.limits.maxProjects ?? ''} onChange={e => handleModalFormChange('limit', 'maxProjects', e.target.value === '' ? null : parseInt(e.target.value, 10))} className="input-field" placeholder=" "/><label htmlFor="limit-projects" className="input-label">Batas Proyek (kosongkan = ∞)</label></div>
                                        <div className="input-group"><input type="number" id="limit-team" value={editableVendor.limits.maxTeamMembers ?? ''} onChange={e => handleModalFormChange('limit', 'maxTeamMembers', e.target.value === '' ? null : parseInt(e.target.value, 10))} className="input-field" placeholder=" "/><label htmlFor="limit-team" className="input-label">Batas Anggota Tim (kosongkan = ∞)</label></div>
                                    </div>
                                </div>
                                <div className="flex justify-end pt-6"><button onClick={handleSaveChanges} className="button-primary">Simpan Perubahan</button></div>
                            </div>
                        )}

                        {modalTab === 'actions' && (
                             <div className="space-y-4 p-2">
                                <div>
                                    <h4 className="font-semibold text-brand-text-light mb-2">Ubah Status Langganan</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {(['Active', 'Trial', 'Unpaid', 'Expired'] as SubscriptionStatus[]).map(status => (
                                            <button key={status} onClick={() => handleStatusChange(status)} className="button-secondary text-sm">{status}</button>
                                        ))}
                                    </div>
                                </div>
                                 <div className="pt-4 border-t border-brand-border">
                                     <h4 className="font-semibold text-brand-text-light mb-2">Aksi Lainnya</h4>
                                    <div className="flex flex-wrap gap-2">
                                        <button onClick={() => showNotification(`Mode inspeksi untuk ${selectedVendor.companyName} diaktifkan.`)} className="button-secondary text-sm inline-flex items-center gap-2"><KeyIcon className="w-4 h-4"/> Inspeksi Akun</button>
                                        <button onClick={() => showNotification(`Email sambutan dikirim ulang ke ${selectedVendor.adminEmail}.`)} className="button-secondary text-sm">Kirim Ulang Email Sambutan</button>
                                        <button onClick={() => handleDeleteVendor(selectedVendor.id)} className="button-secondary !text-brand-danger !border-brand-danger hover:!bg-brand-danger/10 inline-flex items-center gap-2"><Trash2Icon className="w-4 h-4"/> Hapus Vendor</button>
                                    </div>
                                </div>
                            </div>
                        )}
                        {modalTab === 'templates' && (
                            <div className="space-y-4 max-h-[60vh] overflow-y-auto p-2">
                                {CHAT_TEMPLATES.map(template => {
                                    const message = template.template
                                        .replace('{vendorName}', selectedVendor.companyName)
                                        .replace('{trialEndDate}', selectedVendor.trialEndDate ? new Date(selectedVendor.trialEndDate).toLocaleDateString('id-ID') : '[N/A]');
                                    return (
                                        <div key={template.id} className="p-4 bg-brand-bg rounded-lg">
                                            <h5 className="font-semibold text-brand-text-light">{template.title}</h5>
                                            <p className="text-sm text-brand-text-secondary my-2 whitespace-pre-wrap">{message}</p>
                                            <div className="flex items-center gap-2 mt-3">
                                                <button onClick={() => handleCopyToClipboard(message)} className="button-secondary text-sm">Salin Pesan</button>
                                                <button onClick={() => handleSendToWhatsApp(message)} className="button-primary text-sm inline-flex items-center gap-2"><Share2Icon className="w-4 h-4" /> Kirim via WhatsApp</button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default SuperAdminDashboard;
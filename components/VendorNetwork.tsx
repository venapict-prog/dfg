import React, { useState, useMemo } from 'react';
import { MockVendor, Project } from '../types';
import PageHeader from './PageHeader';
import Modal from './Modal';
import { Share2Icon, MapPinIcon, BriefcaseIcon } from '../constants';

interface VendorNetworkProps {
    vendors: MockVendor[];
    currentUserProjects: Project[];
    showNotification: (message: string) => void;
}

const VendorNetwork: React.FC<VendorNetworkProps> = ({ vendors, currentUserProjects, showNotification }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedVendor, setSelectedVendor] = useState<MockVendor | null>(null);
    const [referralProjectId, setReferralProjectId] = useState<string>('');
    const [generatedMessage, setGeneratedMessage] = useState('');

    const filteredVendors = useMemo(() => {
        const lowerSearch = searchTerm.toLowerCase();
        return vendors.filter(v =>
            v.companyName.toLowerCase().includes(lowerSearch) ||
            v.adminEmail.toLowerCase().includes(lowerSearch) ||
            v.specialty.toLowerCase().includes(lowerSearch) ||
            v.location.toLowerCase().includes(lowerSearch)
        );
    }, [vendors, searchTerm]);

    const handleViewDetails = (vendor: MockVendor) => {
        setSelectedVendor(vendor);
        setReferralProjectId('');
        setGeneratedMessage('');
    };
    
    const handleCloseModal = () => {
        setSelectedVendor(null);
    };

    const handleProjectSelectForReferral = (projectId: string) => {
        setReferralProjectId(projectId);
        const project = currentUserProjects.find(p => p.id === projectId);
        const referringVendorName = currentUserProjects[0]?.clientName; // Assuming current user is a vendor, we can get their company name from a project. A better approach would be to pass the current user's profile. For now, this is a proxy.
        const vendorToRefer = selectedVendor;

        if (project && vendorToRefer) {
            const message = `Halo ${vendorToRefer.companyName},\n\nSemoga dalam keadaan baik. Saya ingin merujuk sebuah proyek kepada Anda.\n\nDetail Proyek:\n- Nama Proyek: ${project.projectName}\n- Klien: ${project.clientName}\n- Tanggal Acara: ${new Date(project.date).toLocaleDateString('id-ID')}\n\nJika Anda tertarik dan tersedia, mohon beri tahu saya agar saya dapat menghubungkan Anda dengan klien.\n\nTerima kasih,\n${referringVendorName || 'Rekan Vendor'}`;
            setGeneratedMessage(message);
        } else {
            setGeneratedMessage('');
        }
    };
    
    const handleCopyMessage = () => {
        navigator.clipboard.writeText(generatedMessage).then(() => {
            showNotification('Pesan rujukan berhasil disalin!');
        });
    };

    const handleShareToWhatsApp = () => {
        const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(generatedMessage)}`;
        window.open(whatsappUrl, '_blank');
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="Jaringan Vendor"
                subtitle="Temukan, terhubung, dan berkolaborasi dengan vendor lain di platform."
            />
            
            <div className="bg-brand-surface p-4 rounded-xl shadow-lg border border-brand-border">
                <div className="input-group">
                    <input
                        type="search"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="input-field"
                        placeholder=" "
                    />
                    <label className="input-label">Cari vendor berdasarkan nama, spesialisasi, atau lokasi...</label>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredVendors.map(vendor => (
                    <div key={vendor.id} className="bg-brand-surface rounded-2xl shadow-lg border border-brand-border p-6 flex flex-col text-center transition-transform duration-200 hover:-translate-y-1">
                        <div className="w-16 h-16 rounded-full bg-brand-bg flex items-center justify-center mx-auto mb-4 border border-brand-border">
                            <span className="text-2xl font-bold text-brand-text-secondary">{vendor.companyName.charAt(0)}</span>
                        </div>
                        <h3 className="font-bold text-lg text-brand-text-light">{vendor.companyName}</h3>
                        <p className="text-sm text-brand-accent font-semibold">{vendor.specialty}</p>
                        <p className="text-xs text-brand-text-secondary mt-1">{vendor.location}</p>
                        <div className="mt-6 flex-grow flex items-end justify-center">
                            <button onClick={() => handleViewDetails(vendor)} className="button-primary w-full">Lihat Detail</button>
                        </div>
                    </div>
                ))}
            </div>

            {selectedVendor && (
                <Modal isOpen={!!selectedVendor} onClose={handleCloseModal} title={`Detail Vendor: ${selectedVendor.companyName}`} size="2xl">
                    <div className="p-2">
                        <div className="text-center">
                            <div className="w-24 h-24 rounded-full bg-brand-bg flex items-center justify-center mx-auto mb-4 border border-brand-border">
                                <span className="text-4xl font-bold text-brand-text-secondary">{selectedVendor.companyName.charAt(0)}</span>
                            </div>
                            <h3 className="font-bold text-2xl text-gradient">{selectedVendor.companyName}</h3>
                        </div>

                        <div className="mt-6 space-y-3 text-sm">
                            <div className="flex items-center gap-3 p-3 bg-brand-bg rounded-lg"><BriefcaseIcon className="w-5 h-5 text-brand-accent"/><span><strong>Spesialisasi:</strong> {selectedVendor.specialty}</span></div>
                            <div className="flex items-center gap-3 p-3 bg-brand-bg rounded-lg"><MapPinIcon className="w-5 h-5 text-brand-accent"/><span><strong>Lokasi:</strong> {selectedVendor.location}</span></div>
                            <div className="flex items-center gap-3 p-3 bg-brand-bg rounded-lg"><Share2Icon className="w-5 h-5 text-brand-accent"/><span><strong>Kontak Admin:</strong> <a href={`mailto:${selectedVendor.adminEmail}`} className="text-blue-400 hover:underline">{selectedVendor.adminEmail}</a></span></div>
                        </div>

                        <div className="mt-6 pt-6 border-t border-brand-border">
                            <h4 className="text-lg font-semibold text-gradient mb-4">Rujuk Proyek</h4>
                            <div className="input-group">
                                <select
                                    value={referralProjectId}
                                    onChange={(e) => handleProjectSelectForReferral(e.target.value)}
                                    className="input-field"
                                >
                                    <option value="">Pilih salah satu proyek Anda...</option>
                                    {currentUserProjects.map(p => (
                                        <option key={p.id} value={p.id}>{p.projectName}</option>
                                    ))}
                                </select>
                                <label className="input-label">Proyek yang Akan Dirujuk</label>
                            </div>

                            {generatedMessage && (
                                <div className="mt-4 space-y-3">
                                    <textarea
                                        readOnly
                                        value={generatedMessage}
                                        rows={8}
                                        className="input-field w-full !bg-brand-input"
                                    />
                                    <div className="flex items-center justify-end gap-2">
                                        <button onClick={handleCopyMessage} className="button-secondary">Salin Pesan</button>
                                        <button onClick={handleShareToWhatsApp} className="button-primary inline-flex items-center gap-2"><Share2Icon className="w-4 h-4"/> Bagikan via WhatsApp</button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </Modal>
            )}

        </div>
    );
};

export default VendorNetwork;

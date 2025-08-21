

import React, { useState, useMemo } from 'react';
import { PricingPlan, MockVendor, SubscriptionStatus } from '../types';
import PageHeader from './PageHeader';
import Modal from './Modal';
import { CheckIcon, PencilIcon, Trash2Icon, EyeIcon } from '../constants';

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
};

const getStatusClass = (status: SubscriptionStatus) => {
    switch (status) {
        case 'Active': return 'bg-green-500/20 text-green-400';
        case 'Trial': return 'bg-blue-500/20 text-blue-400';
        case 'Expired': return 'bg-yellow-500/20 text-yellow-400';
        case 'Unpaid': return 'bg-red-500/20 text-red-400';
        default: return 'bg-gray-500/20 text-gray-400';
    }
};

interface SuperAdminSubscriptionsProps {
    plans: PricingPlan[];
    setPlans: React.Dispatch<React.SetStateAction<PricingPlan[]>>;
    vendors: MockVendor[];
    setVendors: React.Dispatch<React.SetStateAction<MockVendor[]>>;
    showNotification: (message: string) => void;
}

const SuperAdminSubscriptions: React.FC<SuperAdminSubscriptionsProps> = ({ plans, setPlans, vendors, setVendors, showNotification }) => {
    const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState<PricingPlan | null>(null);
    const [viewingProof, setViewingProof] = useState<MockVendor | null>(null);

    const initialFormState = {
        title: '',
        price: '',
        period: 'bulan' as PricingPlan['period'],
        features: [''],
        popular: false,
        notes: '',
        maxProjects: '',
        maxTeamMembers: '',
        maxClients: '',
    };
    const [formData, setFormData] = useState<any>(initialFormState);

    const pendingPayments = useMemo(() => vendors.filter(v => v.pendingPayment?.status === 'pending'), [vendors]);

    const handleOpenPlanModal = (plan: PricingPlan) => {
        setSelectedPlan(plan);
        setFormData({
            title: plan.title,
            price: plan.price.toString(),
            period: plan.period,
            features: [...plan.features, ''], // Add one empty slot for easier editing
            popular: plan.popular,
            notes: plan.notes || '',
            maxProjects: plan.maxProjects?.toString() || '',
            maxTeamMembers: plan.maxTeamMembers?.toString() || '',
            maxClients: plan.maxClients?.toString() || '',
        });
        setIsPlanModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsPlanModalOpen(false);
        setSelectedPlan(null);
        setFormData(initialFormState);
    };
    
    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        if (type === 'checkbox') {
            setFormData(prev => ({ ...prev, [name]: (e.target as HTMLInputElement).checked }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleFeatureChange = (index: number, value: string) => {
        const newFeatures = [...formData.features];
        newFeatures[index] = value;
        if (index === formData.features.length - 1 && value.trim() !== '') {
            newFeatures.push('');
        }
        setFormData(prev => ({ ...prev, features: newFeatures }));
    };
    
    const handleRemoveFeature = (index: number) => {
        if (formData.features.length > 1) {
            const newFeatures = formData.features.filter((_, i) => i !== index);
            setFormData(prev => ({...prev, features: newFeatures}));
        }
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedPlan) return;
        
        const updatedPlan: PricingPlan = {
            ...selectedPlan,
            title: formData.title,
            price: Number(formData.price),
            period: formData.period,
            features: formData.features.filter((f: string) => f.trim() !== ''),
            popular: formData.popular,
            notes: formData.notes,
            maxProjects: formData.maxProjects ? Number(formData.maxProjects) : null,
            maxTeamMembers: formData.maxTeamMembers ? Number(formData.maxTeamMembers) : null,
            maxClients: formData.maxClients ? Number(formData.maxClients) : null,
        };
        
        setPlans(prev => prev.map(p => p.id === selectedPlan.id ? updatedPlan : p));
        showNotification(`Paket "${updatedPlan.title}" berhasil diperbarui.`);
        handleCloseModal();
    };
    
    const handleApprove = (vendor: MockVendor) => {
        setVendors(prev => prev.map(v => {
            if (v.id === vendor.id) {
                return {
                    ...v,
                    subscriptionStatus: 'Active',
                    currentPlanId: v.pendingPayment?.planId,
                    pendingPayment: undefined,
                };
            }
            return v;
        }));
        showNotification(`Pembayaran untuk ${vendor.companyName} disetujui.`);
        setViewingProof(null);
    };

    const handleReject = (vendor: MockVendor) => {
        setVendors(prev => prev.map(v => {
            if (v.id === vendor.id) {
                return { ...v, pendingPayment: undefined };
            }
            return v;
        }));
        showNotification(`Pembayaran untuk ${vendor.companyName} ditolak.`);
        setViewingProof(null);
    };

    return (
        <div className="space-y-6">
            <PageHeader title="Kelola Paket Langganan" subtitle="Sesuaikan harga dan fitur untuk setiap paket yang ditawarkan kepada vendor." />

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 items-start">
                {plans.map(plan => (
                    <div key={plan.id} className={`bg-brand-surface rounded-2xl p-8 border ${plan.popular ? 'border-brand-accent shadow-2xl' : 'border-brand-border shadow-lg'} relative`}>
                        {plan.popular && <span className="absolute top-0 -translate-y-1/2 bg-brand-accent text-white text-xs font-bold px-3 py-1 rounded-full">Paling Populer</span>}
                        <h3 className="text-lg font-semibold text-brand-text-light">{plan.title}</h3>
                        <p className="text-4xl font-extrabold text-brand-text-light my-4">{formatCurrency(plan.price)}<span className="text-base font-medium text-brand-text-secondary">/{plan.period}</span></p>
                        <ul className="space-y-3 text-brand-text-secondary my-6">
                            {plan.features.map((feature, i) => (
                                <li key={i} className="flex items-center gap-3">
                                    <CheckIcon className="w-5 h-5 text-brand-success"/>
                                    <span>{feature}</span>
                                </li>
                            ))}
                        </ul>
                        {plan.notes && <p className="text-sm text-brand-accent font-semibold text-center mb-4">{plan.notes}</p>}
                        <button onClick={() => handleOpenPlanModal(plan)} className="w-full text-center font-semibold py-3 rounded-lg button-secondary inline-flex items-center justify-center gap-2">
                            <PencilIcon className="w-4 h-4"/> Edit Paket
                        </button>
                    </div>
                ))}
            </div>

            <div className="bg-brand-surface p-6 rounded-2xl shadow-lg border border-brand-border mt-8">
                <h3 className="text-xl font-bold text-gradient mb-4">Verifikasi Pembayaran Langganan ({pendingPayments.length})</h3>
                <div className="overflow-x-auto">
                     <table className="w-full text-sm">
                        <thead className="text-xs text-brand-text-secondary uppercase">
                            <tr>
                                <th className="px-4 py-3 text-left">Vendor</th>
                                <th className="px-4 py-3 text-left">Paket Dipilih</th>
                                <th className="px-4 py-3 text-right">Jumlah</th>
                                <th className="px-4 py-3 text-left">Tanggal Bayar</th>
                                <th className="px-4 py-3 text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-border">
                            {pendingPayments.length > 0 ? pendingPayments.map(vendor => {
                                const plan = plans.find(p => p.id === vendor.pendingPayment?.planId);
                                return (
                                <tr key={vendor.id} className="hover:bg-brand-bg">
                                    <td className="px-4 py-3 font-semibold text-brand-text-light">{vendor.companyName}</td>
                                    <td className="px-4 py-3">{plan?.title || 'N/A'}</td>
                                    <td className="px-4 py-3 text-right font-medium">{formatCurrency(vendor.pendingPayment?.amount || 0)}</td>
                                    <td className="px-4 py-3">{new Date(vendor.pendingPayment?.paymentDate || '').toLocaleDateString('id-ID')}</td>
                                    <td className="px-4 py-3 text-center"><button onClick={() => setViewingProof(vendor)} className="button-secondary text-xs px-3 py-1">Lihat Bukti</button></td>
                                </tr>
                                )
                            }) : (
                                <tr>
                                    <td colSpan={5} className="text-center py-8 text-brand-text-secondary">Tidak ada pembayaran yang menunggu verifikasi.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            
            <Modal isOpen={isPlanModalOpen} onClose={handleCloseModal} title={`Edit Paket: ${selectedPlan?.title}`}>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="input-group">
                        <input type="text" name="title" value={formData.title} onChange={handleFormChange} className="input-field" placeholder=" " required />
                        <label className="input-label">Nama Paket</label>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="input-group">
                            <input type="number" name="price" value={formData.price} onChange={handleFormChange} className="input-field" placeholder=" " required />
                            <label className="input-label">Harga (IDR)</label>
                        </div>
                        <div className="input-group">
                            <select name="period" value={formData.period} onChange={handleFormChange} className="input-field">
                                <option value="bulan">bulan</option>
                                <option value="3 bulan">3 bulan</option>
                                <option value="tahun">tahun</option>
                            </select>
                            <label className="input-label">Periode</label>
                        </div>
                    </div>
                     <div>
                        <label className="text-sm font-medium text-brand-text-secondary">Fitur</label>
                        <div className="space-y-2 mt-2 max-h-48 overflow-y-auto">
                            {formData.features.map((feature: string, index: number) => (
                                <div key={index} className="flex items-center gap-2">
                                    <input 
                                        type="text" 
                                        value={feature} 
                                        onChange={(e) => handleFeatureChange(index, e.target.value)}
                                        placeholder="Deskripsi fitur..."
                                        className="input-field !p-2 !text-sm flex-grow"
                                    />
                                    {formData.features.length > 1 &&
                                        <button type="button" onClick={() => handleRemoveFeature(index)} className="p-2 text-brand-danger hover:bg-brand-danger/10 rounded-full flex-shrink-0">
                                            <Trash2Icon className="w-4 h-4" />
                                        </button>
                                    }
                                </div>
                            ))}
                        </div>
                    </div>
                     <div className="pt-4 border-t border-brand-border">
                        <label className="text-sm font-medium text-brand-text-secondary">Batasan Penggunaan</label>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
                            <div className="input-group"><input type="number" name="maxProjects" value={formData.maxProjects} onChange={handleFormChange} className="input-field" placeholder=" "/><label className="input-label">Proyek (kosong=∞)</label></div>
                            <div className="input-group"><input type="number" name="maxClients" value={formData.maxClients} onChange={handleFormChange} className="input-field" placeholder=" "/><label className="input-label">Klien (kosong=∞)</label></div>
                            <div className="input-group"><input type="number" name="maxTeamMembers" value={formData.maxTeamMembers} onChange={handleFormChange} className="input-field" placeholder=" "/><label className="input-label">Anggota Tim (kosong=∞)</label></div>
                        </div>
                    </div>
                    <div className="input-group">
                        <input type="text" name="notes" value={formData.notes} onChange={handleFormChange} className="input-field" placeholder=" " />
                        <label className="input-label">Catatan Tambahan (e.g., Diskon)</label>
                    </div>
                    <div className="flex items-center gap-3 pt-2">
                        <input type="checkbox" id="popular" name="popular" checked={formData.popular} onChange={handleFormChange} className="h-4 w-4 rounded" />
                        <label htmlFor="popular" className="text-sm font-medium">Tandai sebagai Populer</label>
                    </div>
                    <div className="flex justify-end gap-3 pt-6 border-t border-brand-border">
                        <button type="button" onClick={handleCloseModal} className="button-secondary">Batal</button>
                        <button type="submit" className="button-primary">Update Paket</button>
                    </div>
                </form>
            </Modal>
            <Modal isOpen={!!viewingProof} onClose={() => setViewingProof(null)} title={`Bukti Pembayaran dari ${viewingProof?.companyName}`}>
                {viewingProof && viewingProof.pendingPayment && (
                    <div>
                        <img src={viewingProof.pendingPayment.proofOfPaymentUrl} alt="Bukti Pembayaran" className="w-full h-auto rounded-lg object-contain max-h-[60vh]"/>
                        <div className="flex justify-end gap-3 pt-6 mt-4 border-t border-brand-border">
                            <button onClick={() => handleReject(viewingProof)} className="button-secondary !text-brand-danger !border-brand-danger hover:!bg-brand-danger/10">Tolak</button>
                            <button onClick={() => handleApprove(viewingProof)} className="button-primary">Setujui & Aktifkan</button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default SuperAdminSubscriptions;
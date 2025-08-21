

import React, { useState } from 'react';
import { CheckIcon } from '../constants';
import { PricingPlan, Profile, MockVendor } from '../types';
import Modal from './Modal';

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
};

const toBase64 = (file: File): Promise<string> => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
});

interface SubscriptionPaymentModalProps {
    plan: PricingPlan;
    profile: Profile;
    onClose: () => void;
    onSubmit: (planId: string, proofUrl: string) => void;
    showNotification: (message: string) => void;
}

const SubscriptionPaymentModal: React.FC<SubscriptionPaymentModalProps> = ({ plan, profile, onClose, onSubmit, showNotification }) => {
    const [paymentProof, setPaymentProof] = useState<File | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            if (file.size > 10 * 1024 * 1024) { // 10MB limit
                showNotification('Ukuran file tidak boleh melebihi 10MB.');
                e.target.value = '';
                return;
            }
            setPaymentProof(file);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!paymentProof) {
            showNotification('Mohon unggah bukti pembayaran Anda.');
            return;
        }
        setIsSubmitting(true);
        try {
            const proofUrl = await toBase64(paymentProof);
            onSubmit(plan.id, proofUrl);
            onClose();
        } catch (error) {
            console.error("Error processing payment proof:", error);
            showNotification('Gagal memproses file. Coba lagi.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Modal isOpen={true} onClose={onClose} title={`Pembayaran Paket: ${plan.title}`}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <p className="text-brand-text-secondary">Silakan transfer sejumlah <strong>{formatCurrency(plan.price)}</strong> ke rekening berikut:</p>
                <div className="p-4 bg-brand-bg rounded-lg text-center">
                    <p className="font-bold text-lg text-brand-text-light">{profile.bankAccount || 'Nomor Rekening Belum Diatur'}</p>
                </div>
                <div className="input-group">
                    <label htmlFor="paymentProof" className="input-label !static !-top-4 !text-brand-accent">Unggah Bukti Pembayaran</label>
                    <input type="file" id="paymentProof" onChange={handleFileChange} required className="input-field" accept="image/png, image/jpeg, image/jpg, application/pdf"/>
                </div>
                {paymentProof && <p className="text-sm text-brand-text-secondary">File terpilih: {paymentProof.name}</p>}
                <div className="flex justify-end items-center gap-3 pt-6 border-t border-brand-border">
                    <button type="button" onClick={onClose} className="button-secondary">Batal</button>
                    <button type="submit" disabled={isSubmitting} className="button-primary">
                        {isSubmitting ? 'Mengirim...' : 'Kirim Bukti Pembayaran'}
                    </button>
                </div>
            </form>
        </Modal>
    );
};


interface SubscriptionPageProps {
    onSubmitPayment: (planId: string, proofUrl: string) => void;
    pricingPlans: PricingPlan[];
    profile: Profile;
    currentVendor?: MockVendor;
    showNotification: (message: string) => void;
}

const PricingCard: React.FC<{ plan: PricingPlan, popular?: boolean, onSelect: () => void }> = ({ plan, popular, onSelect }) => (
    <div className={`bg-brand-surface rounded-2xl p-8 border ${popular ? 'border-brand-accent shadow-2xl' : 'border-brand-border shadow-lg'} relative`}>
        {popular && <span className="absolute top-0 -translate-y-1/2 bg-brand-accent text-white text-xs font-bold px-3 py-1 rounded-full">Paling Populer</span>}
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
        <button onClick={onSelect} className={`w-full text-center font-semibold py-3 rounded-lg ${popular ? 'button-primary' : 'button-secondary'}`}>Pilih Paket</button>
    </div>
);

const SubscriptionPage: React.FC<SubscriptionPageProps> = ({ onSubmitPayment, pricingPlans, profile, currentVendor, showNotification }) => {
    const [selectedPlan, setSelectedPlan] = useState<PricingPlan | null>(null);

    if (currentVendor?.pendingPayment?.status === 'pending') {
        return (
            <div className="min-h-screen bg-brand-bg flex items-center justify-center p-4">
                <div className="max-w-xl mx-auto text-center">
                    <h1 className="text-3xl font-bold text-gradient">Pembayaran Sedang Ditinjau</h1>
                    <p className="mt-4 text-lg text-brand-text-secondary">
                        Terima kasih! Bukti pembayaran Anda telah kami terima dan sedang ditinjau oleh tim kami. Akun Anda akan diaktifkan setelah pembayaran dikonfirmasi.
                    </p>
                </div>
            </div>
        );
    }
    
    return (
        <div className="min-h-screen bg-brand-bg flex items-center justify-center p-4">
            <div className="max-w-4xl mx-auto text-center">
                <h1 className="text-4xl md:text-5xl font-extrabold text-gradient">Masa Percobaan Anda Telah Berakhir</h1>
                <p className="max-w-2xl mx-auto mt-4 text-lg text-brand-text-secondary">
                    Terima kasih telah mencoba Vena Pictures! Untuk terus menggunakan semua fitur canggih kami, silakan pilih paket langganan yang paling sesuai untuk Anda.
                </p>

                 <div className="grid md:grid-cols-3 gap-8 items-start mt-12">
                     {pricingPlans
                        .filter(p => p.price > 0) // Don't show trial plan
                        .map(plan => (
                             <PricingCard 
                                key={plan.id}
                                plan={plan}
                                popular={plan.popular}
                                onSelect={() => setSelectedPlan(plan)}
                            />
                        ))
                     }
                </div>
                 <p className="text-xs text-brand-text-secondary mt-8">
                    Dengan berlangganan, Anda menyetujui Syarat dan Ketentuan kami. Langganan akan diperpanjang secara otomatis.
                </p>
            </div>
            {selectedPlan && (
                <SubscriptionPaymentModal 
                    plan={selectedPlan}
                    profile={profile}
                    onClose={() => setSelectedPlan(null)}
                    onSubmit={onSubmitPayment}
                    showNotification={showNotification}
                />
            )}
        </div>
    );
};

export default SubscriptionPage;
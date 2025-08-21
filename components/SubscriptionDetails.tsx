
import React from 'react';
import { Profile, PricingPlan, Project, Client, TeamMember } from '../types';
import PageHeader from './PageHeader';
import { CheckIcon, UsersIcon, FolderKanbanIcon, BriefcaseIcon } from '../constants';

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
};

const UsageBar: React.FC<{
    icon: React.ReactNode;
    label: string;
    current: number;
    limit: number | null;
}> = ({ icon, label, current, limit }) => {
    const percentage = limit ? Math.min((current / limit) * 100, 100) : 100;
    const isUnlimited = limit === null;
    let barColor = 'bg-brand-accent';
    if (percentage > 90) barColor = 'bg-red-500';
    else if (percentage > 75) barColor = 'bg-yellow-500';

    return (
        <div>
            <div className="flex justify-between items-center mb-1 text-sm">
                <div className="flex items-center gap-2 font-medium text-brand-text-primary">
                    {icon}
                    <span>{label}</span>
                </div>
                <span className="font-semibold text-brand-text-light">
                    {current} / {isUnlimited ? '∞' : limit}
                </span>
            </div>
            <div className="w-full bg-brand-input rounded-full h-2.5">
                <div className={`${barColor} h-2.5 rounded-full`} style={{ width: `${isUnlimited ? 100 : percentage}%` }}></div>
            </div>
        </div>
    );
};


const PricingCard: React.FC<{ 
    plan: PricingPlan;
    isCurrent: boolean;
    onSelect: () => void;
}> = ({ plan, isCurrent, onSelect }) => (
    <div className={`bg-brand-surface rounded-2xl p-8 border ${plan.popular ? 'border-brand-accent shadow-2xl' : 'border-brand-border shadow-lg'} relative flex flex-col`}>
        {plan.popular && <span className="absolute top-0 -translate-y-1/2 bg-brand-accent text-white text-xs font-bold px-3 py-1 rounded-full">Paling Populer</span>}
        <h3 className="text-lg font-semibold text-brand-text-light">{plan.title}</h3>
        <p className="text-4xl font-extrabold text-brand-text-light my-4">{formatCurrency(plan.price)}<span className="text-base font-medium text-brand-text-secondary">/{plan.period}</span></p>
        
        <div className="flex-grow">
            <h4 className="font-semibold text-brand-text-primary mb-3">Batasan Fitur:</h4>
            <ul className="space-y-3 text-brand-text-secondary mb-6 text-sm">
                <li className="flex items-center gap-3"><FolderKanbanIcon className="w-5 h-5 text-brand-accent"/><span>{plan.maxProjects === null ? 'Proyek Tanpa Batas' : `${plan.maxProjects} Proyek`}</span></li>
                <li className="flex items-center gap-3"><UsersIcon className="w-5 h-5 text-brand-accent"/><span>{plan.maxClients === null ? 'Klien Tanpa Batas' : `${plan.maxClients} Klien`}</span></li>
                <li className="flex items-center gap-3"><BriefcaseIcon className="w-5 h-5 text-brand-accent"/><span>{plan.maxTeamMembers === null ? 'Anggota Tim Tanpa Batas' : `${plan.maxTeamMembers} Anggota Tim`}</span></li>
            </ul>
            
            <h4 className="font-semibold text-brand-text-primary mb-3">Termasuk:</h4>
            <ul className="space-y-3 text-brand-text-secondary my-6 text-sm">
                {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-3">
                        <CheckIcon className="w-5 h-5 text-brand-success flex-shrink-0 mt-0.5"/>
                        <span>{feature}</span>
                    </li>
                ))}
            </ul>
        </div>

        {plan.notes && <p className="text-sm text-brand-accent font-semibold text-center mb-4">{plan.notes}</p>}
        
        <button 
            onClick={onSelect} 
            disabled={isCurrent}
            className={`w-full text-center font-semibold py-3 rounded-lg mt-auto ${isCurrent ? 'bg-brand-input text-brand-text-secondary cursor-not-allowed' : (plan.popular ? 'button-primary' : 'button-secondary')}`}
        >
            {isCurrent ? 'Paket Anda Saat Ini' : 'Pilih Paket'}
        </button>
    </div>
);


interface SubscriptionDetailsProps {
    profile: Profile;
    pricingPlans: PricingPlan[];
    projects: Project[];
    clients: Client[];
    teamMembers: TeamMember[];
    onPlanChange: (planId: string) => void;
}

const SubscriptionDetails: React.FC<SubscriptionDetailsProps> = ({ profile, pricingPlans, projects, clients, teamMembers, onPlanChange }) => {

    const currentPlan = pricingPlans.find(p => p.id === profile.currentPlanId) || pricingPlans.find(p => p.id === 'plan_trial');
    
    if (!currentPlan) {
        return <div>Error: Paket langganan tidak ditemukan.</div>;
    }

    return (
        <div className="space-y-8">
            <PageHeader 
                title="Langganan & Penagihan"
                subtitle="Lihat detail paket Anda saat ini, pantau penggunaan, dan kelola langganan Anda."
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 bg-brand-surface p-6 rounded-2xl shadow-lg border border-brand-border">
                    <h3 className="text-xl font-bold text-gradient mb-4">Paket Anda Saat Ini: {currentPlan.title}</h3>
                    <p className="text-sm text-brand-text-secondary mb-6">Berikut adalah ringkasan penggunaan Anda berdasarkan batasan paket Anda saat ini.</p>
                    <div className="space-y-4">
                        <UsageBar icon={<FolderKanbanIcon className="w-5 h-5"/>} label="Proyek" current={projects.length} limit={currentPlan.maxProjects} />
                        <UsageBar icon={<UsersIcon className="w-5 h-5"/>} label="Klien" current={clients.length} limit={currentPlan.maxClients} />
                        <UsageBar icon={<BriefcaseIcon className="w-5 h-5"/>} label="Anggota Tim" current={teamMembers.length} limit={currentPlan.maxTeamMembers} />
                    </div>
                </div>

                <div className="lg:col-span-2 bg-brand-surface p-6 rounded-2xl shadow-lg border border-brand-border">
                     <h3 className="text-xl font-bold text-gradient mb-1">Pilih Paket yang Sesuai</h3>
                     <p className="text-sm text-brand-text-secondary mb-6">Upgrade atau downgrade paket Anda kapan saja.</p>
                     <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {pricingPlans
                            .filter(p => p.price > 0) // Don't show the trial plan as an option
                            .map(plan => (
                            <PricingCard
                                key={plan.id}
                                plan={plan}
                                isCurrent={plan.id === currentPlan.id}
                                onSelect={() => onPlanChange(plan.id)}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SubscriptionDetails;

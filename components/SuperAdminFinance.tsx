import React, { useMemo } from 'react';
import { MockVendor, PricingPlan, SubscriptionStatus } from '../types';
import PageHeader from './PageHeader';
import StatCard from './StatCard';
import { DollarSignIcon, TrendingUpIcon, UsersIcon, TrendingDownIcon } from '../constants';
import DonutChart from './DonutChart';

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
};

interface SuperAdminFinanceProps {
    vendors: MockVendor[];
    pricingPlans: PricingPlan[];
}

const SuperAdminFinance: React.FC<SuperAdminFinanceProps> = ({ vendors, pricingPlans }) => {

    const getMonthlyPlanPrice = (planId?: string) => {
        if (!planId) return 0;
        const plan = pricingPlans.find(p => p.id === planId);
        if (!plan) return 0;
        if (plan.period === 'tahun') return plan.price / 12;
        if (plan.period === '3 bulan') return plan.price / 3;
        return plan.price;
    };

    const getPlanPrice = (planId?: string) => {
        if (!planId) return 0;
        const plan = pricingPlans.find(p => p.id === planId);
        return plan?.price || 0;
    };

    const financialStats = useMemo(() => {
        const activeVendors = vendors.filter(v => v.subscriptionStatus === 'Active');
        const mrr = activeVendors.reduce((sum, v) => sum + getMonthlyPlanPrice(v.currentPlanId), 0);
        
        const now = new Date();
        const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        const newActiveVendorsThisMonth = activeVendors.filter(v => new Date(v.joinDate) >= firstDayOfMonth);
        const newRevenueThisMonth = newActiveVendorsThisMonth.reduce((sum, v) => sum + getMonthlyPlanPrice(v.currentPlanId), 0);
        
        const potentialTrialRevenue = vendors
            .filter(v => v.subscriptionStatus === 'Trial')
            .reduce((sum, v) => sum + getMonthlyPlanPrice('plan_monthly'), 0); // Assume trial converts to basic monthly
            
        const atRiskVendors = vendors.filter(v => ['Expired', 'Unpaid'].includes(v.subscriptionStatus));
        const churnRate = vendors.length > 0 ? (atRiskVendors.length / vendors.length) * 100 : 0;

        return { mrr, newRevenueThisMonth, potentialTrialRevenue, churnRate };
    }, [vendors, pricingPlans]);

    const revenueByPlan = useMemo(() => {
        const getPlan = (planId?: string) => pricingPlans.find(p => p.id === planId);

        const revenueData = vendors
            .filter(v => v.subscriptionStatus === 'Active' && v.currentPlanId)
            .reduce((acc, v) => {
                const plan = getPlan(v.currentPlanId);
                if (plan) {
                    const price = getMonthlyPlanPrice(plan.id);
                    acc[plan.title] = (acc[plan.title] || 0) + price;
                }
                return acc;
            }, {} as Record<string, number>);
        
        const colors = ['#3b82f6', '#10b981', '#f97316'];
        return Object.entries(revenueData)
            .map(([label, value], i) => ({
                label, value, color: colors[i % colors.length]
            }));

    }, [vendors, pricingPlans]);

    const recentPayments = useMemo(() => {
        return vendors
            .filter(v => v.subscriptionStatus === 'Active')
            .sort((a, b) => new Date(b.lastLogin).getTime() - new Date(a.lastLogin).getTime())
            .slice(0, 10);
    }, [vendors]);

    return (
        <div className="space-y-6">
            <PageHeader title="Keuangan Platform" subtitle="Analisis pendapatan dari langganan vendor." />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                    icon={<DollarSignIcon className="w-6 h-6" />}
                    title="Monthly Recurring Revenue (MRR)"
                    value={formatCurrency(financialStats.mrr)}
                    iconBgColor="bg-green-500/20" 
                    iconColor="text-green-400"
                />
                <StatCard 
                    icon={<TrendingUpIcon className="w-6 h-6" />}
                    title="Pendapatan Baru (Bulan Ini)"
                    value={formatCurrency(financialStats.newRevenueThisMonth)}
                    iconBgColor="bg-blue-500/20" 
                    iconColor="text-blue-400"
                />
                 <StatCard 
                    icon={<UsersIcon className="w-6 h-6" />}
                    title="Potensi Pendapatan (Trial)"
                    value={formatCurrency(financialStats.potentialTrialRevenue)}
                    iconBgColor="bg-yellow-500/20" 
                    iconColor="text-yellow-400"
                />
                <StatCard 
                    icon={<TrendingDownIcon className="w-6 h-6" />}
                    title="Tingkat Churn (Berisiko)"
                    value={`${financialStats.churnRate.toFixed(1)}%`}
                    iconBgColor="bg-red-500/20" 
                    iconColor="text-red-400"
                />
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                 <div className="lg:col-span-2 bg-brand-surface p-6 rounded-2xl shadow-lg border border-brand-border">
                    <h3 className="text-lg font-bold text-gradient mb-4">Aktivitas Pembayaran Terbaru (Simulasi)</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="text-xs text-brand-text-secondary uppercase">
                                <tr>
                                    <th className="px-4 py-3 text-left">Nama Vendor</th>
                                    <th className="px-4 py-3 text-left">Paket</th>
                                    <th className="px-4 py-3 text-right">Jumlah</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-brand-border">
                                {recentPayments.map(vendor => (
                                    <tr key={vendor.id}>
                                        <td className="px-4 py-3 font-semibold text-brand-text-light">{vendor.companyName}</td>
                                        <td className="px-4 py-3 text-brand-text-secondary">{pricingPlans.find(p => p.id === vendor.currentPlanId)?.title || 'N/A'}</td>
                                        <td className="px-4 py-3 text-right font-semibold text-brand-success">{formatCurrency(getPlanPrice(vendor.currentPlanId))}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {recentPayments.length === 0 && <p className="text-center py-8 text-brand-text-secondary">Tidak ada aktivitas pembayaran dari vendor aktif.</p>}
                    </div>
                </div>
                 <div className="lg:col-span-1 bg-brand-surface p-6 rounded-2xl shadow-lg border border-brand-border">
                    <h3 className="text-lg font-bold text-gradient mb-4">Rincian Pendapatan per Paket</h3>
                    <DonutChart data={revenueByPlan} />
                </div>
            </div>
        </div>
    );
};

export default SuperAdminFinance;
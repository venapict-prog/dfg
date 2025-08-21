

import React, { useState, useEffect } from 'react';
import { ViewType, Client, Project, TeamMember, Transaction, Package, AddOn, TeamProjectPayment, Profile, FinancialPocket, TeamPaymentRecord, Lead, RewardLedgerEntry, User, Card, Asset, ClientFeedback, Contract, RevisionStatus, NavigationAction, Notification, SocialMediaPost, PromoCode, SOP, SubscriptionStatus, MockVendor, PricingPlan, CardType, PocketType, VendorData } from './types';
import { MOCK_USERS, MOCK_VENDORS, MOCK_PRICING_PLANS, DEFAULT_USER_PROFILE, MOCK_ALL_VENDOR_DATA, HomeIcon, FolderKanbanIcon, UsersIcon, DollarSignIcon, PlusIcon, lightenColor, darkenColor, hexToHsl } from './constants';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Leads from './components/Leads';
import Booking from './components/Booking';
import Clients from './components/Clients';
import { Projects } from './components/Projects';
import { Freelancers } from './components/Freelancers';
import Finance from './components/Finance';
import Packages from './components/Packages';
import Assets from './components/Assets';
import Settings from './components/Settings';
import { CalendarView } from './components/CalendarView';
import Login from './components/Login';
import Signup from './components/Signup';
import PublicBookingForm from './components/PublicBookingForm';
import PublicPackages from './components/PublicPackages';
import PublicFeedbackForm from './components/PublicFeedbackForm';
import PublicRevisionForm from './components/PublicRevisionForm';
import PublicLeadForm from './components/PublicLeadForm';
import Header from './components/Header';
import SuggestionForm from './components/SuggestionForm';
import ClientReports from './components/ClientKPI';
import GlobalSearch from './components/GlobalSearch';
import Contracts from './components/Contracts';
import ClientPortal from './components/ClientPortal';
import FreelancerPortal from './components/FreelancerPortal';
import { SocialPlanner } from './components/SocialPlanner';
import PromoCodes from './components/PromoCodes';
import SOPManagement from './components/SOP';
import Homepage from './components/Homepage';
import SuperAdminDashboard, { SuperAdminReports } from './components/SuperAdminDashboard';
import SuperAdminSubscriptions from './components/SuperAdminSubscriptions';
import SuperAdminFinance from './components/SuperAdminFinance';
import SubscriptionPage from './components/SubscriptionPage';
import SubscriptionDetails from './components/SubscriptionDetails';
import VendorNetwork from './components/VendorNetwork';

const AccessDenied: React.FC<{onBackToDashboard: () => void}> = ({ onBackToDashboard }) => (
    <div className="flex flex-col items-center justify-center h-full text-center p-4">
        <h2 className="text-2xl font-bold text-brand-danger mb-2">Akses Ditolak</h2>
        <p className="text-brand-text-secondary mb-6">Anda tidak memiliki izin untuk mengakses halaman ini.</p>
        <button onClick={onBackToDashboard} className="button-primary">Kembali ke Dashboard</button>
    </div>
);

const BottomNavBar: React.FC<{ activeView: ViewType; handleNavigation: (view: ViewType) => void }> = ({ activeView, handleNavigation }) => {
    const navItems = [
        { view: ViewType.DASHBOARD, label: 'Beranda', icon: HomeIcon },
        { view: ViewType.PROJECTS, label: 'Proyek', icon: FolderKanbanIcon },
        { view: ViewType.CLIENTS, label: 'Klien', icon: UsersIcon },
        { view: ViewType.FINANCE, label: 'Keuangan', icon: DollarSignIcon },
    ];

    return (
        <nav className="bottom-nav xl:hidden">
            <div className="flex justify-around items-center h-16">
                {navItems.map(item => (
                    <button
                        key={item.view}
                        onClick={() => handleNavigation(item.view)}
                        className={`flex flex-col items-center justify-center w-full transition-colors duration-200 ${activeView === item.view ? 'text-brand-accent' : 'text-brand-text-secondary'}`}
                    >
                        <item.icon className="w-6 h-6 mb-1" />
                        <span className="text-[10px] font-bold">{item.label}</span>
                    </button>
                ))}
            </div>
        </nav>
    );
};

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeView, setActiveView] = useState<ViewType>(ViewType.HOMEPAGE);
  const [notification, setNotification] = useState<string>('');
  const [initialAction, setInitialAction] = useState<NavigationAction | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [route, setRoute] = useState(window.location.hash || '#/home');
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // --- State Initialization ---
  // System-wide data (not user-specific)
  const [users, setUsers] = useState<User[]>(() => JSON.parse(JSON.stringify(MOCK_USERS)));
  const [mockVendors, setMockVendors] = useState<MockVendor[]>(() => JSON.parse(JSON.stringify(MOCK_VENDORS)));
  const [pricingPlans, setPricingPlans] = useState<PricingPlan[]>(() => JSON.parse(JSON.stringify(MOCK_PRICING_PLANS)));
  
  // --- Vendor-specific state, loaded on login ---
  const [clients, setClients] = useState<Client[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [teamProjectPayments, setTeamProjectPayments] = useState<TeamProjectPayment[]>([]);
  const [teamPaymentRecords, setTeamPaymentRecords] = useState<TeamPaymentRecord[]>([]);
  const [pockets, setPockets] = useState<FinancialPocket[]>([]);
  const [profile, setProfile] = useState<Profile>(DEFAULT_USER_PROFILE);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [rewardLedgerEntries, setRewardLedgerEntries] = useState<RewardLedgerEntry[]>([]);
  const [cards, setCards] = useState<Card[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [clientFeedback, setClientFeedback] = useState<ClientFeedback[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [socialMediaPosts, setSocialMediaPosts] = useState<SocialMediaPost[]>([]);
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>([]);
  const [sops, setSops] = useState<SOP[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [addOns, setAddOns] = useState<AddOn[]>([]);


    // --- [NEW] MOCK EMAIL SERVICE ---
    const sendEmailNotification = (recipientEmail: string, notification: Notification) => {
        console.log(`
        ========================================
        [SIMULASI EMAIL] Mengirim notifikasi ke: ${recipientEmail}
        ----------------------------------------
        Judul: ${notification.title}
        Pesan: ${notification.message}
        Waktu: ${new Date(notification.timestamp).toLocaleString('id-ID')}
        ========================================
        `);
    };

    // --- [NEW] CENTRALIZED NOTIFICATION HANDLER ---
    const addNotification = (newNotificationData: Omit<Notification, 'id' | 'timestamp' | 'isRead'>) => {
        const newNotification: Notification = {
            id: `NOTIF-${Date.now()}`,
            timestamp: new Date().toISOString(),
            isRead: false,
            ...newNotificationData
        };

        setNotifications(prev => [newNotification, ...prev]);

        if (profile.email) {
            sendEmailNotification(profile.email, newNotification);
        } else {
            console.warn('[SIMULASI EMAIL] Gagal: Alamat email vendor tidak diatur di Pengaturan Profil.');
        }
    };

  useEffect(() => {
    const handleHashChange = () => {
        const newRoute = window.location.hash || '#/home';
        setRoute(newRoute);
        if (!isAuthenticated) {
            const isPublicRoute = newRoute.startsWith('#/public') || newRoute.startsWith('#/feedback') || newRoute.startsWith('#/suggestion-form') || newRoute.startsWith('#/revision-form') || newRoute.startsWith('#/portal') || newRoute.startsWith('#/freelancer-portal') || newRoute.startsWith('#/signup') || newRoute.startsWith('#/login') || newRoute === '#/home' || newRoute === '#';
            if (!isPublicRoute) {
                window.location.hash = '#/home';
            }
        }
    };
    window.addEventListener('hashchange', handleHashChange);
    handleHashChange(); // Initial check
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [isAuthenticated]);
  
  useEffect(() => {
        if (profile.brandColor) {
            const root = document.documentElement;
            const mainColor = profile.brandColor;
            const hoverColor = darkenColor(mainColor, 10);
            const lightColor = lightenColor(mainColor, 30);
            const mainColorHsl = hexToHsl(mainColor);

            root.style.setProperty('--color-accent', mainColor);
            root.style.setProperty('--color-accent-hover', hoverColor);
            root.style.setProperty('--color-accent-hsl', mainColorHsl);
            
            root.style.setProperty('--color-accent-light', lightColor);
            root.style.setProperty('--color-accent-dark', hoverColor);
        }
    }, [profile.brandColor]);

  const showNotification = (message: string, duration: number = 3000) => {
    setNotification(message);
    setTimeout(() => {
      setNotification('');
    }, duration);
  };

  const handleLoginSuccess = (user: User) => {
    setIsAuthenticated(true);
    setCurrentUser(user);

    if (user.role === 'SuperAdmin') {
        // Super Admin has no vendor data to load
        window.location.hash = '#/super-admin';
        setActiveView(ViewType.SUPER_ADMIN_DASHBOARD);
        return;
    }
    
    // For Vendor Admins and Members
    const vendorData = MOCK_ALL_VENDOR_DATA[user.vendorId];

    if (vendorData) {
        // Load data for an existing mock vendor
        setClients(JSON.parse(JSON.stringify(vendorData.clients)));
        setProjects(JSON.parse(JSON.stringify(vendorData.projects)));
        setTeamMembers(JSON.parse(JSON.stringify(vendorData.teamMembers)));
        setTransactions(JSON.parse(JSON.stringify(vendorData.transactions)));
        setTeamProjectPayments(JSON.parse(JSON.stringify(vendorData.teamProjectPayments)));
        setTeamPaymentRecords(JSON.parse(JSON.stringify(vendorData.teamPaymentRecords)));
        setPockets(JSON.parse(JSON.stringify(vendorData.pockets)));
        setProfile(JSON.parse(JSON.stringify(vendorData.profile)));
        setLeads(JSON.parse(JSON.stringify(vendorData.leads)));
        setRewardLedgerEntries(JSON.parse(JSON.stringify(vendorData.rewardLedgerEntries)));
        setCards(JSON.parse(JSON.stringify(vendorData.cards)));
        setAssets(JSON.parse(JSON.stringify(vendorData.assets)));
        setContracts(JSON.parse(JSON.stringify(vendorData.contracts)));
        setClientFeedback(JSON.parse(JSON.stringify(vendorData.clientFeedback)));
        setNotifications(JSON.parse(JSON.stringify(vendorData.notifications)));
        setSocialMediaPosts(JSON.parse(JSON.stringify(vendorData.socialMediaPosts)));
        setPromoCodes(JSON.parse(JSON.stringify(vendorData.promoCodes)));
        setSops(JSON.parse(JSON.stringify(vendorData.sops)));
        setPackages(JSON.parse(JSON.stringify(vendorData.packages)));
        setAddOns(JSON.parse(JSON.stringify(vendorData.addOns || [])));
    } else {
        // For newly registered vendors, set up a clean slate
        setClients([]); setProjects([]); setTeamMembers([]); setTransactions([]); setTeamProjectPayments([]); setTeamPaymentRecords([]);
        setLeads([]); setRewardLedgerEntries([]); setAssets([]); setContracts([]); setClientFeedback([]); setNotifications([]);
        setSocialMediaPosts([]); setPromoCodes([]); setSops([]); setPackages([]); setAddOns([]);
        
        const defaultCash: Card = { id: 'CARD_CASH', cardHolderName: user.companyName || user.fullName, bankName: 'Tunai', cardType: CardType.TUNAI, lastFourDigits: 'CASH', balance: 0, colorGradient: 'from-slate-100 to-slate-300' };
        const defaultBank: Card = { id: 'CARD001', cardHolderName: user.companyName || user.fullName, bankName: 'WBank', cardType: CardType.DEBIT, lastFourDigits: '1234', expiryDate: '12/28', balance: 0, colorGradient: 'from-blue-500 to-sky-400' };
        setCards([defaultCash, defaultBank]);

        const defaultPockets: FinancialPocket[] = [
            { id: 'POCKET001', name: `Anggaran Operasional ${new Date().toLocaleString('id-ID', { month: 'long', year: 'numeric' })}`, description: 'Dana untuk pengeluaran bulanan.', icon: 'clipboard-list', type: PocketType.EXPENSE, amount: 0, goalAmount: 5000000 },
            { id: 'POCKET002', name: 'Tabungan Alat Baru', description: 'Menabung untuk upgrade perlengkapan.', icon: 'piggy-bank', type: PocketType.SAVING, amount: 0, goalAmount: 25000000 },
            { id: 'POCKET004', name: 'Tabungan Hadiah Freelancer', description: 'Total akumulasi hadiah untuk semua freelancer.', icon: 'star', type: PocketType.REWARD_POOL, amount: 0 }
        ];
        setPockets(defaultPockets);

        const newProfile: Profile = JSON.parse(JSON.stringify(DEFAULT_USER_PROFILE));
        newProfile.fullName = user.fullName;
        newProfile.companyName = user.companyName || 'My Company';
        newProfile.email = user.email;
        newProfile.authorizedSigner = user.fullName;
        newProfile.bankAccount = 'Belum diatur';
        newProfile.subscriptionStatus = 'Trial';
        newProfile.trialEndDate = new Date(new Date().setDate(new Date().getDate() + 14)).toISOString();
        setProfile(newProfile);
    }
    
    window.location.hash = '#/dashboard';
    setActiveView(ViewType.DASHBOARD);
  };
  
  const handleRegister = (formData: { fullName: string; companyName: string; email: string; password: string; }): boolean => {
    if (users.some(u => u.email === formData.email)) {
        return false;
    }

    const newVendorId = `VEN${Date.now()}`;

    const newUser: User = {
        id: `USR${Date.now()}`,
        fullName: formData.fullName,
        companyName: formData.companyName,
        email: formData.email,
        password: formData.password,
        role: 'Admin',
        vendorId: newVendorId,
    };
    
    const newVendor: MockVendor = {
        id: newVendorId,
        companyName: formData.companyName,
        adminEmail: formData.email,
        subscriptionStatus: 'Trial',
        trialEndDate: new Date(new Date().setDate(new Date().getDate() + 14)).toISOString(),
        memberCount: 1,
        projectCount: 0,
        lastLogin: new Date().toISOString(),
        joinDate: new Date().toISOString(),
        specialty: 'Fotografi Umum',
        location: 'N/A',
        featureFlags: { aiTools: true, advancedAnalytics: true, whiteLabel: false, apiAccess: false, },
        limits: { maxProjects: 5, maxTeamMembers: 2, },
    };
    
    setUsers(prev => [...prev, newUser]);
    setMockVendors(prev => [...prev, newVendor]);
    return true;
  };
  
  const handleSignupSuccess = () => {
      showNotification("Registrasi berhasil! Silakan masuk.");
      window.location.hash = '#/login';
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    window.location.hash = '#/home';
    setActiveView(ViewType.HOMEPAGE);
  };

  const handleMarkAsRead = (notificationId: string) => {
    setNotifications(prev => prev.map(n => n.id === notificationId ? { ...n, isRead: true } : n));
  };
  
  const handleMarkAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const handleNavigation = (view: ViewType, action?: NavigationAction, notificationId?: string) => {
    const viewRouteMap: { [key in ViewType]?: string } = {
        [ViewType.HOMEPAGE]: '#/home',
        [ViewType.DASHBOARD]: '#/dashboard',
        [ViewType.CLIENTS]: '#/clients',
        [ViewType.PROJECTS]: '#/projects',
        [ViewType.SUPER_ADMIN_DASHBOARD]: '#/super-admin',
        [ViewType.SUPER_ADMIN_SUBSCRIPTIONS]: '#/super-admin/subscriptions',
        [ViewType.SUPER_ADMIN_FINANCE]: '#/super-admin/finance',
        [ViewType.SUPER_ADMIN_REPORTS]: '#/super-admin/reports',
        [ViewType.SUBSCRIPTION]: '#/subscribe',
        [ViewType.SUBSCRIPTION_DETAILS]: '#/subscription-details',
        // ... add other mappings as needed
    };

    const routeKey = Object.keys(viewRouteMap).find(key => key === view) as ViewType | undefined;
    
    let newRoute = '#/dashboard'; // Default fallback
    if (routeKey && viewRouteMap[routeKey]) {
        newRoute = viewRouteMap[routeKey]!;
    } else {
        newRoute = `#/${view.toLowerCase().replace(/ /g, '-')}`;
    }

    window.location.hash = newRoute;

    setActiveView(view);
    setInitialAction(action || null);
    setIsSidebarOpen(false); // Close sidebar on navigation
    setIsSearchOpen(false); // Close search on navigation
    if (notificationId) {
        handleMarkAsRead(notificationId);
    }
  };
  
  const handleSubscriptionPaymentSubmit = async (planId: string, proofUrl: string) => {
      if (!currentUser || !currentUser.vendorId) return;
  
      const plan = pricingPlans.find(p => p.id === planId);
      if (!plan) return;
  
      setMockVendors(prev => prev.map(v => {
          if (v.id === currentUser.vendorId) {
              return {
                  ...v,
                  subscriptionStatus: 'Unpaid', // Set to Unpaid while waiting for approval
                  pendingPayment: {
                      planId: planId,
                      amount: plan.price,
                      paymentDate: new Date().toISOString(),
                      proofOfPaymentUrl: proofUrl,
                      status: 'pending',
                  }
              };
          }
          return v;
      }));
      
      setProfile(p => ({...p, subscriptionStatus: 'Unpaid'}));
      showNotification("Bukti pembayaran berhasil dikirim untuk verifikasi.");
  };

  const handlePlanChange = (planId: string) => {
    const newPlan = pricingPlans.find(p => p.id === planId);
    if (newPlan && profile.currentPlanId !== planId) {
        setProfile(prev => ({
            ...prev,
            currentPlanId: planId,
            subscriptionStatus: 'Active',
            trialEndDate: undefined, // End trial if they subscribe
        }));
        showNotification(`Anda berhasil beralih ke paket ${newPlan.title}!`);
    }
  };

  const hasPermission = (view: ViewType) => {
    if (!currentUser) return false;
    if (currentUser.role === 'Admin' || currentUser.role === 'SuperAdmin') return true;
    if (view === ViewType.DASHBOARD) return true;
    return currentUser.permissions?.includes(view) || false;
  };
  
  const renderView = () => {
    // Super Admin routing logic
    if (currentUser?.role === 'SuperAdmin') {
        const superAdminRouteMap: { [key: string]: ViewType } = {
            '#/super-admin': ViewType.SUPER_ADMIN_DASHBOARD,
            '#/super-admin/subscriptions': ViewType.SUPER_ADMIN_SUBSCRIPTIONS,
            '#/super-admin/finance': ViewType.SUPER_ADMIN_FINANCE,
            '#/super-admin/reports': ViewType.SUPER_ADMIN_REPORTS
        };
        const currentSuperAdminView = superAdminRouteMap[route] || ViewType.SUPER_ADMIN_DASHBOARD;
        
        switch (currentSuperAdminView) {
            case ViewType.SUPER_ADMIN_DASHBOARD:
                return <SuperAdminDashboard vendors={mockVendors} setVendors={setMockVendors} projects={projects} showNotification={showNotification} />;
            case ViewType.SUPER_ADMIN_SUBSCRIPTIONS:
                return <SuperAdminSubscriptions plans={pricingPlans} setPlans={setPricingPlans} vendors={mockVendors} setVendors={setMockVendors} showNotification={showNotification} />;
            case ViewType.SUPER_ADMIN_FINANCE:
                return <SuperAdminFinance vendors={mockVendors} pricingPlans={pricingPlans} />;
            case ViewType.SUPER_ADMIN_REPORTS:
                return <SuperAdminReports vendors={mockVendors} />;
            default:
                return <AccessDenied onBackToDashboard={() => handleNavigation(ViewType.SUPER_ADMIN_DASHBOARD)} />;
        }
    }
    
    if (!hasPermission(activeView)) {
        return <AccessDenied onBackToDashboard={() => setActiveView(ViewType.DASHBOARD)} />;
    }
    switch (activeView) {
      case ViewType.DASHBOARD:
        return <Dashboard 
          projects={projects} 
          clients={clients} 
          transactions={transactions} 
          teamMembers={teamMembers}
          cards={cards}
          pockets={pockets}
          handleNavigation={handleNavigation}
          leads={leads}
          teamProjectPayments={teamProjectPayments}
          packages={packages}
          assets={assets}
          clientFeedback={clientFeedback}
          contracts={contracts}
          currentUser={currentUser}
          projectStatusConfig={profile.projectStatusConfig}
        />;
      case ViewType.PROSPEK:
        return <Leads
            leads={leads} setLeads={setLeads}
            clients={clients} setClients={setClients}
            projects={projects} setProjects={setProjects}
            packages={packages} addOns={addOns}
            transactions={transactions} setTransactions={setTransactions}
            userProfile={profile} showNotification={showNotification}
            cards={cards} setCards={setCards}
            pockets={pockets} setPockets={setPockets}
            promoCodes={promoCodes} setPromoCodes={setPromoCodes}
        />;
      case ViewType.BOOKING:
        return <Booking
            leads={leads}
            clients={clients}
            projects={projects}
            packages={packages}
            handleNavigation={handleNavigation}
            showNotification={showNotification}
        />;
      case ViewType.CLIENTS:
        return <Clients
          clients={clients} setClients={setClients}
          projects={projects} setProjects={setProjects}
          packages={packages} addOns={addOns}
          transactions={transactions} setTransactions={setTransactions}
          userProfile={profile}
          showNotification={showNotification}
          initialAction={initialAction} setInitialAction={setInitialAction}
          cards={cards} setCards={setCards}
          pockets={pockets} setPockets={setPockets}
          contracts={contracts}
          handleNavigation={handleNavigation}
          clientFeedback={clientFeedback}
          promoCodes={promoCodes} setPromoCodes={setPromoCodes}
          onSignInvoice={(pId, sig) => setProjects(prev => prev.map(p => p.id === pId ? { ...p, invoiceSignature: sig } : p))}
          onSignTransaction={(tId, sig) => setTransactions(prev => prev.map(t => t.id === tId ? { ...t, vendorSignature: sig } : t))}
          addNotification={addNotification}
        />;
      case ViewType.PROJECTS:
        return <Projects 
          projects={projects} setProjects={setProjects}
          clients={clients}
          packages={packages}
          teamMembers={teamMembers}
          teamProjectPayments={teamProjectPayments} setTeamProjectPayments={setTeamProjectPayments}
          transactions={transactions} setTransactions={setTransactions}
          initialAction={initialAction} setInitialAction={setInitialAction}
          profile={profile}
          showNotification={showNotification}
          cards={cards}
          setCards={setCards}
        />;
      case ViewType.TEAM:
        return (
          <Freelancers
            teamMembers={teamMembers}
            setTeamMembers={setTeamMembers}
            teamProjectPayments={teamProjectPayments}
            setTeamProjectPayments={setTeamProjectPayments}
            teamPaymentRecords={teamPaymentRecords}
            setTeamPaymentRecords={setTeamPaymentRecords}
            transactions={transactions}
            setTransactions={setTransactions}
            userProfile={profile}
            showNotification={showNotification}
            initialAction={initialAction}
            setInitialAction={setInitialAction}
            projects={projects}
            setProjects={setProjects}
            rewardLedgerEntries={rewardLedgerEntries}
            setRewardLedgerEntries={setRewardLedgerEntries}
            pockets={pockets}
            setPockets={setPockets}
            cards={cards}
            setCards={setCards}
            onSignPaymentRecord={(rId, sig) => setTeamPaymentRecords(prev => prev.map(r => r.id === rId ? { ...r, vendorSignature: sig } : r))}
          />
        );
      case ViewType.FINANCE:
        return <Finance 
          transactions={transactions} setTransactions={setTransactions}
          pockets={pockets} setPockets={setPockets}
          projects={projects}
          profile={profile}
          cards={cards} setCards={setCards}
          teamMembers={teamMembers}
          rewardLedgerEntries={rewardLedgerEntries}
        />;
      case ViewType.PACKAGES:
        return <Packages packages={packages} setPackages={setPackages} addOns={addOns} setAddOns={setAddOns} projects={projects} />;
      case ViewType.ASSETS:
        return <Assets assets={assets} setAssets={setAssets} profile={profile} showNotification={showNotification} />;
      case ViewType.CONTRACTS:
        return <Contracts 
            contracts={contracts} setContracts={setContracts}
            clients={clients} projects={projects} profile={profile}
            showNotification={showNotification}
            initialAction={initialAction} setInitialAction={setInitialAction}
            packages={packages}
            onSignContract={(cId, sig, signer) => setContracts(prev => prev.map(c => c.id === cId ? { ...c, [signer === 'vendor' ? 'vendorSignature' : 'clientSignature']: sig } : c))}
        />;
      case ViewType.SOP:
        return <SOPManagement sops={sops} setSops={setSops} profile={profile} showNotification={showNotification} />;
      case ViewType.SETTINGS:
        return <Settings 
          profile={profile} setProfile={setProfile} 
          transactions={transactions} projects={projects}
          users={users.filter(u => u.vendorId === currentUser?.vendorId)} // Only pass users for the current vendor
          setUsers={setUsers}
          currentUser={currentUser}
        />;
      case ViewType.CALENDAR:
        return <CalendarView projects={projects} setProjects={setProjects} teamMembers={teamMembers} profile={profile} />;
      case ViewType.CLIENT_REPORTS:
        return <ClientReports 
            clients={clients}
            leads={leads}
            projects={projects}
            feedback={clientFeedback}
            setFeedback={setClientFeedback}
            showNotification={showNotification}
        />;
      case ViewType.SOCIAL_MEDIA_PLANNER:
        return <SocialPlanner posts={socialMediaPosts} setPosts={setSocialMediaPosts} projects={projects} showNotification={showNotification} />;
      case ViewType.PROMO_CODES:
        return <PromoCodes promoCodes={promoCodes} setPromoCodes={setPromoCodes} projects={projects} showNotification={showNotification} />;
      case ViewType.SUBSCRIPTION_DETAILS:
        return <SubscriptionDetails 
            profile={profile}
            pricingPlans={pricingPlans}
            projects={projects}
            clients={clients}
            teamMembers={teamMembers}
            onPlanChange={handlePlanChange}
        />;
      case ViewType.VENDOR_NETWORK:
        return <VendorNetwork
            vendors={mockVendors}
            currentUserProjects={projects}
            showNotification={showNotification}
        />;
      default:
        return <div />;
    }
  };
  
  // --- ROUTING LOGIC ---
  if (route.startsWith('#/home') || route === '#/') return <Homepage />;
  if (route.startsWith('#/login')) return <Login onLoginSuccess={handleLoginSuccess} users={users} />;
  if (route.startsWith('#/signup')) return <Signup onRegister={handleRegister} onSignupSuccess={handleSignupSuccess} />;
  if (route.startsWith('#/public-packages')) return <PublicPackages packages={MOCK_ALL_VENDOR_DATA['VEN001'].packages} userProfile={MOCK_ALL_VENDOR_DATA['VEN001'].profile} showNotification={showNotification} />;
  if (route.startsWith('#/public-booking')) return <PublicBookingForm {...MOCK_ALL_VENDOR_DATA['VEN001']} userProfile={MOCK_ALL_VENDOR_DATA['VEN001'].profile} showNotification={showNotification} setClients={setClients} setProjects={setProjects} setTransactions={setTransactions} setCards={setCards} setPockets={setPockets} setPromoCodes={setPromoCodes} setLeads={setLeads}  />;
  if (route.startsWith('#/public-lead-form')) return <PublicLeadForm setLeads={setLeads} userProfile={profile} showNotification={showNotification} />;
  if (route.startsWith('#/feedback')) return <PublicFeedbackForm setClientFeedback={setClientFeedback} />;
  if (route.startsWith('#/suggestion-form')) return <SuggestionForm setLeads={setLeads} />;
  if (route.startsWith('#/revision-form')) return <PublicRevisionForm projects={projects} teamMembers={teamMembers} onUpdateRevision={(pId, rId, data) => setProjects(prev => prev.map(p => p.id === pId ? {...p, revisions: p.revisions?.map(r => r.id === rId ? {...r, ...data, completedDate: new Date().toISOString()} : r)} : p))} />;
  if (route.startsWith('#/portal/')) return <ClientPortal accessId={route.split('/portal/')[1]} clients={clients} projects={projects} setClientFeedback={setClientFeedback} showNotification={showNotification} contracts={contracts} transactions={transactions} profile={profile} packages={packages} onClientConfirmation={(pId, stage) => setProjects(prev => prev.map(p => p.id === pId ? {...p, [`is${stage.charAt(0).toUpperCase() + stage.slice(1)}ConfirmedByClient`]: true} : p))} onClientSubStatusConfirmation={(pId, sub, note) => setProjects(prev => prev.map(p => p.id === pId ? {...p, confirmedSubStatuses: [...(p.confirmedSubStatuses || []), sub], clientSubStatusNotes: {...(p.clientSubStatusNotes || {}), [sub]: note}} : p))} onSignContract={(cId, sig, signer) => setContracts(prev => prev.map(c => c.id === cId ? {...c, [signer === 'vendor' ? 'vendorSignature' : 'clientSignature']: sig} : c))} />;
  if (route.startsWith('#/freelancer-portal/')) return <FreelancerPortal accessId={route.split('/freelancer-portal/')[1]} teamMembers={teamMembers} projects={projects} teamProjectPayments={teamProjectPayments} teamPaymentRecords={teamPaymentRecords} rewardLedgerEntries={rewardLedgerEntries} showNotification={showNotification} onUpdateRevision={(pId, rId, data) => setProjects(prev => prev.map(p => p.id === pId ? {...p, revisions: p.revisions?.map(r => r.id === rId ? {...r, ...data, completedDate: new Date().toISOString()} : r)} : p))} sops={sops} profile={profile} />;

  if (!isAuthenticated) return <Login onLoginSuccess={handleLoginSuccess} users={users} />;

  if (currentUser?.role === 'Admin') {
      const isTrialExpired = profile.subscriptionStatus === 'Trial' && profile.trialEndDate && new Date(profile.trialEndDate) < new Date();
      if (isTrialExpired && profile.subscriptionStatus !== 'Expired') {
          setProfile(p => ({...p, subscriptionStatus: 'Expired'}));
      }
      if (profile.subscriptionStatus === 'Expired' || profile.subscriptionStatus === 'Unpaid') {
          const currentVendor = mockVendors.find(v => v.id === currentUser.vendorId);
          return <SubscriptionPage 
                      onSubmitPayment={handleSubscriptionPaymentSubmit} 
                      pricingPlans={pricingPlans}
                      profile={profile}
                      currentVendor={currentVendor}
                      showNotification={showNotification}
                 />;
      }
  }

  return (
    <div className="flex h-screen bg-brand-bg text-brand-text-primary">
      <Sidebar 
        activeView={activeView} 
        setActiveView={(view) => handleNavigation(view)} 
        isOpen={isSidebarOpen} 
        setIsOpen={setIsSidebarOpen}
        handleLogout={handleLogout}
        currentUser={currentUser}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
            pageTitle={activeView} 
            toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
            setIsSearchOpen={setIsSearchOpen}
            notifications={notifications}
            handleNavigation={handleNavigation}
            handleMarkAllAsRead={handleMarkAllAsRead}
            currentUser={currentUser}
            profile={profile}
        />
        <main className="flex-1 overflow-x-hidden overflow-y-auto p-4 sm:p-6 lg:p-8 pb-24 xl:pb-8">
            {renderView()}
        </main>
      </div>
      {notification && (
        <div className="fixed top-5 right-5 bg-brand-accent text-white py-2 px-4 rounded-lg shadow-lg z-50 animate-fade-in-out">
          {notification}
        </div>
      )}
      <GlobalSearch 
        isOpen={isSearchOpen} 
        onClose={() => setIsSearchOpen(false)} 
        clients={clients}
        projects={projects}
        teamMembers={teamMembers}
        handleNavigation={handleNavigation}
      />
      {currentUser?.role !== 'SuperAdmin' && <BottomNavBar activeView={activeView} handleNavigation={handleNavigation} />}
    </div>
  );
};

export default App;
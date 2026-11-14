import { useState, useEffect } from 'react';
import { Check, CreditCard, Sparkles, AlertCircle } from 'lucide-react';
import api from '../services/api';
import { useAuthStore } from '../store/authStore';

interface PlanDetails {
  id: 'FREE' | 'PRO' | 'ENTERPRISE';
  name: string;
  priceMonthly: number;
  features: string[];
}

interface SubscriptionData {
  plan: 'FREE' | 'PRO' | 'ENTERPRISE';
  planDetails: PlanDetails;
  usage: {
    projectsUsed: number;
    projectsLimit: number;
    membersUsed: number;
    membersLimit: number;
  };
  availablePlans: PlanDetails[];
}

export default function Billing() {
  const { tenant } = useAuthStore();
  const [data, setData] = useState<SubscriptionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [upgradingPlan, setUpgradingPlan] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadSubscription();
  }, []);

  async function loadSubscription() {
    try {
      const res = await api.get('/billing/subscription');
      setData(res.data.data);
    } catch (err: any) {
      console.error(err);
      setError('Failed to load subscription details');
    } finally {
      setLoading(false);
    }
  }

  async function handleUpgrade(targetPlan: 'PRO' | 'ENTERPRISE') {
    setUpgradingPlan(targetPlan);
    setError(null);
    setMessage(null);

    try {
      const res = await api.post('/billing/checkout', { plan: targetPlan });
      if (res.data.data?.url) {
        if (res.data.data.url.includes('mode=simulated')) {
          setMessage(`Successfully upgraded to ${targetPlan} plan (Test mode simulated)`);
          loadSubscription();
        } else {
          window.location.href = res.data.data.url;
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Upgrade checkout failed');
    } finally {
      setUpgradingPlan(null);
    }
  }

  if (loading) {
    return (
      <div className="loading-page">
        <div className="spinner" />
      </div>
    );
  }

  if (!data) return null;

  const projectPercent = Math.min(
    100,
    Math.round((data.usage.projectsUsed / data.usage.projectsLimit) * 100)
  );
  const memberPercent = Math.min(
    100,
    Math.round((data.usage.membersUsed / data.usage.membersLimit) * 100)
  );

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Billing & Subscription</h1>
          <p className="text-muted text-sm mt-1">
            Manage your subscription tier, billing methods, and resource limits for {tenant?.name}.
          </p>
        </div>
      </div>

      <div className="page-body">
        {message && (
          <div
            style={{
              background: 'rgba(34, 197, 94, 0.15)',
              border: '1px solid var(--success)',
              color: '#86efac',
              padding: '0.75rem 1rem',
              borderRadius: '8px',
              fontSize: '0.875rem',
              marginBottom: '1.5rem',
            }}
          >
            {message}
          </div>
        )}

        {error && (
          <div
            style={{
              background: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid var(--danger)',
              color: '#fca5a5',
              padding: '0.75rem 1rem',
              borderRadius: '8px',
              fontSize: '0.875rem',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {/* Current Usage Section */}
        <h2 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Resource Usage</h2>
        <div className="cards-grid" style={{ marginBottom: '2.5rem' }}>
          <div className="stat-card">
            <div className="flex items-center justify-between mb-4">
              <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>Active Projects</span>
              <span className="text-muted text-sm">
                {data.usage.projectsUsed} / {data.usage.projectsLimit}
              </span>
            </div>
            <div className="progress-bar-bg">
              <div
                className="progress-bar-fill"
                style={{
                  width: `${projectPercent}%`,
                  background: projectPercent > 90 ? 'var(--danger)' : 'var(--accent)',
                }}
              />
            </div>
          </div>

          <div className="stat-card">
            <div className="flex items-center justify-between mb-4">
              <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>Team Members</span>
              <span className="text-muted text-sm">
                {data.usage.membersUsed} / {data.usage.membersLimit}
              </span>
            </div>
            <div className="progress-bar-bg">
              <div
                className="progress-bar-fill"
                style={{
                  width: `${memberPercent}%`,
                  background: memberPercent > 90 ? 'var(--danger)' : 'var(--accent)',
                }}
              />
            </div>
          </div>
        </div>

        {/* Plan Cards */}
        <h2 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Available Plans</h2>
        <div className="pricing-grid">
          {data.availablePlans.map((plan) => {
            const isCurrent = data.plan === plan.id;
            return (
              <div
                key={plan.id}
                className={`pricing-card ${isCurrent ? 'active-plan' : ''} ${
                  plan.id === 'PRO' ? 'featured-plan' : ''
                }`}
              >
                {plan.id === 'PRO' && (
                  <div className="plan-badge">
                    <Sparkles size={12} /> Popular
                  </div>
                )}
                <h3>{plan.name}</h3>
                <div className="plan-price">
                  <span className="amount">${plan.priceMonthly}</span>
                  <span className="period">/month</span>
                </div>

                <ul className="plan-features">
                  {plan.features.map((feature, i) => (
                    <li key={i}>
                      <Check size={14} color="var(--success)" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <div className="plan-action">
                  {isCurrent ? (
                    <button className="btn btn-secondary btn-sm" disabled style={{ width: '100%' }}>
                      Current Plan
                    </button>
                  ) : plan.id === 'FREE' ? (
                    <button className="btn btn-secondary btn-sm" disabled style={{ width: '100%' }}>
                      Default Tier
                    </button>
                  ) : (
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => handleUpgrade(plan.id as 'PRO' | 'ENTERPRISE')}
                      disabled={upgradingPlan === plan.id}
                      style={{ width: '100%' }}
                    >
                      <CreditCard size={14} />
                      {upgradingPlan === plan.id ? 'Processing...' : `Upgrade to ${plan.name}`}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}


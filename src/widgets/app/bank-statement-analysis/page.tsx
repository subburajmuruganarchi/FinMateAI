'use client';

import { useTheme, useWidgetSDK } from '@nitrostack/widgets';

interface BankStatementData {
  analyzed: boolean;
  estimated_credit_score: number;
  credit_rating: string;
  monthly_income: number;
  monthly_expenses: number;
  monthly_debt_payments: number;
  savings_rate: number;
  debt_to_income_ratio: number;
  financial_health: string;
  eligibility_status: string;
  expense_breakdown: Array<{ category: string; amount: number }>;
  account_summary: {
    opening_balance: number;
    closing_balance: number;
    average_balance: number;
    minimum_balance: number;
  };
  risk_indicators: {
    overdraft_count: number;
    bounced_checks: number;
    late_payments: number;
    payment_history: string;
  };
  recommendations: string[];
}

export default function BankStatementAnalysis() {
  const theme = useTheme();
  const { getToolOutput } = useWidgetSDK();
  const data = getToolOutput<BankStatementData>();

  if (!data || !data.analyzed) {
    return (
      <div style={{
        padding: '24px',
        textAlign: 'center',
        color: theme === 'dark' ? '#fff' : '#000',
      }}>
        Loading bank statement analysis...
      </div>
    );
  }

  const isDark = theme === 'dark';
  const bgColor = isDark ? '#1a1a1a' : '#ffffff';
  const textColor = isDark ? '#ffffff' : '#000000';
  const cardBg = isDark ? '#2d2d2d' : '#f5f5f5';
  const borderColor = isDark ? '#444' : '#e0e0e0';

  const getHealthColor = (health: string) => {
    switch (health) {
      case 'excellent': return '#10b981';
      case 'very_good': return '#3b82f6';
      case 'good': return '#8b5cf6';
      case 'fair': return '#f59e0b';
      case 'poor': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getStatusColor = (status: string) => {
    return status === 'eligible' ? '#10b981' : '#f59e0b';
  };

  return (
    <div style={{
      padding: '24px',
      background: bgColor,
      color: textColor,
      fontFamily: 'system-ui, -apple-system, sans-serif',
      maxWidth: '800px',
      margin: '0 auto'
    }}>
      <h2 style={{ marginTop: 0, marginBottom: '24px', fontSize: '24px', fontWeight: 'bold' }}>
        📊 Bank Statement Analysis
      </h2>

      {/* Credit Score & Eligibility */}
      <div style={{
        background: cardBg,
        borderRadius: '12px',
        padding: '20px',
        marginBottom: '20px',
        border: `1px solid ${borderColor}`
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div>
            <div style={{ fontSize: '14px', opacity: 0.7, marginBottom: '4px' }}>Estimated Credit Score</div>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: getHealthColor(data.financial_health) }}>
              {data.estimated_credit_score}
            </div>
            <div style={{ fontSize: '14px', opacity: 0.7, marginTop: '4px' }}>{data.credit_rating}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '14px', opacity: 0.7, marginBottom: '4px' }}>Eligibility Status</div>
            <div style={{
              fontSize: '18px',
              fontWeight: 'bold',
              color: getStatusColor(data.eligibility_status),
              padding: '8px 16px',
              background: isDark ? '#1a1a1a' : '#fff',
              borderRadius: '8px',
              border: `2px solid ${getStatusColor(data.eligibility_status)}`
            }}>
              {data.eligibility_status === 'eligible' ? '✅ Eligible' : '⚠️ Needs Review'}
            </div>
          </div>
        </div>
      </div>

      {/* Financial Summary */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '16px',
        marginBottom: '20px'
      }}>
        <div style={{ background: cardBg, padding: '16px', borderRadius: '8px', border: `1px solid ${borderColor}` }}>
          <div style={{ fontSize: '12px', opacity: 0.7, marginBottom: '4px' }}>Monthly Income</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold' }}>₹{data.monthly_income.toLocaleString('en-IN')}</div>
        </div>
        <div style={{ background: cardBg, padding: '16px', borderRadius: '8px', border: `1px solid ${borderColor}` }}>
          <div style={{ fontSize: '12px', opacity: 0.7, marginBottom: '4px' }}>Monthly Expenses</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold' }}>₹{data.monthly_expenses.toLocaleString('en-IN')}</div>
        </div>
        <div style={{ background: cardBg, padding: '16px', borderRadius: '8px', border: `1px solid ${borderColor}` }}>
          <div style={{ fontSize: '12px', opacity: 0.7, marginBottom: '4px' }}>Debt Payments</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold' }}>₹{data.monthly_debt_payments.toLocaleString('en-IN')}</div>
        </div>
        <div style={{ background: cardBg, padding: '16px', borderRadius: '8px', border: `1px solid ${borderColor}` }}>
          <div style={{ fontSize: '12px', opacity: 0.7, marginBottom: '4px' }}>Savings Rate</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: data.savings_rate >= 0 ? '#10b981' : '#ef4444' }}>
            {data.savings_rate >= 0 ? '+' : ''}{data.savings_rate.toFixed(1)}%
          </div>
        </div>
      </div>

      {/* Risk Indicators */}
      {(data.risk_indicators.overdraft_count > 0 || data.risk_indicators.bounced_checks > 0 || data.risk_indicators.late_payments > 0) && (
        <div style={{
          background: isDark ? '#3a1f1f' : '#fee2e2',
          border: `1px solid ${isDark ? '#5a2f2f' : '#fecaca'}`,
          borderRadius: '8px',
          padding: '16px',
          marginBottom: '20px'
        }}>
          <div style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '12px', color: '#ef4444' }}>
            ⚠️ Risk Indicators
          </div>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            {data.risk_indicators.overdraft_count > 0 && (
              <div>Overdrafts: <strong>{data.risk_indicators.overdraft_count}</strong></div>
            )}
            {data.risk_indicators.bounced_checks > 0 && (
              <div>Bounced Checks: <strong>{data.risk_indicators.bounced_checks}</strong></div>
            )}
            {data.risk_indicators.late_payments > 0 && (
              <div>Late Payments: <strong>{data.risk_indicators.late_payments}</strong></div>
            )}
          </div>
        </div>
      )}

      {/* Recommendations */}
      {data.recommendations && data.recommendations.length > 0 && (
        <div style={{
          background: cardBg,
          borderRadius: '8px',
          padding: '16px',
          marginBottom: '20px',
          border: `1px solid ${borderColor}`
        }}>
          <div style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '12px' }}>💡 Recommendations</div>
          <ul style={{ margin: 0, paddingLeft: '20px' }}>
            {data.recommendations.map((rec, idx) => (
              <li key={idx} style={{ marginBottom: '8px', lineHeight: '1.5' }}>{rec}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Account Summary */}
      <div style={{
        background: cardBg,
        borderRadius: '8px',
        padding: '16px',
        border: `1px solid ${borderColor}`
      }}>
        <div style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '12px' }}>Account Summary</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
          <div>
            <div style={{ fontSize: '12px', opacity: 0.7 }}>Opening Balance</div>
            <div style={{ fontSize: '18px', fontWeight: 'bold' }}>₹{data.account_summary.opening_balance.toLocaleString('en-IN')}</div>
          </div>
          <div>
            <div style={{ fontSize: '12px', opacity: 0.7 }}>Closing Balance</div>
            <div style={{ fontSize: '18px', fontWeight: 'bold' }}>₹{data.account_summary.closing_balance.toLocaleString('en-IN')}</div>
          </div>
          <div>
            <div style={{ fontSize: '12px', opacity: 0.7 }}>Average Balance</div>
            <div style={{ fontSize: '18px', fontWeight: 'bold' }}>₹{data.account_summary.average_balance.toLocaleString('en-IN')}</div>
          </div>
          <div>
            <div style={{ fontSize: '12px', opacity: 0.7 }}>Minimum Balance</div>
            <div style={{ fontSize: '18px', fontWeight: 'bold' }}>₹{data.account_summary.minimum_balance.toLocaleString('en-IN')}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import { useTheme, useWidgetSDK } from '@nitrostack/widgets';

interface LoanClosureStrategyData {
  total_debt: number;
  total_monthly_payments: number;
  debt_to_income_ratio: number;
  closure_strategy: {
    recommended_method: string;
    recommended_plan: {
      priority_order: string[];
      estimated_months_to_freedom: number;
      total_interest_saved: number;
      monthly_payment_allocation: Array<{
        loan_name: string;
        monthly_payment: number;
        months_to_payoff: number;
      }>;
    };
  };
  recommendations: string[];
}

export default function LoanClosureStrategy() {
  const theme = useTheme();
  const { getToolOutput } = useWidgetSDK();

  const data = getToolOutput<LoanClosureStrategyData>();

  if (!data) {
    return (
      <div style={{
        padding: '24px',
        textAlign: 'center',
        color: theme === 'dark' ? '#fff' : '#000',
      }}>
        Loading loan analysis...
      </div>
    );
  }

  const isDark = theme === 'dark';
  const dtiColor = data.debt_to_income_ratio > 43 ? '#ef4444' :
                   data.debt_to_income_ratio > 36 ? '#f59e0b' : '#10b981';

  return (
    <div style={{
      padding: '24px',
      background: isDark
        ? 'linear-gradient(135deg, #7c2d12 0%, #5c1d0a 100%)'
        : 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
      borderRadius: '16px',
      color: 'white',
      maxWidth: '600px',
      boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
    }}>
      <div style={{ marginBottom: '20px' }}>
        <h3 style={{ margin: 0, fontSize: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          🎯 Loan Closure Strategy
        </h3>
      </div>

      <div style={{
        background: 'rgba(255, 255, 255, 0.15)',
        borderRadius: '12px',
        padding: '20px',
        backdropFilter: 'blur(10px)',
        marginBottom: '16px'
      }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
          <div>
            <div style={{ fontSize: '12px', opacity: 0.8 }}>Total Debt</div>
            <div style={{ fontSize: '24px', fontWeight: 'bold' }}>
              ₹{data.total_debt.toLocaleString('en-IN')}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '12px', opacity: 0.8 }}>Monthly Payments</div>
            <div style={{ fontSize: '24px', fontWeight: 'bold' }}>
              ₹{data.total_monthly_payments.toLocaleString('en-IN')}
            </div>
          </div>
        </div>
        <div style={{
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '8px',
          padding: '12px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '12px', opacity: 0.8 }}>Debt-to-Income Ratio</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: dtiColor }}>
            {data.debt_to_income_ratio}%
          </div>
        </div>
      </div>

      <div style={{
        background: 'rgba(255, 255, 255, 0.15)',
        borderRadius: '12px',
        padding: '20px',
        marginBottom: '16px'
      }}>
        <div style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '12px' }}>
          Recommended Strategy: {data.closure_strategy.recommended_method === 'avalanche' ? 'Avalanche Method' : 'Snowball Method'}
        </div>
        <div style={{
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '8px',
          padding: '16px',
          marginBottom: '12px'
        }}>
          <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>
            Payoff Order:
          </div>
          <ol style={{ margin: 0, paddingLeft: '20px' }}>
            {data.closure_strategy.recommended_plan.priority_order.map((loan, index) => (
              <li key={index} style={{ marginBottom: '4px', fontSize: '13px' }}>
                {loan}
              </li>
            ))}
          </ol>
        </div>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '12px'
        }}>
          <div style={{
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '8px',
            padding: '12px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '11px', opacity: 0.8 }}>Months to Freedom</div>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#10b981' }}>
              {data.closure_strategy.recommended_plan.estimated_months_to_freedom}
            </div>
          </div>
          <div style={{
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '8px',
            padding: '12px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '11px', opacity: 0.8 }}>Interest Saved</div>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#fbbf24' }}>
              ₹{data.closure_strategy.recommended_plan.total_interest_saved.toLocaleString('en-IN')}
            </div>
          </div>
        </div>
      </div>

      {data.closure_strategy.recommended_plan.monthly_payment_allocation.length > 0 && (
        <div style={{
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '12px',
          padding: '16px',
          marginBottom: '16px'
        }}>
          <div style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '12px' }}>
            Payment Plan
          </div>
          {data.closure_strategy.recommended_plan.monthly_payment_allocation.map((allocation, index) => (
            <div key={index} style={{
              marginBottom: '12px',
              paddingBottom: '12px',
              borderBottom: index < data.closure_strategy.recommended_plan.monthly_payment_allocation.length - 1 
                ? '1px solid rgba(255,255,255,0.1)' : 'none'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontSize: '13px', fontWeight: 'bold' }}>{allocation.loan_name}</span>
                <span style={{ fontSize: '13px' }}>{allocation.months_to_payoff} months</span>
              </div>
              <div style={{ fontSize: '12px', opacity: 0.8 }}>
                ₹{allocation.monthly_payment.toLocaleString('en-IN')}/month
              </div>
            </div>
          ))}
        </div>
      )}

      {data.recommendations.length > 0 && (
        <div style={{
          background: 'rgba(255, 255, 255, 0.15)',
          borderRadius: '12px',
          padding: '16px',
          fontSize: '13px',
          lineHeight: '1.6'
        }}>
          <strong>💡 Recommendations:</strong>
          <ul style={{ margin: '8px 0 0 0', paddingLeft: '20px' }}>
            {data.recommendations.map((rec, index) => (
              <li key={index} style={{ marginBottom: '4px' }}>{rec}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

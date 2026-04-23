'use client';

import { useTheme, useWidgetSDK } from '@nitrostack/widgets';

interface LoanPaymentData {
  principal: number;
  annual_interest_rate: number;
  loan_term_years: number;
  monthly_payment: number;
  total_payment: number;
  total_interest: number;
  loan_type: string;
  interest_to_principal_ratio: number;
}

export default function LoanPaymentResult() {
  const theme = useTheme();
  const { getToolOutput } = useWidgetSDK();

  const data = getToolOutput<LoanPaymentData>();

  if (!data) {
    return (
      <div style={{
        padding: '24px',
        textAlign: 'center',
        color: theme === 'dark' ? '#fff' : '#000',
      }}>
        Loading loan calculation...
      </div>
    );
  }

  const isDark = theme === 'dark';
  const interestPercentage = ((data.total_interest / data.total_payment) * 100).toFixed(1);

  return (
    <div style={{
      padding: '24px',
      background: isDark
        ? 'linear-gradient(135deg, #7c2d12 0%, #5c1d0a 100%)'
        : 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
      borderRadius: '16px',
      color: 'white',
      maxWidth: '500px',
      boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
    }}>
      <div style={{ marginBottom: '20px' }}>
        <h3 style={{ margin: 0, fontSize: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          🏦 Loan Payment Calculator
        </h3>
        <div style={{ fontSize: '12px', opacity: 0.8, marginTop: '4px', textTransform: 'capitalize' }}>
          {data.loan_type} Loan
        </div>
      </div>

      <div style={{
        background: 'rgba(255, 255, 255, 0.15)',
        borderRadius: '12px',
        padding: '20px',
        backdropFilter: 'blur(10px)',
        marginBottom: '16px'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div style={{ fontSize: '12px', opacity: 0.8 }}>Monthly Payment</div>
          <div style={{ fontSize: '36px', fontWeight: 'bold' }}>
            ₹{data.monthly_payment.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '12px',
          marginBottom: '16px'
        }}>
          <div style={{
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '8px',
            padding: '12px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '11px', opacity: 0.8 }}>Principal</div>
            <div style={{ fontSize: '16px', fontWeight: 'bold' }}>
              ₹{data.principal.toLocaleString('en-IN')}
            </div>
          </div>
          <div style={{
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '8px',
            padding: '12px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '11px', opacity: 0.8 }}>Interest Rate</div>
            <div style={{ fontSize: '16px', fontWeight: 'bold' }}>
              {data.annual_interest_rate}%
            </div>
          </div>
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
            <div style={{ fontSize: '11px', opacity: 0.8 }}>Term</div>
            <div style={{ fontSize: '16px', fontWeight: 'bold' }}>
              {data.loan_term_years} years
            </div>
          </div>
          <div style={{
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '8px',
            padding: '12px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '11px', opacity: 0.8 }}>Total Interest</div>
            <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#fbbf24' }}>
              ₹{data.total_interest.toLocaleString('en-IN')}
            </div>
          </div>
        </div>
      </div>

      <div style={{
        background: 'rgba(255, 255, 255, 0.15)',
        borderRadius: '12px',
        padding: '16px'
      }}>
        <div style={{ fontSize: '13px', marginBottom: '12px', fontWeight: 'bold' }}>
          Total Cost Breakdown
        </div>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: '8px',
          fontSize: '14px'
        }}>
          <span>Principal:</span>
          <span style={{ fontWeight: 'bold' }}>₹{data.principal.toLocaleString('en-IN')}</span>
        </div>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: '8px',
          fontSize: '14px'
        }}>
          <span>Interest:</span>
          <span style={{ fontWeight: 'bold', color: '#fbbf24' }}>
            ₹{data.total_interest.toLocaleString('en-IN')} ({interestPercentage}%)
          </span>
        </div>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          paddingTop: '12px',
          borderTop: '1px solid rgba(255,255,255,0.2)',
          fontSize: '16px',
          fontWeight: 'bold'
        }}>
          <span>Total Payment:</span>
          <span>₹{data.total_payment.toLocaleString('en-IN')}</span>
        </div>
      </div>
    </div>
  );
}

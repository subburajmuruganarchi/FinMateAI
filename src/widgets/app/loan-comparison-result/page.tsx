'use client';

import { useTheme, useWidgetSDK } from '@nitrostack/widgets';

interface LoanComparisonData {
  best_option: string;
  best_option_details: {
    lender: string;
    principal: number;
    annual_interest_rate: number;
    loan_term_years: number;
    monthly_payment: number;
    total_payment: number;
    fees: number;
    total_cost: number;
  };
  comparison: Array<{
    lender: string;
    principal: number;
    annual_interest_rate: number;
    loan_term_years: number;
    monthly_payment: number;
    total_payment: number;
    fees: number;
    total_cost: number;
  }>;
  savings_vs_worst: number;
}

export default function LoanComparisonResult() {
  const theme = useTheme();
  const { getToolOutput } = useWidgetSDK();

  const data = getToolOutput<LoanComparisonData>();

  if (!data) {
    return (
      <div style={{
        padding: '24px',
        textAlign: 'center',
        color: theme === 'dark' ? '#fff' : '#000',
      }}>
        Loading loan comparison...
      </div>
    );
  }

  const isDark = theme === 'dark';

  return (
    <div style={{
      padding: '24px',
      background: isDark
        ? 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)'
        : 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
      borderRadius: '16px',
      color: 'white',
      maxWidth: '600px',
      boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
    }}>
      <div style={{ marginBottom: '20px' }}>
        <h3 style={{ margin: 0, fontSize: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          ⚖️ Loan Comparison
        </h3>
      </div>

      <div style={{
        background: 'rgba(255, 255, 255, 0.15)',
        borderRadius: '12px',
        padding: '20px',
        backdropFilter: 'blur(10px)',
        marginBottom: '16px',
        textAlign: 'center'
      }}>
        <div style={{ fontSize: '12px', opacity: 0.8, marginBottom: '8px' }}>
          Best Option
        </div>
        <div style={{
          fontSize: '28px',
          fontWeight: 'bold',
          color: '#10b981',
          marginBottom: '8px'
        }}>
          {data.best_option}
        </div>
        <div style={{
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '8px',
          padding: '12px',
          marginTop: '12px'
        }}>
          <div style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '8px' }}>
            Total Savings: ₹{data.savings_vs_worst.toLocaleString('en-IN')}
          </div>
          <div style={{ fontSize: '12px', opacity: 0.8 }}>
            vs. most expensive option
          </div>
        </div>
      </div>

      <div style={{
        background: 'rgba(255, 255, 255, 0.1)',
        borderRadius: '12px',
        padding: '16px',
        marginBottom: '16px'
      }}>
        <div style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '12px' }}>
          Best Option Details
        </div>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '12px',
          marginBottom: '12px'
        }}>
          <div>
            <div style={{ fontSize: '11px', opacity: 0.8 }}>Monthly Payment</div>
            <div style={{ fontSize: '16px', fontWeight: 'bold' }}>
              ₹{data.best_option_details.monthly_payment.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '11px', opacity: 0.8 }}>Interest Rate</div>
            <div style={{ fontSize: '16px', fontWeight: 'bold' }}>
              {data.best_option_details.annual_interest_rate}%
            </div>
          </div>
          <div>
            <div style={{ fontSize: '11px', opacity: 0.8 }}>Term</div>
            <div style={{ fontSize: '16px', fontWeight: 'bold' }}>
              {data.best_option_details.loan_term_years} years
            </div>
          </div>
          <div>
            <div style={{ fontSize: '11px', opacity: 0.8 }}>Total Cost</div>
            <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#fbbf24' }}>
              ₹{data.best_option_details.total_cost.toLocaleString('en-IN')}
            </div>
          </div>
        </div>
        {data.best_option_details.fees > 0 && (
          <div style={{
            fontSize: '12px',
            opacity: 0.8,
            paddingTop: '8px',
            borderTop: '1px solid rgba(255,255,255,0.1)'
          }}>
            Fees: ₹{data.best_option_details.fees.toLocaleString('en-IN')}
          </div>
        )}
      </div>

      <div style={{
        background: 'rgba(255, 255, 255, 0.1)',
        borderRadius: '12px',
        padding: '16px'
      }}>
        <div style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '12px' }}>
          All Options Comparison
        </div>
        {data.comparison.map((option, index) => {
          const isBest = option.lender === data.best_option;
          return (
            <div key={index} style={{
              background: isBest ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0.05)',
              borderRadius: '8px',
              padding: '12px',
              marginBottom: '12px',
              border: isBest ? '2px solid #10b981' : '1px solid rgba(255,255,255,0.1)'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '8px'
              }}>
                <div style={{ fontSize: '14px', fontWeight: 'bold' }}>
                  {option.lender}
                  {isBest && <span style={{ marginLeft: '8px', color: '#10b981' }}>⭐ Best</span>}
                </div>
                <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#fbbf24' }}>
                  ₹{option.total_cost.toLocaleString('en-IN')}
                </div>
              </div>
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr',
                gap: '8px',
                fontSize: '12px',
                opacity: 0.9
              }}>
                <div>
                  <div style={{ opacity: 0.7 }}>Monthly</div>
                  <div style={{ fontWeight: 'bold' }}>
                    ₹{option.monthly_payment.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                </div>
                <div>
                  <div style={{ opacity: 0.7 }}>Rate</div>
                  <div style={{ fontWeight: 'bold' }}>{option.annual_interest_rate}%</div>
                </div>
                <div>
                  <div style={{ opacity: 0.7 }}>Term</div>
                  <div style={{ fontWeight: 'bold' }}>{option.loan_term_years}yr</div>
                </div>
              </div>
              {option.fees > 0 && (
                <div style={{
                  fontSize: '11px',
                  opacity: 0.7,
                  marginTop: '6px',
                  paddingTop: '6px',
                  borderTop: '1px solid rgba(255,255,255,0.1)'
                }}>
                  Fees: ₹{option.fees.toLocaleString('en-IN')}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div style={{
        background: 'rgba(255, 255, 255, 0.15)',
        borderRadius: '12px',
        padding: '16px',
        marginTop: '16px',
        fontSize: '13px',
        textAlign: 'center',
        opacity: 0.9
      }}>
        💡 <strong>{data.best_option}</strong> offers the lowest total cost. 
        You'll save <strong>₹{data.savings_vs_worst.toLocaleString('en-IN')}</strong> compared to the most expensive option.
      </div>
    </div>
  );
}

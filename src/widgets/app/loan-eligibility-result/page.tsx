'use client';

import { useTheme, useWidgetSDK } from '@nitrostack/widgets';

interface LoanEligibilityData {
  eligible: boolean;
  requested_loan_amount: number;
  requested_loan_emi?: number;
  loan_interest_rate?: number;
  loan_term_months?: number;
  loan_term_years?: number;
  existing_monthly_debt_payments?: number;
  total_monthly_debt_obligations?: number;
  existing_dti?: number;
  debt_to_income_ratio: number;
  dti_increase?: number;
  monthly_income?: number;
  annual_income?: number;
  credit_score: number;
  credit_score_rating: string;
  recommended_max_loan: number;
  approval_probability: string;
  warnings?: string[];
  recommendations: string[];
  loan_type: string;
  eligibility_factors?: {
    credit_score_status: string;
    dti_status: string;
    loan_amount_reasonable: boolean;
    available_for_loan_payment: number;
  };
}

export default function LoanEligibilityResult() {
  const theme = useTheme();
  const { getToolOutput } = useWidgetSDK();

  const data = getToolOutput<LoanEligibilityData>();

  if (!data) {
    return (
      <div style={{
        padding: '24px',
        textAlign: 'center',
        color: theme === 'dark' ? '#fff' : '#000',
      }}>
        Loading eligibility check...
      </div>
    );
  }

  const isDark = theme === 'dark';
  const statusColor = data.eligible ? '#10b981' : '#ef4444';
  const probabilityColor = data.approval_probability === 'very_high' ? '#10b981' :
                          data.approval_probability === 'high' ? '#10b981' :
                          data.approval_probability === 'medium' ? '#f59e0b' : '#ef4444';

  return (
    <div style={{
      padding: '24px',
      background: isDark
        ? 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)'
        : 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
      borderRadius: '16px',
      color: 'white',
      maxWidth: '500px',
      boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
    }}>
      <div style={{ marginBottom: '20px' }}>
        <h3 style={{ margin: 0, fontSize: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          ✅ Loan Eligibility Check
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
        marginBottom: '16px',
        textAlign: 'center'
      }}>
        <div style={{ fontSize: '14px', opacity: 0.8, marginBottom: '8px' }}>
          Eligibility Status
        </div>
        <div style={{
          fontSize: '32px',
          fontWeight: 'bold',
          color: statusColor,
          marginBottom: '8px'
        }}>
          {data.eligible ? '✓ Eligible' : '✗ Not Eligible'}
        </div>
        <div style={{
          fontSize: '14px',
          color: probabilityColor,
          fontWeight: 'bold'
        }}>
          Approval Probability: {data.approval_probability.toUpperCase()}
        </div>
      </div>

      <div style={{
        background: 'rgba(255, 255, 255, 0.1)',
        borderRadius: '12px',
        padding: '16px',
        marginBottom: '16px'
      }}>
        <div style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '12px' }}>
          Financial Profile
        </div>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '12px'
        }}>
          <div>
            <div style={{ fontSize: '11px', opacity: 0.8 }}>Credit Score</div>
            <div style={{ fontSize: '20px', fontWeight: 'bold' }}>
              {data.credit_score}
            </div>
            <div style={{ fontSize: '11px', opacity: 0.7 }}>
              {data.credit_score_rating}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '11px', opacity: 0.8 }}>Debt-to-Income</div>
            <div style={{ fontSize: '20px', fontWeight: 'bold' }}>
              {data.debt_to_income_ratio}%
            </div>
            <div style={{ fontSize: '11px', opacity: 0.7 }}>
              {data.debt_to_income_ratio <= 36 ? 'Excellent' : 
               data.debt_to_income_ratio <= 43 ? 'Good' : 'High'}
            </div>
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
          Requested Loan Details
        </div>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: '8px',
          fontSize: '14px'
        }}>
          <span>Loan Amount:</span>
          <span style={{ fontWeight: 'bold' }}>
            ₹{data.requested_loan_amount.toLocaleString('en-IN')}
          </span>
        </div>
        {data.requested_loan_emi && (
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginBottom: '8px',
            fontSize: '14px'
          }}>
            <span>Monthly EMI:</span>
            <span style={{ fontWeight: 'bold' }}>
              ₹{data.requested_loan_emi.toLocaleString('en-IN')}
            </span>
          </div>
        )}
        {data.loan_interest_rate && (
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginBottom: '8px',
            fontSize: '14px'
          }}>
            <span>Interest Rate:</span>
            <span>{data.loan_interest_rate.toFixed(2)}% p.a.</span>
          </div>
        )}
        {data.loan_term_years && (
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '14px'
          }}>
            <span>Loan Term:</span>
            <span>{data.loan_term_years} years ({data.loan_term_months} months)</span>
          </div>
        )}
      </div>

      <div style={{
        background: 'rgba(255, 255, 255, 0.1)',
        borderRadius: '12px',
        padding: '16px',
        marginBottom: '16px'
      }}>
        <div style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '12px' }}>
          Debt Analysis
        </div>
        {data.existing_monthly_debt_payments !== undefined && (
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginBottom: '8px',
            fontSize: '14px'
          }}>
            <span>Existing Monthly Debt:</span>
            <span>₹{data.existing_monthly_debt_payments.toLocaleString('en-IN')}</span>
          </div>
        )}
        {data.total_monthly_debt_obligations !== undefined && (
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginBottom: '8px',
            fontSize: '14px'
          }}>
            <span>Total Monthly Debt (with new loan):</span>
            <span style={{ fontWeight: 'bold' }}>
              ₹{data.total_monthly_debt_obligations.toLocaleString('en-IN')}
            </span>
          </div>
        )}
        {data.existing_dti !== undefined && (
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginBottom: '8px',
            fontSize: '14px'
          }}>
            <span>Existing DTI:</span>
            <span>{data.existing_dti.toFixed(1)}%</span>
          </div>
        )}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: '8px',
          fontSize: '14px'
        }}>
          <span>DTI (with new loan):</span>
          <span style={{ fontWeight: 'bold' }}>
            {data.debt_to_income_ratio.toFixed(1)}%
          </span>
        </div>
        {data.dti_increase !== undefined && data.dti_increase > 0 && (
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '14px',
            color: data.dti_increase > 10 ? '#fbbf24' : 'inherit'
          }}>
            <span>DTI Increase:</span>
            <span>+{data.dti_increase.toFixed(1)}%</span>
          </div>
        )}
      </div>

      <div style={{
        background: 'rgba(255, 255, 255, 0.1)',
        borderRadius: '12px',
        padding: '16px',
        marginBottom: '16px'
      }}>
        <div style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '12px' }}>
          Income & Recommendations
        </div>
        {data.monthly_income && (
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginBottom: '8px',
            fontSize: '14px'
          }}>
            <span>Monthly Income:</span>
            <span>₹{data.monthly_income.toLocaleString('en-IN')}</span>
          </div>
        )}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '14px'
        }}>
          <span>Recommended Max Loan:</span>
          <span style={{ fontWeight: 'bold', color: '#10b981' }}>
            ₹{data.recommended_max_loan.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      {data.warnings && data.warnings.length > 0 && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.2)',
          border: '1px solid rgba(239, 68, 68, 0.5)',
          borderRadius: '12px',
          padding: '16px',
          marginBottom: '16px',
          fontSize: '13px',
          lineHeight: '1.6'
        }}>
          <strong style={{ color: '#fbbf24', display: 'block', marginBottom: '8px' }}>
            ⚠️ Warnings:
          </strong>
          <ul style={{ margin: 0, paddingLeft: '20px' }}>
            {data.warnings.map((warning, index) => (
              <li key={index} style={{ marginBottom: '4px' }}>{warning}</li>
            ))}
          </ul>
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

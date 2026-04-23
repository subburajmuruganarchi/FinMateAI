'use client';

import { useTheme, useWidgetSDK } from '@nitrostack/widgets';

interface CreditReportData {
  parsed: boolean;
  credit_score: number;
  credit_rating: string;
  total_debt: number;
  payment_history: string;
  payment_history_score: number;
  utilization_rate: number;
  recommendations: string[];
}

export default function CreditReportSummary() {
  const theme = useTheme();
  const { getToolOutput } = useWidgetSDK();

  const data = getToolOutput<CreditReportData>();

  if (!data) {
    return (
      <div style={{
        padding: '24px',
        textAlign: 'center',
        color: theme === 'dark' ? '#fff' : '#000',
      }}>
        Loading credit report...
      </div>
    );
  }

  const isDark = theme === 'dark';
  const scoreColor = data.credit_score >= 740 ? '#10b981' :
                    data.credit_score >= 670 ? '#3b82f6' :
                    data.credit_score >= 580 ? '#f59e0b' : '#ef4444';
  const paymentColor = data.payment_history_score >= 95 ? '#10b981' :
                      data.payment_history_score >= 85 ? '#3b82f6' :
                      data.payment_history_score >= 70 ? '#f59e0b' : '#ef4444';

  return (
    <div style={{
      padding: '24px',
      background: isDark
        ? 'linear-gradient(135deg, #1e3a8a 0%, #1e1b4b 100%)'
        : 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
      borderRadius: '16px',
      color: 'white',
      maxWidth: '500px',
      boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
    }}>
      <div style={{ marginBottom: '20px' }}>
        <h3 style={{ margin: 0, fontSize: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          📊 Credit Report Summary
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
          Credit Score
        </div>
        <div style={{
          fontSize: '48px',
          fontWeight: 'bold',
          color: scoreColor,
          marginBottom: '4px'
        }}>
          {data.credit_score}
        </div>
        <div style={{
          fontSize: '16px',
          fontWeight: 'bold',
          color: scoreColor
        }}>
          {data.credit_rating}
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
          <div style={{ fontSize: '11px', opacity: 0.8 }}>Total Debt</div>
          <div style={{ fontSize: '18px', fontWeight: 'bold' }}>
            ₹{data.total_debt.toLocaleString('en-IN')}
          </div>
        </div>
        <div style={{
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '8px',
          padding: '12px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '11px', opacity: 0.8 }}>Utilization</div>
          <div style={{ fontSize: '18px', fontWeight: 'bold' }}>
            {data.utilization_rate}%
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
          Payment History
        </div>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '8px'
        }}>
          <span style={{ fontSize: '13px' }}>Score: {data.payment_history_score}%</span>
          <span style={{
            fontSize: '13px',
            fontWeight: 'bold',
            color: paymentColor,
            textTransform: 'capitalize'
          }}>
            {data.payment_history}
          </span>
        </div>
        <div style={{
          width: '100%',
          height: '8px',
          background: 'rgba(255,255,255,0.2)',
          borderRadius: '4px',
          overflow: 'hidden'
        }}>
          <div style={{
            width: `${data.payment_history_score}%`,
            height: '100%',
            background: paymentColor,
            transition: 'width 0.3s ease'
          }} />
        </div>
      </div>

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

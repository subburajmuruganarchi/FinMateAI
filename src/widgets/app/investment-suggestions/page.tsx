'use client';

import { useTheme, useWidgetSDK } from '@nitrostack/widgets';

interface InvestmentSuggestionsData {
  suggestions: Array<{
    type: string;
    description: string;
    one_time_amount: number;
    monthly_amount: number;
    priority: number;
    rationale: string;
  }>;
  total_monthly_allocation: number;
  total_one_time_allocation: number;
  risk_tolerance: string;
  investment_goal: string;
  time_horizon_years: number;
}

export default function InvestmentSuggestions() {
  const theme = useTheme();
  const { getToolOutput } = useWidgetSDK();

  const data = getToolOutput<InvestmentSuggestionsData>();

  if (!data) {
    return (
      <div style={{
        padding: '24px',
        textAlign: 'center',
        color: theme === 'dark' ? '#fff' : '#000',
      }}>
        Loading investment suggestions...
      </div>
    );
  }

  const isDark = theme === 'dark';
  const riskColor = data.risk_tolerance === 'aggressive' ? '#ef4444' :
                   data.risk_tolerance === 'moderate' ? '#f59e0b' : '#10b981';

  return (
    <div style={{
      padding: '24px',
      background: isDark
        ? 'linear-gradient(135deg, #065f46 0%, #064e3b 100%)'
        : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
      borderRadius: '16px',
      color: 'white',
      maxWidth: '600px',
      boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
    }}>
      <div style={{ marginBottom: '20px' }}>
        <h3 style={{ margin: 0, fontSize: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          💰 Investment Suggestions
        </h3>
        <div style={{ fontSize: '12px', opacity: 0.8, marginTop: '4px' }}>
          Goal: {data.investment_goal.replace('_', ' ')} | Risk: {data.risk_tolerance} | Horizon: {data.time_horizon_years} years
        </div>
      </div>

      <div style={{
        background: 'rgba(255, 255, 255, 0.15)',
        borderRadius: '12px',
        padding: '20px',
        backdropFilter: 'blur(10px)',
        marginBottom: '16px'
      }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div>
            <div style={{ fontSize: '12px', opacity: 0.8 }}>One-Time Investment</div>
            <div style={{ fontSize: '24px', fontWeight: 'bold' }}>
              ₹{data.total_one_time_allocation.toLocaleString('en-IN')}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '12px', opacity: 0.8 }}>Monthly Investment</div>
            <div style={{ fontSize: '24px', fontWeight: 'bold' }}>
              ₹{data.total_monthly_allocation.toLocaleString('en-IN')}
            </div>
          </div>
        </div>
        <div style={{
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '8px',
          padding: '12px',
          marginTop: '12px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '12px', opacity: 0.8 }}>Risk Tolerance</div>
          <div style={{ fontSize: '16px', fontWeight: 'bold', color: riskColor, textTransform: 'capitalize' }}>
            {data.risk_tolerance}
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
          Recommended Investments
        </div>
        {data.suggestions.map((suggestion, index) => (
          <div key={index} style={{
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '8px',
            padding: '12px',
            marginBottom: '12px'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'start',
              marginBottom: '8px'
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '4px' }}>
                  {suggestion.type}
                </div>
                <div style={{ fontSize: '12px', opacity: 0.8, marginBottom: '8px' }}>
                  {suggestion.description}
                </div>
                <div style={{ fontSize: '11px', opacity: 0.7, fontStyle: 'italic' }}>
                  {suggestion.rationale}
                </div>
              </div>
            </div>
            <div style={{
              display: 'flex',
              gap: '12px',
              fontSize: '12px',
              marginTop: '8px',
              paddingTop: '8px',
              borderTop: '1px solid rgba(255,255,255,0.1)'
            }}>
              {suggestion.one_time_amount > 0 && (
                <div>
                  <span style={{ opacity: 0.8 }}>One-time: </span>
                  <span style={{ fontWeight: 'bold' }}>
                    ₹{suggestion.one_time_amount.toLocaleString('en-IN')}
                  </span>
                </div>
              )}
              {suggestion.monthly_amount > 0 && (
                <div>
                  <span style={{ opacity: 0.8 }}>Monthly: </span>
                  <span style={{ fontWeight: 'bold' }}>
                    ₹{suggestion.monthly_amount.toLocaleString('en-IN')}
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div style={{
        background: 'rgba(255, 255, 255, 0.15)',
        borderRadius: '12px',
        padding: '16px',
        fontSize: '13px',
        lineHeight: '1.6'
      }}>
        <strong>💡 Next Steps:</strong>
        <ul style={{ margin: '8px 0 0 0', paddingLeft: '20px' }}>
          <li>Review each suggestion and adjust based on your preferences</li>
          <li>Start with Priority 1 investments first</li>
          <li>Automate monthly investments for consistency</li>
          <li>Review and rebalance annually</li>
        </ul>
      </div>
    </div>
  );
}

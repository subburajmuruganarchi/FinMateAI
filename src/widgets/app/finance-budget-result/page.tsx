'use client';

import { useTheme, useWidgetState, useWidgetSDK } from '@nitrostack/widgets';

interface BudgetData {
  monthly_income: number;
  total_expenses: number;
  remaining_budget: number;
  savings_percentage: number;
  breakdown: Array<{
    category: string;
    amount: number;
    percentage: number;
  }>;
  recommendation: string;
}

export default function FinanceBudgetResult() {
  const theme = useTheme();
  const { getToolOutput } = useWidgetSDK();
  const [state] = useWidgetState<{ viewMode: 'compact' | 'detailed' }>(() => ({
    viewMode: 'detailed'
  }));

  const data = getToolOutput<BudgetData>();

  if (!data) {
    return (
      <div style={{
        padding: '24px',
        textAlign: 'center',
        color: theme === 'dark' ? '#fff' : '#000',
      }}>
        Loading budget calculation...
      </div>
    );
  }

  const isDark = theme === 'dark';
  const savingsColor = data.savings_percentage >= 20 ? '#10b981' : 
                       data.savings_percentage >= 10 ? '#f59e0b' : '#ef4444';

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
          💰 Budget Analysis
        </h3>
      </div>

      <div style={{
        background: 'rgba(255, 255, 255, 0.15)',
        borderRadius: '12px',
        padding: '20px',
        backdropFilter: 'blur(10px)',
        marginBottom: '16px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div>
            <div style={{ fontSize: '12px', opacity: 0.8 }}>Monthly Income</div>
            <div style={{ fontSize: '24px', fontWeight: 'bold' }}>
              ₹{data.monthly_income.toLocaleString('en-IN')}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '12px', opacity: 0.8 }}>Savings Rate</div>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: savingsColor }}>
              {data.savings_percentage}%
            </div>
          </div>
        </div>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          paddingTop: '16px',
          borderTop: '1px solid rgba(255,255,255,0.2)'
        }}>
          <div>
            <div style={{ fontSize: '12px', opacity: 0.8 }}>Total Expenses</div>
            <div style={{ fontSize: '18px', fontWeight: 'bold' }}>
              ₹{data.total_expenses.toLocaleString('en-IN')}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '12px', opacity: 0.8 }}>Remaining</div>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#10b981' }}>
              ₹{data.remaining_budget.toLocaleString('en-IN')}
            </div>
          </div>
        </div>
      </div>

      {state?.viewMode === 'detailed' && (
        <div style={{
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '12px',
          padding: '16px',
          marginBottom: '16px'
        }}>
          <div style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '12px' }}>
            Expense Breakdown
          </div>
          {data.breakdown.map((item, index) => (
            <div key={index} style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '8px',
              paddingBottom: '8px',
              borderBottom: index < data.breakdown.length - 1 ? '1px solid rgba(255,255,255,0.1)' : 'none'
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '13px', textTransform: 'capitalize' }}>
                  {item.category}
                </div>
                <div style={{
                  width: `${item.percentage}%`,
                  height: '4px',
                  background: '#60a5fa',
                  borderRadius: '2px',
                  marginTop: '4px'
                }} />
              </div>
              <div style={{ textAlign: 'right', marginLeft: '12px' }}>
                <div style={{ fontSize: '14px', fontWeight: 'bold' }}>
                  ₹{item.amount.toLocaleString('en-IN')}
                </div>
                <div style={{ fontSize: '11px', opacity: 0.7 }}>
                  {item.percentage}%
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{
        background: 'rgba(255, 255, 255, 0.15)',
        borderRadius: '12px',
        padding: '16px',
        fontSize: '13px',
        lineHeight: '1.6'
      }}>
        <strong>💡 Recommendation:</strong> {data.recommendation}
      </div>
    </div>
  );
}

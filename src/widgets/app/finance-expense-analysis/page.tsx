'use client';

import { useTheme, useWidgetSDK } from '@nitrostack/widgets';

interface ExpenseAnalysisData {
  total: number;
  largest_category: string;
  category_breakdown: Array<{
    category: string;
    amount: number;
    percentage: number;
  }>;
  insights: string[];
}

export default function FinanceExpenseAnalysis() {
  const theme = useTheme();
  const { getToolOutput } = useWidgetSDK();

  const data = getToolOutput<ExpenseAnalysisData>();

  if (!data) {
    return (
      <div style={{
        padding: '24px',
        textAlign: 'center',
        color: theme === 'dark' ? '#fff' : '#000',
      }}>
        Loading expense analysis...
      </div>
    );
  }

  const isDark = theme === 'dark';

  return (
    <div style={{
      padding: '24px',
      background: isDark
        ? 'linear-gradient(135deg, #065f46 0%, #064e3b 100%)'
        : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
      borderRadius: '16px',
      color: 'white',
      maxWidth: '500px',
      boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
    }}>
      <div style={{ marginBottom: '20px' }}>
        <h3 style={{ margin: 0, fontSize: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          📊 Expense Analysis
        </h3>
      </div>

      <div style={{
        background: 'rgba(255, 255, 255, 0.15)',
        borderRadius: '12px',
        padding: '20px',
        backdropFilter: 'blur(10px)',
        marginBottom: '16px'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '16px' }}>
          <div style={{ fontSize: '12px', opacity: 0.8 }}>Total Expenses</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold' }}>
            ₹{data.total.toLocaleString('en-IN')}
          </div>
        </div>

        <div style={{
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '8px',
          padding: '12px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '12px', opacity: 0.8 }}>Largest Category</div>
          <div style={{ fontSize: '18px', fontWeight: 'bold', textTransform: 'capitalize' }}>
            {data.largest_category}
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
          Category Breakdown
        </div>
        {data.category_breakdown.map((item, index) => (
          <div key={index} style={{
            marginBottom: '12px',
            paddingBottom: '12px',
            borderBottom: index < data.category_breakdown.length - 1 ? '1px solid rgba(255,255,255,0.1)' : 'none'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ fontSize: '13px', textTransform: 'capitalize' }}>
                {item.category}
              </span>
              <span style={{ fontSize: '13px', fontWeight: 'bold' }}>
                ₹{item.amount.toLocaleString('en-IN')} ({item.percentage}%)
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
                width: `${item.percentage}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #60a5fa, #3b82f6)',
                transition: 'width 0.3s ease'
              }} />
            </div>
          </div>
        ))}
      </div>

      {data.insights.length > 0 && (
        <div style={{
          background: 'rgba(255, 255, 255, 0.15)',
          borderRadius: '12px',
          padding: '16px',
          fontSize: '13px',
          lineHeight: '1.6'
        }}>
          <strong>💡 Insights:</strong>
          <ul style={{ margin: '8px 0 0 0', paddingLeft: '20px' }}>
            {data.insights.map((insight, index) => (
              <li key={index} style={{ marginBottom: '4px' }}>{insight}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

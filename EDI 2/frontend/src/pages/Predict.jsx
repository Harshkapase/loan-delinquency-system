import { useState } from 'react';

import axios from 'axios';

import PageWrapper from '../components/layout/PageWrapper';

import RiskBadge from '../components/risk/RiskBadge';

import {
  Brain,
  Save,
  AlertTriangle,
  Info
} from 'lucide-react';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';

const InputField = ({
  label,
  type = 'number',
  value,
  onChange,
  placeholder,
  min,
  max,
  suffix,
  tooltip
}) => (

  <div>

    <div className="flex items-center gap-1.5 mb-1.5">

      <label
        style={{
          fontFamily: 'Inter',
          fontSize: '12px',
          color: '#94A3B8',
          fontWeight: 500
        }}
      >
        {label}
      </label>

      {tooltip && (

        <Info
          size={12}
          className="text-slate-600 cursor-help"
          title={tooltip}
        />

      )}

    </div>

    <div className="relative">

      <input
        type={type}

        value={value}

        onChange={(e) =>
          onChange(e.target.value)
        }

        placeholder={placeholder}

        min={min}

        max={max}

        className="w-full px-4 outline-none transition-all"

        style={{
          height: '42px',
          borderRadius: '8px',
          background: '#0F172A',
          border: '1px solid #334155',
          color: '#F1F5F9',
          fontFamily: 'Roboto Mono',
          fontSize: '14px'
        }}

        onFocus={(e) =>
          (e.target.style.borderColor =
            '#3B82F6')
        }

        onBlur={(e) =>
          (e.target.style.borderColor =
            '#334155')
        }
      />

      {suffix && (

        <span
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 text-xs"

          style={{
            fontFamily: 'Inter'
          }}
        >
          {suffix}
        </span>

      )}

    </div>

  </div>

);

export default function Predict() {

  const [form, setForm] = useState({

    customerId: ''

  });

  const [loading, setLoading] =
    useState(false);

  const [result, setResult] =
    useState(null);

  const [shapResult, setShapResult] =
    useState([]);

  const set = (key) => (val) =>

    setForm((f) => ({

      ...f,

      [key]: val

    }));

  // ======================================================
  // REAL AI PREDICTION
  // ======================================================

  const predict = async () => {

    if (!form.customerId) {

      alert('Please enter customer ID');

      return;
    }

    setLoading(true);

    try {

      const response = await axios.post(

        'http://127.0.0.1:8000/predict',

        {

          customer_id:
            parseInt(form.customerId)

        }

      );

      const data = response.data;

      // CUSTOMER NOT FOUND

      if (!data.success) {

        alert(data.message);

        setLoading(false);

        return;
      }

      // RECOMMENDATION

      const recommendation =

        data.risk_level === 'HIGH'

          ? 'Immediate intervention required. High delinquency risk detected.'

          : data.risk_level === 'MEDIUM'

          ? 'Monitor closely and follow up with customer.'

          : 'Customer appears financially stable.';

      // SET RESULT

      setResult({

        score: data.risk_score,

        level: data.risk_level,

        confidence: 94,

        recommendation

      });

      // SHAP FACTORS

      const shapFormatted =
        data.top_risk_factors.map((f) => ({

          factor: f.Feature,

          value: f.Impact,

          positive: f.Impact > 0

        }));

      setShapResult(shapFormatted);

      setLoading(false);

    } catch (error) {

      console.error(error);

      alert('Prediction failed');

      setLoading(false);
    }
  };

  const riskColor = result

    ? result.level === 'HIGH'

      ? '#EF4444'

      : result.level === 'MEDIUM'

      ? '#F59E0B'

      : '#10B981'

    : '#3B82F6';

  return (

    <PageWrapper title="Risk Prediction">

      <div className="grid grid-cols-5 gap-5">

        {/* INPUT FORM */}

        <div
          className="col-span-2 rounded-xl p-6"

          style={{
            background: '#1E293B',
            border: '1px solid #334155'
          }}
        >

          <div className="flex items-center gap-2 mb-5">

            <Brain
              size={18}
              style={{
                color: '#3B82F6'
              }}
            />

            <h2
              style={{
                fontFamily: 'Poppins',
                fontWeight: 600,
                fontSize: '15px',
                color: '#F1F5F9'
              }}
            >
              Customer Prediction
            </h2>

          </div>

          <div className="space-y-4">

            <InputField

              label="Customer ID"

              type="number"

              value={form.customerId}

              onChange={set('customerId')}

              placeholder="100002"

            />

          </div>

          {/* BUTTON */}

          <button

            onClick={predict}

            disabled={loading}

            className="w-full mt-6 font-semibold transition-all flex items-center justify-center gap-2"

            style={{
              height: '46px',

              borderRadius: '10px',

              background: loading

                ? '#1E293B'

                : 'linear-gradient(135deg, #3B82F6, #1D4ED8)',

              color: loading
                ? '#475569'
                : 'white',

              fontFamily: 'Inter',

              fontWeight: 600,

              fontSize: '14px',

              cursor: loading
                ? 'not-allowed'
                : 'pointer',

              border: loading
                ? '1px solid #334155'
                : 'none'
            }}
          >

            {loading ? (

              <>
                Analyzing...
              </>

            ) : (

              <>
                <Brain size={16} />
                Run AI Prediction
              </>

            )}

          </button>

        </div>

        {/* OUTPUT */}

        <div
          className="col-span-3 rounded-xl p-6"

          style={{
            background: '#1E293B',
            border: '1px solid #334155'
          }}
        >

          {!result && !loading && (

            <div className="h-full flex flex-col items-center justify-center text-center">

              <Brain
                size={40}
                style={{
                  color: '#3B82F6',
                  marginBottom: '20px'
                }}
              />

              <h3
                style={{
                  fontFamily: 'Poppins',
                  color: '#F1F5F9'
                }}
              >
                Ready for Prediction
              </h3>

            </div>

          )}

          {loading && (

            <div className="h-full flex items-center justify-center">

              <p
                style={{
                  color: '#64748B',
                  fontFamily: 'Inter'
                }}
              >
                Running XGBoost Analysis...
              </p>

            </div>

          )}

          {result && !loading && (

            <div className="space-y-5">

              {/* SCORE */}

              <div className="flex items-center gap-4">

                <div>

                  <p
                    style={{
                      fontFamily: 'Inter',
                      color: '#64748B',
                      marginBottom: 10
                    }}
                  >
                    Customer:
                    {' '}
                    {form.customerId}
                  </p>

                  <RiskBadge
                    level={result.level}
                    pulse={result.level === 'HIGH'}
                  />

                </div>

              </div>

              {/* SCORE CARD */}

              <div
                className="p-5 rounded-lg"

                style={{
                  background: `${riskColor}10`,
                  border: `1px solid ${riskColor}30`
                }}
              >

                <p
                  style={{
                    fontFamily: 'Inter',
                    color: '#94A3B8',
                    marginBottom: 8
                  }}
                >
                  Risk Score
                </p>

                <h1
                  style={{
                    fontSize: '42px',
                    fontWeight: 700,
                    color: riskColor
                  }}
                >
                  {result.score}
                </h1>

              </div>

              {/* RECOMMENDATION */}

              <div
                className="p-4 rounded-lg"

                style={{
                  background: `${riskColor}10`,
                  border: `1px solid ${riskColor}30`
                }}
              >

                <div className="flex items-start gap-2">

                  <AlertTriangle
                    size={14}
                    style={{
                      color: riskColor,
                      marginTop: 1
                    }}
                  />

                  <div>

                    <p
                      style={{
                        fontFamily: 'Inter',
                        fontSize: '12px',
                        fontWeight: 600,
                        color: riskColor,
                        marginBottom: 4
                      }}
                    >
                      Recommendation
                    </p>

                    <p
                      style={{
                        fontFamily: 'Inter',
                        fontSize: '13px',
                        color: '#94A3B8',
                        lineHeight: 1.6
                      }}
                    >
                      {result.recommendation}
                    </p>

                  </div>

                </div>

              </div>

              {/* SHAP CHART */}

              <div>

                <p
                  style={{
                    fontFamily: 'Inter',
                    fontSize: '12px',
                    color: '#64748B',
                    marginBottom: 8
                  }}
                >
                  SHAP Explainability
                </p>

                <ResponsiveContainer
                  width="100%"
                  height={220}
                >

                  <BarChart
                    data={shapResult}
                    layout="vertical"
                    margin={{ left: 50 }}
                  >

                    <XAxis
                      type="number"
                    />

                    <YAxis
                      dataKey="factor"
                      type="category"
                    />

                    <Tooltip />

                    <Bar
                      dataKey="value"
                      radius={3}
                    >

                      {shapResult.map(
                        (entry, i) => (

                          <Cell

                            key={i}

                            fill={
                              entry.positive
                                ? '#EF4444'
                                : '#10B981'
                            }

                          />

                        )
                      )}

                    </Bar>

                  </BarChart>

                </ResponsiveContainer>

              </div>

              {/* SAVE BUTTON */}

              <button

                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors"

                style={{
                  background:
                    'rgba(16,185,129,0.1)',

                  color: '#10B981',

                  border:
                    '1px solid rgba(16,185,129,0.2)',

                  fontFamily: 'Inter'
                }}
              >

                <Save size={14} />

                Save Prediction

              </button>

            </div>

          )}

        </div>

      </div>

    </PageWrapper>

  );
}
import React, { useState } from 'react';

import PageWrapper from '../components/layout/PageWrapper';
import RiskBadge from '../components/risk/RiskBadge';

import { customers } from '../data/mockData';

import {
  Search,
  Eye,
  Phone,
  Flag,
  ChevronRight
} from 'lucide-react';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

const shapData = [
  { factor: 'Credit Util.', value: 0.34 },
  { factor: 'EMI Instability', value: 0.28 },
  { factor: 'Salary Delay', value: 0.21 },
  { factor: 'Savings', value: -0.15 },
  { factor: 'Employment', value: -0.11 },
];

function ExpandedRow({ customer }) {

  const [tab, setTab] = useState(0);

  return (

    <tr>

      <td
        colSpan={9}
        style={{
          background: '#0F172A',
          padding: '16px 24px'
        }}
      >

        {/* TABS */}

        <div className="flex gap-2 mb-4">

          {[
            'SHAP Factors',
            'Payment History',
            'Financial Trends'
          ].map((t, i) => (

            <button
              key={t}
              onClick={() => setTab(i)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
              style={{
                background:
                  tab === i
                    ? 'rgba(59,130,246,0.15)'
                    : 'transparent',

                color:
                  tab === i
                    ? '#60A5FA'
                    : '#64748B',

                border: `1px solid ${
                  tab === i
                    ? 'rgba(59,130,246,0.3)'
                    : 'transparent'
                }`,

                fontFamily: 'Inter'
              }}
            >
              {t}
            </button>

          ))}

        </div>

        {/* SHAP TAB */}

        {tab === 0 && (

          <div>

            <p
              style={{
                fontFamily: 'Inter',
                fontSize: '12px',
                color: '#64748B',
                marginBottom: 8
              }}
            >
              Top contributing SHAP factors for {customer.id}
            </p>

            <ResponsiveContainer width="100%" height={120}>

              <BarChart
                data={shapData}
                layout="vertical"
                margin={{ left: 60 }}
              >

                <XAxis
                  type="number"
                  domain={[-0.4, 0.4]}
                  tick={{ fill: '#475569', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  type="category"
                  dataKey="factor"
                  tick={{
                    fill: '#94A3B8',
                    fontSize: 11,
                    fontFamily: 'Inter'
                  }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  formatter={(v) => v.toFixed(2)}
                  contentStyle={{
                    background: '#1E293B',
                    border: '1px solid #334155',
                    fontFamily: 'Inter',
                    fontSize: 12
                  }}
                />

                <Bar
                  dataKey="value"
                  fill="#3B82F6"
                  radius={3}
                />

              </BarChart>

            </ResponsiveContainer>

          </div>

        )}

        {/* PAYMENT HISTORY */}

        {tab === 1 && (

          <div className="flex gap-2">

            {[
              'Dec',
              'Jan',
              'Feb',
              'Mar',
              'Apr',
              'May'
            ].map((m, i) => {

              const statuses = [
                'Paid',
                'Paid',
                'Paid',
                'Overdue',
                'Overdue',
                'Overdue'
              ];

              const s = statuses[i];

              return (

                <div
                  key={m}
                  className="flex flex-col items-center gap-1"
                >

                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-xs font-bold"
                    style={{
                      background:
                        s === 'Paid'
                          ? 'rgba(16,185,129,0.15)'
                          : 'rgba(239,68,68,0.15)',

                      color:
                        s === 'Paid'
                          ? '#10B981'
                          : '#EF4444',

                      fontFamily: 'Roboto Mono'
                    }}
                  >
                    {s === 'Paid' ? '✓' : '✗'}
                  </div>

                  <span
                    style={{
                      fontFamily: 'Inter',
                      fontSize: '11px',
                      color: '#64748B'
                    }}
                  >
                    {m}
                  </span>

                </div>

              );

            })}

          </div>

        )}

        {/* FINANCIAL TRENDS */}

        {tab === 2 && (

          <p
            style={{
              fontFamily: 'Inter',
              fontSize: '13px',
              color: '#64748B'
            }}
          >
            Financial trend chart will be connected to live backend API.
          </p>

        )}

      </td>

    </tr>

  );
}

export default function Customers() {

  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('All');
  const [expanded, setExpanded] = useState(null);

  const filtered = customers.filter((c) => {

    const matchSearch =
      c.id.toLowerCase().includes(search.toLowerCase()) ||
      c.name.toLowerCase().includes(search.toLowerCase());

    const matchRisk =
      riskFilter === 'All' ||
      c.level === riskFilter;

    return matchSearch && matchRisk;

  });

  return (

    <PageWrapper title="Customer Analytics">

      {/* FILTERS */}

      <div className="flex gap-3 mb-5 items-center">

        <div className="relative flex-1 max-w-sm">

          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ID or name..."
            className="w-full pl-9 pr-4 py-2.5 rounded-lg outline-none text-sm"
            style={{
              background: '#1E293B',
              border: '1px solid #334155',
              color: '#F1F5F9',
              fontFamily: 'Inter'
            }}
          />

        </div>

        {['All', 'HIGH', 'MEDIUM', 'LOW'].map((r) => (

          <button
            key={r}
            onClick={() => setRiskFilter(r)}
            className="px-3 py-2 rounded-lg text-xs font-medium transition-colors"
            style={{
              background:
                riskFilter === r
                  ? 'rgba(59,130,246,0.15)'
                  : '#1E293B',

              color:
                riskFilter === r
                  ? '#60A5FA'
                  : '#64748B',

              border: `1px solid ${
                riskFilter === r
                  ? 'rgba(59,130,246,0.3)'
                  : '#334155'
              }`
            }}
          >
            {r}
          </button>

        ))}

      </div>

      {/* TABLE */}

      <div
        className="rounded-xl overflow-hidden"
        style={{
          border: '1px solid #334155'
        }}
      >

        <table className="w-full">

          <thead>

            <tr
              style={{
                background: '#0F172A',
                borderBottom: '1px solid #334155'
              }}
            >

              {[
                '',
                'Customer ID',
                'Name',
                'Risk Score',
                'Risk Level',
                'EMI Status',
                'Days to Due',
                'Last Contact',
                'Actions'
              ].map((h) => (

                <th
                  key={h}
                  className="text-left px-4 py-3"
                  style={{
                    fontFamily: 'Inter',
                    fontSize: '11px',
                    color: '#64748B',
                    fontWeight: 600
                  }}
                >
                  {h}
                </th>

              ))}

            </tr>

          </thead>

          <tbody>

            {filtered.map((c, i) => (

              <React.Fragment key={c.id}>

                <tr
                  className="border-b cursor-pointer transition-colors hover:bg-slate-800/40"
                  style={{
                    borderColor: '#1E293B',
                    background:
                      expanded === c.id
                        ? '#0F172A'
                        : i % 2 === 0
                        ? '#1E293B'
                        : '#172032'
                  }}
                  onClick={() =>
                    setExpanded(
                      expanded === c.id
                        ? null
                        : c.id
                    )
                  }
                >

                  <td className="px-3 py-3.5">

                    <ChevronRight
                      size={14}
                      className="text-slate-500 transition-transform"
                      style={{
                        transform:
                          expanded === c.id
                            ? 'rotate(90deg)'
                            : 'rotate(0deg)'
                      }}
                    />

                  </td>

                  <td className="px-4 py-3.5">

                    <span
                      style={{
                        fontFamily: 'Roboto Mono',
                        fontSize: '13px',
                        color: '#60A5FA'
                      }}
                    >
                      {c.id}
                    </span>

                  </td>

                  <td className="px-4 py-3.5">

                    <span
                      style={{
                        fontFamily: 'Inter',
                        fontSize: '13px',
                        color: '#94A3B8'
                      }}
                    >
                      {c.name}
                    </span>

                  </td>

                  <td className="px-4 py-3.5">

                    <span
                      style={{
                        fontFamily: 'Roboto Mono',
                        fontSize: '14px',
                        fontWeight: 700,
                        color:
                          c.score >= 0.7
                            ? '#EF4444'
                            : c.score >= 0.5
                            ? '#F59E0B'
                            : '#10B981'
                      }}
                    >
                      {c.score.toFixed(2)}
                    </span>

                  </td>

                  <td className="px-4 py-3.5">
                    <RiskBadge level={c.level} />
                  </td>

                  <td className="px-4 py-3.5">

                    <span
                      className="px-2 py-1 rounded text-xs"
                      style={{
                        background:
                          c.emiStatus === 'Paid'
                            ? 'rgba(16,185,129,0.12)'
                            : 'rgba(239,68,68,0.12)',

                        color:
                          c.emiStatus === 'Paid'
                            ? '#10B981'
                            : '#EF4444'
                      }}
                    >
                      {c.emiStatus}
                    </span>

                  </td>

                  <td className="px-4 py-3.5">

                    <span
                      style={{
                        fontFamily: 'Roboto Mono',
                        fontSize: '13px',
                        color:
                          c.daysUntilDue <= 7
                            ? '#F59E0B'
                            : '#94A3B8'
                      }}
                    >
                      {c.daysUntilDue}d
                    </span>

                  </td>

                  <td className="px-4 py-3.5">

                    <span
                      style={{
                        fontFamily: 'Inter',
                        fontSize: '12px',
                        color: '#64748B'
                      }}
                    >
                      {c.lastContact}
                    </span>

                  </td>

                  <td
                    className="px-4 py-3.5"
                    onClick={(e) => e.stopPropagation()}
                  >

                    <div className="flex gap-1">

                      {[
                        { Icon: Eye, color: '#60A5FA' },
                        { Icon: Phone, color: '#10B981' },
                        { Icon: Flag, color: '#EF4444' }
                      ].map(({ Icon, color }, idx) => (

                        <button
                          key={idx}
                          className="p-1.5 rounded-md transition-colors hover:bg-slate-700"
                        >

                          <Icon
                            size={13}
                            style={{ color }}
                          />

                        </button>

                      ))}

                    </div>

                  </td>

                </tr>

                {expanded === c.id && (
                  <ExpandedRow customer={c} />
                )}

              </React.Fragment>

            ))}

          </tbody>

        </table>

      </div>

    </PageWrapper>

  );
}
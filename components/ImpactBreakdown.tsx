'use client'

import { useState } from 'react'

interface ImpactCategory {
  name: string
  score: number
  details: {
    label: string
    value: string | number
    status?: 'good' | 'warning' | 'poor'
  }[]
  additionalInfo?: {
    title: string
    content: string
  }[]
}

const impactData: ImpactCategory[] = [
  {
    name: 'Governance',
    score: 82,
    details: [
      { label: 'Ethical Standards', value: 'High', status: 'good' },
      { label: 'Transparency', value: '85%', status: 'good' },
      { label: 'Compliance', value: 'Verified', status: 'good' },
      { label: 'Reporting', value: 'Annual', status: 'good' },
    ],
    additionalInfo: [
      {
        title: 'Ethical Framework',
        content: 'Our governance structure is built on a comprehensive ethical framework that ensures all business practices align with international standards. We maintain regular audits and transparent reporting mechanisms to uphold the highest levels of corporate responsibility.',
      },
      {
        title: 'Compliance Standards',
        content: 'All operations are verified against international compliance standards including ISO 26000 and UN Global Compact principles. Our compliance team conducts quarterly reviews to ensure continuous adherence to evolving regulations.',
      },
      {
        title: 'Stakeholder Engagement',
        content: 'We maintain active engagement with stakeholders through regular consultations, public reporting, and transparent communication channels. This ensures accountability and builds trust with our community partners.',
      },
    ],
  },
  {
    name: 'Workers',
    score: 75,
    details: [
      { label: 'Fair Wages', value: 'Living Wage', status: 'good' },
      { label: 'Working Conditions', value: 'Safe', status: 'good' },
      { label: 'Work Hours', value: '48 hrs/week', status: 'warning' },
      { label: 'Benefits', value: 'Health Insurance', status: 'good' },
    ],
    additionalInfo: [
      {
        title: 'Worker Rights',
        content: 'We are committed to ensuring all workers receive fair compensation that meets or exceeds living wage standards. Our facilities provide safe working environments with proper ventilation, lighting, and safety equipment.',
      },
      {
        title: 'Benefits & Support',
        content: 'All employees receive comprehensive health insurance coverage, paid time off, and access to professional development programs. We also provide childcare support and flexible working arrangements where possible.',
      },
    ],
  },
  {
    name: 'Environment',
    score: 77,
    details: [
      { label: 'Carbon Footprint', value: 'Low', status: 'good' },
      { label: 'Water Usage', value: 'Optimized', status: 'good' },
      { label: 'Waste Management', value: 'Recycled', status: 'good' },
      { label: 'Certifications', value: 'GOTS, OEKO-TEX', status: 'good' },
    ],
    additionalInfo: [
      {
        title: 'Environmental Impact',
        content: 'Our production processes are designed to minimize environmental impact through energy-efficient operations, water recycling systems, and waste reduction initiatives. We have achieved significant reductions in carbon emissions over the past three years.',
      },
      {
        title: 'Sustainable Materials',
        content: 'We prioritize the use of certified organic and sustainable materials. All products meet GOTS and OEKO-TEX standards, ensuring they are free from harmful chemicals and produced using environmentally responsible methods.',
      },
    ],
  },
]

export default function ImpactBreakdown() {
  const [selectedCategory, setSelectedCategory] = useState<string>('Governance')
  const [selectedInfo, setSelectedInfo] = useState<number | null>(null)

  const currentCategory = impactData.find((cat) => cat.name === selectedCategory) || impactData[0]

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'good':
        return 'text-green-600 bg-green-50'
      case 'warning':
        return 'text-yellow-600 bg-yellow-50'
      case 'poor':
        return 'text-red-600 bg-red-50'
      default:
        return 'text-gray-600 bg-gray-50'
    }
  }

  // Reset selected info when category changes
  const handleCategoryChange = (categoryName: string) => {
    setSelectedCategory(categoryName)
    setSelectedInfo(null)
  }

  return (
    <div>
      <h2 className="text-base font-semibold text-gray-900 mb-4">Impact Breakdown</h2>
      
      {/* Category Selector */}
      <div className="flex gap-2 mb-5">
        {impactData.map((category) => (
          <button
            key={category.name}
            onClick={() => handleCategoryChange(category.name)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
              selectedCategory === category.name
                ? 'bg-gray-900 text-white shadow-lg'
                : 'neumorphic-button text-gray-700'
            }`}
          >
            {category.name}
          </button>
        ))}
      </div>

      {/* Selected Category Score */}
      <div className="mb-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-gray-600">{currentCategory.name} Score</span>
          <span className="text-xl font-bold text-gray-900">{currentCategory.score}</span>
        </div>
        <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden neumorphic-input">
          <div
            className="h-full bg-gray-900 transition-all duration-300 rounded-full"
            style={{ width: `${currentCategory.score}%` }}
          />
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-2 gap-2 mb-5">
        {currentCategory.details.map((detail, index) => (
          <div
            key={index}
            className="p-2 rounded-xl neumorphic-card"
          >
            <div className="text-xs text-gray-500 mb-0.5">{detail.label}</div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-gray-900">{detail.value}</span>
              {detail.status && (
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                    detail.status
                  )}`}
                >
                  {detail.status === 'good' ? '✓' : detail.status === 'warning' ? '⚠' : '✗'}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Additional Information Buttons */}
      {currentCategory.additionalInfo && currentCategory.additionalInfo.length > 0 && (
        <div className="border-t border-gray-200/50 pt-5">
          <h3 className="text-xs font-semibold text-gray-700 mb-3">Learn More</h3>
          <div className="space-y-2">
            {currentCategory.additionalInfo.map((info, index) => (
              <button
                key={index}
                onClick={() => setSelectedInfo(selectedInfo === index ? null : index)}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  selectedInfo === index
                    ? 'bg-gray-900 text-white shadow-lg'
                    : 'neumorphic-button text-gray-700'
                }`}
              >
                {info.title}
              </button>
            ))}
          </div>

          {/* Expanded Content */}
          {selectedInfo !== null && currentCategory.additionalInfo && (
            <div className="mt-3 p-3 rounded-xl neumorphic-card">
              <p className="text-xs text-gray-700 leading-relaxed">
                {currentCategory.additionalInfo[selectedInfo].content}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}


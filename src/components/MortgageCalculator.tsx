import { useState, useEffect } from 'react';
import { Landmark, DollarSign, Percent, Calendar, Sparkles } from 'lucide-react';

interface MortgageCalculatorProps {
  initialPrice?: number;
}

export default function MortgageCalculator({ initialPrice = 1200000 }: MortgageCalculatorProps) {
  const [price, setPrice] = useState(initialPrice);
  const [downPercent, setDownPercent] = useState(20);
  const [interestRate, setInterestRate] = useState(6.2);
  const [loanTerm, setLoanTerm] = useState(30);
  const [hoa, setHoa] = useState(450);
  
  // Local computed states
  const [monthlyPAndI, setMonthlyPAndI] = useState(0);
  const [propertyTax, setPropertyTax] = useState(0);
  const [insurance, setInsurance] = useState(0);
  const [totalMonthly, setTotalMonthly] = useState(0);

  // Sync initialPrice if it changes
  useEffect(() => {
    if (initialPrice) {
      setPrice(initialPrice);
    }
  }, [initialPrice]);

  const downPaymentAmount = (price * downPercent) / 100;
  const loanAmount = price - downPaymentAmount;

  useEffect(() => {
    // 1. Calculate Principal & Interest Payment
    // Formula: M = P * (r(1+r)^n) / ((1+r)^n - 1)
    const monthlyRate = interestRate / 100 / 12;
    const totalPayments = loanTerm * 12;

    let pAndI = 0;
    if (monthlyRate === 0) {
      pAndI = loanAmount / totalPayments;
    } else {
      pAndI = 
        (loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, totalPayments))) / 
        (Math.pow(1 + monthlyRate, totalPayments) - 1);
    }

    // 2. Property Taxes (Approx 1.15% annual average / 12)
    const annualTax = price * 0.0115;
    const monthlyTax = annualTax / 12;

    // 3. Property Insurance (Approx 0.15% annual average / 12)
    const annualIns = price * 0.0015;
    const monthlyIns = annualIns / 12;

    setMonthlyPAndI(pAndI);
    setPropertyTax(monthlyTax);
    setInsurance(monthlyIns);
    setTotalMonthly(pAndI + monthlyTax + monthlyIns + hoa);
  }, [price, downPercent, interestRate, loanTerm, hoa, loanAmount]);

  // SVG Donut calculation helper (strokeDasharray & strokeDashoffset)
  const totalExpenses = monthlyPAndI + propertyTax + insurance + hoa;
  const pniPercentage = (monthlyPAndI / totalExpenses) * 100 || 0;
  const taxPercentage = (propertyTax / totalExpenses) * 100 || 0;
  const insPercentage = (insurance / totalExpenses) * 100 || 0;
  const hoaPercentage = (hoa / totalExpenses) * 100 || 0;

  // Formatting utility
  const formatUSD = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val);
  };

  return (
    <div className="space-y-8 animate-slide-up">
      {/* Page Title */}
      <div>
        <span className="font-mono text-[10px] text-stone-400 font-bold uppercase tracking-widest block">
          FINANCING LABORATORY
        </span>
        <h3 className="text-2xl font-display font-extrabold text-stone-900 mt-1">
          Interactive Finacial Appraisal
        </h3>
        <p className="text-stone-500 text-xs max-w-lg">
          Simulate customized monthly financial obligations, down payment structures, and local homeowner dues.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sliders and Controls - Left */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 md:p-8 border border-stone-200/60 shadow-xs space-y-6">
          
          {/* Slider: Purchase Price */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-stone-700 uppercase tracking-wider flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-stone-400" />
                <span>Purchase Price</span>
              </label>
              <span className="font-display font-bold text-stone-900 text-lg">
                {formatUSD(price)}
              </span>
            </div>
            <input
              type="range"
              min={200000}
              max={15000000}
              step={100000}
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
              className="w-full h-1.5 bg-stone-100 rounded-lg appearance-none cursor-pointer accent-stone-900 focus:outline-none"
            />
            <div className="flex justify-between text-[10px] text-stone-400 font-medium">
              <span>$200K</span>
              <span>$5M</span>
              <span>$10M</span>
              <span>$15M</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Slider: Down Payment Percentage */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-stone-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Percent className="w-3.5 h-3.5 text-stone-400" />
                  <span>Down Payment ({downPercent}%)</span>
                </label>
                <span className="text-xs font-semibold text-stone-550">
                  {formatUSD(downPaymentAmount)}
                </span>
              </div>
              <input
                type="range"
                min={5}
                max={50}
                step={1}
                value={downPercent}
                onChange={(e) => setDownPercent(Number(e.target.value))}
                className="w-full h-1.5 bg-stone-100 rounded-lg appearance-none cursor-pointer accent-stone-900 focus:outline-none"
              />
              <div className="flex justify-between text-[10px] text-stone-400 font-medium">
                <span>5% (Minimum)</span>
                <span>50%</span>
              </div>
            </div>

            {/* Slider: Interest Rate */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-stone-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Percent className="w-3.5 h-3.5 text-stone-400" />
                  <span>Interest Rate</span>
                </label>
                <span className="font-display font-bold text-stone-900 text-sm">
                  {interestRate.toFixed(2)}%
                </span>
              </div>
              <input
                type="range"
                min={2.0}
                max={9.0}
                step={0.1}
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value))}
                className="w-full h-1.5 bg-stone-100 rounded-lg appearance-none cursor-pointer accent-stone-900 focus:outline-none"
              />
              <div className="flex justify-between text-[10px] text-stone-400 font-medium">
                <span>2% Rate</span>
                <span>9% Rate</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            {/* Loan Term Selection Toggle */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-stone-700 uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-stone-400" />
                <span>Amortization Term</span>
              </label>
              <div className="grid grid-cols-2 gap-2 bg-stone-100 p-1 rounded-xl">
                <button
                  id="term-15-btn"
                  onClick={() => setLoanTerm(15)}
                  className={`py-2 text-xs font-bold rounded-lg transition-all ${
                    loanTerm === 15 
                      ? 'bg-stone-900 text-white shadow-xs' 
                      : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  15 Years
                </button>
                <button
                  id="term-30-btn"
                  onClick={() => setLoanTerm(30)}
                  className={`py-2 text-xs font-bold rounded-lg transition-all ${
                    loanTerm === 30 
                      ? 'bg-stone-900 text-white shadow-xs' 
                      : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  30 Years
                </button>
              </div>
            </div>

            {/* HOA Input */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-stone-700 uppercase tracking-wider flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-stone-400" />
                <span>Monthly HOA / Dues</span>
              </label>
              <input
                type="number"
                value={hoa}
                onChange={(e) => setHoa(Math.max(0, Number(e.target.value)))}
                className="w-full bg-stone-100 text-stone-800 font-semibold text-xs py-2.5 px-3 rounded-xl border border-stone-200 focus:outline-none focus:border-stone-400 focus:bg-white transition-all"
              />
            </div>
          </div>

          {/* Quick Metrics Outlines */}
          <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200/60 text-xs text-stone-500 space-y-2.5">
            <div className="flex justify-between">
              <span>Principal Financing Required:</span>
              <span className="font-bold text-stone-800">{formatUSD(loanAmount)}</span>
            </div>
            <div className="flex justify-between">
              <span>Monthly Base (P&I Only):</span>
              <span className="font-bold text-stone-800">{formatUSD(monthlyPAndI)}</span>
            </div>
          </div>
        </div>

        {/* Live Chart Breakout Display - Right */}
        <div className="lg:col-span-5 bg-stone-900 text-white rounded-3xl p-6 md:p-8 border border-stone-800 shadow-xl flex flex-col justify-between h-full min-h-[440px]">
          <div>
            <span className="font-mono text-[9px] text-amber-500 uppercase tracking-[0.25em] block mb-1">
              FINANCIAL OUTLOOK
            </span>
            <p className="text-stone-400 text-xs mb-6">
              Full monthly obligation estimate
            </p>

            {/* Massive Monthly Total Payment */}
            <div className="mb-8">
              <span className="text-[10px] text-stone-400 font-semibold uppercase tracking-wider block">
                Total Estimated Cash Outflow
              </span>
              <h4 className="text-4xl md:text-5xl font-display font-black text-amber-500 mt-1 tracking-tight">
                {formatUSD(totalMonthly)}
                <span className="text-xs text-stone-400 font-light tracking-normal ml-1">/ mo</span>
              </h4>
            </div>

            {/* Horizontal Stack Bar Chart representing the splits */}
            <div className="space-y-5">
              <h5 className="text-[10px] text-stone-400 font-bold uppercase tracking-wider block">
                Component Breakdown
              </h5>

              {/* Stacked Percentage bar */}
              <div className="w-full h-3 rounded-full overflow-hidden flex bg-stone-800">
                <div style={{ width: `${pniPercentage}%` }} className="bg-amber-600 h-full transition-all duration-300" title="Principal & Interest" />
                <div style={{ width: `${taxPercentage}%` }} className="bg-stone-100 h-full transition-all duration-300" title="Property Tax" />
                <div style={{ width: `${insPercentage}%` }} className="bg-amber-200 h-full transition-all duration-300" title="Insurance" />
                <div style={{ width: `${hoaPercentage}%` }} className="bg-stone-500 h-full transition-all duration-300" title="HOA Fees" />
              </div>

              {/* Legend with values */}
              <div className="space-y-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-600" />
                    <span className="text-stone-300">Principal & Interest</span>
                  </div>
                  <span className="font-semibold text-white">{formatUSD(monthlyPAndI)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-white" />
                    <span className="text-stone-300">Property Tax (1.15%)</span>
                  </div>
                  <span className="font-semibold text-white">{formatUSD(propertyTax)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-200" />
                    <span className="text-stone-300">Property Insurance</span>
                  </div>
                  <span className="font-semibold text-white">{formatUSD(insurance)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-stone-500" />
                    <span className="text-stone-300">HOA Dues & Association</span>
                  </div>
                  <span className="font-semibold text-white">{formatUSD(hoa)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-[10px] text-stone-500 uppercase tracking-widest text-center sm:text-left">
              *Appraisals are subject to state escrow regulations.
            </span>
            <button
              id="req-approval-btn"
              onClick={() => alert("Our financial advisors have been notified. An email detailing complete pre-qualification applications has been dispatched to your files.")}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-transform duration-300 hover:scale-102 shadow-md w-full sm:w-auto justify-center"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Apply Pre-Approval</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

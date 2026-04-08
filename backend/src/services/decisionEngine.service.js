const dayjs = require("dayjs");
const Transaction = require("../models/Transaction");
const Emi = require("../models/Emi");

const BUDGET = 1200; // Static config limit
const DISCRETIONARY_CATEGORIES = ["Food", "Shopping", "Entertainment", "Travel", "Other"];

const computeDecisionMetrics = async (userId) => {
  const now = dayjs();
  const startOfMonth = now.startOf("month");
  const endOfMonth = now.endOf("month");
  const daysInMonth = endOfMonth.date();
  const daysElapsed = now.date() || 1; // Prevent div by 0

  const startOfLastMonth = now.subtract(1, "month").startOf("month");
  const endOfLastMonth = now.subtract(1, "month").endOf("month");

  const startOfThisWeek = now.startOf("week");
  const startOfLastWeek = now.subtract(1, "week").startOf("week");
  const endOfLastWeek = now.subtract(1, "week").endOf("week");

  // Fetch Core Base
  const currentMonthTx = await Transaction.find({
    user: userId,
    date: { $gte: startOfMonth.toDate(), $lte: endOfMonth.toDate() }
  });

  const lastMonthTx = await Transaction.find({
    user: userId,
    date: { $gte: startOfLastMonth.toDate(), $lte: endOfLastMonth.toDate() }
  });

  const lastWeekTx = await Transaction.find({
    user: userId,
    date: { $gte: startOfLastWeek.toDate(), $lte: endOfLastWeek.toDate() }
  });

  const activeEmis = await Emi.find({
    user: userId,
    status: "active"
  });

  const FutureExpense = require("../models/FutureExpense");
  const plannedExpenses = await FutureExpense.find({
    user: userId,
    status: "planned"
  });

  // Calculate Subsets
  const incomeThisMonth = currentMonthTx.filter(t => t.kind === "income").reduce((acc, t) => acc + t.amount, 0) || 3000; // default 3000 mapping
  const expenseThisMonth = currentMonthTx.filter(t => t.kind === "expense").reduce((acc, t) => acc + t.amount, 0);

  const expenseLastMonth = lastMonthTx.filter(t => t.kind === "expense").reduce((acc, t) => acc + t.amount, 0);
  const expenseThisWeek = currentMonthTx.filter(t => t.kind === "expense" && dayjs(t.date).isAfter(startOfThisWeek)).reduce((acc, t) => acc + t.amount, 0);
  const expenseLastWeek = lastWeekTx.filter(t => t.kind === "expense").reduce((acc, t) => acc + t.amount, 0);

  // Category Processing
  const catMap = {};
  currentMonthTx.filter(t => t.kind === "expense").forEach(t => {
    catMap[t.category] = (catMap[t.category] || 0) + t.amount;
  });

  const categoryBreakdown = Object.entries(catMap).map(([cat, amt]) => ({
    category: cat,
    amount: amt,
    percentage: expenseThisMonth > 0 ? ((amt / expenseThisMonth) * 100).toFixed(1) : 0
  })).sort((a, b) => b.amount - a.amount);

  const topCategory = categoryBreakdown[0];

  // Logic 1: Spending Analysis
  const wowChange = expenseLastWeek > 0 ? (((expenseThisWeek - expenseLastWeek) / expenseLastWeek) * 100).toFixed(1) : 0;
  
  // Logic 4: Predictions
  const dailyAverageSoFar = expenseThisMonth / daysElapsed;
  const projectedEOMSpending = dailyAverageSoFar * daysInMonth;
  const projectedRemainingBalance = (incomeThisMonth + BUDGET) - projectedEOMSpending; // pseudo opening balance logic assumption
  
  // Assemble Response Structure
  const insights = [];
  const alerts = [];
  const recommendations = [];

  // Insight Rules
  if (topCategory) {
    insights.push({ type: "top_category", message: `You spent the most on ${topCategory.category} (${topCategory.percentage}% of expenses).`, data: topCategory });
  }

  if (expenseThisMonth > expenseLastMonth && expenseLastMonth > 0) {
    insights.push({ type: "spending_spike", message: `Spending is running ${(((expenseThisMonth - expenseLastMonth) / expenseLastMonth) * 100).toFixed(0)}% higher than last month.` });
  }

  if (Number(wowChange) > 20) {
     insights.push({ type: "weekly_spike", message: `Week-over-week spending increased by ${wowChange}%!` });
  }

  // Alert Rules
  if (expenseThisMonth > BUDGET) {
    alerts.push({ type: "budget_breach", severity: "high", message: "You have exceeded your monthly budget." });
  } else if (projectedEOMSpending > BUDGET) {
    alerts.push({ type: "projected_overshoot", severity: "medium", message: `Your daily average of $${dailyAverageSoFar.toFixed(2)} indicates you will overshoot your budget by $${(projectedEOMSpending - BUDGET).toFixed(2)}.` });
  }

  const emiBurden = activeEmis.reduce((acc, t) => acc + t.monthlyAmount, 0);
  if (emiBurden > 0 && incomeThisMonth > 0) {
    const emiRatio = emiBurden / incomeThisMonth;
    if (emiRatio >= 0.4) {
      alerts.push({ type: "debt_risk", severity: "high", message: `Your EMI obligations take up ${(emiRatio * 100).toFixed(0)}% of your estimated monthly income.` });
    }
  }

  // Recommendation Rules
  const remainingDays = daysInMonth - daysElapsed + 1;
  const safePacing = remainingDays > 0 && (BUDGET - expenseThisMonth) > 0 ? (BUDGET - expenseThisMonth) / remainingDays : 0;

  if (safePacing > 0) {
    recommendations.push({ type: "budget_pacing", message: `To avoid budget deficits, try limiting spending to $${safePacing.toFixed(2)} a day.` });
  } else {
    recommendations.push({ type: "budget_pacing", message: `Target essentially zero discretionary spending to minimize deficit.` });
  }

  const topDiscretionary = categoryBreakdown.find(c => DISCRETIONARY_CATEGORIES.includes(c.category));
  if (topDiscretionary) {
      recommendations.push({ type: "cutting_target", message: `Cutting back on ${topDiscretionary.category} saves margin fast. You've spent $${topDiscretionary.amount.toFixed(2)} there already.`});
  }

  if (activeEmis.length > 1) {
    // Basic snowball evaluation logic
    const sortedEmis = activeEmis.sort((a,b) => a.totalAmount - b.totalAmount);
    recommendations.push({ type: "emi_strategy", message: `Consider paying off your ${sortedEmis[0].lender} loan entirely next to free up cash flow quickly via the snowball method.`});
  }

  plannedExpenses.forEach(planned => {
     if (planned.targetDate && dayjs(planned.targetDate).diff(dayjs(), 'month') <= 1) {
        alerts.push({ type: "imminent_purchase", severity: "medium", message: `Your planned expense '${planned.title}' ($${planned.amount}) is approaching soon. Limit discretional spending.` });
     }
  });

  // Phase 9: Daily Status Calculation
  const startOfToday = now.startOf("day");
  const expenseToday = currentMonthTx.filter(t => t.kind === "expense" && (dayjs(t.date).isAfter(startOfToday) || dayjs(t.date).isSame(startOfToday))).reduce((acc, t) => acc + t.amount, 0);
  const monthExpenseExcludingToday = expenseThisMonth - expenseToday;
  const remainingBudgetForTodayAndFuture = BUDGET - monthExpenseExcludingToday;
  
  let safeDailyLimitObj = 0;
  if (remainingDays > 0 && remainingBudgetForTodayAndFuture > 0) {
    safeDailyLimitObj = remainingBudgetForTodayAndFuture / remainingDays;
  }

  let dailyMessage = "";
  let dailyStatusCat = "under_limit";
  if (expenseToday <= safeDailyLimitObj) {
      dailyMessage = `You can spend ₹${(safeDailyLimitObj - expenseToday).toFixed(2)} more today`;
  } else {
      dailyMessage = `You exceeded today's limit by ₹${(expenseToday - safeDailyLimitObj).toFixed(2)}`;
      dailyStatusCat = "exceeded";
  }

  const dailyStatus = {
     safeDailyLimit: safeDailyLimitObj,
     spentToday: expenseToday,
     status: dailyStatusCat,
     message: dailyMessage
  };

  return {
    analysis: {
      totalMonthlySpent: expenseThisMonth,
      categoryBreakdown,
      wowChangePercentage: Number(wowChange)
    },
    predictions: {
      projectedEOMSpending,
      projectedRemainingBalance
    },
    insights,
    alerts,
    recommendations,
    dailyStatus
  };
};

module.exports = { computeDecisionMetrics };

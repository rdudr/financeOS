const FutureExpense = require("../models/FutureExpense");
const Transaction = require("../models/Transaction");
const dayjs = require("dayjs");
const { sendPush } = require("../services/notification.service");

const calculateAffordability = async (userId, targetAmount, targetDate) => {
  const currentMonthStart = dayjs().startOf("month");
  
  const transactions = await Transaction.find({
    user: userId,
    date: { $gte: currentMonthStart.toDate() }
  });

  const income = transactions.filter(t => t.kind === "income").reduce((acc, t) => acc + t.amount, 0) || 3000;
  const expenses = transactions.filter(t => t.kind === "expense").reduce((acc, t) => acc + t.amount, 0);

  const monthlySavings = income - expenses; // Basic assumption of remaining monthly runway

  if (monthlySavings <= 0) {
    return { monthsToAfford: -1, affordability: "not possible" };
  }

  const monthsRequired = targetAmount / monthlySavings;
  
  let status = "safe";
  if (monthsRequired > 12) {
    status = "risky";
  } else if (targetDate) {
    const diffMonths = dayjs(targetDate).diff(dayjs(), 'month');
    if (diffMonths < monthsRequired) {
      status = "risky";
    }
  }

  return { monthsToAfford: Number(monthsRequired.toFixed(1)), affordability: status };
};

const addFutureExpense = async (req, res) => {
  try {
    const payload = { ...req.body, user: req.user._id };
    
    // Evaluate constraints natively
    const evaluation = await calculateAffordability(req.user._id, payload.amount, payload.targetDate);
    
    if (evaluation.affordability === "risky" || evaluation.affordability === "not possible") {
      sendPush(req.user._id, "Risky Future Expense", `Your planned expense of ₹${payload.amount} for '${payload.title}' is evaluating as ${evaluation.affordability}!`).catch(e => console.error(e));
    }

    const futureAction = await FutureExpense.create(payload);
    
    res.status(201).json({ futureExpense: futureAction, evaluation });
  } catch (error) {
    res.status(500).json({ message: "Failed to create planned expense" });
  }
};

const getFutureExpenses = async (req, res) => {
  try {
    const planned = await FutureExpense.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json(planned);
  } catch (error) {
    res.status(500).json({ message: "Failed to retrieve planned expenses" });
  }
};

const updateFutureExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const futureAction = await FutureExpense.findOneAndUpdate(
      { _id: id, user: req.user._id },
      { $set: req.body },
      { new: true }
    );
    res.status(200).json(futureAction);
  } catch (error) {
    res.status(500).json({ message: "Failed to update planned expense" });
  }
};

const deleteFutureExpense = async (req, res) => {
  try {
    const { id } = req.params;
    await FutureExpense.findOneAndDelete({ _id: id, user: req.user._id });
    res.status(200).json({ message: "Planned expense deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete planned expense" });
  }
};

module.exports = {
  addFutureExpense,
  getFutureExpenses,
  updateFutureExpense,
  deleteFutureExpense
};

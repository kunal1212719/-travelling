import { Activity, ACTIVITY_CATEGORIES } from '../models/Activity.js';

// @desc    Get trip budget statistics & breakdown
// @route   GET /api/trips/:id/budget
export const getTripBudget = async (req, res, next) => {
  try {
    const trip = req.trip;
    const activities = await Activity.find({ tripId: trip._id });

    const totalBudget = trip.budget || 0;
    const totalSpent = activities.reduce((sum, a) => sum + (Number(a.cost) || 0), 0);
    const remainingBudget = totalBudget > 0 ? totalBudget - totalSpent : 0;
    const percentageUsed = totalBudget > 0 ? Math.min(100, Math.round((totalSpent / totalBudget) * 100)) : 0;

    // Group expenses by category
    const categoryTotals = {};
    ACTIVITY_CATEGORIES.forEach((cat) => {
      categoryTotals[cat] = 0;
    });

    activities.forEach((act) => {
      const cat = act.category || 'Other';
      categoryTotals[cat] = (categoryTotals[cat] || 0) + (Number(act.cost) || 0);
    });

    // Format breakdown for charts
    const breakdown = Object.entries(categoryTotals)
      .filter(([_, amount]) => amount > 0)
      .map(([category, amount]) => ({
        category,
        amount,
        percentage: totalSpent > 0 ? Math.round((amount / totalSpent) * 100) : 0,
      }));

    // Daily expense breakdown
    const dailyExpenses = {};
    for (let day = 1; day <= (trip.durationDays || 1); day++) {
      dailyExpenses[day] = 0;
    }
    activities.forEach((act) => {
      dailyExpenses[act.dayNumber] = (dailyExpenses[act.dayNumber] || 0) + (Number(act.cost) || 0);
    });

    const dailyBreakdown = Object.entries(dailyExpenses).map(([day, amount]) => ({
      day: `Day ${day}`,
      dayNumber: Number(day),
      amount,
    }));

    res.json({
      success: true,
      data: {
        currency: trip.currency,
        totalBudget,
        totalSpent,
        remainingBudget,
        percentageUsed,
        isOverBudget: totalBudget > 0 && totalSpent > totalBudget,
        overBudgetAmount: totalBudget > 0 && totalSpent > totalBudget ? totalSpent - totalBudget : 0,
        categoryBreakdown: breakdown,
        dailyBreakdown,
      },
    });
  } catch (error) {
    next(error);
  }
};

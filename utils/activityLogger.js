const ActivityLog = require('../models/ActivityLog');

const logActivity = async (userId, action, description, referenceId = null, referenceType = null) => {
  try {
    await ActivityLog.create({
      user: userId,
      action,
      description,
      referenceId,
      referenceType
    });
  } catch (error) {
    console.error(`FAILED TO LOG ACTIVITY: ${error.message}`);
  }
};

module.exports = { logActivity };

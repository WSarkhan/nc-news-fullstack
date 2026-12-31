const seed = require("../db/seeds/seed");
const sampleData = require("../db/data/development-data/index");

// Vercel calls this every night (see vercel.json) and sends CRON_SECRET with the request.
exports.resetData = async (req, res, next) => {
  try {
    const secret = process.env.CRON_SECRET;
    if (!secret || req.get("Authorization") !== `Bearer ${secret}`) {
      throw { status: 401, msg: "Unauthorized" };
    }
    await seed(sampleData);
    res.status(200).send({ msg: "Sample data restored" });
  } catch (err) {
    next(err);
  }
};

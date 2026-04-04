const User = require("../models/User");
const ProviderProfile = require("../models/ProviderProfile");

exports.upsertProviderProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { fullName, address, age, personalEmail, nic, location, phoneNumbers, providerType } = req.body;

    const profile = await ProviderProfile.findOneAndUpdate(
      { userId },
      {
        userId,
        fullName,
        address,
        age,
        personalEmail,
        nic,
        location,
        phoneNumbers,
        providerType,
        profileCompleted: true
      },
      { new: true, upsert: true }
    );

    await User.findByIdAndUpdate(userId, {
  profileCompleted: true
});

    res.json(profile);
  } catch (e) {
    next(e);
  }
};

exports.getMyProfile = async (req, res, next) => {
  try {
    const profile = await ProviderProfile.findOne({ userId: req.user.id });
    res.json(profile);
  } catch (e) {
    next(e);
  }
};
const User = require('../models/User');

async function updateDeliveryLocation(req, res) {
  try {
    const { pincode, city, coordinates, formattedAddress } = req.body || {};

    const userId = req.user?.userId || req.user?.id || req.user?._id;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    if (typeof pincode !== 'string' || pincode.trim().length < 3) {
      return res.status(400).json({ success: false, message: 'pincode is required' });
    }
    if (typeof city !== 'string' || city.trim().length < 2) {
      return res.status(400).json({ success: false, message: 'city is required' });
    }

    let nextCoordinates = null;
    if (Array.isArray(coordinates) && coordinates.length === 2) {
      const lng = Number(coordinates[0]);
      const lat = Number(coordinates[1]);
      if (!Number.isNaN(lng) && !Number.isNaN(lat)) {
        nextCoordinates = [lng, lat];
      }
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        $set: {
          'deliveryLocation.pincode': pincode.trim(),
          'deliveryLocation.city': city.trim(),
          'deliveryLocation.formattedAddress': typeof formattedAddress === 'string' ? formattedAddress.trim() : '',
          ...(nextCoordinates ? { 'deliveryLocation.coordinates': nextCoordinates } : {}),
        },
      },
      { new: true }
    ).select('-passwordHash');

    if (!updatedUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Delivery location updated successfully!',
      user: updatedUser,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

module.exports = {
  updateDeliveryLocation,
};


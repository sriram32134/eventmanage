const bcrypt = require('bcryptjs');
const User = require('../models/User');

const seedInitialData = async () => {
  try {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);

    let adminUser = await User.findOne({ email: 'admin@gmail.com' });
    if (!adminUser) {
      adminUser = await User.create({
        name: 'College Admin',
        email: 'admin@gmail.com',
        password_hash: hashedPassword,
        role: 'ADMIN',
        is_temporary_password: false
      });
      console.log('Default Admin Account Created: admin@gmail.com / admin123');
    } else {
      // Ensure admin role and password match admin123
      const isMatch = await bcrypt.compare('admin123', adminUser.password_hash);
      if (!isMatch || adminUser.role !== 'ADMIN') {
        adminUser.password_hash = hashedPassword;
        adminUser.role = 'ADMIN';
        await adminUser.save();
        console.log('Default Admin Account Credentials Ensured: admin@gmail.com / admin123');
      }
    }
  } catch (error) {
    console.error('Error seeding initial data:', error);
  }
};

module.exports = seedInitialData;

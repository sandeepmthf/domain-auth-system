
export const getDashboard = async (req, res) => {
  try {
    const user = req.dbUser;

    return res.status(200).json({
      success: true,
      message: "Welcome to your dashboard!",

      user: {
        uid: user.firebaseUid,
        name: user.name,
        email: user.email,
        picture: user.picture,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Dashboard error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to load dashboard.",
    });
  }
};

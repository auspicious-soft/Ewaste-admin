const STORAGE_KEYS = {
  token: "token",
  // Why: Added `user` and `role` keys so Redux user profile and role persist across app restarts
  user: "user",
  role: "role",
  courseId: "courseId",
  courseStatus: "courseStatus",
  isSocialLogin: "isSocialLogin",
  authType: "authType",
  appleNameUpdated: "appleNameUpdated",
  appleNameCompleted: "appleNameCompleted",
};

export default STORAGE_KEYS;

type RolePrefix = 'user' | 'collector';

const ENDPOINTS = {
  // ---- Auth (auth/) ----
  login: 'user-auth', //                                        POST -> auth/loginApi.ts
  verifyOtp: 'verify-otp', //                                   POST -> auth/verifyOtpApi.ts

  // ---- Profile, USER + COLLECTOR (profile/) ----
  profile: (role: RolePrefix) => `${role}/profile`, //          GET / PUT / DELETE
  logout: (role: RolePrefix) => `${role}/logout`, //            POST -> profile/logoutApi.ts
  fcmToken: (role: RolePrefix) => `${role}/fcm-token`, //       PUT -> profile/updateFcmTokenApi.ts

  // ---- Image upload (uploadApi.ts) ----
  upload: 'upload', //                                          POST (multipart)

  // ---- USER addresses (address/) ----
  addresses: 'user/address', //                                 GET / POST
  addressById: (id: string) => `user/address/${id}`, //         DELETE -> address/deleteAddressApi.ts

  // ---- USER orders (orders/) ----
  metaData: 'user/meta-data', //                                GET -> orders/getMetaDataApi.ts
  placeOrder: 'user/place-order', //                            POST -> orders/placeOrderApi.ts
  orders: 'user/orders', //                                     GET ?status= -> orders/getUserOrdersApi.ts
  orderById: (id: string) => `user/orders/${id}`, //            GET -> orders/getUserOrderApi.ts
  cancelOrder: (id: string) => `user/orders/${id}/cancel`, //   PUT -> orders/cancelOrderApi.ts
  reportProblem: (id: string) => `user/orders/${id}/report`, // POST -> orders/reportProblemApi.ts
  userReports: 'user/reports', //                               GET -> orders/getUserReportsApi.ts

  // ---- COLLECTOR (collector/) ----
  collectorDashboard: 'collector/dashboard', //                 GET -> collector/getCollectorDashboardApi.ts
  collectorPickups: 'collector/pick-ups', //                    GET ?status= / PUT (mark collected)
  collectorPickupById: (id: string) => `collector/pick-ups/${id}`, // GET -> collector/getCollectorPickupApi.ts
};

export default ENDPOINTS;

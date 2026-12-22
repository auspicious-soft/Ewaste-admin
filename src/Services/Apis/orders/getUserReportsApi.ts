import { useQuery } from '@tanstack/react-query';

import { type ApiResponse, fetchData, queryClient, unwrap } from '../api';
import ENDPOINTS from '../endpoints';
import type { ReportIssueType, ReportStatus } from './reportProblemApi';
import { useIsUser } from './types';

/** One of the customer's problem reports, as shown on the "Report Status" screen. */
export interface ApiUserReport {
  _id: string;
  /** Display id, e.g. "#RP-00001". */
  reportId: string;
  issueType: ReportIssueType;
  description: string | null;
  amount: number;
  paymentMethod: string | null;
  status: ReportStatus;
  createdAt: string;
  /** When the support team started reviewing it. */
  inReviewAt: string | null;
  resolvedAt: string | null;
  /** The pickup it is about (null if that pickup no longer exists). */
  order: {
    _id: string;
    orderId: string;
    date: string | null;
    slot: string | null;
  } | null;
}

export type GetUserReportsApiResponse = ApiResponse<{ data: ApiUserReport[] }>;

export const reportKeys = {
  all: ['userReports'],
};

/** GET user/reports */
export const getUserReportsApi = async () =>
  unwrap(await fetchData<GetUserReportsApiResponse>(ENDPOINTS.userReports))
    .data;

/** The logged-in user's reports, newest first. */
export const useUserReports = () => {
  const enabled = useIsUser();
  return useQuery({
    queryKey: reportKeys.all,
    queryFn: getUserReportsApi,
    enabled,
  });
};

/** Re-fetches the reports list (e.g. after a new report is submitted). */
export const invalidateUserReports = () =>
  queryClient.invalidateQueries({ queryKey: reportKeys.all });

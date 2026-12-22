import { type ApiResponse, postData, queryClient, unwrap } from '../api';
import ENDPOINTS from '../endpoints';

/** Issue options on the "Report a Problem" screen (same values as the backend). */
export type ReportIssueType =
  | 'PAYMENT_NOT_RECEIVED'
  | 'WRONG_AMOUNT'
  | 'NOT_COLLECTED'
  | 'OTHER';

export type ReportStatus = 'OPEN' | 'IN_REVIEW' | 'RESOLVED';

/** Short titles for each issue type (same wording as the "Report a Problem" options). */
export const REPORT_ISSUE_LABELS: Record<ReportIssueType, string> = {
  PAYMENT_NOT_RECEIVED: 'Payment not received',
  WRONG_AMOUNT: 'Wrong amount or payment mode',
  NOT_COLLECTED: 'Pickup not collected',
  OTHER: 'Other issue',
};

export interface ReportProblemPayload {
  issueType: ReportIssueType;
  description?: string;
}

export interface ApiReport {
  _id: string;
  reportId: string;
  orderId: string;
  issueType: ReportIssueType;
  description: string | null;
  status: ReportStatus;
  createdAt: string;
}

export type ReportProblemApiResponse = ApiResponse<ApiReport>;

/** POST user/orders/{id}/report */
export const reportProblemApi = async (
  orderId: string,
  payload: ReportProblemPayload,
) => {
  const report = unwrap(
    await postData<ReportProblemApiResponse>(
      ENDPOINTS.reportProblem(orderId),
      payload,
    ),
  );
  // The new report should show up on the "Report Status" screen right away
  queryClient.invalidateQueries({ queryKey: ['userReports'] });
  return report;
};

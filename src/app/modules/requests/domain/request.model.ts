export type RequestStatus = 'PENDING' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';

export interface RequestModel {
  id: string;
  requesterName: string;
  requesterEmail: string;
  subject: string;
  description: string;
  status: RequestStatus;
  jiraIssueKey: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRequestPayload {
  requesterName: string;
  requesterEmail: string;
  subject: string;
  description: string;
  priority: string;
  environment?: string;
  changeType?: string;
  projectKey?: string;
}

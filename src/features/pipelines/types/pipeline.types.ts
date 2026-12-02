export interface PipelineRuleDto {
  id: string;
  userId: string;
  name: string;
  webhookSlug: string;
  webhookSecret: string;
  systemInstruction: string;
  routeTelegram: boolean;
  routeSlack: boolean;
  routeSheets: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: {
    events: number;
  };
}

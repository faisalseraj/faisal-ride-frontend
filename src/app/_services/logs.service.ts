import { IUserType, PaginatedResponse, call } from '.';

export interface LogCounts {
  todayCount: number;
  thisWeekCount: number;
  thisMonthCount: number;
  thisYearCount: number;
}

export type EventsEnum = 'UE' | 'MaE' | 'AE' | 'MeE' | 'FE' | 'UME' | 'CE' | 'ComE' | 'SSE' | 'CE' | 'MeLS' | 'LE' | 'GPTE' | 'TWE' | 'ACE' | 'PBE' | 'SE'; //MeLs = Menu link share LE = Links Events, TWE = Tow Events, ACE = Apartment Complex Events, PBE = Parking Booking Events, SE = Socket Events
export const EVENTS_ENUM = ['UE', 'MaE', 'AE', 'MeE', 'FE', 'UME', 'CE', 'ComE', 'SSE', 'CE', 'MeLS', 'LE', 'GPTE', 'TWE', 'ACE', 'PBE', 'SE'];
export enum StatusEnum {
  'LOGIN_SUCCESS' = 'LOGIN_SUCCESS',
  'INCORRECT_PASSWORD_OR_EMAIL' = 'INCORRECT_PASSWORD_OR_EMAIL',
  'INCORRECT_OTP' = 'INCORRECT_OTP',
  'NA' = 'NA',
}

export interface ILog {
  country?: string;
  date?: string;
  siteId?: string;
  name: string;
  phoneNumber: string;
  event: string;
  eventType: IUserType | 'external';
  userId: string;
  affectedUser?: string;
  eventEnum: EventsEnum;
  ipAddress?: string;
  status?: StatusEnum;
  apiKey?: string;
  // applicable for SMS and EMAIL logs only
  receiverDetails?: IReceiverDetails;
}

export interface IReceiverDetails {
  name?: string;
  sentTo: string;
  isFailed?: boolean;
  type: 'email' | 'phoneNumber';
  content: string;
}
export const queryLogs = async (query: any) => {
  return await call<PaginatedResponse<ILog>>({
    method: 'GET',
    path: `v1/logs`,
    query,
  });
};


export const queryEmailLogs = async (query: any) => {
  return await call<PaginatedResponse<ILog>>({
    method: 'GET',
    path: `v1/logs/getEmailLogs`,
    query,
  });
};
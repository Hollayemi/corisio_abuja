export type AppNotification = {
  id: string;
  subject: string | null;
  body: string;
  /** Page on this site the notification is about. */
  link: string | null;
  isOpened: boolean;
  createdAt: string;
};
